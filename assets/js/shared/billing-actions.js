/*
 * Port of src/app/crm/billing/components/actions.tsx (RecordPaymentModal, DaysReasonModal, CollectionActions),
 * formatDateTime() from components/PaymentsView.tsx and components/Timeline.tsx.
 * Load after core.js:  <script src="../assets/js/shared/billing-actions.js"></script>
 *
 * API — CRM.billingActions:
 *   openRecordPayment(customer, onClose)        ≙ <RecordPaymentModal isOpen customer onClose>. Opens the modal; onClose() runs
 *                                                 when it closes (cancel, X, overlay, Esc, or after a successful record). Returns the modal.
 *   formatDateTime(iso)                          ≙ formatDateTime() — "11 Aug 2026, 16:37" in Lagos time.
 *   timeline({ steps, graceDays, autoSuspend, compact }) -> HTML  ≙ <Timeline>.
 *   collectionActionsTrigger(customer)           -> HTML of the ⋯ button of <CollectionActions> (data-collection-actions="<cicod>").
 *                                                 Put it in ui.actionsTd(...).
 *   openCollectionActions(btn, customer, state)  opens the CollectionActions row menu under btn (state = getDunningState(...)).
 *   openExtendDueDate(customer, state)           the "Extend due date" DaysReasonModal.
 *   openPauseDunning(customer, state)            the "Pause dunning" DaysReasonModal.
 *   confirmSuspend(customer, state)              the "Suspend customer" ConfirmDialog.
 *   openDaysReason({ title, description, reasons, confirmLabel, preview(days) -> text, onConfirm(days, reason), onClose })  ≙ <DaysReasonModal>.
 */
