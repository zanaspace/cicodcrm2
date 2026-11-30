/*
 * Shared runtime for the legacy catalogue CRUD list pages
 * (product-management/bundle-groups, products, product-captions, offers/single-offers, offers/bundles).
 * Each of those page.tsx files repeats the same structure: title + create button, a card with
 * Global Search / page-size Select / ColumnToggle, a table, a "Showing a-b of n records" pager,
 * a create/edit/view modal and a delete-confirm modal. This file ports that shared structure;
 * every page passes its own columns, rows, cells, menu items and modal content.
 * Load after core.js:  <script src="../assets/js/shared/crud-list.js"></script>
 */
(function () {
  "use strict";
  var ui = CRM.ui, cn = CRM.cn, esc = CRM.esc, T = ui.T;
  var CL = (CRM.crudList = {});

  /** formatNow() from the page.tsx files: "DD-MM-YYYY hh:mm AM". */
  CL.formatNow = function (d) {
    d = d || new Date();
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var h = d.getHours(), h12 = h % 12 || 12;
    return pad(d.getDate()) + "-" + pad(d.getMonth() + 1) + "-" + d.getFullYear() + " " + pad(h12) + ":" + pad(d.getMinutes()) + " " + (h < 12 ? "AM" : "PM");
  };

  /** Modal-local inputClass shared by all five *Modal.tsx files. */
  CL.inputClass = "w-full h-10 px-3 rounded-md border border-[var(--input)] bg-[var(--card)] text-[0.9rem] text-[var(--foreground)] focus:outline-none focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)] transition-colors";
  CL.textareaClass = "w-full p-3 rounded-md border border-[var(--input)] bg-[var(--card)] text-[0.9rem] text-[var(--foreground)] focus:outline-none focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)] resize-none transition-colors";
  var REQ = ' <span class="text-[var(--destructive)]">*</span>';

  /** <Field label full> of the *Modal.tsx view mode. `html` is trusted HTML. */
  CL.field = function (label, html, full) {
    return '<div class="' + (full ? "col-span-2" : "") + '"><div class="text-[0.75rem] font-bold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">' + esc(label) + "</div>" +
      '<div class="text-[0.92rem] text-[var(--foreground)]">' + html + "</div></div>";
  };
  /** Error line under a form control. */
  CL.err = function (msg) { return msg ? '<span class="text-[0.75rem] text-[var(--destructive)]">' + esc(msg) + "</span>" : ""; };
  /** Text input block: { id, field, label, placeholder, value, error, required, disabled, autofocus, wrapCls }. */
  CL.textInput = function (o) {
    return '<div class="' + (o.wrapCls || "flex flex-col gap-1.5") + '"><label for="' + o.id + '" class="text-[0.8rem] font-bold text-[var(--foreground)]">' + esc(o.label) + (o.required ? REQ : "") + "</label>" +
      '<input id="' + o.id + '" data-field="' + o.field + '" value="' + esc(o.value) + '" placeholder="' + esc(o.placeholder) + '" class="' + CL.inputClass + " " + (o.error ? "border-[var(--destructive)]" : "") + '"' +
      (o.disabled ? " disabled" : "") + (o.autofocus ? " data-autofocus" : "") + " />" + CL.err(o.error) + "</div>";
  };
  /** Textarea block (Description). */
  CL.textarea = function (o) {
    return '<div class="' + (o.wrapCls || "flex flex-col gap-1.5") + '"><label for="' + o.id + '" class="text-[0.8rem] font-bold text-[var(--foreground)]">' + esc(o.label) + "</label>" +
      '<textarea id="' + o.id + '" data-field="' + o.field + '" rows="4" placeholder="' + esc(o.placeholder) + '" class="' + CL.textareaClass + '">' + esc(o.value) + "</textarea></div>";
  };
  /** <Select> block: { field, label, value, options, error }. */
  CL.selectInput = function (o) {
    return '<div class="flex flex-col gap-1.5"><label class="text-[0.8rem] font-bold text-[var(--foreground)]">' + esc(o.label) + REQ + "</label>" +
      ui.select({ options: o.options, value: o.value, name: o.field, cls: "h-10 " + (o.error ? "border-[var(--destructive)]" : "") }) + CL.err(o.error) + "</div>";
  };
  /** Status <Badge> used in the table rows with canonical semantic dot. */
  CL.statusCell = function (status) {
    return ui.td(ui.statusBadge(status));
  };
  /** Web visibility toggle cell (offers pages). */
  CL.visibilityCell = function (row) {
    var on = row.webVisibility;
    return ui.td('<div class="flex items-center gap-2"><button type="button" data-act="toggleVisibility" data-id="' + esc(row.id) + '" class="w-10 h-5 rounded-full relative transition-colors ' + (on ? "bg-[var(--success)]" : "bg-gray-300") + '">' +
      '<span class="absolute top-0.5 bottom-0.5 w-4 rounded-full bg-white transition-all ' + (on ? "left-5" : "left-0.5") + '"></span></button>' +
      '<span class="text-[0.75rem] font-bold text-[var(--foreground)]">' + (on ? "ON" : "OFF") + "</span></div>");
  };

  /* ------------------------------------------------------------------ *
   * Page-local RowActionsMenu (products / captions / offers): portal menu, 184px wide,
   * closes on outside mousedown, scroll or resize.
   * ------------------------------------------------------------------ */
  var localOpen = null;
  function closeLocal() {
    if (!localOpen) return;
    localOpen.el.remove();
    document.removeEventListener("mousedown", localOpen.onDown);
    window.removeEventListener("scroll", closeLocal, true);
    window.removeEventListener("resize", closeLocal);
    localOpen = null;
  }
  CL.localTrigger = function (id) {
    return '<button type="button" data-local-actions="' + esc(id) + '" class="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--accent-soft)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">' + CRM.icon("MoreHorizontal", "w-[18px] h-[18px]") + "</button>";
  };
  /** items: [{ label, icon, onSelect, danger }]; a divider is drawn before the danger item. */
  CL.localMenu = function (btn, items, menuH) {
    if (localOpen && localOpen.btn === btn) { closeLocal(); return; }
    closeLocal();
    var MENU_W = 184, MENU_H = menuH || 136;
    var r = btn.getBoundingClientRect();
    var openUp = r.bottom + MENU_H + 8 > window.innerHeight;
    var el = document.createElement("div");
    el.className = "fixed z-[60] bg-[var(--card)] border border-[var(--border)] rounded-lg shadow-xl p-1 animate-in fade-in zoom-in-95 duration-150";
    el.style.cssText = "top:" + (openUp ? r.top - MENU_H - 6 : r.bottom + 6) + "px;left:" + (r.right - MENU_W) + "px;width:" + MENU_W + "px";
    var item = "w-full flex items-center gap-2.5 px-3 py-2 text-[0.85rem] font-medium rounded transition-colors text-left";
    el.innerHTML = items.map(function (a, i) {
      return (a.danger ? '<div class="h-px bg-[var(--border)] my-1"></div>' : "") +
        '<button type="button" data-i="' + i + '" class="' + item + " " + (a.danger ? "text-[var(--destructive)] hover:bg-[rgba(239,68,68,.1)]" : "text-[var(--foreground)] hover:bg-[var(--accent-soft)] hover:text-[var(--primary)]") + '">' +
        CRM.icon(a.icon, "w-4 h-4") + " " + esc(a.label) + "</button>";
    }).join("");
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-i]");
      if (!b) return;
      closeLocal();
      items[+b.getAttribute("data-i")].onSelect();
    });
    var onDown = function (e) { if (el.contains(e.target) || btn.contains(e.target)) return; closeLocal(); };
    document.body.appendChild(el);
    localOpen = { el: el, btn: btn, onDown: onDown };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", closeLocal, true);
    window.addEventListener("resize", closeLocal);
  };

  /* ------------------------------------------------------------------ *
   * Create / Edit / View modal (BundleGroupModal, ProductModal, ...).
   * o: { title(mode), maxWidth(mode), empty, fromRow(row), validate(values, row) -> errors,
   *      clean(values) -> values, viewBody(row) -> html, formBody(values, errors, isEdit) -> html,
   *      onSubmit(values, mode, row) }
   * ------------------------------------------------------------------ */
  CL.recordModal = function (o) {
    return function open(mode, row) {
      var values = Object.assign({}, row ? o.fromRow(row) : o.empty);
      var errors = {}, saving = false, width = null;
      var m = ui.modal({ title: "", body: "", footer: "", maxWidth: o.maxWidth(mode), onBeforeClose: function () { return !saving; } });
      width = o.maxWidth(mode);
      var isView = function () { return mode === "view" && row; };
      var footer = function () {
        if (isView()) {
          return '<button type="button" data-close-view class="' + ui.btnClass("outline") + '">Close</button>' +
            '<button type="button" data-edit class="' + ui.btnClass("default") + '">' + CRM.icon("Pencil", "w-4 h-4 mr-2") + " Edit</button>";
        }
        return '<button type="button" data-cancel class="' + ui.btnClass("outline") + '"' + (saving ? " disabled" : "") + ">Cancel</button>" +
          '<button type="button" data-save class="' + ui.btnClass("default", "default", "min-w-[120px]") + '"' + (saving ? " disabled" : "") + ">" +
          (saving ? CRM.icon("Loader2", "w-4 h-4 mr-2 animate-spin") + " Saving..." : mode === "edit" ? "Save Changes" : "Save") + "</button>";
      };
      var body = function () { return isView() ? o.viewBody(row) : o.formBody(values, errors, mode === "edit"); };
      var paint = function () {
        m.setTitle(o.title(mode));
        var w = o.maxWidth(mode);
        if (w !== width) { m.panel.classList.remove(width); m.panel.classList.add(w); width = w; }
        m.setBody(body());
        m.setFooter(footer());
      };
      paint();
      var first = m.body.querySelector('button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled])');
      if (first) first.focus();

      var submit = function () {
        errors = o.validate(values, row);
        if (Object.keys(errors).length) {
          CRM.toast.error("Please fix the highlighted fields");
          m.setBody(body());
          return;
        }
        saving = true;
        m.setFooter(footer());
        setTimeout(function () {
          o.onSubmit(o.clean(values), mode, row);
          saving = false;
          m.close();
        }, 1200);
      };
      var setField = function (f, v) {
        values[f] = v;
        if (errors[f] !== undefined) { delete errors[f]; m.setBody(body()); }
      };
      m.body.addEventListener("input", function (e) {
        var f = e.target.getAttribute && e.target.getAttribute("data-field");
        if (f) setField(f, e.target.value);
      });
      m.body.addEventListener("crm:select", function (e) { if (e.detail.name) setField(e.detail.name, e.detail.value); });
      m.body.addEventListener("submit", function (e) { e.preventDefault(); submit(); });
      m.footer.addEventListener("click", function (e) {
        if (e.target.closest("[data-cancel]") || e.target.closest("[data-close-view]")) { m.close(); return; }
        if (e.target.closest("[data-save]")) { submit(); return; }
        if (e.target.closest("[data-edit]")) {
          // onEdit: same <Modal> stays open, its content switches to the edit form.
          mode = "edit";
          values = Object.assign({}, o.fromRow(row));
          errors = {};
          paint();
          var af = m.body.querySelector("[data-autofocus]");
          if (af) af.focus();
        }
      });
      return m;
    };
  };

  /* ------------------------------------------------------------------ *
   * The list page.
   * cfg: { root, title, createLabel, columns, rows, debounce, skeletonOnType, filter(row, q),
   *        emptyText, rowClick(row, api), cell(colId, row, api) -> <td> html,
   *        menu: "shared" | "local", menuItems(row, api) -> actions, menuH, menuLabel(row),
   *        colSpan(active), showingTotal(filtered, rows), openModal(mode, row, api),
   *        deleteTitle, nameOf(row), on: { act: fn(row, api) } }
   * ------------------------------------------------------------------ */
  CL.mount = function (cfg) {
    var root = cfg.root;
    var state = {
      rows: cfg.rows.slice(), isLoading: true,
      active: cfg.defaultActive ? cfg.defaultActive.slice() : cfg.columns.map(function (c) { return c.id; }),
      searchQuery: "", debounced: "", pageSize: 10, page: 1, selected: {},
    };
    var api = {
      state: state,
      currentUser: cfg.currentUser,
      update: function (id, patch) {
        state.rows = state.rows.map(function (s) { return s.id === id ? Object.assign({}, s, patch, { updatedBy: cfg.currentUser, updatedTime: CL.formatNow() }) : s; });
        renderTable();
      },
      add: function (row) { state.rows = [row].concat(state.rows); renderTable(); },
      remove: function (id) { state.rows = state.rows.filter(function (s) { return s.id !== id; }); renderTable(); },
      render: function () { renderTable(); },
      openModal: function (mode, row) { cfg.openModal(mode, row, api); },
      askDelete: function (row) { askDelete(row); },
    };

    function filtered() {
      var q = state.debounced.trim().toLowerCase();
      if (!q) return state.rows;
      return state.rows.filter(function (r) { return cfg.filter(r, q); });
    }
    function find(id) { return state.rows.filter(function (r) { return r.id === id; })[0]; }

    /* ---- static frame: header + toolbar (never re-rendered, so the search caret and ColumnToggle survive) ---- */
    root.innerHTML =
      '<div class="flex items-center justify-between mb-8"><div><h1 class="text-3xl font-heading font-extrabold text-[var(--foreground)] tracking-tight">' + esc(cfg.title) + "</h1></div>" +
      '<div class="flex items-center gap-3">' + ui.button(esc(cfg.createLabel), { icon: "Plus", attrs: "data-create" }) + "</div></div>" +
      '<div class="bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-sm flex flex-col">' +
      '<div class="p-6 flex items-end justify-between border-b border-[var(--border)] bg-[var(--card)] rounded-t-xl">' +
      '<div class="flex items-center gap-6"><div class="flex flex-col gap-1.5"><label class="text-[0.85rem] font-bold text-[var(--foreground)]">Global Search</label>' +
      '<div class="relative w-[320px]">' + CRM.icon("Search", "absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--muted-foreground)]") +
      '<input id="crud-search" type="text" placeholder="Search..." class="w-full h-[2.8rem] pl-10 pr-4 rounded-[8px] border-[1.5px] border-[var(--input)] bg-[var(--card)] text-[var(--foreground)] text-[0.95rem] focus:outline-none focus:border-[var(--ring)] transition-colors" /></div></div></div>' +
      '<div class="flex flex-col gap-1.5 items-end"><div class="flex items-center gap-2">' +
      ui.select({ options: ["All", "5", "10", "25", "50"], value: "10", cls: "w-[100px] h-[2.8rem]", attrs: "data-crud-size" }) +
      '<div class="w-px h-8 bg-[var(--border)] mx-2"></div>' + ui.columnToggleButton("data-col-toggle") +
      "</div></div></div>" +
      '<div data-table-area class="contents"></div></div>';
    var area = root.querySelector("[data-table-area]");

    function th(col) {
      if (col.id === "select") {
        return ui.th('<input type="checkbox" data-select-all class="w-4 h-4 rounded border-gray-300 text-[var(--primary)] focus:ring-[var(--primary)]"' + (allChecked() ? " checked" : "") + " />", "w-10 px-4");
      }
      return ui.th(esc(col.label), "whitespace-nowrap");
    }
    var pageRows = [];
    function allChecked() { return pageRows.length > 0 && Object.keys(state.selected).length === pageRows.length; }

    function renderTable() {
      if (state.isLoading) {
        CRM.render(area, '<div class="w-full p-6 space-y-4"><div class="skeleton h-12 w-full rounded-md"></div><div class="skeleton h-16 w-full rounded-md"></div><div class="skeleton h-16 w-full rounded-md"></div></div>');
        return;
      }
      var list = filtered();
      var totalPages = Math.max(1, Math.ceil(list.length / state.pageSize));
      var currentPage = Math.min(state.page, totalPages);
      var startIdx = (currentPage - 1) * state.pageSize;
      pageRows = list.slice(startIdx, startIdx + state.pageSize);
      var cols = cfg.columns.filter(function (c) { return state.active.indexOf(c.id) >= 0; });

      var h = '<div class="w-full overflow-x-auto"><div class="' + T.wrap + '"><table class="' + cn(T.table, "min-w-full border-none shadow-none rounded-none") + '">' +
        '<thead class="' + T.thead + '"><tr class="' + cn(T.tr, "hover:bg-transparent") + '">' + cols.map(th).join("") +
        (cfg.menu === "shared" ? ui.actionsTh() : ui.th("Actions", "text-right sticky right-0 bg-[var(--card)]")) + "</tr></thead>" +
        '<tbody class="' + T.tbody + '">';
      if (pageRows.length === 0) {
        h += '<tr class="' + cn(T.tr, "hover:bg-transparent") + '">' + ui.td('<div class="flex flex-col items-center justify-center text-center"><div class="w-12 h-12 rounded-full bg-[var(--accent)] flex items-center justify-center mb-3">' +
          CRM.icon("Wrench", "w-5 h-5 text-[var(--primary)]") + '</div><p class="font-semibold text-[var(--foreground)]">' + esc(cfg.emptyText) + "</p></div>", "py-16", 'colspan="' + (cfg.colSpan ? cfg.colSpan(state.active) : cfg.columns.length + 1) + '"') + "</tr>";
      } else {
        pageRows.forEach(function (r) {
          h += '<tr data-row-id="' + esc(r.id) + '" class="' + cn(T.tr, cfg.rowClick ? "cursor-pointer" : "") + '">';
          cols.forEach(function (c) {
            if (c.id === "select") {
              h += '<td data-stop class="' + cn(T.td, "w-10 px-4") + '"><input type="checkbox" data-row-check="' + esc(r.id) + '" class="w-4 h-4 rounded border-gray-300 text-[var(--primary)] focus:ring-[var(--primary)]"' + (state.selected[r.id] ? " checked" : "") + " /></td>";
            } else h += cfg.cell(c.id, r, api);
          });
          if (cfg.menu === "shared") h += ui.actionsTd(ui.rowActionsTrigger('data-row-actions="' + esc(r.id) + '"', cfg.menuLabel(r)));
          else h += ui.td('<div class="flex items-center justify-end gap-2">' + CL.localTrigger(r.id) + "</div>", "text-right sticky right-0 bg-[var(--card)] group-hover:bg-[var(--sb-hover)] transition-colors border-l border-[var(--border)]");
          h += "</tr>";
        });
      }
      h += "</tbody></table></div></div>";

      // Pagination footer
      var total = cfg.showingTotal ? cfg.showingTotal(list, state.rows) : list.length;
      var nums;
      if (totalPages <= 7) { nums = []; for (var i = 1; i <= totalPages; i++) nums.push(i); }
      else {
        var keep = [1, totalPages, currentPage - 1, currentPage, currentPage + 1].filter(function (n, i, a) { return n >= 1 && n <= totalPages && a.indexOf(n) === i; }).sort(function (a, b) { return a - b; });
        nums = [];
        keep.forEach(function (n, i) { if (i > 0 && n - keep[i - 1] > 1) nums.push("..."); nums.push(n); });
      }
      var navBtn = ui.btnClass("outline", "sm", "h-8 px-3 text-[var(--foreground)] font-medium");
      h += '<div class="p-4 border-t border-[var(--border)] bg-[var(--card)] rounded-b-xl flex items-center justify-between gap-4"><div class="flex items-center gap-4"><span class="text-[0.85rem] text-[var(--muted-foreground)]">' +
        (total === 0 ? "No results" : "Showing " + (startIdx + 1) + "-" + Math.min(startIdx + state.pageSize, total) + " of " + total + " records") + "</span></div>" +
        '<div class="flex items-center gap-1"><button type="button" class="' + navBtn + '"' + (currentPage === 1 ? " disabled" : "") + ' data-pg="' + (currentPage - 1) + '">Previous</button>' +
        nums.map(function (n) {
          if (n === "...") return '<span class="w-8 flex items-center justify-center text-[var(--muted-foreground)]">...</span>';
          var on = n === currentPage;
          return '<button type="button" data-pg="' + n + '" class="' + ui.btnClass(on ? "default" : "outline", "sm", on ? "h-8 w-8 p-0 bg-[var(--primary)] text-white font-bold shadow-sm" : "h-8 w-8 p-0 text-[var(--foreground)] font-medium border-none bg-transparent") + '">' + n + "</button>";
        }).join("") +
        '<button type="button" class="' + navBtn + '"' + (currentPage === totalPages ? " disabled" : "") + ' data-pg="' + (currentPage + 1) + '">Next</button></div></div>';
      CRM.render(area, h);
    }

    /* ---- delete confirm (<Modal title="Delete …">) ---- */
    function askDelete(row) {
      var deleting = false;
      var footer = function () {
        return '<button type="button" data-cancel class="' + ui.btnClass("outline") + '"' + (deleting ? " disabled" : "") + ">Cancel</button>" +
          '<button type="button" data-ok class="' + ui.btnClass("destructive", "default", "min-w-[110px]") + '"' + (deleting ? " disabled" : "") + ">" +
          (deleting ? CRM.icon("Loader2", "w-4 h-4 mr-2 animate-spin") + " Deleting..." : "Delete") + "</button>";
      };
      var m = ui.modal({
        title: cfg.deleteTitle, footer: footer(), onBeforeClose: function () { return !deleting; },
        body: '<p class="text-[0.92rem] text-[var(--foreground)]">Are you sure you want to delete <span class="font-mono font-semibold">' + esc(cfg.nameOf(row)) + "</span>?</p>",
      });
      m.footer.addEventListener("click", function (e) {
        if (e.target.closest("[data-cancel]")) { m.close(); return; }
        if (e.target.closest("[data-ok]")) {
          deleting = true; m.setFooter(footer());
          setTimeout(function () {
            api.remove(row.id);
            if (cfg.onDeleted) cfg.onDeleted(row);
            CRM.toast.success(cfg.nameOf(row) + " deleted");
            deleting = false;
            m.close();
          }, 1200);
        }
      });
    }

    /* ---- events ---- */
    var timer = null;
    var settle = function () {
      if (state.debounced !== state.searchQuery) state.page = 1;
      state.debounced = state.searchQuery;
      state.isLoading = false;
      renderTable();
    };
    root.querySelector("#crud-search").addEventListener("input", function (e) {
      state.searchQuery = e.target.value;
      if (cfg.skeletonOnType && !state.isLoading) { state.isLoading = true; renderTable(); }
      clearTimeout(timer);
      timer = setTimeout(settle, cfg.debounce);
    });
    root.addEventListener("crm:select", function (e) {
      var sel = e.target.closest && e.target.closest("[data-crud-size]");
      if (!sel) return;
      var v = e.detail.value;
      state.pageSize = v === "All" ? filtered().length || 10 : Number(v);
      state.page = 1;
      ui.setSelect(sel, String(state.pageSize));
      renderTable();
    });
    root.addEventListener("change", function (e) {
      var t = e.target;
      if (t.matches("[data-select-all]")) {
        if (allChecked()) state.selected = {};
        else { state.selected = {}; pageRows.forEach(function (r) { state.selected[r.id] = true; }); }
        renderTable();
      } else if (t.matches("[data-row-check]")) {
        var id = t.getAttribute("data-row-check");
        if (state.selected[id]) delete state.selected[id]; else state.selected[id] = true;
        renderTable();
      }
    });
    root.addEventListener("click", function (e) {
      var t;
      if (e.target.closest("[data-create]")) { api.openModal("create", null); return; }
      if ((t = e.target.closest("[data-col-toggle]"))) {
        ui.columnToggle(t, cfg.columns, state.active, function (a) { state.active = a; renderTable(); });
        return;
      }
      if ((t = e.target.closest("[data-pg]"))) { state.page = +t.getAttribute("data-pg"); renderTable(); return; }
      if ((t = e.target.closest("[data-row-actions]"))) {
        e.stopPropagation();
        ui.rowActions(t, cfg.menuItems(find(t.getAttribute("data-row-actions")), api));
        return;
      }
      if ((t = e.target.closest("[data-local-actions]"))) {
        CL.localMenu(t, cfg.menuItems(find(t.getAttribute("data-local-actions")), api), cfg.menuH);
        return;
      }
      if ((t = e.target.closest("[data-act]"))) { cfg.on[t.getAttribute("data-act")](find(t.getAttribute("data-id")), api); return; }
      if (cfg.rowClick && !e.target.closest("[data-stop]") && (t = e.target.closest("tr[data-row-id]"))) cfg.rowClick(find(t.getAttribute("data-row-id")), api);
    });

    renderTable();
    // The page mounts after AppLayout's 500 ms route skeleton, then shows its own loading skeleton until the first debounce.
    timer = setTimeout(settle, 500 + cfg.debounce);
    return api;
  };
})();
