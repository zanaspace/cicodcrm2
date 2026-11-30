/*
 * Port of src/app/crm/customer-mgt/customers/components/AddCustomerModal.tsx — the 4-step "New customer" wizard.
 * Load after core.js:  <script src="../assets/js/shared/add-customer-modal.js"></script>
 *
 *   CRM.addCustomerModal.open({ prefill, onCreated, onClose })
 *     ≙ <AddCustomerModal isOpen prefill={...} onCreated={...} onClose={...} />
 *   - prefill:   optional partial of EMPTY (company, domain, sector, businessType, country, state, address,
 *                contactName, contactEmail, contactPhone, contactRole, offeringKind, groupOrProduct, code,
 *                period, users, startTrial). When `company` is given and `domain` is not, the domain is suggested.
 *   - onCreated: called with the new customer ({ cicod, company, ... }) before the page navigates to it.
 *   - onClose:   called whenever the dialog closes (Cancel, X, overlay, Escape, or after creating).
 *   Returns { close() }. Only one wizard is open at a time (calling open again closes the previous one).
 */
(function () {
  "use strict";
  var CRM = window.CRM, cn = CRM.cn, esc = CRM.esc, html = CRM.html, ui = CRM.ui;
  var fmt = CRM.lib("format");
  var C = CRM.lib("mock/customers");
  var S = CRM.lib("mock/settings");
  var K = CRM.lib("mock/catalogue");

  var STEPS = ["Business", "Primary contact", "Plan", "Review"];
  var EMPTY = {
    company: "", domain: "", sector: "", businessType: "", country: "Nigeria", state: "", address: "",
    contactName: "", contactEmail: "", contactPhone: "", contactRole: "Admin",
    offeringKind: "bundle", groupOrProduct: "", code: "", period: "MONTHLY", users: 1, startTrial: true,
  };
  var inputClass = "w-full h-10 px-3 rounded-md border-[1.5px] border-[var(--input)] bg-[var(--background)] text-[0.9rem] focus:outline-none focus:border-[var(--ring)]";

  var slug = function (s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 30); };

  /** A converted lead brings its company name, so suggest the domain from it too. */
  function initialValues(prefill) {
    var v = Object.assign({}, EMPTY, prefill || {});
    v.domain = prefill && prefill.domain != null ? prefill.domain : (prefill && prefill.company ? slug(prefill.company) : "");
    return v;
  }

  /** Field: wrapping the control in the <label> ties the text to the input for screen readers and clicks. */
  function field(o, control) {
    return '<label class="' + cn("flex flex-col gap-1.5", o.full && "col-span-2") + '">' +
      '<span class="text-[0.85rem] font-bold text-[var(--foreground)]">' + esc(o.label) + (o.required ? '<span class="text-[var(--destructive)]"> *</span>' : "") + "</span>" +
      control +
      (o.error ? '<span role="alert" class="text-[0.78rem] text-[var(--destructive)]">' + esc(o.error) + "</span>" : o.hint ? '<span class="text-[0.78rem] text-[var(--muted-foreground)]">' + esc(o.hint) + "</span>" : "") +
      "</label>";
  }

  function summary(title, rows, editStep) {
    return '<div class="rounded-xl border border-[var(--border)] p-5"><div class="flex items-center justify-between mb-3">' +
      '<span class="text-[0.75rem] font-bold text-[var(--muted-foreground)] uppercase tracking-wider">' + esc(title) + "</span>" +
      '<button type="button" data-acm-goto="' + editStep + '" class="text-[0.8rem] font-semibold text-[var(--primary)]">Edit</button></div>' +
      '<dl class="grid grid-cols-[120px_1fr] gap-y-2 text-[0.88rem]">' + rows.map(function (r) {
        return '<dt class="text-[var(--muted-foreground)]">' + esc(r[0]) + '</dt><dd class="font-medium m-0">' + esc(r[1] || "—") + "</dd>";
      }).join("") + "</dl></div>";
  }

  var current = null;

  function open(opts) {
    opts = opts || {};
    if (current) current.close();
    var step = 1, v = initialValues(opts.prefill), errors = {}, saving = false;

    function set(k, value) { v[k] = value; errors[k] = ""; }

    function derived() {
      var plans = K.usePlans(), bundles = K.useBundles();
      var domainTaken = !!v.domain && C.customersStore.get().some(function (c) { return c.domain === v.domain; });
      var groupOptions = v.offeringKind === "bundle" ? K.BUNDLE_GROUPS.map(function (g) { return g.name; }) : K.PRODUCTS.map(function (p) { return p.name; });
      var choices = v.offeringKind === "bundle"
        ? bundles.filter(function (b) { var g = K.BUNDLE_GROUPS.find(function (x) { return x.key === b.groupKey; }); return b.status === "Live" && (g && g.name) === v.groupOrProduct; })
        : plans.filter(function (p) { var pr = K.productByCode(p.productCode); return p.status === "Live" && (pr && pr.name) === v.groupOrProduct; });
      var chosen = choices.find(function (c) { return c.code === v.code; });
      var chosenPrice = chosen ? (chosen.prices.find(function (p) { return p.currency === "NGN" && p.period === v.period; }) || chosen.prices.find(function (p) { return p.currency === "NGN"; })) : undefined;
      var seats = chosen && chosen.billingModel === "PER_USER" ? v.users : 1;
      var trialDays = (chosen && chosen.trialDays) || 0;
      return { domainTaken: domainTaken, groupOptions: groupOptions, choices: choices, chosen: chosen, chosenPrice: chosenPrice, seats: seats, trialDays: trialDays };
    }

    function validate() {
      var d = derived(), e = {};
      if (step === 1) {
        if (!v.company.trim()) e.company = "Company name is required";
        if (!/^[a-z0-9-]{3,30}$/.test(v.domain)) e.domain = "3–30 lowercase letters, numbers or dashes";
        else if (d.domainTaken) e.domain = v.domain + ".cicod.com is already taken";
        if (!v.sector) e.sector = "Choose a sector";
        if (!v.state) e.state = "Choose a state";
      }
      if (step === 2) {
        if (!v.contactName.trim()) e.contactName = "Contact name is required";
        if (!/^\S+@\S+\.\S+$/.test(v.contactEmail)) e.contactEmail = "Enter a valid email";
        if (v.contactPhone && !fmt.toE164(v.contactPhone)) e.contactPhone = "Use a Nigerian mobile number, e.g. 0803 123 4567";
      }
      if (step === 3) {
        var ch = d.chosen;
        if (!v.groupOrProduct) e.groupOrProduct = "Choose one";
        if (!v.code) e.code = "Pick a bundle or plan";
        if (ch && ch.billingModel === "PER_USER" && (v.users < 1 || ("minUsers" in ch && v.users < ch.minUsers))) e.users = "Not enough users for this bundle";
      }
      errors = e;
      return Object.keys(e).length === 0;
    }

    function bodyHtml() {
      var d = derived();
      var SECTORS = S.useSectors(), COUNTRIES = S.useCountries();
      var h = '<ol class="flex items-center gap-3 mb-8">' + STEPS.map(function (label, i) {
        var n = i + 1, state = n < step ? "done" : n === step ? "current" : "todo";
        return '<li class="flex-1 flex flex-col gap-2"><div class="' + cn("h-1.5 rounded-full transition-colors duration-300", state === "todo" ? "bg-[var(--border)]" : "bg-[var(--primary)]") + '"></div>' +
          '<span class="' + cn("text-[0.78rem] font-heading font-semibold flex items-center gap-1", state === "todo" ? "text-[var(--muted-foreground)]" : "text-[var(--foreground)]") + '">' +
          (state === "done" ? CRM.icon("Check", "w-3.5 h-3.5 text-[var(--success)]") : "") + esc(label) + "</span></li>";
      }).join("") + "</ol>";

      if (step === 1) {
        h += '<div class="grid grid-cols-2 gap-5">' +
          field({ label: "Company name", required: true, error: errors.company }, '<input id="acm-company" class="' + inputClass + '" value="' + esc(v.company) + '" placeholder="e.g. Obiora Ventures" />') +
          field({ label: "Workspace domain", required: true, error: errors.domain, hint: !errors.domain && v.domain ? (d.domainTaken ? undefined : v.domain + ".cicod.com is available") : undefined },
            '<div class="flex items-center"><input id="acm-domain" class="' + cn(inputClass, "rounded-r-none") + '" value="' + esc(v.domain) + '" placeholder="obiora" />' +
            '<span class="h-10 px-3 flex items-center rounded-r-md border-[1.5px] border-l-0 border-[var(--input)] bg-[var(--muted)] text-[0.85rem] text-[var(--muted-foreground)]">.cicod.com</span></div>') +
          field({ label: "Sector", required: true, error: errors.sector }, ui.select({ options: Object.keys(SECTORS), value: v.sector, placeholder: "Select sector", searchable: true, invalid: !!errors.sector, ariaLabel: "Sector", name: "sector" })) +
          field({ label: "Business type" }, ui.select({ options: SECTORS[v.sector] || [], value: v.businessType, placeholder: v.sector ? "Select business type" : "Choose a sector first", ariaLabel: "Business type", name: "businessType" })) +
          field({ label: "Country", required: true }, ui.select({ options: Object.keys(COUNTRIES), value: v.country, searchable: true, ariaLabel: "Country", name: "country" })) +
          field({ label: "State", required: true, error: errors.state }, ui.select({ options: COUNTRIES[v.country] || [], value: v.state, placeholder: "Select state", searchable: true, invalid: !!errors.state, ariaLabel: "State", name: "state" })) +
          field({ label: "Address", full: true }, '<input id="acm-address" class="' + inputClass + '" value="' + esc(v.address) + '" placeholder="Building number, street and area" />') +
          "</div>";
      }

      if (step === 2) {
        var e164 = fmt.toE164(v.contactPhone);
        h += '<div class="grid grid-cols-2 gap-5">' +
          field({ label: "Full name", required: true, error: errors.contactName }, '<input id="acm-contactName" class="' + inputClass + '" value="' + esc(v.contactName) + '" placeholder="e.g. Obiora Lebechukwu" />') +
          field({ label: "Role" }, ui.select({ options: ["Admin", "Technical", "Billing"], value: v.contactRole, ariaLabel: "Role", name: "contactRole" })) +
          field({ label: "Email", required: true, error: errors.contactEmail, hint: "Receives the workspace invitation" }, '<input id="acm-contactEmail" type="email" class="' + inputClass + '" value="' + esc(v.contactEmail) + '" placeholder="name@company.com" />') +
          field({ label: "Phone", error: errors.contactPhone, hint: e164 ? "Saved as " + fmt.formatPhone(e164) : undefined },
            '<div class="flex items-center"><span class="h-10 px-3 flex items-center rounded-l-md border-[1.5px] border-r-0 border-[var(--input)] bg-[var(--muted)] text-[0.85rem] text-[var(--muted-foreground)]">🇳🇬 +234</span>' +
            '<input id="acm-contactPhone" inputmode="tel" class="' + cn(inputClass, "rounded-l-none") + '" value="' + esc(v.contactPhone) + '" placeholder="803 123 4567" /></div>') +
          "</div>";
      }

      if (step === 3) {
        h += '<div class="flex flex-col gap-5"><div class="flex items-center bg-[var(--muted)] p-1.5 rounded-lg w-max gap-1" role="tablist">' +
          ["bundle", "plan"].map(function (k) {
            return '<button type="button" role="tab" data-acm-kind="' + k + '" aria-selected="' + (v.offeringKind === k) + '" class="' +
              cn("px-5 py-2 rounded-md font-heading font-semibold text-[0.85rem] transition-all", v.offeringKind === k ? "bg-[var(--card)] text-[var(--foreground)] shadow-sm" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]") + '">' +
              (k === "bundle" ? "Bundle" : "Single product") + "</button>";
          }).join("") + "</div>";
        h += '<div class="grid grid-cols-2 gap-5">' +
          field({ label: v.offeringKind === "bundle" ? "Bundle group" : "Product", required: true, error: errors.groupOrProduct },
            ui.select({ options: d.groupOptions, value: v.groupOrProduct, placeholder: "Select…", invalid: !!errors.groupOrProduct, ariaLabel: "Bundle group or product", name: "groupOrProduct" })) +
          field({ label: "Billing period", required: true }, ui.select({ options: ["Monthly", "Annually"], value: K.PERIOD_LABEL[v.period], ariaLabel: "Billing period", name: "period" })) +
          "</div>";
        if (v.groupOrProduct) {
          h += '<div class="flex flex-col gap-2"><span class="text-[0.85rem] font-bold text-[var(--foreground)]">' + (v.offeringKind === "bundle" ? "Bundle" : "Plan") + ' <span class="text-[var(--destructive)]">*</span></span>';
          if (d.choices.length === 0) {
            h += '<p class="text-[0.85rem] text-[var(--muted-foreground)]">Nothing live in this ' + (v.offeringKind === "bundle" ? "group" : "product") + " yet.</p>";
          } else {
            h += '<div class="grid grid-cols-3 gap-3" role="radiogroup">' + d.choices.map(function (c) {
              var p = c.prices.find(function (x) { return x.currency === "NGN" && x.period === v.period; }) || c.prices[0];
              var selected = v.code === c.code;
              return '<button type="button" role="radio" data-acm-code="' + esc(c.code) + '" aria-checked="' + selected + '" class="' +
                cn("text-left p-4 rounded-xl border-[1.5px] transition-colors", selected ? "border-[var(--primary)] bg-[var(--accent)]" : "border-[var(--border)] hover:border-[var(--primary)]/50 bg-[var(--card)]") + '">' +
                '<div class="flex items-center justify-between"><span class="font-heading font-bold">' + esc(c.name) + "</span>" +
                ("recommended" in c && c.recommended ? '<span class="text-[0.65rem] font-bold uppercase text-[var(--accent-foreground)]">★ Popular</span>' : "") + "</div>" +
                '<div class="mt-2 text-[1.05rem] font-heading font-extrabold">' + (p ? esc(fmt.formatMoney(p.amount)) : "—") +
                '<span class="text-[0.75rem] font-medium text-[var(--muted-foreground)]">' + esc(K.unitLabel(c.billingModel)) + "/" + (v.period === "ANNUALLY" ? "yr" : "mo") + "</span></div>" +
                '<div class="mt-1 text-[0.75rem] text-[var(--muted-foreground)]">' + esc(K.BILLING_MODEL_LABEL[c.billingModel]) + (c.trialDays ? " · " + c.trialDays + "-day trial" : "") + "</div></button>";
            }).join("") + "</div>";
          }
          if (errors.code) h += '<span class="text-[0.78rem] text-[var(--destructive)]">' + esc(errors.code) + "</span>";
          h += "</div>";
        }
        if (d.chosen) {
          var ch = d.chosen;
          h += '<div class="grid grid-cols-2 gap-5 items-end">' +
            (ch.billingModel === "PER_USER" ? field({ label: "Number of users", error: errors.users, hint: "minUsers" in ch ? ch.minUsers + "–" + ch.maxUsers + " users on this bundle" : undefined },
              '<input id="acm-users" type="number" min="1" class="' + inputClass + '" value="' + esc(v.users) + '" />') : "") +
            (d.trialDays > 0 ? '<label class="flex items-center gap-3 h-10 cursor-pointer text-[0.9rem]"><input id="acm-startTrial" type="checkbox"' + (v.startTrial ? " checked" : "") + ' class="w-4 h-4 accent-[var(--primary)]" /> Start with the ' + d.trialDays + "-day free trial</label>" : "") +
            "</div>";
        }
        h += "</div>";
      }

      if (step === 4 && d.chosen) {
        var c4 = d.chosen;
        h += '<div class="grid grid-cols-3 gap-6"><div class="col-span-2 flex flex-col gap-4">' +
          summary("Business", [["Company", v.company], ["Workspace", v.domain + ".cicod.com"], ["Sector", [v.sector, v.businessType].filter(Boolean).join(" › ")], ["Location", [v.address, v.state, v.country].filter(Boolean).join(", ")]], 1) +
          summary("Primary contact", [["Name", v.contactName + " (" + v.contactRole + ")"], ["Email", v.contactEmail], ["Phone", fmt.formatPhone(fmt.toE164(v.contactPhone) || undefined)]], 2) +
          "</div>" +
          '<div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-5 flex flex-col gap-3 h-max">' +
          '<span class="text-[0.75rem] font-bold text-[var(--muted-foreground)] uppercase tracking-wider">Subscription</span>' +
          '<div class="font-heading font-bold">' + esc(v.groupOrProduct) + " · " + esc(c4.name) + "</div>" +
          '<div class="text-[0.85rem] text-[var(--muted-foreground)]">' + esc(K.PERIOD_LABEL[v.period]) + " · " + d.seats + " " + esc(c4.billingModel === "PER_USER" ? "user" + (d.seats === 1 ? "" : "s") : K.BILLING_MODEL_LABEL[c4.billingModel].toLowerCase()) + "</div>" +
          '<div class="h-px bg-[var(--border)]"></div>' +
          '<div class="flex justify-between items-baseline"><span class="text-[0.85rem] font-bold">' + (v.startTrial && d.trialDays ? "After trial" : "First invoice") + "</span>" +
          '<span class="font-heading font-extrabold text-[1.1rem]">' + (d.chosenPrice ? esc(fmt.formatMoney(d.chosenPrice.amount * d.seats)) : "—") + "</span></div>" +
          (v.startTrial && d.trialDays > 0 ? '<span class="text-[0.8rem] text-[var(--info)] font-semibold">Free for ' + d.trialDays + " days, then billed " + K.PERIOD_LABEL[v.period].toLowerCase() + ".</span>" : "") +
          '<button type="button" data-acm-goto="3" class="text-left text-[0.8rem] font-semibold text-[var(--primary)]">Change plan</button></div></div>';
      }
      return h;
    }

    function footerHtml() {
      return '<div class="flex w-full items-center justify-between"><span class="text-[0.8rem] text-[var(--muted-foreground)]">Step ' + step + " of " + STEPS.length + "</span>" +
        '<div class="flex gap-3">' + ui.button(step === 1 ? "Cancel" : "Back", { variant: "outline", disabled: saving, attrs: "data-acm-back" }) +
        (step < STEPS.length ? ui.button("Continue", { attrs: "data-acm-next" }) :
          ui.button(saving ? CRM.icon("Loader2", "w-4 h-4 mr-2 animate-spin") + " Creating…" : "Create customer", { disabled: saving, cls: "min-w-[150px]", attrs: "data-acm-create" })) +
        "</div></div>";
    }

    var m = ui.modal({
      title: "New customer", maxWidth: "max-w-3xl", body: bodyHtml(), footer: footerHtml(),
      onBeforeClose: function () { return !saving || created; },
      onClose: function () { if (current === api) current = null; offs.forEach(function (o) { o(); }); if (opts.onClose) opts.onClose(); },
    });
    var created = false;
    function render() { m.setBody(bodyHtml()); m.setFooter(footerHtml()); }
    var offs = [S.sectorsStore, S.countriesStore, K.plansStore, K.bundlesStore].map(function (s) { return s.subscribe(render); });

    var FIELD_IDS = { "acm-company": "company", "acm-domain": "domain", "acm-address": "address", "acm-contactName": "contactName", "acm-contactEmail": "contactEmail", "acm-contactPhone": "contactPhone" };
    m.body.addEventListener("input", function (e) {
      var id = e.target.id;
      if (id === "acm-company") {
        var prevCompany = v.company;
        set("company", e.target.value);
        if (!v.domain || v.domain === slug(prevCompany)) set("domain", slug(e.target.value));
      } else if (id === "acm-domain") set("domain", e.target.value.toLowerCase());
      else if (id === "acm-users") set("users", Math.max(1, Number(e.target.value)));
      else if (FIELD_IDS[id]) set(FIELD_IDS[id], e.target.value);
      else return;
      render();
    });
    m.body.addEventListener("change", function (e) {
      if (e.target.id === "acm-startTrial") { set("startTrial", e.target.checked); render(); }
    });
    m.body.addEventListener("crm:select", function (e) {
      var name = e.detail.name, val = e.detail.value;
      if (name === "sector") { set("sector", val); set("businessType", ""); }
      else if (name === "businessType") set("businessType", val);
      else if (name === "country") { set("country", val); set("state", ""); }
      else if (name === "state") set("state", val);
      else if (name === "contactRole") set("contactRole", val);
      else if (name === "groupOrProduct") { set("groupOrProduct", val); set("code", ""); }
      else if (name === "period") set("period", val === "Annually" ? "ANNUALLY" : "MONTHLY");
      render();
    });
    m.body.addEventListener("click", function (e) {
      var t;
      if ((t = e.target.closest("[data-acm-kind]"))) { var k = t.getAttribute("data-acm-kind"); set("offeringKind", k); set("groupOrProduct", ""); set("code", ""); render(); return; }
      if ((t = e.target.closest("[data-acm-code]"))) {
        var code = t.getAttribute("data-acm-code");
        var c = derived().choices.find(function (x) { return x.code === code; });
        set("code", code);
        if (c && "minUsers" in c) set("users", Math.max(v.users, c.minUsers));
        render(); return;
      }
      if ((t = e.target.closest("[data-acm-goto]"))) { step = +t.getAttribute("data-acm-goto"); render(); }
    });
    m.footer.addEventListener("click", function (e) {
      if (e.target.closest("[data-acm-back]")) { if (step === 1) m.close(); else { step -= 1; render(); } return; }
      if (e.target.closest("[data-acm-next]")) { if (validate()) step += 1; render(); return; }
      if (e.target.closest("[data-acm-create]")) create();
    });

    function create() {
      saving = true; render();
      setTimeout(function () {
        var d = derived();
        var phone = fmt.toE164(v.contactPhone) || "";
        var trial = v.startTrial && d.trialDays > 0;
        var customer = C.addCustomer({
          company: v.company.trim(), domain: v.domain, status: "Active", sector: v.sector, businessType: v.businessType || "General",
          email: v.contactEmail, phone: phone, country: v.country, state: v.state, address: v.address,
          lifecycle: "contact_added", createdAt: fmt.daysFromToday(0),
          contacts: [{ name: v.contactName.trim(), email: v.contactEmail, phone: phone, role: v.contactRole }],
          subscription: {
            kind: v.offeringKind, code: v.code, period: v.period, currency: "NGN", users: v.users,
            startedAt: fmt.daysFromToday(0), renewsAt: fmt.daysFromToday(trial ? d.trialDays : v.period === "ANNUALLY" ? 365 : 30),
            trialEndsAt: trial ? fmt.daysFromToday(d.trialDays) : null, lastPaymentAt: null, addOns: [],
          },
        });
        if (opts.onCreated) opts.onCreated(customer);
        CRM.toast.success(customer.company + " created. Onboarding has started.");
        created = true;
        m.close();
        CRM.go("/crm/customer-mgt/customers/" + customer.cicod);
      }, 700);
    }

    var api = { close: function () { m.close(); }, modal: m };
    current = api;
    return api;
  }

  CRM.addCustomerModal = { open: open };
})();
