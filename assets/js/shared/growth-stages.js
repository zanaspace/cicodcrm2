/*
 * Port of src/app/crm/growth/components/stages.tsx — StageBadge, MoveStageModal and ManageStagesDrawer,
 * shared by Leads, Lead, Partner and Subscribers.
 * Load after core.js:  <script src="../assets/js/shared/growth-stages.js"></script>
 *
 *   CRM.growthStages.stageBadge(stageId, suffix)                      -> HTML (<StageBadge>)
 *   CRM.growthStages.openMoveStage({ lead, onClose, onConvert, onLose }) -> modal (<MoveStageModal lead>)
 *   CRM.growthStages.openManageStages({ onClose })                     -> drawer (<ManageStagesDrawer>)
 */
(function () {
  "use strict";
  var CRM = window.CRM, cn = CRM.cn, esc = CRM.esc, html = CRM.html, ui = CRM.ui;
  var G = CRM.lib("mock/growth"), F = CRM.lib("format");
  var S = (CRM.growthStages = {});

  var DOT = (S.DOT = {
    info: "bg-[var(--info)]",
    warning: "bg-[var(--warning)]",
    success: "bg-[var(--success)]",
    secondary: "bg-[var(--secondary)] border border-[var(--border)]",
    muted: "bg-[var(--muted-foreground)]",
    destructive: "bg-[var(--destructive)]",
  });

  var plural = (S.plural = function (n, word) { return n + " " + word + (n === 1 ? "" : "s"); });

  /** <StageBadge stage suffix>: stage badge in the stage's own colour. */
  S.stageBadge = function (stage, suffix) {
    var s = G.stageById(stage);
    return ui.badge('<span aria-hidden="true" class="w-1.5 h-1.5 rounded-full bg-current"></span>' + esc((s ? s.label : "Removed stage") + (suffix ? " · " + suffix : "")),
      s ? s.tone : "muted", "gap-1.5 whitespace-nowrap");
  };

  /* ---------------- Change stage ---------------- */

  /**
   * <MoveStageModal lead onClose onConvert onLose>. Pick any open stage for a lead. Won and Lost are not plain
   * moves: they go through Convert to customer and Mark as lost, which are offered here as shortcuts.
   */
  S.openMoveStage = function (o) {
    var lead = o.lead;
    var to = null, note = "";
    var stages = function () { return G.stagesStore.get(); };
    var target = function () { return stages().find(function (s) { return s.id === to; }); };

    var body = function () {
      var h = '<div class="flex flex-col gap-5"><div role="radiogroup" aria-label="Stage" class="flex flex-col gap-2">' +
        stages().map(function (s, i) {
          var current = s.id === lead.stage, chosen = s.id === to;
          return '<button type="button" role="radio" data-move-to="' + esc(s.id) + '" aria-checked="' + chosen + '"' + (current ? " disabled" : "") +
            ' class="' + cn("flex items-center gap-3 px-4 py-3 rounded-lg border-[1.5px] text-left transition-colors",
              chosen ? "border-[var(--primary)] bg-[var(--accent)]" : "border-[var(--border)] hover:border-[var(--primary)]/50",
              current && "opacity-60 cursor-default hover:border-[var(--border)]") + '">' +
            '<span class="w-6 text-[0.8rem] font-bold text-[var(--muted-foreground)]">' + (i + 1) + "</span>" +
            '<span aria-hidden="true" class="' + cn("w-2.5 h-2.5 rounded-full", DOT[s.tone]) + '"></span>' +
            '<span class="font-heading font-semibold text-[0.9rem] flex-1">' + esc(s.label) + "</span>" +
            (current ? '<span class="text-[0.75rem] font-semibold text-[var(--muted-foreground)]">Current stage</span>' : chosen ? CRM.icon("Check", "w-4 h-4 text-[var(--primary)]") : "") +
            "</button>";
        }).join("") + "</div>" +
        '<label class="flex flex-col gap-1.5"><span class="text-[0.85rem] font-bold">Note <span class="font-normal text-[var(--muted-foreground)]">(optional)</span></span>' +
        '<textarea id="move-stage-note" rows="2" placeholder="Why it moved, e.g. demo booked for Friday" class="w-full p-3 rounded-md border-[1.5px] border-[var(--input)] bg-[var(--background)] text-[0.9rem] focus:outline-none focus:border-[var(--ring)] resize-none">' + esc(note) + "</textarea></label>";
      if (o.onConvert || o.onLose) {
        h += '<div class="flex items-center gap-2 flex-wrap text-[0.82rem] text-[var(--muted-foreground)] border-t border-[var(--border)] pt-4"><span>Closing it instead?</span>' +
          (o.onConvert ? '<button type="button" data-move-convert class="font-semibold text-[var(--success)] flex items-center gap-1">' + CRM.icon("PartyPopper", "w-3.5 h-3.5") + " Convert to customer (Won)</button>" : "") +
          (o.onLose ? '<button type="button" data-move-lose class="font-semibold text-[var(--destructive)] flex items-center gap-1">' + CRM.icon("XCircle", "w-3.5 h-3.5") + " Mark as lost</button>" : "") + "</div>";
      }
      return h + "</div>";
    };
    var footer = function () {
      var t = target();
      return '<button type="button" data-cancel class="' + ui.btnClass("outline") + '">Cancel</button>' +
        '<button type="button" data-submit class="' + ui.btnClass() + '"' + (t ? "" : " disabled") + ">" + esc(t ? "Move to " + t.label : "Choose a stage") + "</button>";
    };

    var m = ui.modal({ title: "Change stage: " + (lead.company || ""), body: body(), footer: footer(), onClose: function () { if (o.onClose) o.onClose(); } });
    var paint = function () { m.setBody(body()); m.setFooter(footer()); };
    m.body.addEventListener("input", function (e) { if (e.target.id === "move-stage-note") note = e.target.value; });
    m.body.addEventListener("click", function (e) {
      var b;
      if ((b = e.target.closest("[data-move-to]"))) { to = b.getAttribute("data-move-to"); paint(); return; }
      if (e.target.closest("[data-move-convert]")) { m.close(); o.onConvert(); return; }
      if (e.target.closest("[data-move-lose]")) { m.close(); o.onLose(); }
    });
    m.footer.addEventListener("click", function (e) {
      if (e.target.closest("[data-cancel]")) { m.close(); return; }
      if (e.target.closest("[data-submit]")) {
        var t = target();
        if (!t) return;
        G.moveLead(lead.id, t.id, note);
        CRM.toast.success(lead.company + " moved to " + t.label);
        m.close();
      }
    });
    return m;
  };

  /* ---------------- Manage stages ---------------- */

  function iconBtn(label, iconName, attrs, disabled, danger) {
    return '<button type="button" aria-label="' + esc(label) + '" title="' + esc(label) + '" ' + attrs + (disabled ? " disabled" : "") +
      ' class="' + cn("w-9 h-9 shrink-0 rounded-md border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] disabled:opacity-35 disabled:cursor-not-allowed",
        danger ? "hover:text-[var(--destructive)] hover:border-[var(--destructive)]" : "hover:text-[var(--foreground)] hover:border-[var(--foreground)]/40") + '">' + CRM.icon(iconName, "w-4 h-4") + "</button>";
  }

  /** <ManageStagesDrawer onClose>: each opening starts from the saved stages. */
  S.openManageStages = function (o) {
    o = o || {};
    var saved = G.stagesStore.get();
    var list = saved.map(function (s) { return Object.assign({}, s); });
    var moves = {}, removing = null, newName = "", addError = "";
    var leads = function () { return G.leadsStore.get(); };

    var errors = function () { return G.stageErrors(list); };
    var removed = function () { return saved.filter(function (s) { return !list.some(function (x) { return x.id === s.id; }); }); };
    var changed = function () { return JSON.stringify(list) !== JSON.stringify(saved); };
    var countIn = function (id) { return leads().filter(function (l) { return l.stage === id || moves[l.stage] === id; }).length; };
    var find = function (id) { return list.find(function (x) { return x.id === id; }); };

    var body = function () {
      var errs = errors();
      var h = '<ol class="flex flex-col gap-3 m-0 p-0 list-none" aria-label="Open stages">';
      list.forEach(function (s, i) {
        var n = countIn(s.id);
        var confirming = removing && removing.id === s.id;
        h += '<li class="' + cn("rounded-xl border-[1.5px] bg-[var(--card)] p-4 flex flex-col gap-3", confirming ? "border-[var(--destructive)]" : errs[s.id] ? "border-[var(--destructive)]/60" : "border-[var(--border)]") + '">' +
          '<div class="flex items-center gap-2"><span class="w-6 text-center text-[0.8rem] font-bold text-[var(--muted-foreground)]">' + (i + 1) + "</span>" +
          '<input aria-label="Stage ' + (i + 1) + ' name" data-stage-name="' + esc(s.id) + '" data-keep="stage-name-' + esc(s.id) + '" value="' + esc(s.label) + '" class="flex-1 min-w-0 h-10 px-3 rounded-md border-[1.5px] border-[var(--input)] bg-[var(--background)] text-[0.92rem] font-semibold focus:outline-none focus:border-[var(--ring)]" />' +
          iconBtn("Move " + s.label + " up", "ArrowUp", 'data-stage-up="' + i + '"', i === 0) +
          iconBtn("Move " + s.label + " down", "ArrowDown", 'data-stage-down="' + i + '"', i === list.length - 1) +
          iconBtn("Remove " + s.label, "Trash2", 'data-stage-remove="' + esc(s.id) + '"', list.length === 1 || confirming, true) + "</div>" +
          (errs[s.id] ? '<p class="m-0 ml-8 text-[0.78rem] text-[var(--destructive)]">' + esc(errs[s.id]) + "</p>" : "") +
          '<div class="flex items-center justify-between gap-3 ml-8"><div role="radiogroup" aria-label="' + esc(s.label) + ' colour" class="flex items-center gap-1.5">' +
          G.STAGE_TONES.map(function (t) {
            return '<button type="button" role="radio" data-stage-tone="' + esc(s.id) + '" data-tone="' + t.tone + '" aria-checked="' + (s.tone === t.tone) + '" aria-label="' + esc(t.name) + '" title="' + esc(t.name) + '" class="' +
              cn("w-5 h-5 rounded-full flex items-center justify-center ring-offset-2 ring-offset-[var(--card)]", DOT[t.tone], s.tone === t.tone && "ring-2 ring-[var(--ring)]") + '"></button>';
          }).join("") + "</div>" +
          '<span class="text-[0.78rem] text-[var(--muted-foreground)]">' + plural(n, "lead") + "</span></div>";
        if (confirming) {
          var toStage = find(removing.to);
          h += '<div class="ml-8 rounded-lg bg-[rgba(239,68,68,.06)] p-3 flex flex-col gap-2.5">' +
            '<p class="m-0 text-[0.85rem]"><b>' + n + " lead" + (n === 1 ? " is" : "s are") + " in " + esc(s.label) + ".</b> Choose where they go before the stage is removed.</p>" +
            '<div class="flex items-center gap-2 flex-wrap"><span class="text-[0.82rem] font-semibold">Move them to</span>' +
            ui.select({ ariaLabel: "Move leads to", cls: "w-[180px] h-9", options: list.filter(function (x) { return x.id !== s.id; }).map(function (x) { return x.label; }), value: toStage ? toStage.label : "", attrs: "data-remove-to" }) + "</div>" +
            '<div class="flex gap-2"><button type="button" data-remove-confirm class="' + ui.btnClass("destructive", "sm") + '">Remove stage</button>' +
            '<button type="button" data-remove-keep class="' + ui.btnClass("outline", "sm") + '">Keep it</button></div></div>';
        }
        h += "</li>";
      });
      h += "</ol>";

      var full = list.length >= G.MAX_STAGES;
      h += '<div class="mt-4 rounded-xl border-[1.5px] border-dashed border-[var(--border)] p-4">' +
        '<label for="new-stage" class="text-[0.85rem] font-bold block mb-1.5">Add a stage</label><div class="flex gap-2">' +
        '<input id="new-stage" value="' + esc(newName) + '"' + (full ? " disabled" : "") + ' placeholder="' + (full ? "Up to " + G.MAX_STAGES + " stages" : "e.g. Demo booked") + '" class="flex-1 min-w-0 h-10 px-3 rounded-md border-[1.5px] border-[var(--input)] bg-[var(--background)] text-[0.92rem] focus:outline-none focus:border-[var(--ring)] disabled:opacity-60" />' +
        '<button type="button" data-stage-add class="' + ui.btnClass("outline") + '"' + (!newName.trim() || full ? " disabled" : "") + ">" + CRM.icon("Plus", "w-4 h-4 mr-1.5") + " Add</button></div>" +
        (addError ? '<p class="m-0 mt-1.5 text-[0.78rem] text-[var(--destructive)]">' + esc(addError) + "</p>" : "") +
        '<p class="m-0 mt-1.5 text-[0.78rem] text-[var(--muted-foreground)]">New stages go to the end. Use the arrows to place them.</p></div>';

      h += '<div class="mt-6"><div class="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-2">Fixed stages</div>' +
        [{ s: G.WON_STAGE, why: "Reached by converting the lead into a customer." }, { s: G.LOST_STAGE, why: "Reached with Mark as lost, which records a reason." }].map(function (x) {
          return '<div class="flex items-center gap-3 px-4 py-3 rounded-lg bg-[var(--background)] border border-[var(--border)] mb-2">' + CRM.icon("Lock", "w-4 h-4 text-[var(--muted-foreground)] shrink-0") +
            '<span aria-hidden="true" class="' + cn("w-2.5 h-2.5 rounded-full", DOT[x.s.tone]) + '"></span>' +
            '<div class="flex-1"><div class="font-heading font-semibold text-[0.9rem]">' + esc(x.s.label) + '</div><div class="text-[0.78rem] text-[var(--muted-foreground)]">' + esc(x.why) + "</div></div>" +
            '<span class="text-[0.78rem] text-[var(--muted-foreground)]">' + plural(leads().filter(function (l) { return l.stage === x.s.id; }).length, "lead") + "</span></div>";
        }).join("") + "</div>";

      var rm = removed();
      if (rm.length) {
        h += '<p class="mt-4 mb-0 text-[0.82rem] text-[var(--muted-foreground)] flex items-start gap-1.5">' + CRM.icon("ArrowRight", "w-4 h-4 shrink-0 mt-0.5") +
          "On save: " + esc(rm.map(function (s) { var t = moves[s.id] ? find(moves[s.id]) : null; return s.label + " is removed" + (moves[s.id] ? " and its leads move to " + (t ? t.label : "") : ""); }).join("; ")) + ".</p>";
      }
      return h;
    };
    var footer = function () {
      return '<button type="button" data-cancel class="' + ui.btnClass("outline") + '">Cancel</button>' +
        '<button type="button" data-save class="' + ui.btnClass() + '"' + (!changed() || Object.keys(errors()).length > 0 || removing ? " disabled" : "") + ">Save changes</button>";
    };

    var d = ui.drawer({
      title: "Pipeline stages",
      subtitle: "Leads move through these stages from left to right. Changes apply to everyone's pipeline.",
      body: body(), footer: footer(), onClose: function () { if (o.onClose) o.onClose(); },
    });
    var paint = function () { d.setBody(body()); d.setFooter(footer()); };

    var patch = function (id, p) { list = list.map(function (s) { return s.id === id ? Object.assign({}, s, p) : s; }); };
    var shift = function (i, dir) { var n = list.slice(), t = n[i]; n[i] = n[i + dir]; n[i + dir] = t; list = n; };
    var remove = function (id, to) {
      list = list.filter(function (s) { return s.id !== id; });
      if (to) {
        var next = {};
        Object.keys(moves).forEach(function (k) { next[k] = moves[k] === id ? to : moves[k]; });
        next[id] = to;
        moves = next;
      }
      removing = null;
    };
    var askRemove = function (s) {
      if (countIn(s.id) === 0) remove(s.id);
      else removing = { id: s.id, to: list.find(function (x) { return x.id !== s.id; }).id };
    };
    var add = function () {
      var name = newName.trim();
      var probe = G.stageErrors(list.concat([{ id: "_new", label: name, tone: "info" }]))["_new"];
      if (probe) { addError = probe; return; }
      list = list.concat([{ id: F.newId("stg"), label: name, tone: G.STAGE_TONES[list.length % G.STAGE_TONES.length].tone }]);
      newName = ""; addError = "";
    };
    var save = function () {
      var rm = removed();
      G.saveStages(list, moves);
      var moved = rm.reduce(function (t, s) { return t + leads().filter(function (l) { return l.stage === s.id; }).length; }, 0);
      CRM.toast.success(moved ? "Stages saved · " + moved + " lead" + (moved === 1 ? "" : "s") + " moved" : "Stages saved");
      d.close();
    };

    d.body.addEventListener("input", function (e) {
      var t = e.target;
      if (t.hasAttribute("data-stage-name")) { patch(t.getAttribute("data-stage-name"), { label: t.value }); paint(); }
      else if (t.id === "new-stage") { newName = t.value; addError = ""; paint(); }
    });
    d.body.addEventListener("keydown", function (e) {
      if (e.target.id === "new-stage" && e.key === "Enter") { e.preventDefault(); add(); paint(); }
    });
    d.body.addEventListener("crm:select", function (e) {
      if (!e.target.hasAttribute("data-remove-to") || !removing) return;
      var x = list.find(function (s) { return s.label === e.detail.value; });
      removing = { id: removing.id, to: x.id };
      paint();
    });
    d.body.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b || b.disabled) return;
      if (b.hasAttribute("data-stage-up")) shift(+b.getAttribute("data-stage-up"), -1);
      else if (b.hasAttribute("data-stage-down")) shift(+b.getAttribute("data-stage-down"), 1);
      else if (b.hasAttribute("data-stage-remove")) askRemove(find(b.getAttribute("data-stage-remove")));
      else if (b.hasAttribute("data-stage-tone")) patch(b.getAttribute("data-stage-tone"), { tone: b.getAttribute("data-tone") });
      else if (b.hasAttribute("data-remove-confirm")) remove(removing.id, removing.to);
      else if (b.hasAttribute("data-remove-keep")) removing = null;
      else if (b.hasAttribute("data-stage-add")) add();
      else return;
      paint();
    });
    d.footer.addEventListener("click", function (e) {
      if (e.target.closest("[data-cancel]")) d.close();
      else if (e.target.closest("[data-save]")) save();
    });
    return d;
  };
})();
