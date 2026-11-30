/*
 * Port of src/app/crm/catalogue/components/editor.tsx — form building blocks shared by the plan, bundle,
 * policy and campaign editors and the settings screens. Every function returns an HTML string;
 * interactive parts are wired with data-* attributes (see each function).
 * Load after core.js:  <script src="../assets/js/shared/editor.js"></script>
 */
(function () {
  "use strict";
  var CRM = window.CRM, cn = CRM.cn, esc = CRM.esc, icon = CRM.icon;
  var K = CRM.lib("mock/catalogue"), fmt = CRM.fmt;
  var E = (CRM.editor = {});

  E.inputClass = "w-full h-10 px-3 rounded-md border-[1.5px] border-[var(--input)] bg-[var(--background)] text-[0.9rem] text-[var(--foreground)] focus:outline-none focus:border-[var(--ring)] disabled:opacity-60";

  /** <Stepper steps current maxReached>. Step buttons carry data-step-go="i". */
  E.stepper = function (steps, current, maxReached) {
    return '<ol class="flex items-center gap-2 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-sm px-5 py-4">' + steps.map(function (label, i) {
      var state = i < current ? "done" : i === current ? "current" : "todo";
      var reachable = i <= maxReached;
      return '<li class="flex items-center gap-2 flex-1 last:flex-none"><button type="button" data-step-go="' + i + '"' + (reachable ? "" : " disabled") + (state === "current" ? ' aria-current="step"' : "") + ' class="flex items-center gap-2.5 disabled:cursor-not-allowed group">' +
        '<span class="' + cn("w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-[0.75rem] font-bold transition-colors",
          state === "done" && "bg-[var(--primary)] text-[var(--primary-foreground)]", state === "current" && "border-2 border-[var(--primary)] text-[var(--primary)]", state === "todo" && "bg-[var(--muted)] text-[var(--muted-foreground)]") + '">' +
        (state === "done" ? icon("Check", "w-4 h-4") : i + 1) + "</span>" +
        '<span class="' + cn("text-[0.85rem] font-heading font-semibold whitespace-nowrap", state === "todo" ? "text-[var(--muted-foreground)]" : "text-[var(--foreground)]", reachable && "group-hover:text-[var(--primary)]") + '">' + esc(label) + "</span></button>" +
        (i < steps.length - 1 ? '<span class="' + cn("h-0.5 flex-1 rounded-full min-w-6", i < current ? "bg-[var(--primary)]" : "bg-[var(--muted)]") + '"></span>' : "") + "</li>";
    }).join("") + "</ol>";
  };

  /** <Card title icon actions className>{body}</Card> — title is text, icon a lucide name, actions/body HTML. */
  E.card = function (title, iconName, actions, body, cls) {
    return '<section class="' + cn("bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-sm", cls) + '">' +
      '<div class="px-6 py-4 border-b border-[var(--border)] bg-[var(--background)] rounded-t-[11px] flex items-center justify-between gap-4">' +
      '<h3 class="text-[0.95rem] font-heading font-bold m-0 flex items-center gap-2">' + (iconName ? icon(iconName, "w-4 h-4 text-[var(--primary)]") : "") + " " + esc(title) + "</h3>" + (actions || "") + "</div>" +
      '<div class="p-6">' + body + "</div></section>";
  };

  /**
   * <Field label required error hint className group>{control}</Field>.
   * o = { label, required, error, hint (HTML), cls, group } ; control is HTML.
   */
  E.field = function (o, control) {
    var tag = o.group ? "div" : "label";
    return "<" + tag + (o.group ? ' role="group" aria-label="' + esc(o.label) + '"' : "") + ' class="' + cn("flex flex-col gap-1.5", o.cls) + '">' +
      '<span class="text-[0.85rem] font-bold text-[var(--foreground)]">' + esc(o.label) + (o.required ? '<span class="text-[var(--destructive)]"> *</span>' : "") + "</span>" +
      control +
      (o.error ? '<span role="alert" class="text-[0.78rem] text-[var(--destructive)]">' + esc(o.error) + "</span>" : o.hint ? '<span class="text-[0.78rem] text-[var(--muted-foreground)]">' + o.hint + "</span>" : "") +
      "</" + tag + ">";
  };

  /** Bare switch markup used by SwitchRow and settings Switch. Only this button toggles. */
  E.switchKnob = function (checked, attrs, extraCls) {
    var isChecked = !!checked;
    return '<button type="button" role="switch" aria-checked="' + isChecked + '" ' + (attrs || "") +
      ' class="relative inline-flex items-center shrink-0 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ' + (extraCls || "") + '"' +
      ' style="width: 44px; height: 24px; min-width: 44px; border: none; padding: 0; border-radius: 9999px; background-color: ' + (isChecked ? '#2563eb' : '#cbd5e1') + '; transition: background-color 0.2s ease;">' +
      '<span class="pointer-events-none inline-block rounded-full bg-white shadow-md"' +
      ' style="width: 20px; height: 20px; position: absolute; top: 2px; left: ' + (isChecked ? '22px' : '2px') + '; border-radius: 9999px; box-shadow: 0 1px 3px rgba(0,0,0,0.25); transition: left 0.2s ease;"></span>' +
      '</button>';
  };

  /**
   * <SwitchRow title description checked>. Card is a static container; only the switch knob button toggles.
   */
  E.switchRow = function (key, title, description, checked) {
    var isChecked = !!checked;
    return '<div class="flex items-center justify-between gap-6 p-4 rounded-xl border border-[var(--border)] bg-[var(--card)]">' +
      '<div class="flex-1 min-w-0">' +
        '<div class="font-heading font-bold text-[0.95rem] text-[var(--foreground)]">' + esc(title) + '</div>' +
        '<div class="text-[0.8rem] text-[var(--muted-foreground)] mt-0.5">' + esc(description) + '</div>' +
      '</div>' +
      E.switchKnob(isChecked, 'data-switch-knob="' + esc(key) + '" aria-label="' + esc(title) + '"') + 
    '</div>';
  };

  /** <BillingModelPicker value disabled>. Options carry data-billing-model="PER_USER|PER_TRANSACTION|PERIODIC". */
  E.billingModelPicker = function (value, disabled) {
    var hints = { PER_USER: "Price × number of users", PER_TRANSACTION: "Charged on each transaction", PERIODIC: "One flat fee per period" };
    return '<div role="radiogroup" class="grid grid-cols-3 gap-3">' + Object.keys(K.BILLING_MODEL_LABEL).map(function (m) {
      return '<button type="button" role="radio" data-billing-model="' + m + '" aria-checked="' + (value === m) + '"' + (disabled ? " disabled" : "") +
        ' class="' + cn("text-left p-4 rounded-xl border-[1.5px] transition-colors disabled:opacity-60", value === m ? "border-[var(--primary)] bg-[var(--accent)]" : "border-[var(--border)] hover:border-[var(--primary)]/50") + '">' +
        '<div class="font-heading font-bold text-[0.9rem]">' + esc(K.BILLING_MODEL_LABEL[m]) + '</div><div class="text-[0.78rem] text-[var(--muted-foreground)] mt-0.5">' + hints[m] + "</div></button>";
    }).join("") + "</div>";
  };

  var amountOf = (E.amountOf = function (prices, c, p) {
    for (var i = 0; i < prices.length; i++) if (prices[i].currency === c && prices[i].period === p) return prices[i].amount;
    return undefined;
  });

  /** <PricingMatrix prices model>. Wire it with E.bindPricingMatrix(container, getPrices, setPrices). */
  E.pricingMatrix = function (prices, model) {
    var th = "h-11 px-4 text-left font-heading text-[0.75rem] font-semibold text-[var(--muted-foreground)] uppercase tracking-wider";
    var h = '<div class="flex flex-col gap-4"><div class="overflow-hidden rounded-lg border border-[var(--border)]"><table class="w-full text-[0.9rem]"><thead class="bg-[var(--background)]"><tr><th class="' + th + '">Currency</th>' +
      K.PERIODS.map(function (p) { return '<th class="' + th + '">' + esc(K.PERIOD_LABEL[p]) + ' <span class="normal-case font-normal">(' + esc(K.unitLabel(model) || "flat") + "/" + (p === "MONTHLY" ? "mo" : "yr") + ")</span></th>"; }).join("") +
      "</tr></thead><tbody>";
    K.CURRENCIES.forEach(function (c) {
      var row = K.PERIODS.map(function (p) { return amountOf(prices, c, p); });
      var partial = row.some(function (v) { return v; }) && row.some(function (v) { return !v; });
      h += '<tr class="border-t border-[var(--border)]"><td class="px-4 py-3 font-semibold whitespace-nowrap">' + c + (c === "NGN" ? '<span class="text-[var(--destructive)]"> *</span>' : "") +
        (partial ? icon("AlertTriangle", "inline w-3.5 h-3.5 ml-2 text-[var(--warning)]", { "aria-label": "Missing one period", "aria-hidden": "false" }) : "") + "</td>";
      K.PERIODS.forEach(function (p, i) {
        h += '<td class="px-4 py-2"><div class="' + cn("flex items-center rounded-md border-[1.5px] bg-[var(--background)] focus-within:border-[var(--ring)]", partial && !row[i] ? "border-[var(--warning)]" : "border-[var(--input)]") + '">' +
          '<span class="pl-3 text-[var(--muted-foreground)]">' + fmt.CURRENCY_SYMBOL[c] + "</span>" +
          '<input inputmode="decimal" data-price="' + c + "|" + p + '" data-keep="price-' + c + "-" + p + '" aria-label="' + c + " " + esc(K.PERIOD_LABEL[p]) + ' price" value="' + (row[i] === undefined ? "" : row[i]) + '" placeholder="Not offered" class="w-full h-9 px-2 bg-transparent font-mono text-[0.9rem] focus:outline-none placeholder:font-sans placeholder:text-[var(--muted-foreground)]/70" /></div></td>';
      });
      h += "</tr>";
    });
    h += '</tbody></table></div><button type="button" data-fill-annual class="self-start inline-flex items-center gap-2 text-[0.85rem] font-semibold text-[var(--primary)] hover:text-[var(--accent-foreground)]">' + icon("Wand2", "w-4 h-4") + " Fill empty annual prices at 10× monthly (2 months free)</button></div>";
    return h;
  };
  /** Handles typing in the matrix and the "fill annual" button; setPrices(next) should re-render. */
  E.bindPricingMatrix = function (container, getPrices, setPrices) {
    container.addEventListener("input", function (e) {
      var el = e.target.closest("[data-price]");
      if (!el) return;
      var cp = el.getAttribute("data-price").split("|"), c = cp[0], p = cp[1], raw = el.value;
      var amount = raw === "" ? undefined : Math.max(0, Number(raw.replace(/,/g, "")));
      var rest = getPrices().filter(function (x) { return !(x.currency === c && x.period === p); });
      setPrices(amount === undefined || isNaN(amount) ? rest : rest.concat([{ currency: c, period: p, amount: amount }]));
    });
    container.addEventListener("click", function (e) {
      if (!e.target.closest("[data-fill-annual]")) return;
      var prices = getPrices(), next = prices.slice();
      K.CURRENCIES.forEach(function (c) {
        var m = amountOf(prices, c, "MONTHLY");
        if (m && !amountOf(prices, c, "ANNUALLY")) next.push({ currency: c, period: "ANNUALLY", amount: m * 10 });
      });
      setPrices(next);
    });
  };

  /** <OfferPreview eyebrow name prices model features trialDays recommended currency> */
  E.offerPreview = function (o) {
    var currency = o.currency || "NGN";
    var monthly = amountOf(o.prices, currency, "MONTHLY"), annual = amountOf(o.prices, currency, "ANNUALLY");
    var saving = monthly && annual ? Math.round((1 - annual / (monthly * 12)) * 100) : 0;
    var unit = K.unitLabel(o.model);
    return '<div class="' + cn("rounded-2xl border-[1.5px] p-6 bg-[var(--card)] relative", o.recommended ? "border-[var(--primary)] shadow-[0_8px_24px_rgba(242,169,59,0.18)]" : "border-[var(--border)]") + '">' +
      (o.recommended ? '<span class="absolute -top-3 left-6 px-3 py-0.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-[0.7rem] font-bold uppercase tracking-wide">Recommended</span>' : "") +
      '<div class="text-[0.75rem] font-bold text-[var(--muted-foreground)] uppercase tracking-wider">' + esc(o.eyebrow) + "</div>" +
      '<div class="font-heading font-extrabold text-[1.3rem] mt-1">' + esc(o.name || "Plan name") + "</div>" +
      '<div class="mt-4 flex items-baseline gap-1"><span class="font-heading font-extrabold text-[1.8rem]">' + (monthly ? esc(fmt.formatMoney(monthly, currency)) : "—") + '</span><span class="text-[0.85rem] text-[var(--muted-foreground)]">' + esc(unit) + "/month</span></div>" +
      '<div class="text-[0.8rem] text-[var(--muted-foreground)] min-h-5">' + (annual ? "or " + esc(fmt.formatMoney(annual, currency)) + esc(unit) + "/year" + (saving > 0 ? '<span class="text-[var(--success)] font-semibold"> · save ' + saving + "%</span>" : "") : "Monthly billing only") + "</div>" +
      '<ul class="mt-5 flex flex-col gap-2 text-[0.85rem]">' + (o.features.length === 0 ? '<li class="text-[var(--muted-foreground)]">No features selected yet</li>' : "") +
      o.features.map(function (f) { return '<li class="flex gap-2">' + icon("Check", "w-4 h-4 shrink-0 text-[var(--success)]") + esc(f) + "</li>"; }).join("") + "</ul>" +
      '<div class="mt-6 h-10 rounded-full bg-[var(--secondary)] text-[var(--secondary-foreground)] flex items-center justify-center font-heading font-semibold text-[0.9rem]">' + (o.trialDays > 0 ? "Start " + o.trialDays + "-day free trial" : "Subscribe") + "</div></div>";
  };

  /** <Readiness checks=[{ label, ok, warn }]> */
  E.readiness = function (checks) {
    var blocking = checks.filter(function (c) { return !c.ok && !c.warn; }).length;
    return '<div class="bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-sm p-5"><div class="flex items-center justify-between mb-3"><span class="font-heading font-bold text-[0.9rem]">Ready to publish</span>' +
      '<span class="' + cn("text-[0.75rem] font-bold", blocking ? "text-[var(--muted-foreground)]" : "text-[var(--success)]") + '">' + (blocking ? blocking + " to fix" : "All set") + "</span></div>" +
      '<ul class="flex flex-col gap-2 text-[0.85rem]">' + checks.map(function (c) {
        return '<li class="flex items-start gap-2">' + (c.ok ? icon("Check", "w-4 h-4 mt-0.5 shrink-0 text-[var(--success)]") : c.warn ? icon("AlertTriangle", "w-4 h-4 mt-0.5 shrink-0 text-[var(--warning)]") : icon("Circle", "w-4 h-4 mt-0.5 shrink-0 text-[var(--muted-foreground)]")) +
          '<span class="' + (c.ok ? "text-[var(--foreground)]" : "text-[var(--muted-foreground)]") + '">' + esc(c.label) + "</span></li>";
      }).join("") + "</ul></div>";
  };

  /** <PriceSummary prices model> */
  E.priceSummary = function (prices, model) {
    if (!prices.length) return '<span class="text-[var(--muted-foreground)]">No prices yet</span>';
    var out = [];
    K.CURRENCIES.forEach(function (c) {
      K.PERIODS.forEach(function (p) {
        var a = amountOf(prices, c, p);
        if (a) out.push('<span class="px-2.5 py-1 rounded-md bg-[var(--background)] border border-[var(--border)] text-[0.8rem] font-mono">' + esc(fmt.formatMoney(a, c)) + esc(K.unitLabel(model)) + "/" + (p === "MONTHLY" ? "mo" : "yr") + "</span>");
      });
    });
    return '<div class="flex flex-wrap gap-2">' + out.join("") + "</div>";
  };
})();