(function () {
  "use strict";
  var CRM = window.CRM, cn = CRM.cn, esc = CRM.esc, ui = CRM.ui, fmt = CRM.fmt;
  var B = CRM.lib("mock/billing"), C = CRM.lib("mock/customers"), S = CRM.lib("mock/settings");
  var A = (CRM.billingActions = {});

  var inputClass = "w-full h-10 px-3 rounded-md border-[1.5px] border-[var(--input)] bg-[var(--background)] text-[0.9rem] focus:outline-none focus:border-[var(--ring)]";

  function field(label, hint, control) {
    return '<label class="flex flex-col gap-1.5"><span class="text-[0.85rem] font-bold text-[var(--foreground)]">' + esc(label) + "</span>" + control +
      (hint ? '<span class="text-[0.78rem] text-[var(--muted-foreground)]">' + esc(hint) + "</span>" : "") + "</label>";
  }

  function chips(options, value) {
    return '<div class="flex gap-2" role="radiogroup">' + options.map(function (d) {
      return '<button type="button" role="radio" data-chip="' + d + '" aria-checked="' + (value === d) + '" class="' +
        cn("px-4 h-9 rounded-full border-[1.5px] text-[0.85rem] font-semibold", value === d ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]" : "border-[var(--border)]") + '">' + d + " days</button>";
    }).join("") + "</div>";
  }

  /** "11 Aug 2026, 16:37" in Lagos time, whatever the source timezone. */
  A.formatDateTime = function (iso) {
    return new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });
  };

  /* ---------------- Record offline payment ---------------- */

  A.openRecordPayment = function (customer, onClose) {
    var due = customer.subscription.period === "ANNUALLY" ? C.monthlyValue(customer) * 12 : C.monthlyValue(customer);
    var st = { amount: String(due), method: "Bank transfer", reference: "", paidOn: fmt.daysFromToday(0), error: "" };
    var methods = function () { return S.usePaymentMethods(); };
    var methodOf = function (id) { return methods().find(function (m) { return m.id === id; }); };

    var body = function () {
      var mm = methodOf(st.method);
      return '<form id="record-payment-form" class="flex flex-col gap-5" novalidate>' +
        '<p class="m-0 text-[0.88rem] text-[var(--muted-foreground)]">For money received outside the card gateway. It closes the current dunning cycle and moves the next renewal forward by one ' + (customer.subscription.period === "ANNUALLY" ? "year" : "month") + ".</p>" +
        '<div class="grid grid-cols-2 gap-5">' +
        field("Amount (₦)", "Invoice due: " + fmt.formatMoney(due), '<input id="rp-amount" inputmode="decimal" class="' + cn(inputClass, "font-mono") + '" value="' + esc(st.amount) + '" />') +
        field("Date received", "", '<input id="rp-date" type="date" max="' + fmt.daysFromToday(0) + '" class="' + inputClass + '" value="' + esc(st.paidOn) + '" />') +
        field("Method", "", ui.select({ options: methods().filter(function (m) { return m.enabled && !m.online; }).map(function (m) { return m.id; }), value: st.method, ariaLabel: "Method", attrs: "data-rp-method" })) +
        field("Reference", mm && mm.requiresReference ? "Required for this method" : "Optional for this method", '<input id="rp-ref" class="' + cn(inputClass, "font-mono") + '" value="' + esc(st.reference) + '" placeholder="e.g. FT2410071234" />') +
        "</div>" +
        (st.error ? '<p role="alert" class="m-0 text-[0.85rem] text-[var(--destructive)]">' + esc(st.error) + "</p>" : "") +
        "</form>";
    };
    var m = ui.modal({
      title: "Record payment · " + customer.company,
      maxWidth: "max-w-lg",
      body: body(),
      footer: ui.button("Cancel", { variant: "outline", attrs: "data-rp-cancel" }) + ui.button("Record payment", { type: "submit", icon: "Banknote", attrs: 'form="record-payment-form"' }),
      onClose: onClose,
    });
    var paint = function () { m.setBody(body()); };
    m.el.addEventListener("input", function (e) {
      var t = e.target;
      if (t.id === "rp-amount") { st.amount = t.value; if (st.error) { st.error = ""; paint(); } }
      else if (t.id === "rp-ref") { st.reference = t.value; if (st.error) { st.error = ""; paint(); } }
      else if (t.id === "rp-date") st.paidOn = t.value;
    });
    m.el.addEventListener("change", function (e) { if (e.target.id === "rp-date") st.paidOn = e.target.value; });
    m.el.addEventListener("crm:select", function (e) {
      if (!e.target.closest("[data-rp-method]")) return;
      st.method = e.detail.value; st.error = ""; paint();
    });
    m.footer.addEventListener("click", function (e) { if (e.target.closest("[data-rp-cancel]")) m.close(); });
    m.el.addEventListener("submit", function (e) {
      e.preventDefault();
      var value = Number(st.amount.replace(/,/g, ""));
      if (!value || value <= 0) { st.error = "Enter the amount received"; return paint(); }
      var mm = methodOf(st.method);
      if (mm && mm.requiresReference && !st.reference.trim()) { st.error = "Add the " + st.method.toLowerCase() + " reference so finance can reconcile it"; return paint(); }
      B.recordOfflinePayment(customer, { amount: value, method: st.method, reference: st.reference.trim(), paidOn: st.paidOn });
      CRM.toast.success(fmt.formatMoney(value) + " recorded for " + customer.company);
      m.close();
    });
    return m;
  };

  /* ---------------- Extend / pause ---------------- */

  var EXTEND_REASONS = ["Customer promised to pay", "Bank delay", "Goodwill gesture", "Invoice was wrong", "Other"];
  var PAUSE_REASONS = ["Billing dispute", "Key account (handled by account manager)", "Offline payment expected", "Other"];

  A.openDaysReason = function (o) {
    var st = { days: 7, reason: "" };
    var body = function () {
      return '<div class="flex flex-col gap-5"><p class="m-0 text-[0.9rem] text-[var(--muted-foreground)]">' + esc(o.description) + "</p>" +
        '<div class="flex flex-col gap-1.5"><span class="text-[0.85rem] font-bold">How long?</span>' + chips([7, 14, 30], st.days) +
        '<span class="text-[0.8rem] text-[var(--info)] font-semibold">' + esc(o.preview(st.days)) + "</span></div>" +
        '<div class="flex flex-col gap-1.5"><span class="text-[0.85rem] font-bold">Reason <span class="text-[var(--destructive)]">*</span></span>' +
        ui.select({ options: o.reasons, value: st.reason, placeholder: "Select a reason", ariaLabel: "Reason", attrs: "data-dr-reason" }) + "</div></div>";
    };
    var footer = function () {
      return ui.button("Cancel", { variant: "outline", attrs: "data-dr-cancel" }) + ui.button(esc(o.confirmLabel), { disabled: !st.reason, attrs: "data-dr-ok" });
    };
    var m = ui.modal({ title: o.title, maxWidth: "max-w-md", body: body(), footer: footer(), onClose: o.onClose });
    m.body.addEventListener("click", function (e) {
      var c = e.target.closest("[data-chip]");
      if (!c) return;
      st.days = +c.getAttribute("data-chip");
      m.setBody(body());
    });
    m.el.addEventListener("crm:select", function (e) { st.reason = e.detail.value; m.setFooter(footer()); });
    m.footer.addEventListener("click", function (e) {
      if (e.target.closest("[data-dr-cancel]")) m.close();
      else if (e.target.closest("[data-dr-ok]")) { o.onConfirm(st.days, st.reason); m.close(); }
    });
    return m;
  };

  A.openExtendDueDate = function (customer, state) {
    return A.openDaysReason({
      title: "Extend due date · " + customer.company,
      description: "Moves the renewal date forward. Reminders restart from the new date.",
      reasons: EXTEND_REASONS, confirmLabel: "Extend due date",
      preview: function (d) { return "New due date: " + fmt.formatDate(fmt.daysFromToday(-state.daysPastDue + d)); },
      onConfirm: function (d, r) { B.extendDueDate(customer, d, r); CRM.toast.success("Due date extended by " + d + " days"); },
    });
  };

  A.openPauseDunning = function (customer) {
    return A.openDaysReason({
      title: "Pause dunning · " + customer.company,
      description: "No reminders are sent and the customer won't be suspended while paused.",
      reasons: PAUSE_REASONS, confirmLabel: "Pause dunning",
      preview: function (d) { return "Resumes automatically on " + fmt.formatDate(fmt.daysFromToday(d)); },
      onConfirm: function (d, r) { B.pauseDunning(customer, d, r); CRM.toast.success("Dunning paused for " + d + " days"); },
    });
  };

  A.confirmSuspend = function (customer, state) {
    var users = customer.subscription.users;
    return ui.confirm({
      tone: "danger", icon: "Ban",
      title: "Suspend " + customer.company + "?",
      description: "Their workspace <b>" + esc(customer.domain) + ".cicod.com</b> stops working straight away. " + (state.daysPastDue > 0 ? "Payment is " + state.daysPastDue + " days overdue." : "Payment isn't overdue yet."),
      impact: [users + " user" + (users === 1 ? "" : "s") + " lose access", "The reason is saved in Activity & Notes"],
      reasons: ["Non-payment", "Customer request", "Fraud or abuse", "Other"],
      confirmLabel: "Suspend " + customer.company,
    }).then(function (r) {
      if (!r) return;
      B.suspendForNonPayment(customer, (r && r.reason) || "Non-payment", (r && r.note) || "");
      CRM.toast.success(customer.company + " suspended");
    });
  };

  /* ---------------- Row menu used by Collections ---------------- */

  A.collectionActionsTrigger = function (customer) {
    return ui.rowActionsTrigger('data-collection-actions="' + esc(customer.cicod) + '"', "Billing actions for " + customer.company);
  };

  A.openCollectionActions = function (btn, customer, state) {
    var paused = state.stage === "paused";
    ui.rowActions(btn, [
      { label: "Open customer", icon: "Eye", onSelect: function () { CRM.go("/crm/customer-mgt/customers/" + customer.cicod + "?tab=billing"); } },
      { label: "Send reminder now", icon: "Send", onSelect: function () { B.sendReminder(customer); CRM.toast.success("Reminder sent to " + customer.company); } },
      { label: "Record offline payment", icon: "Banknote", onSelect: function () { A.openRecordPayment(customer, function () {}); } },
      { label: "Extend due date", icon: "CalendarPlus", onSelect: function () { A.openExtendDueDate(customer, state); } },
      paused
        ? { label: "Resume dunning", icon: "PlayCircle", onSelect: function () { B.resumeDunning(customer); CRM.toast.success("Dunning resumed"); } }
        : { label: "Pause dunning", icon: "PauseCircle", onSelect: function () { A.openPauseDunning(customer, state); } },
      { label: "Suspend customer", icon: "Ban", danger: true, onSelect: function () { A.confirmSuspend(customer, state); } },
    ]);
  };

  /* ---------------- Timeline ---------------- */

  /**
   * Horizontal dunning timeline: steps before/after the due date, the grace period, then suspension.
   * Positions are proportional to days so the gaps read correctly.
   */
  A.timeline = function (o) {
    var steps = o.steps, graceDays = o.graceDays, autoSuspend = o.autoSuspend, compact = o.compact;
    var sorted = steps.slice().sort(function (a, b) { return a.offsetDays - b.offsetDays; });
    var min = Math.min.apply(null, [-7].concat(sorted.map(function (s) { return s.offsetDays; }))) - 1;
    var max = Math.max.apply(null, [graceDays + 1].concat(sorted.map(function (s) { return s.offsetDays; }))) + 1;
    var pos = function (d) { return ((d - min) / (max - min)) * 100 + "%"; };
    var dayLabel = function (d) { return d === 0 ? "Due" : d < 0 ? -d + "d before" : d + "d after"; };

    var markers = sorted.map(function (s) { return { key: s.id, d: s.offsetDays, label: s.type, tone: s.type === "Reminder" ? "bg-[var(--info)]" : "bg-[var(--warning)]" }; })
      .concat([
        { key: "due", d: 0, label: "Due date", tone: "bg-[var(--foreground)]" },
        { key: "suspend", d: graceDays + 1, label: autoSuspend ? "Auto-suspend" : "Suspension review", tone: "bg-[var(--destructive)]" },
      ]);
    // Stable sort like Array.prototype.sort in V8.
    markers = markers.map(function (m, i) { return [m, i]; }).sort(function (a, b) { return a[0].d - b[0].d || a[1] - b[1]; }).map(function (x) { return x[0]; });

    // Drop a label to a second row when it sits too close to the previous one, so labels never overlap.
    var span = max - min;
    var lowered = markers.map(function () { return false; });
    markers.forEach(function (m, i) { if (i > 0 && !lowered[i - 1] && (m.d - markers[i - 1].d) / span < 0.18) lowered[i] = true; });
    var twoRows = lowered.some(Boolean);

    return '<div class="' + cn("relative mx-8", twoRows ? (compact ? "h-[84px]" : "h-[96px]") : compact ? "h-14" : "h-20") + '" aria-label="Dunning timeline">' +
      '<div class="absolute left-0 right-0 top-3 h-1 rounded-full bg-[var(--muted)]"></div>' +
      (graceDays > 0 ? '<div class="absolute top-2 h-3 rounded-full bg-[rgba(245,158,11,.25)]" style="left:' + pos(0) + ";width:calc(" + pos(graceDays + 1) + " - " + pos(0) + ')" title="' + graceDays + '-day grace period"></div>' : "") +
      markers.map(function (m, i) {
        return '<div class="absolute -translate-x-1/2 flex flex-col items-center" style="left:' + pos(m.d) + ';top:0">' +
          '<span class="' + cn("w-4 h-4 rounded-full border-2 border-[var(--card)] shadow-sm", m.tone, m.key === "due" && "rotate-45 rounded-[3px]") + '"></span>' +
          '<span class="' + cn("mt-1.5 text-center whitespace-nowrap leading-tight", compact ? "text-[0.65rem]" : "text-[0.72rem]", lowered[i] && "mt-8") + '">' +
          '<span class="block font-semibold text-[var(--foreground)]">' + esc(m.label) + "</span>" +
          '<span class="block text-[var(--muted-foreground)]">' + esc(m.key === "suspend" ? graceDays + "d grace" : dayLabel(m.d)) + "</span></span></div>";
      }).join("") + "</div>";
  };
})();
