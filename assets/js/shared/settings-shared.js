/*
 * Port of src/app/crm/settings/components/shared.tsx — pill tabs, search box, switch, avatar, panel
 * and date helpers used by the Settings screens. Functions return HTML strings.
 * Load after core.js (and shared/editor.js):  <script src="../assets/js/shared/settings-shared.js"></script>
 */
(function () {
  "use strict";
  var CRM = window.CRM, cn = CRM.cn, esc = CRM.esc;
  var S = (CRM.settingsShared = {});

  /**
   * <Tabs tabs value label counts urgent>: pill tabs with counts (same look as Customers and Leads).
   * Each tab button carries data-tab="<id>".
   */
  S.tabs = function (o) {
    var urgent = o.urgent || [];
    return '<div role="tablist" aria-label="' + esc(o.label) + '" class="flex items-center bg-[var(--muted)] p-1.5 rounded-lg w-max max-w-full gap-1 overflow-x-auto">' + o.tabs.map(function (t) {
      var active = t.id === o.value;
      var n = o.counts ? o.counts[t.id] : undefined;
      return '<button type="button" role="tab" data-tab="' + esc(t.id) + '" aria-selected="' + active + '" class="' + cn("px-4 py-2 rounded-md font-heading font-semibold text-[0.85rem] transition-all whitespace-nowrap flex items-center gap-2", active ? "bg-[var(--card)] text-[var(--foreground)] shadow-sm" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]") + '">' +
        esc(t.label) + (n !== undefined ? '<span class="' + cn("min-w-6 px-1.5 py-0.5 rounded-full text-[0.72rem] font-bold", urgent.indexOf(t.id) >= 0 && n > 0 ? "bg-[rgba(245,158,11,.15)] text-[var(--warning)]" : active ? "bg-[var(--accent)] text-[var(--accent-foreground)]" : "bg-[var(--card)]/60") + '">' + n + "</span>" : "") + "</button>";
    }).join("") + "</div>";
  };

  /** <SearchBox id value placeholder label width>: listen for "input" on #id. */
  S.searchBox = function (o) {
    return '<div class="flex flex-col gap-1.5"><label for="' + esc(o.id) + '" class="text-[0.85rem] font-bold">' + esc(o.label || "Global Search") + "</label>" +
      '<div class="' + cn("relative", o.width || "w-[280px]") + '">' + CRM.icon("Search", "absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--muted-foreground)]") +
      '<input id="' + esc(o.id) + '" type="search" value="' + esc(o.value || "") + '" placeholder="' + esc(o.placeholder) + '" class="w-full h-[2.8rem] pl-10 pr-4 rounded-[8px] border-[1.5px] border-[var(--input)] bg-[var(--card)] text-[0.95rem] focus:outline-none focus:border-[var(--ring)]" /></div></div>';
  };

  /** <Switch checked label disabled>: a bare on/off switch for table rows. Put data-* hooks in attrs. */
  S.switch = function (checked, label, disabled, attrs) {
    var isChecked = !!checked;
    return '<button type="button" role="switch" data-stop aria-checked="' + isChecked + '" aria-label="' + esc(label) + '"' + (disabled ? " disabled" : "") + " " + (attrs || "") +
      ' class="' + cn("relative inline-flex items-center w-11 h-6 shrink-0 rounded-full cursor-pointer transition-colors duration-200 ease-in-out p-0 border-0 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed", isChecked ? "bg-[var(--primary)]" : "bg-[var(--input)]") + '"' +
      ' style="background-color: ' + (isChecked ? 'var(--primary, #0c1a2e)' : 'var(--input, #d3d9e2)') + '; transition: background-color 0.2s ease-in-out;">' +
      '<span class="' + cn("pointer-events-none inline-block w-4 h-4 bg-white rounded-full shadow-md") + '"' +
      ' style="position: absolute; top: 4px; left: 0; transform: translateX(' + (isChecked ? '24px' : '4px') + '); transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);"></span></button>';
  };

  S.avatar = function (name, muted) {
    return '<span aria-hidden="true" class="' + cn("w-9 h-9 shrink-0 rounded-full flex items-center justify-center font-heading font-bold text-[0.78rem]", muted ? "bg-[var(--muted)] text-[var(--muted-foreground)]" : "bg-[var(--primary)] text-white") + '">' + esc(CRM.fmt.initials(name)) + "</span>";
  };

  /** Whole days since an ISO timestamp. */
  S.daysSince = function (iso) {
    var d = new Date(iso); d.setHours(0, 0, 0, 0);
    var t = new Date(); t.setHours(0, 0, 0, 0);
    return Math.round((t.getTime() - d.getTime()) / 86400000);
  };
  S.ago = function (iso, never) {
    if (!iso) return never === undefined ? "Never" : never;
    var n = S.daysSince(iso);
    return n <= 0 ? "Today" : n === 1 ? "Yesterday" : n < 60 ? n + " days ago" : n < 730 ? Math.round(n / 30) + " months ago" : Math.round(n / 365) + " years ago";
  };
  S.dateTime = function (iso) {
    var d = new Date(iso);
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) + ", " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  };

  /** <Panel title actions className>{body}</Panel> — title/actions/body are HTML. */
  S.panel = function (title, actions, body, cls) {
    return '<section class="' + cn("bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-sm overflow-hidden", cls) + '">' +
      '<div class="px-6 py-4 border-b border-[var(--border)] bg-[var(--background)] flex items-center justify-between gap-4"><h3 class="text-[0.95rem] font-heading font-bold m-0">' + title + "</h3>" + (actions || "") + "</div>" + body + "</section>";
  };

  /** county -> counties, LGA -> LGAs. */
  S.plural = function (w) { return /[^aeiou]y$/i.test(w) ? w.slice(0, -1) + "ies" : w + "s"; };
})();
