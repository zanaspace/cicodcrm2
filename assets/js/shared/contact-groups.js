/*
 * Shared page for Marketing › Contact Groups (Sprint 6).
 * The three Next.js pages are the same component with different nouns and data:
 *   src/app/crm/contact-group-lifecycle/page.tsx + components/ContactGroupLifecycleModal.tsx
 *   src/app/crm/contact-group-type/page.tsx      + components/ContactGroupTypeModal.tsx
 *   src/app/crm/manage-contact-group/page.tsx    + components/ContactGroupModal.tsx
 *
 * CRM.contactGroups.mount(root, { title, word, prefix, rows })
 *   title  : "Contact Group Lifecycle" | "Contact Group Type" | "Contact Group"
 *   word   : "lifecycle" | "type" | "group"   (used in copy: "No lifecycles found", "this lifecycle", ...)
 *   prefix : "cgl" | "cgt" | "cg"             (search input id, new row ids)
 *   rows   : the INITIAL_* array from the page.tsx
 */
(function () {
  "use strict";
  var CRM = window.CRM, ui = CRM.ui, html = CRM.html, cn = CRM.cn;

  var CURRENT_USER = "Adeola Adesina";
  var STATUS_OPTIONS = ["Active", "Inactive"];

  /** Formats a date as "DD-MM-YYYY hh:mm AM" to match the rest of the CRM. */
  function formatNow(d) {
    d = d || new Date();
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var h = d.getHours();
    var h12 = h % 12 || 12;
    return pad(d.getDate()) + "-" + pad(d.getMonth() + 1) + "-" + d.getFullYear() + " " + pad(h12) + ":" + pad(d.getMinutes()) + " " + (h < 12 ? "AM" : "PM");
  }

  /** Derive a short key from a name like "UCG_SERVICE" -> "ucg". */
  function deriveKey(name) {
    var first = name.trim().split(/[_\s]+/)[0];
    return first === undefined ? "" : first.toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  var inputClass =
    "w-full h-10 px-3 rounded-md border border-[var(--input)] bg-[var(--card)] text-[0.9rem] text-[var(--foreground)] focus:outline-none focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)] transition-colors";

  function field(label, body, full) {
    return html`<div class="${full ? "col-span-2" : ""}">
      <div class="text-[0.75rem] font-bold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">${label}</div>
      <div class="text-[0.92rem] text-[var(--foreground)]">${CRM.raw(body)}</div>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* Row actions menu — fixed-position popover (portal in the TSX).      */
  /* ------------------------------------------------------------------ */
  var MENU_W = 184, MENU_H = 136;
  var TRIGGER_OPEN = "h-8 w-8 inline-flex items-center justify-center rounded-full border transition-colors border-[var(--ring)] text-[var(--foreground)] bg-[var(--accent-soft)]";
  var TRIGGER_CLOSED = "h-8 w-8 inline-flex items-center justify-center rounded-full border transition-colors border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--accent-soft)]";
  var rowMenu = null;

  function closeRowMenu() {
    if (!rowMenu) return;
    var r = rowMenu;
    rowMenu = null;
    r.el.remove();
    r.btn.className = TRIGGER_CLOSED;
    document.removeEventListener("mousedown", r.onDown);
    window.removeEventListener("scroll", closeRowMenu, true);
    window.removeEventListener("resize", closeRowMenu);
  }

  function toggleRowMenu(btn, item, handlers) {
    if (rowMenu && rowMenu.btn === btn) { closeRowMenu(); return; }
    closeRowMenu();
    var r = btn.getBoundingClientRect();
    var openUp = r.bottom + MENU_H + 8 > window.innerHeight;
    var el = document.createElement("div");
    el.style.top = (openUp ? r.top - MENU_H - 6 : r.bottom + 6) + "px";
    el.style.left = (r.right - MENU_W) + "px";
    el.style.width = MENU_W + "px";
    el.className = "fixed z-[60] bg-[var(--card)] border border-[var(--border)] rounded-lg shadow-xl p-1 animate-in fade-in zoom-in-95 duration-150";
    var item_ = "w-full flex items-center gap-2.5 px-3 py-2 text-[0.85rem] font-medium rounded transition-colors text-left";
    el.innerHTML =
      '<button type="button" data-act="edit" class="' + item_ + ' text-[var(--foreground)] hover:bg-[var(--accent-soft)] hover:text-[var(--primary)]">' + CRM.icon("Pencil", "w-4 h-4") + " Edit</button>" +
      '<button type="button" data-act="toggle" class="' + item_ + ' text-[var(--foreground)] hover:bg-[var(--accent-soft)] hover:text-[var(--primary)]">' + CRM.icon("Power", "w-4 h-4") + " " + (item.status === "Active" ? "Deactivate" : "Activate") + "</button>" +
      '<div class="h-px bg-[var(--border)] my-1"></div>' +
      '<button type="button" data-act="delete" class="' + item_ + ' text-[var(--destructive)] hover:bg-[rgba(239,68,68,.1)]">' + CRM.icon("Trash2", "w-4 h-4") + " Delete</button>";
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]");
      if (!b) return;
      var act = b.getAttribute("data-act");
      closeRowMenu();
      handlers[act]();
    });
    var onDown = function (e) { if (el.contains(e.target) || btn.contains(e.target)) return; closeRowMenu(); };
    document.body.appendChild(el);
    btn.className = TRIGGER_OPEN;
    rowMenu = { el: el, btn: btn, onDown: onDown };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", closeRowMenu, true);
    window.addEventListener("resize", closeRowMenu);
  }

  /* ------------------------------------------------------------------ */
  /* Page                                                                */
  /* ------------------------------------------------------------------ */
  function mount(root, cfg) {
    var title = cfg.title, word = cfg.word, prefix = cfg.prefix, lowerTitle = title.toLowerCase();
    var ALL_COLUMNS = [
      { id: "name", label: title + " Name" },
      { id: "description", label: "Description" },
      { id: "key", label: title + " Key" },
      { id: "status", label: "Status" },
      { id: "createdBy", label: "Created By" },
      { id: "createdTime", label: "Created Time" },
      { id: "updatedBy", label: "Updated By" },
      { id: "updatedTime", label: "Updated Time" },
    ];

    var state = {
      items: cfg.rows.slice(),
      isLoading: true,
      searchQuery: "",
      debouncedQuery: "",
      statusFilter: "All",
      activeColumns: ["name", "description", "key", "status", "createdBy", "updatedTime"],
      pageSize: 10,
      page: 1,
    };
    var loadTimer = null;

    function filtered() {
      var q = state.debouncedQuery.trim().toLowerCase();
      return state.items.filter(function (s) {
        var matchesSearch = !q ||
          s.name.toLowerCase().indexOf(q) >= 0 ||
          s.key.toLowerCase().indexOf(q) >= 0 ||
          s.description.toLowerCase().indexOf(q) >= 0;
        var matchesStatus = state.statusFilter === "All" || s.status === state.statusFilter;
        return matchesSearch && matchesStatus;
      });
    }
    function byId(id) { return state.items.filter(function (s) { return s.id === id; })[0]; }
    function has(col) { return state.activeColumns.indexOf(col) >= 0; }

    /* Simulate API latency on search / filter changes (same pattern as Customers) */
    function startLoading() {
      state.isLoading = true;
      renderBody();
      clearTimeout(loadTimer);
      loadTimer = setTimeout(function () {
        if (state.debouncedQuery !== state.searchQuery) state.page = 1;
        state.debouncedQuery = state.searchQuery;
        state.isLoading = false;
        renderBody();
      }, 600);
    }

    /* ---------- Mutations ---------- */
    function updateItem(id, patch) {
      state.items = state.items.map(function (s) {
        return s.id === id ? Object.assign({}, s, patch, { updatedBy: CURRENT_USER, updatedTime: formatNow() }) : s;
      });
      renderBody();
    }
    function changeStatus(s, status) {
      if (status === s.status) return;
      updateItem(s.id, { status: status });
      CRM.toast.success(s.name + " is now " + status.toLowerCase());
    }
    function handleSubmit(values) {
      if (modal && modal.mode === "edit" && modal.item) {
        updateItem(modal.item.id, values);
        CRM.toast.success(title + " type updated successfully!");
      } else {
        var now = formatNow();
        state.items = [Object.assign({ id: prefix + "-" + Date.now() }, values, { createdBy: CURRENT_USER, createdTime: now, updatedBy: CURRENT_USER, updatedTime: now })].concat(state.items);
        renderBody();
        CRM.toast.success(title + " type created successfully!");
      }
      if (modal) modal.m.close();
    }

    function handleExport() {
      var rows = filtered();
      var cols = ALL_COLUMNS.filter(function (c) { return has(c.id); });
      var esc = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; };
      var csv = [cols.map(function (c) { return esc(c.label); }).join(",")].concat(
        rows.map(function (s) { return cols.map(function (c) { return esc(s[c.id]); }).join(","); })
      ).join("\n");
      var url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
      var a = document.createElement("a");
      a.href = url;
      a.download = word + "-types.csv";
      a.click();
      URL.revokeObjectURL(url);
      CRM.toast.success("Exported " + rows.length + " " + lowerTitle + (rows.length === 1 ? "" : "s"));
    }

    /* ---------- Rendering ---------- */
    function actionsHtml(rows) {
      return ui.button("Export", { variant: "outline", icon: "Download", disabled: rows.length === 0, attrs: "data-export" }) +
        ui.button("New " + CRM.esc(title), { variant: "default", icon: "Plus", attrs: "data-new" });
    }

    function pageNumbers(totalPages, currentPage) {
      if (totalPages <= 7) { var a = []; for (var i = 1; i <= totalPages; i++) a.push(i); return a; }
      var set = [1, totalPages, currentPage - 1, currentPage, currentPage + 1].filter(function (n, i, arr) { return n >= 1 && n <= totalPages && arr.indexOf(n) === i; });
      var sorted = set.sort(function (a, b) { return a - b; });
      var out = [];
      sorted.forEach(function (n, i) { if (i > 0 && n - sorted[i - 1] > 1) out.push("..."); out.push(n); });
      return out;
    }

    function bodyHtml(rows) {
      if (state.isLoading) {
        return '<div class="w-full p-6 space-y-4"><div class="skeleton h-12 w-full rounded-md"></div>' +
          [0, 1, 2, 3].map(function () { return '<div class="skeleton h-16 w-full rounded-md"></div>'; }).join("") + "</div>";
      }
      var T = ui.T;
      var totalPages = Math.max(1, Math.ceil(rows.length / state.pageSize));
      var currentPage = Math.min(state.page, totalPages);
      var startIdx = (currentPage - 1) * state.pageSize;
      var pageRows = rows.slice(startIdx, startIdx + state.pageSize);
      var visibleColCount = state.activeColumns.length + 1;

      var head = ALL_COLUMNS.filter(function (c) { return has(c.id); }).map(function (col) {
        return html`<th class="${cn(T.th, "whitespace-nowrap")}">${col.label}</th>`;
      });
      head.push(html`<th class="${cn(T.th, "text-right sticky right-0 bg-[var(--background)]")}">Actions</th>`);

      var body;
      if (pageRows.length === 0) {
        body = html`<tr class="${cn(T.tr, "hover:bg-transparent")}">
          <td colspan="${visibleColCount}" class="${cn(T.td, "py-16")}">
            <div class="flex flex-col items-center justify-center text-center">
              <div class="w-12 h-12 rounded-full bg-[var(--accent)] flex items-center justify-center mb-3">
                ${CRM.raw(CRM.icon("Wrench", "w-5 h-5 text-[var(--primary)]"))}
              </div>
              <p class="font-semibold text-[var(--foreground)]">No ${word}s found</p>
              <p class="text-[0.85rem] text-[var(--muted-foreground)] mt-1">
                ${state.items.length === 0 ? "Create your first " + lowerTitle + " to get started." : "Try adjusting your search or status filter."}
              </p>
            </div>
          </td>
        </tr>`;
      } else {
        body = pageRows.map(function (s) {
          return html`<tr class="${T.tr}">
            ${has("name") ? html`<td class="${cn(T.td, "font-semibold text-[var(--foreground)] whitespace-nowrap")}">
              <button type="button" data-view="${s.id}" class="font-mono text-[0.88rem] hover:text-[var(--primary)] hover:underline transition-colors">${s.name}</button>
            </td>` : ""}
            ${has("description") ? html`<td class="${cn(T.td, "text-[0.85rem] text-[var(--muted-foreground)] max-w-[340px]")}">
              <span class="line-clamp-2" title="${s.description}">${s.description || "—"}</span>
            </td>` : ""}
            ${has("key") ? html`<td class="${T.td}">
              <span class="font-mono text-[0.8rem] px-2 py-0.5 rounded bg-[var(--muted)] text-[var(--foreground)]">${s.key}</span>
            </td>` : ""}
            ${has("status") ? html`<td class="${T.td}">${CRM.raw(ui.statusDropdownTrigger(s.status, 'data-status-for="' + CRM.esc(s.id) + '"'))}</td>` : ""}
            ${has("createdBy") ? html`<td class="${cn(T.td, "text-[var(--foreground)] font-medium whitespace-nowrap")}">${s.createdBy}</td>` : ""}
            ${has("createdTime") ? html`<td class="${cn(T.td, "text-[0.85rem] text-[var(--muted-foreground)] whitespace-nowrap")}">${s.createdTime}</td>` : ""}
            ${has("updatedBy") ? html`<td class="${cn(T.td, "text-[var(--foreground)] font-medium whitespace-nowrap")}">${s.updatedBy}</td>` : ""}
            ${has("updatedTime") ? html`<td class="${cn(T.td, "text-[0.85rem] text-[var(--muted-foreground)] whitespace-nowrap")}">${s.updatedTime}</td>` : ""}
            <td class="${cn(T.td, "text-right sticky right-0 bg-[var(--card)] border-l border-[var(--border)]")}">
              <div class="flex items-center justify-end gap-2">
                ${CRM.raw(ui.button("View", { variant: "secondary", size: "sm", cls: "rounded-full px-5 h-8 font-semibold", attrs: 'data-view="' + CRM.esc(s.id) + '"' }))}
                <button type="button" data-row-menu="${s.id}" aria-label="${"More actions for " + s.name}" class="${TRIGGER_CLOSED}">${CRM.raw(CRM.icon("MoreHorizontal", "w-4 h-4"))}</button>
              </div>
            </td>
          </tr>`;
        });
      }

      var nums = pageNumbers(totalPages, currentPage).map(function (n, i) {
        if (n === "...") return '<span class="w-8 flex items-center justify-center text-[var(--muted-foreground)]">...</span>';
        return '<button type="button" data-page-go="' + n + '" class="' + ui.btnClass(n === currentPage ? "outline" : "ghost", "sm",
          n === currentPage ? "h-8 w-8 p-0 border-[var(--border)] bg-[var(--card)] text-[var(--primary)] font-bold shadow-sm" : "h-8 w-8 p-0 text-[var(--foreground)] font-medium") + '">' + n + "</button>";
      }).join("");

      return html`<div class="w-full overflow-x-auto">
        <div class="${T.wrap}">
          <table class="${cn(T.table, "min-w-full border-none shadow-none rounded-none")}">
            <thead class="${T.thead}"><tr class="${cn(T.tr, "hover:bg-transparent")}">${head}</tr></thead>
            <tbody class="${T.tbody}">${body}</tbody>
          </table>
        </div>
      </div>

      <div class="p-4 border-t border-[var(--border)] bg-[var(--card)] rounded-b-xl flex items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <span class="text-[0.85rem] text-[var(--muted-foreground)]">${rows.length === 0
            ? "No results"
            : "Showing " + (startIdx + 1) + " to " + Math.min(startIdx + state.pageSize, rows.length) + " of " + rows.length + " results"}</span>
          <div class="flex items-center gap-2">
            <span class="text-[0.8rem] text-[var(--muted-foreground)]">Rows per page</span>
            ${CRM.raw(ui.select({ value: String(state.pageSize), options: ["5", "10", "25", "50"], cls: "w-[76px] [&>div:first-child]:h-8 [&>div:first-child]:px-3", attrs: "data-page-size" }))}
          </div>
        </div>
        <div class="flex items-center gap-1">
          <button type="button" data-page-go="${currentPage - 1}" class="${ui.btnClass("ghost", "sm", "h-8 px-2 text-[var(--foreground)] font-medium hover:text-[var(--primary)]")}"${CRM.raw(currentPage === 1 ? " disabled" : "")}>
            ${CRM.raw(CRM.icon("ChevronLeft", "w-4 h-4 mr-1"))} Prev
          </button>
          ${CRM.raw(nums)}
          <button type="button" data-page-go="${currentPage + 1}" class="${ui.btnClass("ghost", "sm", "h-8 px-2 text-[var(--foreground)] font-medium hover:text-[var(--primary)]")}"${CRM.raw(currentPage === totalPages ? " disabled" : "")}>
            Next ${CRM.raw(CRM.icon("ChevronRight", "w-4 h-4 ml-1"))}
          </button>
        </div>
      </div>`;
    }

    function renderBody() {
      var rows = filtered();
      var totalPages = Math.max(1, Math.ceil(rows.length / state.pageSize));
      if (state.page > totalPages) state.page = totalPages;
      CRM.render(CRM.$("[data-cg-actions]", root), actionsHtml(rows));
      CRM.render(CRM.$("[data-cg-body]", root), String(bodyHtml(rows)));
    }

    // Static frame: header, filter bar (search input / status select / column toggle keep their own state)
    root.innerHTML = String(html`
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-heading font-extrabold text-[var(--foreground)] tracking-tight">${title}</h1>
          <p class="text-[var(--muted-foreground)] mt-1">Define and manage the ${word} stages for contact groups.</p>
        </div>
        <div class="flex items-center gap-3" data-cg-actions></div>
      </div>

      <div class="bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-sm flex flex-col">
        <div class="p-6 flex items-end justify-between border-b border-[var(--border)] bg-[var(--card)] rounded-t-xl">
          <div class="flex items-center gap-6">
            <div class="flex flex-col gap-1.5">
              <label for="${prefix}-search" class="text-[0.85rem] font-bold text-[var(--foreground)]">Global Search</label>
              <div class="relative w-[320px]">
                ${CRM.raw(CRM.icon("Search", "absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--muted-foreground)]"))}
                <input id="${prefix}-search" type="text" value="" placeholder="Search by name, key, description..."
                  class="w-full h-[2.8rem] pl-10 pr-4 rounded-[8px] border-[1.5px] border-[var(--input)] bg-[var(--card)] text-[var(--foreground)] text-[0.95rem] focus:outline-none focus:border-[var(--ring)] transition-colors" />
              </div>
            </div>
          </div>

          <div class="flex items-center gap-2">
            ${CRM.raw(ui.select({ value: state.statusFilter, options: ["All"].concat(STATUS_OPTIONS), cls: "w-[130px] h-[2.8rem]", attrs: "data-status-filter" }))}
            <div class="w-px h-8 bg-[var(--border)] mx-2"></div>
            ${CRM.raw(ui.columnToggleButton("data-col-toggle"))}
          </div>
        </div>
        <div class="contents" data-cg-body></div>
      </div>`);

    /* ---------- Page events ---------- */
    root.addEventListener("input", function (e) {
      if (e.target.id === prefix + "-search") { state.searchQuery = e.target.value; startLoading(); }
    });
    root.addEventListener("crm:select", function (e) {
      if (e.target.hasAttribute("data-status-filter")) { state.statusFilter = e.detail.value; state.page = 1; startLoading(); }
      else if (e.target.hasAttribute("data-page-size")) { state.pageSize = Number(e.detail.value); state.page = 1; renderBody(); }
    });
    root.addEventListener("click", function (e) {
      var t;
      if ((t = e.target.closest("[data-export]"))) { handleExport(); return; }
      if ((t = e.target.closest("[data-new]"))) { openModal("create", null); return; }
      if ((t = e.target.closest("[data-col-toggle]"))) {
        ui.columnToggle(t, ALL_COLUMNS, state.activeColumns, function (a) { state.activeColumns = a; renderBody(); });
        return;
      }
      if ((t = e.target.closest("[data-page-go]"))) {
        if (t.disabled) return;
        state.page = Number(t.getAttribute("data-page-go"));
        renderBody();
        return;
      }
      if ((t = e.target.closest("[data-status-for]"))) {
        var s = byId(t.getAttribute("data-status-for"));
        ui.statusDropdown(t, s.status, STATUS_OPTIONS, function (v) { changeStatus(s, v); });
        return;
      }
      if ((t = e.target.closest("[data-view]"))) { openModal("view", byId(t.getAttribute("data-view"))); return; }
      if ((t = e.target.closest("[data-row-menu]"))) {
        var it = byId(t.getAttribute("data-row-menu"));
        toggleRowMenu(t, it, {
          edit: function () { openModal("edit", it); },
          toggle: function () { changeStatus(it, it.status === "Active" ? "Inactive" : "Active"); },
          delete: function () { openDelete(it); },
        });
      }
    });

    /* ------------------------------------------------------------------ */
    /* Create / Edit / View modal (Contact Group*Modal.tsx)                */
    /* ------------------------------------------------------------------ */
    var EMPTY = { name: "", key: "", description: "", status: "Active" };
    var modal = null; // { m, mode, item, values, keyTouched, errors, isSaving, formMounted }

    function openModal(mode, item) {
      if (!modal) {
        var m = ui.modal({
          title: "", maxWidth: "max-w-2xl",
          onBeforeClose: function () { return !(modal && modal.isSaving); },
          onClose: function () { modal = null; },
        });
        modal = { m: m };
        bindModal(m);
      }
      // useEffect on [isOpen, item, mode]: reset the form
      modal.mode = mode;
      modal.item = item;
      modal.values = item ? { name: item.name, key: item.key, description: item.description, status: item.status } : Object.assign({}, EMPTY);
      modal.keyTouched = mode === "edit";
      modal.errors = {};
      modal.isSaving = false;
      var wasForm = modal.formMounted;
      paintModal();
      if (modal.mode !== "view" && !wasForm) { var n = modal.m.body.querySelector("#svc-name"); if (n) n.focus(); }
    }

    function paintModal() {
      var md = modal, m = md.m, item = md.item;
      if (md.mode === "view" && item) {
        md.formMounted = false;
        m.setTitle(title + " Details");
        m.setBody(String(html`
          <div class="flex items-start justify-between gap-4 pb-5 mb-5 border-b border-[var(--border)]">
            <div>
              <h3 class="text-[1.15rem] font-heading font-bold text-[var(--foreground)] m-0">${item.name}</h3>
              <span class="inline-block mt-1.5 font-mono text-[0.8rem] px-2 py-0.5 rounded bg-[var(--muted)] text-[var(--muted-foreground)]">${item.key}</span>
            </div>
            ${CRM.raw(ui.badge(CRM.esc(item.status), item.status === "Active" ? "success" : "destructive"))}
          </div>
          <div class="grid grid-cols-2 gap-x-6 gap-y-5">
            ${field("Description", item.description ? CRM.esc(item.description) : '<span class="text-[var(--muted-foreground)]">—</span>', true)}
            ${field("Created By", CRM.esc(item.createdBy))}
            ${field("Created Time", CRM.esc(item.createdTime))}
            ${field("Updated By", CRM.esc(item.updatedBy))}
            ${field("Updated Time", CRM.esc(item.updatedTime))}
          </div>`));
        m.setFooter(ui.button("Close", { variant: "outline", attrs: "data-cg-close" }) +
          ui.button("Edit", { variant: "default", icon: "Pencil", attrs: "data-cg-edit" }));
        return;
      }
      var isEdit = md.mode === "edit", v = md.values, err = md.errors;
      md.formMounted = true;
      m.setTitle(isEdit ? "Edit " + title : "Create " + title);
      m.setBody(String(html`
        <form class="grid grid-cols-2 gap-5" data-cg-form novalidate>
          <div class="flex flex-col gap-1.5">
            <label for="svc-name" class="text-[0.8rem] font-bold text-[var(--foreground)]">
              ${title} Name <span class="text-[var(--destructive)]">*</span>
            </label>
            <input id="svc-name" value="${v.name}" placeholder="e.g. UCG_SERVICE" class="${inputClass + " font-mono " + (err.name ? "border-[var(--destructive)]" : "")}" />
            ${err.name ? html`<span class="text-[0.75rem] text-[var(--destructive)]">${err.name}</span>` : ""}
          </div>

          <div class="flex flex-col gap-1.5">
            <label for="svc-key" class="text-[0.8rem] font-bold text-[var(--foreground)]">
              ${title} Key <span class="text-[var(--destructive)]">*</span>
            </label>
            <input id="svc-key" value="${v.key}" placeholder="e.g. ucg" class="${inputClass + " font-mono " + (err.key ? "border-[var(--destructive)]" : "")}" />
            ${err.key
              ? html`<span class="text-[0.75rem] text-[var(--destructive)]">${err.key}</span>`
              : html`<span class="text-[0.75rem] text-[var(--muted-foreground)]">Auto-filled from the name. Must be unique.</span>`}
          </div>

          <div class="flex flex-col gap-1.5 col-span-2">
            <label for="svc-desc" class="text-[0.8rem] font-bold text-[var(--foreground)]">Description</label>
            <textarea id="svc-desc" rows="4" placeholder="Briefly describe what this ${word} is for..."
              class="w-full p-3 rounded-md border border-[var(--input)] bg-[var(--card)] text-[0.9rem] text-[var(--foreground)] focus:outline-none focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)] resize-none transition-colors">${v.description}</textarea>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-[0.8rem] font-bold text-[var(--foreground)]">Status</label>
            ${CRM.raw(ui.select({ value: v.status, options: ["Active", "Inactive"], cls: "h-10", attrs: "data-cg-status" }))}
          </div>

          <button type="submit" class="hidden" aria-hidden="true" tabindex="-1"></button>
        </form>`));
      m.setFooter(ui.button("Cancel", { variant: "outline", disabled: md.isSaving, attrs: "data-cg-close" }) +
        '<button type="button" data-cg-submit class="' + ui.btnClass("default", "default", "min-w-[120px]") + '"' + (md.isSaving ? " disabled" : "") + ">" +
        (md.isSaving ? CRM.icon("Loader2", "w-4 h-4 mr-2 animate-spin") + " Saving..." : isEdit ? "Save Changes" : "Create") + "</button>");
    }

    function validate() {
      var md = modal, v = md.values, next = {};
      var others = state.items.filter(function (s) { return !md.item || s.id !== md.item.id; });
      if (!v.name.trim()) next.name = title + " type name is required";
      else if (others.some(function (s) { return s.name.toLowerCase() === v.name.trim().toLowerCase(); })) next.name = "A " + lowerTitle + " with this name already exists";
      if (!v.key.trim()) next.key = title + " key is required";
      else if (!/^[a-z0-9_-]+$/.test(v.key.trim())) next.key = "Use lowercase letters, numbers, - or _ only";
      else if (others.some(function (s) { return s.key === v.key.trim(); })) next.key = "This key is already in use";
      md.errors = next;
      return Object.keys(next).length === 0;
    }

    function submitForm() {
      var md = modal;
      if (!md || md.isSaving || md.mode === "view") return;
      if (!validate()) {
        paintModal();
        CRM.toast.error("Please fix the highlighted fields");
        return;
      }
      md.isSaving = true;
      paintModal();
      // Simulated API latency to match the rest of the app
      setTimeout(function () {
        var v = md.values;
        md.isSaving = false;
        if (modal !== md) return;
        handleSubmit({ name: v.name.trim(), key: v.key.trim(), description: v.description.trim(), status: v.status });
      }, 1200);
    }

    function bindModal(m) {
      m.body.addEventListener("input", function (e) {
        var md = modal; if (!md) return;
        var t = e.target;
        if (t.id === "svc-name") {
          var name = t.value.toUpperCase().replace(/\s+/g, "_");
          md.values.name = name;
          if (!md.keyTouched) md.values.key = deriveKey(name);
          md.errors.name = undefined;
          if (!md.keyTouched) md.errors.key = undefined;
          paintModal();
        } else if (t.id === "svc-key") {
          md.keyTouched = true;
          md.values.key = t.value.toLowerCase();
          md.errors.key = undefined;
          paintModal();
        } else if (t.id === "svc-desc") {
          md.values.description = t.value;
        }
      });
      m.body.addEventListener("crm:select", function (e) {
        if (modal && e.target.hasAttribute("data-cg-status")) { modal.values.status = e.detail.value; }
      });
      m.body.addEventListener("submit", function (e) { e.preventDefault(); submitForm(); });
      m.footer.addEventListener("click", function (e) {
        var md = modal; if (!md) return;
        if (e.target.closest("[data-cg-close]")) { if (!md.isSaving) m.close(); return; }
        if (e.target.closest("[data-cg-submit]")) { submitForm(); return; }
        if (e.target.closest("[data-cg-edit]")) { if (md.item) openModal("edit", md.item); }
      });
    }

    /* ------------------------------------------------------------------ */
    /* Delete confirmation                                                 */
    /* ------------------------------------------------------------------ */
    function openDelete(item) {
      var isDeleting = false;
      var footer = function () {
        return ui.button("Cancel", { variant: "outline", disabled: isDeleting, attrs: "data-del-cancel" }) +
          '<button type="button" data-del-ok class="' + ui.btnClass("destructive", "default", "min-w-[110px]") + '"' + (isDeleting ? " disabled" : "") + ">" +
          (isDeleting ? CRM.icon("Loader2", "w-4 h-4 mr-2 animate-spin") + " Deleting..." : "Delete") + "</button>";
      };
      var m = ui.modal({
        title: "Delete " + title,
        body: String(html`<p class="text-[0.92rem] text-[var(--foreground)]">
            Are you sure you want to delete <span class="font-mono font-semibold">${item.name}</span>?
          </p>
          <p class="text-[0.85rem] text-[var(--muted-foreground)] mt-2">
            Products and offers linked to this ${word} may stop working. This action cannot be undone.
          </p>`),
        footer: footer(),
        onBeforeClose: function () { return !isDeleting; },
      });
      m.footer.addEventListener("click", function (e) {
        if (e.target.closest("[data-del-cancel]")) { m.close(); return; }
        if (e.target.closest("[data-del-ok]") && !isDeleting) {
          isDeleting = true;
          m.setFooter(footer());
          setTimeout(function () {
            state.items = state.items.filter(function (s) { return s.id !== item.id; });
            renderBody();
            CRM.toast.success(item.name + " deleted");
            isDeleting = false;
            m.close();
          }, 1200);
        }
      });
    }

    renderBody();
    startLoading();
  }

  CRM.contactGroups = { mount: mount, formatNow: formatNow, deriveKey: deriveKey };
})();
