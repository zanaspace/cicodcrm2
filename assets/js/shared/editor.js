/*
 * Port of src/app/crm/catalogue/components/editor.tsx — form building blocks shared by the plan, bundle,
 * policy and campaign editors and the settings screens. Every function returns an HTML string;
 * interactive parts are wired with data-* attributes (see each function).
 * Load after core.js:  <script src="../assets/js/shared/editor.js"></script>
 */
(function () {
  "use strict";
  var CRM = window.CRM, cn = CRM.cn, esc = CRM.esc, icon = CRM.icon, ui = CRM.ui;
  var K = CRM.lib("mock/catalogue"), ST = CRM.lib("mock/settings"), fmt = CRM.fmt;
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

  function pmDraft(container) {
    var blank = { coverageKind: "", coverageName: "", currency: "", asDefault: false, monthlyPrice: "", annualPrice: "" };
    if (!container) return blank;
    if (!container.__pmDraft) container.__pmDraft = blank;
    return container.__pmDraft;
  }
  function pmField(label, value) {
    return '<div><div class="text-[0.75rem] font-bold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">' + label + '</div><div class="text-[0.92rem] font-semibold text-[var(--foreground)]">' + value + "</div></div>";
  }
  function pmCurrencyOptions() {
    var enabled = ST.currenciesStore.get().filter(function (c) { return c.enabled; }).map(function (c) { return c.code; });
    return K.CURRENCIES.filter(function (c) { return enabled.indexOf(c) >= 0; });
  }
  function pmContinents() {
    var all = ST.countriesStore.get().map(function (c) { return c.continent; });
    return all.filter(function (c, i) { return all.indexOf(c) === i; }).sort();
  }

  function groupPricingRows(prices) {
    var groups = [];
    var map = {};
    prices.forEach(function (row, idx) {
      var cKind = (row.coverage && row.coverage.kind) || "COUNTRY";
      var cName = (row.coverage && row.coverage.name) || "Global";
      var curr = row.currency || "USD";
      var key = cKind + "::" + cName + "::" + curr;
      if (!map[key]) {
        map[key] = {
          key: key,
          coverage: row.coverage,
          currency: curr,
          isDefault: !!row.isDefault,
          monthly: null,
          annually: null,
          rowIndices: []
        };
        groups.push(map[key]);
      }
      if (row.isDefault) map[key].isDefault = true;
      map[key].rowIndices.push(idx);
      if (row.period === "MONTHLY") map[key].monthly = row;
      else if (row.period === "ANNUALLY") map[key].annually = row;
    });
    return groups;
  }

  /**
   * <PricingMatrix prices model container>.
   * Groups saved pricing options by Region/Country and Currency into a single card per region,
   * displaying both Monthly and Yearly/Annually prices together.
   * In the draft form, allows configuring Monthly and Yearly prices simultaneously.
   */
  E.pricingMatrix = function (prices, model, container) {
    var draft = pmDraft(container);
    var h = '<div class="flex flex-col gap-4">';
    if (prices.length === 0) {
      h += '<p class="text-[0.85rem] text-[var(--muted-foreground)] m-0">No pricing options yet — add one below.</p>';
    } else {
      var groups = groupPricingRows(prices);
      h += '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-2">' + groups.map(function (grp) {
        var sym = fmt.CURRENCY_SYMBOL[grp.currency] || grp.currency;
        var unit = esc(K.unitLabel(model) || "flat");
        var coverageLabel = grp.coverage && grp.coverage.kind === "CONTINENT" ? "Continent" : "Country";
        var coverageVal = esc((grp.coverage && grp.coverage.name) || "—");

        var monthlyVal = grp.monthly
          ? sym + Number(grp.monthly.amount).toLocaleString()
          : '<span class="text-[var(--muted-foreground)] text-[0.82rem] font-normal italic">Not configured</span>';

        var annualVal = grp.annually
          ? sym + Number(grp.annually.amount).toLocaleString()
          : '<span class="text-[var(--muted-foreground)] text-[0.82rem] font-normal italic">Not configured</span>';

        return '<div class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-3">' +
          '<div class="flex items-start justify-between gap-2">' +
            '<div class="min-w-0 flex-1">' +
              '<div class="text-[0.7rem] font-bold text-[var(--muted-foreground)] uppercase tracking-wider">' + coverageLabel + '</div>' +
              '<div class="font-heading font-bold text-[1rem] text-[var(--foreground)] truncate mt-0.5" title="' + coverageVal + '">' + coverageVal + '</div>' +
            '</div>' +
            '<div class="flex flex-col items-end gap-1 shrink-0">' +
              '<span class="inline-flex items-center px-2 py-0.5 rounded text-[0.75rem] font-bold bg-[var(--accent)] text-[var(--accent-foreground)] border border-[var(--border)]">' + sym + ' ' + grp.currency + '</span>' +
              (grp.isDefault ? '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--success)]/15 text-[var(--success)] text-[0.68rem] font-bold">' + icon("Check", "w-3 h-3") + " Default</span>" : "") +
            '</div>' +
          '</div>' +
          '<div class="rounded-lg bg-[var(--background)]/70 border border-[var(--border)]/70 p-2.5 flex flex-col gap-2">' +
            '<div class="flex items-baseline justify-between gap-2">' +
              '<span class="text-[0.7rem] font-bold text-[var(--muted-foreground)] uppercase tracking-wider">Monthly <span class="normal-case font-normal text-[0.68rem]">(' + unit + ')</span></span>' +
              '<span class="font-bold text-[0.92rem] text-[var(--foreground)]">' + monthlyVal + '</span>' +
            '</div>' +
            '<div class="h-px bg-[var(--border)]/50"></div>' +
            '<div class="flex items-baseline justify-between gap-2">' +
              '<span class="text-[0.7rem] font-bold text-[var(--muted-foreground)] uppercase tracking-wider">Annually <span class="normal-case font-normal text-[0.68rem]">(' + unit + ')</span></span>' +
              '<span class="font-bold text-[0.92rem] text-[var(--foreground)]">' + annualVal + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="flex items-center justify-between pt-1 border-t border-[var(--border)]/40 mt-auto">' +
            '<button type="button" data-pm-remove-group="' + esc(grp.key) + '" class="text-[0.78rem] font-semibold text-[var(--destructive)] hover:underline inline-flex items-center gap-1">' +
              icon("Trash2", "w-3.5 h-3.5") + ' Remove' +
            '</button>' +
          '</div>' +
        '</div>';
      }).join("") + "</div>";
    }

    var coverageNameOptions = draft.coverageKind === "CONTINENT" ? pmContinents() : ST.countriesStore.get().map(function (c) { return c.name; });

    h += '<div class="rounded-xl border-2 border-dashed border-[var(--border)] p-5 flex flex-col gap-4 bg-[var(--card)]/40">' +
      '<div class="text-[0.88rem] font-bold text-[var(--foreground)]">Add Regional Pricing</div>' +
      '<div class="' + cn("grid gap-4", draft.coverageKind ? "sm:grid-cols-3" : "sm:grid-cols-1") + '">' +
        '<label class="flex flex-col gap-1.5"><span class="text-[0.85rem] font-bold">Select Coverage<span class="text-[var(--destructive)]"> *</span></span>' +
          ui.select({ options: ["Select Coverage", "Continent", "Country"], value: draft.coverageKind ? (draft.coverageKind === "CONTINENT" ? "Continent" : "Country") : "Select Coverage", attrs: "data-pm-coverage-kind" }) +
        "</label>" +
        (draft.coverageKind ? '<label class="flex flex-col gap-1.5"><span class="text-[0.85rem] font-bold">' + (draft.coverageKind === "CONTINENT" ? "Continent" : "Country") + '<span class="text-[var(--destructive)]"> *</span></span>' +
          ui.select({ options: ["Select " + (draft.coverageKind === "CONTINENT" ? "Continent" : "Country")].concat(coverageNameOptions), value: draft.coverageName || "Select " + (draft.coverageKind === "CONTINENT" ? "Continent" : "Country"), attrs: "data-pm-coverage-name" }) +
          "</label>" : "") +
        (draft.coverageKind ? '<label class="flex flex-col gap-1.5"><span class="text-[0.85rem] font-bold">Currency<span class="text-[var(--destructive)]"> *</span></span>' +
          ui.select({ options: ["Select Currency"].concat(pmCurrencyOptions()), value: draft.currency || "Select Currency", attrs: "data-pm-currency" }) +
          "</label>" : "") +
      "</div>" +
      '<label class="flex items-center gap-2 text-[0.85rem] font-semibold"><input type="checkbox" data-pm-default' + (draft.asDefault ? " checked" : "") + ' class="w-4 h-4 accent-[var(--primary)]" /> Set as Default (fallback for visitors outside defined regions)</label>' +
      '<div class="pt-3 border-t border-[var(--border)]">' +
        '<div class="text-[0.85rem] font-bold text-[var(--foreground)] mb-1">Configure Pricing for Region</div>' +
        '<p class="text-[0.75rem] text-[var(--muted-foreground)] m-0 mb-3">Add Monthly and/or Annually price at the same time. Leave unfilled if that frequency is not offered.</p>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">' +
          '<label class="flex flex-col gap-1.5">' +
            '<span class="text-[0.82rem] font-bold">Monthly Price (' + esc(K.unitLabel(model) || "flat") + ')</span>' +
            '<input inputmode="decimal" data-pm-monthly-price data-keep="pm-monthly-price" value="' + esc(draft.monthlyPrice || "") + '" placeholder="e.g. 1000" class="' + E.inputClass + '" />' +
          '</label>' +
          '<label class="flex flex-col gap-1.5">' +
            '<span class="text-[0.82rem] font-bold flex items-center justify-between">' +
              '<span>Annually / Yearly Price (' + esc(K.unitLabel(model) || "flat") + ')</span>' +
              '<button type="button" data-pm-calc-annual class="text-[0.75rem] font-semibold text-[var(--primary)] hover:underline" title="Auto-calculate at 10x monthly">🪄 10× Monthly (2 mos free)</button>' +
            '</span>' +
            '<input inputmode="decimal" data-pm-annual-price data-keep="pm-annual-price" value="' + esc(draft.annualPrice || "") + '" placeholder="e.g. 10000" class="' + E.inputClass + '" />' +
          '</label>' +
        '</div>' +
      '</div>' +
      (function () {
        var hasAtLeastOnePrice = String(draft.monthlyPrice || "").trim() !== "" || String(draft.annualPrice || "").trim() !== "";
        var canCommit = draft.coverageKind && draft.coverageName && draft.currency && hasAtLeastOnePrice;
        return '<button type="button" data-pm-commit' + (canCommit ? "" : " disabled") + ' class="self-start h-10 px-6 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-[0.85rem] font-bold disabled:opacity-50 disabled:cursor-not-allowed">+ Add Pricing Option</button>';
      })() +
    "</div>";

    h += '<button type="button" data-fill-annual class="self-start inline-flex items-center gap-2 text-[0.85rem] font-semibold text-[var(--primary)] hover:text-[var(--accent-foreground)]">' + icon("Wand2", "w-4 h-4") + " Fill empty annual prices at 10× monthly (2 months free)</button></div>";
    return h;
  };

  /** Handles coverage/pricing controls, card removal and the "fill annual" button; setPrices(next) should re-render. */
  E.bindPricingMatrix = function (container, getPrices, setPrices) {
    function draft() { return pmDraft(container); }

    function updateCommitState() {
      var d = draft();
      var hasPrice = String(d.monthlyPrice || "").trim() !== "" || String(d.annualPrice || "").trim() !== "";
      var canCommit = d.coverageKind && d.coverageName && d.currency && hasPrice;
      var btn = container.querySelector("[data-pm-commit]");
      if (btn) {
        if (canCommit) btn.removeAttribute("disabled");
        else btn.setAttribute("disabled", "disabled");
      }
    }

    container.addEventListener("input", function (e) {
      if (e.target.closest("[data-pm-monthly-price]")) {
        draft().monthlyPrice = e.target.value;
        updateCommitState();
      } else if (e.target.closest("[data-pm-annual-price]")) {
        draft().annualPrice = e.target.value;
        updateCommitState();
      }
    });
    container.addEventListener("change", function (e) {
      if (e.target.closest("[data-pm-default]")) { draft().asDefault = e.target.checked; }
    });
    container.addEventListener("crm:select", function (e) {
      if (e.target.closest("[data-pm-coverage-kind]")) {
        var d = draft();
        d.coverageKind = e.detail.value === "Continent" ? "CONTINENT" : e.detail.value === "Country" ? "COUNTRY" : "";
        d.coverageName = "";
        setPrices(getPrices());
      } else if (e.target.closest("[data-pm-coverage-name]")) {
        draft().coverageName = e.detail.value.indexOf("Select ") === 0 ? "" : e.detail.value;
        setPrices(getPrices());
      } else if (e.target.closest("[data-pm-currency]")) {
        draft().currency = e.detail.value === "Select Currency" ? "" : e.detail.value;
        setPrices(getPrices());
      }
    });
    container.addEventListener("click", function (e) {
      var t;
      if (e.target.closest("[data-pm-calc-annual]")) {
        var d = draft();
        var mVal = Number(String(d.monthlyPrice || "").replace(/,/g, ""));
        if (!isNaN(mVal) && mVal > 0) {
          d.annualPrice = String(mVal * 10);
          var annualInput = container.querySelector("[data-pm-annual-price]");
          if (annualInput) annualInput.value = d.annualPrice;
          updateCommitState();
        }
        return;
      }
      if ((t = e.target.closest("[data-pm-remove-group]"))) {
        var key = t.getAttribute("data-pm-remove-group");
        var next = getPrices().filter(function (row) {
          var cKind = (row.coverage && row.coverage.kind) || "COUNTRY";
          var cName = (row.coverage && row.coverage.name) || "Global";
          var curr = row.currency || "USD";
          return (cKind + "::" + cName + "::" + curr) !== key;
        });
        setPrices(next);
        return;
      }
      if ((t = e.target.closest("[data-pm-remove-row]"))) {
        var nextOld = getPrices().slice();
        nextOld.splice(+t.getAttribute("data-pm-remove-row"), 1);
        setPrices(nextOld);
        return;
      }
      if (e.target.closest("[data-pm-commit]")) {
        var d3 = draft();
        if (!d3.coverageKind || !d3.coverageName || !d3.currency) return;
        var mText = String(d3.monthlyPrice || "").trim();
        var aText = String(d3.annualPrice || "").trim();
        if (!mText && !aText) return;

        var mAmount = mText ? Math.max(0, Number(mText.replace(/,/g, ""))) : null;
        var aAmount = aText ? Math.max(0, Number(aText.replace(/,/g, ""))) : null;
        if ((mAmount === null || isNaN(mAmount)) && (aAmount === null || isNaN(aAmount))) return;

        // Remove any prior rows matching this coverage and currency
        var next3 = getPrices().filter(function (x) {
          var cMatch = x.coverage && x.coverage.kind === d3.coverageKind && x.coverage.name === d3.coverageName;
          var currMatch = x.currency === d3.currency;
          return !(cMatch && currMatch);
        });

        if (d3.asDefault) {
          next3 = next3.map(function (x) { return Object.assign({}, x, { isDefault: false }); });
        }

        if (mAmount !== null && !isNaN(mAmount)) {
          next3.push({
            currency: d3.currency,
            period: "MONTHLY",
            amount: mAmount,
            coverage: { kind: d3.coverageKind, name: d3.coverageName },
            isDefault: d3.asDefault
          });
        }
        if (aAmount !== null && !isNaN(aAmount)) {
          next3.push({
            currency: d3.currency,
            period: "ANNUALLY",
            amount: aAmount,
            coverage: { kind: d3.coverageKind, name: d3.coverageName },
            isDefault: d3.asDefault
          });
        }

        container.__pmDraft = { coverageKind: "", coverageName: "", currency: "", asDefault: false, monthlyPrice: "", annualPrice: "" };
        setPrices(next3);
        return;
      }
      if (e.target.closest("[data-fill-annual]")) {
        var prices = getPrices(), nextAnnual = prices.slice();
        prices.forEach(function (row) {
          if (row.period === "MONTHLY") {
            var hasAnnual = prices.some(function (p) {
              var cMatch = (!row.coverage && !p.coverage) || (row.coverage && p.coverage && row.coverage.kind === p.coverage.kind && row.coverage.name === p.coverage.name);
              return p.currency === row.currency && p.period === "ANNUALLY" && cMatch;
            });
            if (!hasAnnual) {
              nextAnnual.push({ currency: row.currency, period: "ANNUALLY", amount: row.amount * 10, coverage: row.coverage, isDefault: row.isDefault });
            }
          }
        });
        setPrices(nextAnnual);
        return;
      }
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
