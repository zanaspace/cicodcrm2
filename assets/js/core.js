/*
 * CICOD CRM — static HTML runtime.
 * Ports the Next.js app shell (AppLayout, Sidebar, Header, Favorites, ProfileMenu, Toaster) and the
 * shared UI primitives (components/ui/*) to plain JavaScript. Load order on every page:
 *   icons.js -> data.js -> core.js, then the page script calls CRM.page(fn).
 */
(function () {
  "use strict";
  var CRM = (window.CRM = window.CRM || {});

  /* ------------------------------------------------------------------ *
   * Paths & routing: Next.js routes  <->  HTML files
   * ------------------------------------------------------------------ */
  var script = document.currentScript;
  CRM.ROOT = script ? script.src.replace(/assets\/js\/core\.js(\?.*)?$/, "") : "../";

  /** Next.js route -> HTML file (relative to the site root). [id]/[code] become ?id= / ?code=. */
  CRM.ROUTES = [
    ["/", "sprint-1-app-shell/dashboard.html"],
    ["/login", "sprint-1-app-shell/login.html"],
    ["/crm/settings/currencies", "sprint-2-catalogue/currencies.html"],
    ["/crm/settings/continents", "sprint-2-catalogue/continents.html"],
    ["/crm/settings/countries", "sprint-2-catalogue/countries.html"],
    ["/crm/settings/states", "sprint-2-catalogue/states.html"],
    ["/crm/settings/counties", "sprint-2-catalogue/counties.html"],
    ["/crm/settings/business-sectors", "sprint-2-catalogue/business-sectors.html"],
    ["/crm/settings/business-types", "sprint-2-catalogue/business-types.html"],
    ["/crm/settings/payment-channel", "sprint-2-catalogue/payment-channel.html"],
    ["/crm/service-type", "sprint-2-catalogue/service-types.html"],
    ["/crm/service-type/[id]", "sprint-2-catalogue/service-type-editor.html"],
    ["/crm/product-management/product-types", "sprint-2-catalogue/product-types.html"],
    ["/crm/product-management/bundle-groups", "sprint-2-catalogue/bundle-groups.html"],

    ["/crm/product-management/products", "sprint-2-catalogue/legacy-products.html"],
    ["/crm/product-management/products/[id]", "sprint-2-catalogue/product-editor.html"],
    ["/crm/product-management/product-captions", "sprint-2-catalogue/legacy-product-captions.html"],
    ["/crm/product-management/offers/single-offers", "sprint-2-catalogue/legacy-single-offers.html"],
    ["/crm/product-management/offers/single-offers/[id]", "sprint-2-catalogue/single-offer-editor.html"],
    ["/crm/product-management/offers/bundles", "sprint-2-catalogue/legacy-bundle-offers.html"],
    ["/crm/product-management/offers/bundles/[id]", "sprint-2-catalogue/bundle-offer-editor.html"],

    ["/crm/customer-mgt/customers", "sprint-3-customers/customers.html"],
    ["/crm/customer-mgt/customers/[id]", "sprint-3-customers/customer-360.html"],

    ["/crm/billing", "sprint-4-billing/overview.html"],
    ["/crm/billing/payments", "sprint-4-billing/payments.html"],
    ["/crm/billing/collections", "sprint-4-billing/collections.html"],
    ["/crm/billing/dunning", "sprint-4-billing/dunning-policies.html"],
    ["/crm/billing/dunning/[id]", "sprint-4-billing/policy-editor.html"],

    ["/crm/growth/leads", "sprint-5-growth/leads.html"],
    ["/crm/growth/leads/[id]", "sprint-5-growth/lead.html"],
    ["/crm/growth/partners", "sprint-5-growth/partners.html"],
    ["/crm/growth/partners/[id]", "sprint-5-growth/partner.html"],
    ["/crm/growth/commission", "sprint-5-growth/commission-plans.html"],

    ["/crm/growth/campaigns", "sprint-6-messaging/campaigns.html"],
    ["/crm/growth/campaigns/[id]", "sprint-6-messaging/campaign-editor.html"],
    ["/crm/growth/messaging", "sprint-6-messaging/templates.html"],
    ["/crm/growth/messaging/subscribers", "sprint-6-messaging/subscribers.html"],
    ["/crm/contact-group-lifecycle", "sprint-6-messaging/contact-group-lifecycle.html"],
    ["/crm/contact-group-type", "sprint-6-messaging/contact-group-types.html"],
    ["/crm/manage-contact-group", "sprint-6-messaging/contact-groups.html"],
    ["/crm/marketing-channel", "sprint-6-messaging/marketing-channels.html"],

    ["/crm/settings", "sprint-7-admin/users.html"],
    ["/crm/settings/users", "sprint-7-admin/users.html"],
    ["/crm/settings/roles", "sprint-7-admin/roles.html"],
    ["/crm/settings/audit", "sprint-7-admin/audit-log.html"],
    ["/crm/settings/profile", "sprint-7-admin/profile.html"],
    ["/crm/settings/api-keys", "sprint-7-admin/api-keys.html"],
    ["/crm/settings/notifications", "sprint-7-admin/notifications.html"],

    ["/crm/ui-kit", "sprint-0-design-system/ui-kit.html"],
    ["/crm/launch", "sprint-8-launch/screen-inventory.html"],
    ["/crm/roadmap", "roadmap.html"],
    ["/roadmap", "roadmap.html"],
    ["/crm-module-map.html", "crm-module-map.html"],
  ];

  function routeRegex(pattern) {
    return new RegExp("^" + pattern.replace(/[.*+?^${}()|\\]/g, "\\$&").replace(/\\\[(\w+)\\\]|\[(\w+)\]/g, "([^/]+)") + "$");
  }
  function routeKeys(pattern) {
    return (pattern.match(/\[(\w+)\]/g) || []).map(function (k) { return k.slice(1, -1); });
  }

  /**
   * CRM.href("/crm/customer-mgt/customers/23488?tab=billing") -> ".../sprint-3-customers/customer-360.html?id=23488&tab=billing"
   * Use it for every link so pages behave like the Next.js routes they replace.
   */
  CRM.href = function (path) {
    if (!path) return "#";
    if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
    var hash = "";
    var h = path.indexOf("#");
    if (h >= 0) { hash = path.slice(h); path = path.slice(0, h); }
    var q = path.indexOf("?");
    var pathname = q >= 0 ? path.slice(0, q) : path;
    var query = new URLSearchParams(q >= 0 ? path.slice(q + 1) : "");
    if (pathname.length > 1) pathname = pathname.replace(/\/$/, "");
    for (var i = 0; i < CRM.ROUTES.length; i++) {
      var r = CRM.ROUTES[i];
      var m = pathname.match(routeRegex(r[0]));
      if (!m) continue;
      var out = new URLSearchParams();
      routeKeys(r[0]).forEach(function (k, j) { out.set(k, decodeURIComponent(m[j + 1])); });
      query.forEach(function (v, k) { out.set(k, v); });
      var qs = out.toString();
      return CRM.ROOT + r[1] + (qs ? "?" + qs : "") + hash;
    }
    return CRM.ROOT + "sprint-8-launch/screen-inventory.html?missing=" + encodeURIComponent(pathname);
  };
  CRM.go = function (path) { if (typeof carryToast === "function") carryToast(); location.href = CRM.href(path); };

  CRM.params = new URLSearchParams(location.search);
  /** The Next.js route pattern of this page, from <body data-route>. */
  CRM.routePattern = "";
  /** The Next.js pathname of this page with params filled in (e.g. /crm/customer-mgt/customers/23488). */
  CRM.path = "/";
  function computePath() {
    CRM.params = new URLSearchParams(location.search);
    var pattern = CRM.routePattern;
    CRM.routeParams = {};
    CRM.path = pattern.replace(/\[(\w+)\]/g, function (_, k) {
      var v = CRM.params.get(k) || "";
      CRM.routeParams[k] = v;
      return encodeURIComponent(v);
    });
  }
  /** Query params that are not part of the route ([id], [code]) — what a Next page sees as searchParams. */
  CRM.query = function () {
    var q = new URLSearchParams(location.search);
    Object.keys(CRM.routeParams || {}).forEach(function (k) { q.delete(k); });
    return q;
  };
  /**
   * Like router.replace() with new search params: CRM.setParams({ segment: "overdue", page: null }).
   * null/"" removes a key. Fires "crm:urlchange" so the header star refreshes.
   */
  CRM.setParams = function (patch, opts) {
    var q = new URLSearchParams(location.search);
    Object.keys(patch).forEach(function (k) {
      var v = patch[k];
      if (v === null || v === undefined || v === "" || v === false) q.delete(k); else q.set(k, String(v));
    });
    var qs = q.toString();
    var url = location.pathname + (qs ? "?" + qs : "") + location.hash;
    if (opts && opts.push) history.pushState(null, "", url); else history.replaceState(null, "", url);
    computePath();
    window.dispatchEvent(new Event("crm:urlchange"));
  };

  /* ------------------------------------------------------------------ *
   * Small helpers
   * ------------------------------------------------------------------ */
  CRM.esc = function (s) {
    return s === null || s === undefined ? "" : String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  /** Tagged template that escapes interpolations unless wrapped in CRM.raw(). Arrays are joined. */
  function Raw(s) { this.s = s; }
  Raw.prototype.toString = function () { return this.s; };
  CRM.raw = function (s) { return new Raw(s); };
  CRM.html = function (strings) {
    var out = strings[0];
    for (var i = 1; i < arguments.length; i++) {
      var v = arguments[i];
      if (Array.isArray(v)) v = v.join("");
      else if (v instanceof Raw) v = v.s;
      else if (v === false || v === null || v === undefined) v = "";
      else v = CRM.esc(v);
      out += v + strings[i];
    }
    return CRM.raw(out);
  };
  CRM.$ = function (sel, root) { return (root || document).querySelector(sel); };
  CRM.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  /** Delegated events: CRM.on(root, "click", "[data-action=save]", (e, el) => ...). */
  CRM.on = function (root, type, selector, fn) {
    root.addEventListener(type, function (e) {
      var el = e.target.closest ? e.target.closest(selector) : null;
      if (el && root.contains(el)) fn(e, el);
    });
  };
  /** Re-render a container's HTML, keeping focus and caret in the field that had it (matched by id / name / data-keep). */
  CRM.render = function (el, html) {
    if (!el) return;
    var a = document.activeElement, sel = null, start = null, end = null;
    if (a && el.contains(a)) {
      if (a.id) sel = "#" + CSS.escape(a.id);
      else if (a.getAttribute("data-keep")) sel = '[data-keep="' + a.getAttribute("data-keep") + '"]';
      else if (a.name) sel = '[name="' + a.name + '"]';
      try { start = a.selectionStart; end = a.selectionEnd; } catch (e) {}
    }
    el.innerHTML = String(html);
    CRM.hydrateIcons(el);
    if (sel) {
      var n = el.querySelector(sel);
      if (n) { n.focus(); try { if (start !== null) n.setSelectionRange(start, end); } catch (e) {} }
    }
  };
  /** Calls fn now and whenever any of the stores change. Returns an unsubscribe function. */
  CRM.watch = function (stores, fn) {
    var queued = false;
    var run = function () { if (queued) return; queued = true; Promise.resolve().then(function () { queued = false; fn(); }); };
    var offs = stores.map(function (s) { return s.subscribe(run); });
    fn();
    return function () { offs.forEach(function (o) { o(); }); };
  };
  CRM.fmt = CRM.lib ? CRM.lib("format") : {};

  /* ------------------------------------------------------------------ *
   * Icons (lucide-react, by component name)
   * ------------------------------------------------------------------ */
  /** CRM.icon("Users", "w-4 h-4", { fill: "currentColor", "stroke-width": 3 }) -> <svg> string. */
  CRM.icon = function (name, cls, attrs) {
    var def = CRM.ICONS && CRM.ICONS[name];
    if (!def) { console.warn("CRM.icon: unknown icon", name); def = ["circle", '<circle cx="12" cy="12" r="10"/>']; }
    attrs = attrs || {};
    var a = {
      xmlns: "http://www.w3.org/2000/svg", width: 24, height: 24, viewBox: "0 0 24 24",
      fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round",
    };
    Object.keys(attrs).forEach(function (k) { a[k] = attrs[k]; });
    if (!("aria-hidden" in attrs)) a["aria-hidden"] = "true";
    a["class"] = "lucide lucide-" + def[0] + (cls ? " " + cls : "");
    return "<svg " + Object.keys(a).map(function (k) { return k + '="' + CRM.esc(a[k]) + '"'; }).join(" ") + ">" + def[1] + "</svg>";
  };
  /** Turns <i data-icon="Users" class="w-4 h-4"></i> placeholders into SVGs (runs automatically). */
  CRM.hydrateIcons = function (root) {
    CRM.$$("i[data-icon]", root || document).forEach(function (el) {
      var attrs = {};
      for (var i = 0; i < el.attributes.length; i++) {
        var at = el.attributes[i];
        if (at.name !== "data-icon" && at.name !== "class") attrs[at.name] = at.value;
      }
      var tmp = document.createElement("span");
      tmp.innerHTML = CRM.icon(el.getAttribute("data-icon"), el.getAttribute("class") || "", attrs);
      el.replaceWith(tmp.firstChild);
    });
  };
  var iconObserver = new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      for (var j = 0; j < list[i].addedNodes.length; j++) {
        var n = list[i].addedNodes[j];
        if (n.nodeType === 1 && (n.matches("i[data-icon]") || n.querySelector("i[data-icon]"))) { CRM.hydrateIcons(n.parentNode || n); }
      }
    }
  });

  /* ------------------------------------------------------------------ *
   * UI primitives — same classes as components/ui/*.tsx
   * ------------------------------------------------------------------ */
  var cn = function () { return CRM.cn.apply(null, arguments); };
  var ui = (CRM.ui = {});

  var BTN_BASE = "inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-semibold font-heading transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ring)] disabled:pointer-events-none disabled:opacity-50";
  var BTN_VARIANTS = {
    default: "bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[#1C3252] shadow-sm",
    secondary: "bg-[var(--secondary)] text-[var(--secondary-foreground)] hover:bg-[var(--muted)] shadow-sm",
    outline: "border border-[var(--border)] bg-transparent hover:bg-[var(--accent-soft)] hover:text-[var(--foreground)]",
    ghost: "bg-transparent hover:bg-[var(--accent-soft)] hover:text-[var(--foreground)]",
    destructive: "bg-[var(--destructive)] text-[var(--destructive-foreground)] hover:opacity-90 shadow-sm",
  };
  var BTN_SIZES = { default: "h-10 px-4 py-2", sm: "h-8 rounded-full px-3 text-xs", lg: "h-11 rounded-full px-8", icon: "h-9 w-9 rounded-full" };
  /** Class string of <Button variant size className>. */
  ui.btnClass = function (variant, size, extra) {
    return cn(BTN_BASE, BTN_VARIANTS[variant || "default"], BTN_SIZES[size || "default"], extra);
  };
  /**
   * <Button>: ui.button("Save", { variant, size, cls, icon: "Plus", iconCls, attrs: 'data-action="save"', type, disabled, href })
   * `label` is HTML (escape user text yourself or pass CRM.html``).
   */
  ui.button = function (label, o) {
    o = o || {};
    var inner = (o.icon ? CRM.icon(o.icon, o.iconCls || "w-4 h-4 mr-2") : "") + String(label);
    var cls = ui.btnClass(o.variant, o.size, o.cls);
    if (o.href) return '<a href="' + CRM.esc(o.href) + '" class="' + cls + '" ' + (o.attrs || "") + ">" + inner + "</a>";
    return '<button type="' + (o.type || "button") + '" class="' + cls + '"' + (o.disabled ? " disabled" : "") + " " + (o.attrs || "") + ">" + inner + "</button>";
  };

  var BADGE_BASE = "inline-flex items-center rounded-full px-3 py-1 text-[0.72rem] font-bold font-heading uppercase tracking-[0.02em] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2";
  var BADGE_VARIANTS = {
    default: "bg-[var(--primary)] text-[var(--primary-foreground)]",
    success: "bg-[var(--ok-s)] text-[var(--ok)]",
    warning: "bg-[var(--warn-s)] text-[var(--warn)]",
    destructive: "bg-[var(--bad-s)] text-[var(--bad)]",
    info: "bg-[var(--info-s)] text-[var(--info)]",
    pick: "bg-[var(--pick-s)] text-[var(--pick)]",
    secondary: "bg-[var(--secondary)] text-[var(--secondary-foreground)]",
    muted: "bg-[var(--muted)] text-[var(--muted-foreground)]",
  };
  ui.badgeClass = function (variant, extra) { return cn(BADGE_BASE, BADGE_VARIANTS[variant || "default"], extra); };
  /** <Badge variant className>{html}</Badge> */
  ui.badge = function (html, variant, cls, attrs) {
    return '<div class="' + ui.badgeClass(variant, cls) + '" ' + (attrs || "") + ">" + html + "</div>";
  };

  /** One place that decides the colour of every status in the app (StatusBadge.tsx). */
  ui.STATUS_VARIANTS = {
    Active: "success", Suspended: "destructive", Inactive: "destructive",
    healthy: "success", trial: "info", trial_ending: "warning", due_soon: "warning", overdue: "destructive", suspended: "destructive",
    reminder: "info", warning: "warning", grace: "warning", ready_to_suspend: "destructive", paused: "muted", no_policy: "secondary",
    Live: "success", Draft: "muted", Archived: "secondary",
    Paid: "success", Failed: "destructive", Refunded: "muted", Pending: "warning", Open: "info", Resolved: "success",
  };
  /** <StatusBadge status label className dot> */
  ui.statusBadge = function (status, label, cls, dot) {
    return ui.badge((dot === false ? "" : '<span aria-hidden="true" class="w-1.5 h-1.5 rounded-full bg-current"></span>') + CRM.esc(label === undefined || label === null ? status : label),
      ui.STATUS_VARIANTS[status] || "muted", cn("gap-1.5 whitespace-nowrap", cls));
  };

  /** <PageHeader title subtitle actions>{children}</PageHeader> — all args are HTML. */
  ui.pageHeader = function (title, subtitle, actions, children) {
    return '<div class="flex items-start justify-between gap-6 mb-8"><div class="min-w-0">' +
      '<h1 class="text-3xl font-heading font-extrabold text-[var(--foreground)] tracking-tight m-0">' + title + "</h1>" +
      (subtitle ? '<p class="text-[var(--muted-foreground)] mt-1">' + subtitle + "</p>" : "") + (children || "") + "</div>" +
      (actions ? '<div class="flex items-center gap-3 shrink-0">' + actions + "</div>" : "") + "</div>";
  };

  var ALERT_TONES = {
    default: { box: "border-[var(--border)] bg-[var(--card)]", title: "text-[var(--foreground)]", desc: "text-[var(--muted-foreground)]", icon: "Info", ic: "text-[var(--foreground)]" },
    info: { box: "border-[rgba(59,130,246,.3)] bg-[rgba(59,130,246,.03)]", title: "text-[var(--info)]", desc: "text-[var(--muted-foreground)]", icon: "Info", ic: "text-[var(--info)]" },
    warning: { box: "border-[rgba(245,158,11,.35)] bg-[rgba(245,158,11,.04)]", title: "text-[var(--foreground)]", desc: "text-[var(--muted-foreground)]", icon: "AlertTriangle", ic: "text-[var(--warning)]" },
    destructive: { box: "border-[rgba(239,68,68,.3)] bg-[rgba(239,68,68,.02)]", title: "text-[var(--destructive)]", desc: "text-[var(--destructive)]", icon: "AlertCircle", ic: "text-[var(--destructive)]" },
  };
  /** <Alert tone title actions className>{bodyHtml}</Alert> */
  ui.alert = function (o) {
    var t = ALERT_TONES[o.tone || "default"];
    return '<div role="' + (o.tone === "destructive" ? "alert" : "status") + '" class="' + cn("flex gap-4 p-5 rounded-[var(--radius)] border shadow-[0_4px_12px_rgba(0,0,0,0.02)]", t.box, o.cls) + '">' +
      CRM.icon(t.icon, cn("w-5 h-5 shrink-0 mt-0.5", t.ic)) +
      '<div class="flex-1 min-w-0"><div class="' + cn("font-heading font-bold text-[1rem] mb-1", t.title) + '">' + o.title + "</div>" +
      (o.body ? '<div class="' + cn("text-[0.9rem]", t.desc) + '">' + o.body + "</div>" : "") + "</div>" +
      (o.actions ? '<div class="flex items-center gap-2 shrink-0 self-center">' + o.actions + "</div>" : "") + "</div>";
  };

  /** Table.tsx classes. Wrap: <div class="${T.wrap}"><table class="${T.table}">… */
  ui.T = {
    wrap: "relative w-full overflow-auto rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm",
    table: "w-full caption-bottom text-sm border-collapse text-left",
    thead: "[&_tr]:border-b [&_tr]:border-[var(--border)]",
    tbody: "[&_tr:last-child]:border-0",
    tr: "group border-b border-[var(--border)] transition-colors hover:bg-[var(--sb-hover)] data-[state=selected]:bg-[var(--accent-soft)]",
    th: "h-11 px-4 text-left align-middle font-heading text-[0.72rem] font-semibold text-[var(--muted-foreground)] uppercase tracking-wider bg-[var(--card)] border-b border-[var(--border)] whitespace-nowrap",
    td: "p-4 align-middle text-[0.88rem] text-[var(--foreground)]",
    actionsTh: "h-11 px-4 align-middle font-heading text-[0.72rem] font-semibold text-[var(--muted-foreground)] uppercase tracking-wider text-right sticky right-0 z-10 bg-[var(--card)] border-b border-[var(--border)] w-[60px]",
    actionsTd: "p-4 align-middle text-[0.88rem] text-[var(--foreground)] text-right sticky right-0 z-10 bg-[var(--card)] group-hover:bg-[var(--sb-hover)] transition-colors w-[60px]",
  };
  ui.th = function (html, cls, attrs) { return '<th class="' + cn(ui.T.th, cls) + '" ' + (attrs || "") + ">" + html + "</th>"; };
  ui.td = function (html, cls, attrs) { return '<td class="' + cn(ui.T.td, cls) + '" ' + (attrs || "") + ">" + html + "</td>"; };
  ui.actionsTh = function () { return '<th class="' + ui.T.actionsTh + '"><span class="sr-only">Actions</span></th>'; };
  /** The pinned ⋯ cell; clicks inside never trigger the row's own click. */
  ui.actionsTd = function (html, cls) { return '<td data-stop class="' + cn(ui.T.actionsTd, cls) + '">' + html + "</td>"; };

  /**
   * <Pagination>: "Showing 1 to 10 of 97 results · Prev 1 2 3 … 10 Next".
   * Clicks fire on elements with data-page-go="N"; the size select fires "crm:select" with data-page-size.
   */
  ui.pagination = function (o) {
    var page = o.page, pageSize = o.pageSize, total = o.total, sizes = o.pageSizes || [10, 25, 50];
    var totalPages = Math.max(1, Math.ceil(total / pageSize));
    var current = Math.min(page, totalPages);
    var from = total === 0 ? 0 : (current - 1) * pageSize + 1;
    var to = Math.min(current * pageSize, total);
    var pages;
    if (totalPages <= 7) { pages = []; for (var i = 1; i <= totalPages; i++) pages.push(i); }
    else {
      var keep = [1, totalPages, current - 1, current, current + 1].filter(function (n, i, a) { return n >= 1 && n <= totalPages && a.indexOf(n) === i; }).sort(function (a, b) { return a - b; });
      pages = [];
      keep.forEach(function (n, i) { if (i > 0 && n - keep[i - 1] > 1) pages.push("..."); pages.push(n); });
    }
    var h = '<div class="p-4 border-t border-[var(--border)] bg-[var(--card)] rounded-b-xl flex items-center justify-between gap-4 flex-wrap"><div class="flex items-center gap-4">' +
      '<span class="text-[0.85rem] text-[var(--muted-foreground)]">' + (total === 0 ? "No results" : "Showing " + from + " to " + to + " of " + total.toLocaleString() + " results") + "</span>";
    if (o.onPageSizeChange !== false && o.showSize !== false) {
      h += '<div class="flex items-center gap-2 text-[0.85rem] text-[var(--muted-foreground)]">Rows per page' +
        ui.select({ options: sizes.map(String), value: String(pageSize), ariaLabel: "Rows per page", cls: "w-[80px] h-9", attrs: "data-page-size" }) + "</div>";
    }
    h += '</div><nav aria-label="Pagination" class="flex items-center gap-1">' +
      '<button type="button" class="' + ui.btnClass("ghost", "sm", "h-8 px-2 text-[var(--muted-foreground)] font-medium") + '"' + (current === 1 ? " disabled" : "") + ' data-page-go="' + (current - 1) + '">' + CRM.icon("ChevronLeft", "w-4 h-4 mr-1") + " Prev</button>";
    pages.forEach(function (n) {
      if (n === "...") { h += '<span class="w-8 flex items-center justify-center text-[var(--muted-foreground)]">…</span>'; return; }
      var on = n === current;
      h += '<button type="button" data-page-go="' + n + '"' + (on ? ' aria-current="page"' : "") + ' class="' +
        ui.btnClass(on ? "outline" : "ghost", "sm", on ? "h-8 w-8 p-0 border-[var(--border)] bg-[var(--card)] text-[var(--primary)] font-bold shadow-sm" : "h-8 w-8 p-0 text-[var(--foreground)] font-medium") + '">' + n + "</button>";
    });
    h += '<button type="button" class="' + ui.btnClass("ghost", "sm", "h-8 px-2 text-[var(--foreground)] font-medium hover:text-[var(--primary)]") + '"' + (current === totalPages ? " disabled" : "") + ' data-page-go="' + (current + 1) + '">Next ' + CRM.icon("ChevronRight", "w-4 h-4 ml-1") + "</button></nav></div>";
    return h;
  };

  /**
   * <Select>: custom dropdown. ui.select({ options, value, placeholder, ariaLabel, searchable, invalid, cls, attrs, name })
   * On pick, the root (div[data-select]) gets data-value and dispatches a bubbling "crm:select" event (detail.value).
   */
  ui.select = function (o) {
    var value = o.value || "";
    return '<div data-select class="' + cn("relative w-full select-none", o.cls) + '" data-value="' + CRM.esc(value) + '"' +
      (o.searchable ? " data-searchable" : "") + (o.name ? ' data-name="' + CRM.esc(o.name) + '"' : "") +
      ' data-options="' + CRM.esc(JSON.stringify(o.options || [])) + '" data-placeholder="' + CRM.esc(o.placeholder || "Select...") + '" ' + (o.attrs || "") + ">" +
      '<button type="button" data-select-trigger aria-haspopup="listbox" aria-expanded="false"' + (o.ariaLabel ? ' aria-label="' + CRM.esc(o.ariaLabel) + '"' : "") + (o.id ? ' id="' + CRM.esc(o.id) + '"' : "") +
      ' class="' + cn("flex items-center justify-between h-full min-h-10 w-full rounded-md border-[1.5px] border-[var(--input)] bg-[var(--card)] px-4 py-2 text-[0.85rem] text-[var(--foreground)] cursor-pointer transition-colors text-left focus:outline-none focus-visible:border-[var(--ring)]", o.invalid ? "border-[var(--destructive)]" : "") + '">' +
      '<span data-select-label class="' + cn("truncate min-w-0", !value ? "text-[var(--muted-foreground)]" : "font-medium") + '">' + CRM.esc(value || o.placeholder || "Select...") + "</span>" +
      CRM.icon("ChevronDown", "w-4 h-4 shrink-0 text-[var(--muted-foreground)] pointer-events-none") + "</button></div>";
  };
  function closeSelect(root) {
    var list = root.querySelector("[data-select-list]");
    if (list) list.remove();
    var t = root.querySelector("[data-select-trigger]");
    t.setAttribute("aria-expanded", "false");
    t.classList.remove("border-[var(--ring)]", "shadow-[0_0_0_1px_var(--ring)]");
  }
  function drawSelectList(root, query) {
    var options = JSON.parse(root.getAttribute("data-options") || "[]");
    var selected = root.getAttribute("data-value") || "";
    var visible = query ? options.filter(function (x) { return x.toLowerCase().indexOf(query.toLowerCase()) >= 0; }) : options;
    var list = root.querySelector("[data-select-list]");
    var items = (visible.length === 0 ? '<div class="px-3 py-2 text-[0.82rem] text-[var(--muted-foreground)]">No matches</div>' : "") +
      visible.map(function (opt) {
        return '<div role="option" data-option="' + CRM.esc(opt) + '" aria-selected="' + (selected === opt) + '" class="' + cn("px-3 py-2 text-[0.85rem] cursor-pointer rounded transition-colors",
          selected === opt ? "bg-[var(--accent-soft)] text-[var(--primary)] font-semibold" : "text-[var(--foreground)] hover:bg-[var(--accent-soft)] hover:text-[var(--primary)]") + '">' + CRM.esc(opt) + "</div>";
      }).join("");
    var box = list.querySelector("[data-select-items]");
    box.innerHTML = items;
  }
  function openSelect(root) {
    CRM.$$("[data-select]").forEach(function (r) { if (r !== root) closeSelect(r); });
    var t = root.querySelector("[data-select-trigger]");
    t.setAttribute("aria-expanded", "true");
    t.classList.add("border-[var(--ring)]", "shadow-[0_0_0_1px_var(--ring)]");
    var list = document.createElement("div");
    list.setAttribute("data-select-list", "");
    list.setAttribute("role", "listbox");
    list.className = "absolute top-[calc(100%+4px)] left-0 w-full min-w-[180px] max-h-[240px] overflow-y-auto bg-[var(--card)] border border-[var(--border)] rounded-md shadow-lg z-50 p-1";
    list.innerHTML = (root.hasAttribute("data-searchable") ? '<input data-select-search placeholder="Type to filter…" class="w-full h-8 mb-1 px-2 rounded border border-[var(--input)] bg-[var(--background)] text-[0.82rem] focus:outline-none focus:border-[var(--ring)]" />' : "") + "<div data-select-items></div>";
    root.appendChild(list);
    drawSelectList(root, "");
    var s = list.querySelector("[data-select-search]");
    if (s) { s.focus(); s.addEventListener("input", function () { drawSelectList(root, s.value); }); }
  }
  /** Programmatically set a ui.select's value (no event). */
  ui.setSelect = function (root, value) {
    root.setAttribute("data-value", value || "");
    var lbl = root.querySelector("[data-select-label]");
    lbl.textContent = value || root.getAttribute("data-placeholder");
    lbl.className = cn("truncate min-w-0", !value ? "text-[var(--muted-foreground)]" : "font-medium");
  };
  function pickSelect(root, value) {
    ui.setSelect(root, value);
    closeSelect(root);
    root.dispatchEvent(new CustomEvent("crm:select", { bubbles: true, detail: { value: value, name: root.getAttribute("data-name") } }));
  }
  document.addEventListener("click", function (e) {
    var trig = e.target.closest && e.target.closest("[data-select-trigger]");
    if (trig) {
      e.preventDefault();
      var root = trig.closest("[data-select]");
      if (root.querySelector("[data-select-list]")) closeSelect(root); else openSelect(root);
      return;
    }
    var opt = e.target.closest && e.target.closest("[data-select] [data-option]");
    if (opt) { e.preventDefault(); pickSelect(opt.closest("[data-select]"), opt.getAttribute("data-option")); return; }
    if (e.target.closest && e.target.closest("[data-select-list]")) { e.preventDefault(); return; }
  });
  document.addEventListener("mousedown", function (e) {
    CRM.$$("[data-select]").forEach(function (r) { if (!r.contains(e.target)) closeSelect(r); });
  });
  document.addEventListener("keydown", function (e) {
    var root = e.target.closest && e.target.closest("[data-select]");
    if (!root) return;
    if (e.key === "Escape") closeSelect(root);
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !root.hasAttribute("data-searchable")) {
      e.preventDefault();
      var options = JSON.parse(root.getAttribute("data-options") || "[]");
      var idx = options.indexOf(root.getAttribute("data-value"));
      var next = options[Math.min(options.length - 1, Math.max(0, idx + (e.key === "ArrowDown" ? 1 : -1)))];
      if (next) pickSelect(root, next);
    }
  });

  /* ---------------- Modal & Drawer ---------------- */
  var FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  var openLayers = [];
  var layerSeq = 0;
  document.addEventListener("keydown", function (e) {
    var top = openLayers[openLayers.length - 1];
    if (!top) return;
    if (e.key === "Escape") { if (document.querySelector("[data-select-list]")) return; top.close(); return; }
    if (e.key !== "Tab" || !top.trap) return;
    var items = CRM.$$(FOCUSABLE, top.panel);
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /**
   * <Modal>: var m = ui.modal({ title, body, footer, maxWidth: "max-w-lg", onClose });
   * m.el (overlay), m.panel, m.body, m.footer, m.setBody(html), m.setFooter(html), m.setTitle(text), m.close().
   */
  ui.modal = function (o) {
    var id = "crm-dlg-" + (++layerSeq);
    var prev = document.activeElement;
    var el = document.createElement("div");
    el.className = "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto modal-backdrop-enter";
    el.innerHTML = '<div class="absolute inset-0" data-overlay></div>' +
      '<div role="dialog" aria-modal="true" aria-labelledby="' + id + '" tabindex="-1" class="relative w-full ' + (o.maxWidth || "max-w-lg") + ' bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-2xl flex flex-col modal-dialog-enter focus:outline-none" style="max-height: calc(100vh - 2.5rem);">' +
      '<div class="flex items-center justify-between px-6 py-5 border-b border-[var(--border)] shrink-0"><h2 id="' + id + '" class="text-[1.1rem] font-heading font-bold text-[var(--foreground)] m-0"></h2>' +
      '<button type="button" data-close aria-label="Close dialog" class="w-8 h-8 flex items-center justify-center rounded-full bg-[var(--muted)] hover:bg-[var(--accent-soft)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">' + CRM.icon("X", "w-4 h-4") + "</button></div>" +
      '<div data-modal-body class="px-6 py-6 overflow-y-auto max-h-[70vh] flex-1 min-h-0" style="max-height: calc(100vh - 12rem); overscroll-behavior: contain;"></div>' +
      '<div data-modal-footer class="px-6 py-5 border-t border-[var(--border)] bg-[var(--background)] rounded-b-2xl flex justify-end gap-3 shrink-0"></div></div>';
    var panel = el.querySelector('[role="dialog"]');
    var m = {
      el: el, panel: panel, body: el.querySelector("[data-modal-body]"), footer: el.querySelector("[data-modal-footer]"), trap: true,
      setTitle: function (t) { el.querySelector("#" + id).textContent = t; },
      setBody: function (h) { CRM.render(m.body, h); },
      setFooter: function (h) { m.footer.style.display = h ? "" : "none"; CRM.render(m.footer, h || ""); },
      close: function () {
        if (m.closed) return;
        if (o.onBeforeClose && o.onBeforeClose() === false) return;
        m.closed = true;
        el.remove();
        openLayers.splice(openLayers.indexOf(m), 1);
        if (!openLayers.some(function (l) { return l.kind === "modal"; })) document.body.style.overflow = "unset";
        if (prev && prev.focus) prev.focus();
        if (o.onClose) o.onClose();
      },
      kind: "modal",
    };
    m.setTitle(o.title || "");
    m.body.innerHTML = o.body || "";
    m.setFooter(o.footer || "");
    el.querySelector("[data-overlay]").addEventListener("click", function () { m.close(); });
    el.querySelector("[data-close]").addEventListener("click", function () { m.close(); });
    document.body.appendChild(el);
    CRM.hydrateIcons(el);
    document.body.style.overflow = "hidden";
    openLayers.push(m);
    var first = m.body.querySelector(FOCUSABLE) || panel;
    first.focus();
    return m;
  };

  /** <Drawer>: right-hand panel. var d = ui.drawer({ title, subtitle, body, footer, onClose }); same API as ui.modal. */
  ui.drawer = function (o) {
    var id = "crm-drw-" + (++layerSeq);
    var prev = document.activeElement;
    var el = document.createElement("div");
    el.className = "fixed inset-0 z-50 flex justify-end";
    el.innerHTML = '<div class="absolute inset-0 bg-black/40 modal-backdrop-enter" data-overlay></div>' +
      '<div role="dialog" aria-modal="true" aria-labelledby="' + id + '" tabindex="-1" class="relative w-full max-w-[520px] h-full bg-[var(--card)] border-l border-[var(--border)] shadow-2xl flex flex-col focus:outline-none drawer-enter">' +
      '<div class="flex items-start justify-between gap-4 px-6 py-5 border-b border-[var(--border)]"><div class="min-w-0"><h2 id="' + id + '" class="text-[1.1rem] font-heading font-bold text-[var(--foreground)] m-0"></h2><div data-subtitle class="mt-1 text-[0.85rem] text-[var(--muted-foreground)]"></div></div>' +
      '<button type="button" data-close aria-label="Close panel" class="w-8 h-8 shrink-0 flex items-center justify-center rounded-full bg-[var(--muted)] hover:bg-[var(--accent-soft)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">' + CRM.icon("X", "w-4 h-4") + "</button></div>" +
      '<div data-modal-body class="flex-1 overflow-y-auto px-6 py-6"></div>' +
      '<div data-modal-footer class="px-6 py-4 border-t border-[var(--border)] bg-[var(--background)] flex justify-end gap-3"></div></div>';
    var panel = el.querySelector('[role="dialog"]');
    var d = {
      el: el, panel: panel, body: el.querySelector("[data-modal-body]"), footer: el.querySelector("[data-modal-footer]"), kind: "drawer",
      setTitle: function (t) { el.querySelector("#" + id).textContent = t; },
      setSubtitle: function (h) { var s = el.querySelector("[data-subtitle]"); s.style.display = h ? "" : "none"; CRM.render(s, h || ""); },
      setBody: function (h) { CRM.render(d.body, h); },
      setFooter: function (h) { d.footer.style.display = h ? "" : "none"; CRM.render(d.footer, h || ""); },
      close: function () {
        if (d.closed) return;
        d.closed = true;
        el.remove();
        openLayers.splice(openLayers.indexOf(d), 1);
        if (prev && prev.focus) prev.focus();
        if (o.onClose) o.onClose();
      },
    };
    d.setTitle(o.title || "");
    d.setSubtitle(o.subtitle || "");
    d.body.innerHTML = o.body || "";
    d.setFooter(o.footer || "");
    el.querySelector("[data-overlay]").addEventListener("click", function () { d.close(); });
    el.querySelector("[data-close]").addEventListener("click", function () { d.close(); });
    document.body.appendChild(el);
    CRM.hydrateIcons(el);
    openLayers.push(d);
    panel.focus();
    return d;
  };

  /**
   * <ConfirmDialog>: ui.confirm({ title, description (html), impact: [..], confirmLabel, tone: "danger"|"primary", reasons: [..], icon: "Ban" })
   * Resolves to { reason, note } (when reasons are given) or true; resolves null on cancel.
   */
  ui.confirm = function (o) {
    return new Promise(function (resolve) {
      var reason = "", busy = false, done = false;
      var bodyHtml = '<div class="flex flex-col gap-4">' +
        (o.icon ? '<div class="w-12 h-12 rounded-full flex items-center justify-center ' + (o.tone === "danger" ? "bg-[rgba(239,68,68,.12)] text-[var(--destructive)]" : "bg-[var(--accent)] text-[var(--primary)]") + '">' + CRM.icon(o.icon, "w-6 h-6") + "</div>" : "") +
        '<div class="text-[0.9rem] text-[var(--muted-foreground)] leading-relaxed">' + (o.description || "") + "</div>" +
        (o.impact && o.impact.length ? '<ul class="flex flex-col gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] p-4 text-[0.85rem] text-[var(--foreground)]">' + o.impact.map(function (i) { return '<li class="flex gap-2"><span class="text-[var(--primary)]">•</span>' + CRM.esc(i) + "</li>"; }).join("") + "</ul>" : "") +
        (o.reasons ? '<div class="flex flex-col gap-3"><div class="flex flex-col gap-1.5"><label class="text-[0.85rem] font-bold text-[var(--foreground)]">Reason <span class="text-[var(--destructive)]">*</span></label>' +
          ui.select({ options: o.reasons, value: "", placeholder: "Select a reason", ariaLabel: "Reason", attrs: "data-confirm-reason" }) + "</div>" +
          '<div class="flex flex-col gap-1.5"><label for="confirm-note" class="text-[0.85rem] font-bold text-[var(--foreground)]">Note <span class="font-normal text-[var(--muted-foreground)]">(optional)</span></label>' +
          '<textarea id="confirm-note" rows="3" placeholder="Visible in the customer\'s activity log" class="w-full p-3 rounded-md border-[1.5px] border-[var(--input)] bg-[var(--background)] text-[0.9rem] focus:outline-none focus:border-[var(--ring)] resize-none"></textarea></div></div>' : "") +
        "</div>";
      var footer = function () {
        return '<button type="button" data-cancel class="' + ui.btnClass("outline") + '"' + (busy ? " disabled" : "") + ">Cancel</button>" +
          '<button type="button" data-ok class="' + ui.btnClass(o.tone === "danger" ? "destructive" : "default", "default", "min-w-[130px]") + '"' + (busy || (o.reasons && !reason) ? " disabled" : "") + ">" +
          (busy ? CRM.icon("Loader2", "w-4 h-4 mr-2 animate-spin") + " Working…" : CRM.esc(o.confirmLabel || "Confirm")) + "</button>";
      };
      var m = ui.modal({
        title: o.title, body: bodyHtml, footer: footer(), maxWidth: "max-w-md",
        onBeforeClose: function () { return !busy; },
        onClose: function () { if (!done) resolve(null); },
      });
      var paint = function () { m.setFooter(footer()); };
      m.el.addEventListener("crm:select", function (e) { reason = e.detail.value; paint(); });
      m.footer.addEventListener("click", function (e) {
        if (e.target.closest("[data-cancel]")) m.close();
        if (e.target.closest("[data-ok]")) {
          busy = true; paint();
          setTimeout(function () {
            done = true; busy = false;
            var note = m.body.querySelector("#confirm-note");
            resolve(o.reasons ? { reason: reason, note: note ? note.value : "" } : true);
            m.close();
          }, 500);
        }
      });
    });
  };

  /* ---------------- Toasts ---------------- */
  var toastHost = null;
  function addToast(message, type) {
    if (!toastHost) {
      toastHost = document.createElement("div");
      toastHost.className = "fixed top-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none";
      document.body.appendChild(toastHost);
    }
    var t = document.createElement("div");
    t.className = "pointer-events-auto flex items-center gap-3 bg-[var(--card)] border border-[var(--border)] shadow-xl rounded-xl p-4 w-[350px] animate-in slide-in-from-top-5 fade-in duration-300";
    t.innerHTML = (type === "success" ? CRM.icon("CheckCircle2", "w-5 h-5 text-[var(--success)]") : type === "error" ? CRM.icon("XCircle", "w-5 h-5 text-[var(--destructive)]") : "") +
      '<span class="flex-1 text-[0.85rem] font-semibold text-[var(--foreground)]"></span>' +
      '<button type="button" class="text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">' + CRM.icon("X", "w-4 h-4") + "</button>";
    t.querySelector("span").textContent = message;
    t.querySelector("button").addEventListener("click", function () { t.remove(); });
    toastHost.appendChild(t);
    setTimeout(function () { t.remove(); }, 3000);
  }
  /** toast.success / toast.error / toast.info — also survives a page change (CRM.go right after a toast). */
  var lastToast = null;
  /** toast.success / toast.error / toast.info. A toast shown right before CRM.go() is replayed on the next page. */
  var toast = (CRM.toast = {
    success: function (m) { addToast(m, "success"); lastToast = { m: m, type: "success", at: Date.now() }; },
    error: function (m) { addToast(m, "error"); lastToast = { m: m, type: "error", at: Date.now() }; },
    info: function (m) { addToast(m, "info"); lastToast = { m: m, type: "info", at: Date.now() }; },
  });
  function carryToast() {
    if (lastToast && Date.now() - lastToast.at < 1500) { try { sessionStorage.setItem("crm-pending-toast", JSON.stringify(lastToast)); } catch (e) {} }
  }
  function replayToast() {
    try {
      var raw = sessionStorage.getItem("crm-pending-toast");
      sessionStorage.removeItem("crm-pending-toast");
      if (raw) { var t = JSON.parse(raw); addToast(t.m, t.type); }
    } catch (e) {}
  }

  /* ---------------- Popover menus (RowActionsMenu, StatusDropdown, ColumnToggle) ---------------- */
  var openMenu = null;
  function closeMenu() { if (openMenu) { openMenu.el.remove(); if (openMenu.btn) openMenu.btn.setAttribute("aria-expanded", "false"); openMenu = null; } }
  document.addEventListener("mousedown", function (e) {
    if (openMenu && !openMenu.el.contains(e.target) && !(openMenu.btn && openMenu.btn.contains(e.target))) closeMenu();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && openMenu) closeMenu(); });
  // Close popovers only on a real size change (headless/screenshot tools fire spurious resize events).
  var lastW = window.innerWidth, lastH = window.innerHeight;
  window.addEventListener("resize", function () {
    if (window.innerWidth !== lastW || window.innerHeight !== lastH) { lastW = window.innerWidth; lastH = window.innerHeight; closeMenu(); }
  });

  /** The ⋯ trigger button of RowActionsMenu. Put data-row-actions="<rowKey>" via attrs and open with ui.rowActions(). */
  ui.rowActionsTrigger = function (attrs, label, triggerCls) {
    return '<button type="button" aria-label="' + CRM.esc(label || "More actions") + '" aria-haspopup="menu" aria-expanded="false" ' + (attrs || "") +
      ' class="' + cn("w-8 h-8 inline-flex items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--accent-soft)] transition-colors", triggerCls) + '">' + CRM.icon("MoreHorizontal", "w-4 h-4") + "</button>";
  };
  /**
   * Opens the RowActionsMenu under a trigger. actions: [{ label, icon, onSelect, danger, disabled, hint }].
   * Danger actions are grouped at the bottom, in red, after a divider.
   */
  ui.rowActions = function (btn, actions) {
    if (openMenu && openMenu.btn === btn) { closeMenu(); return; }
    closeMenu();
    var MENU_W = 220, estimatedH = actions.length * 38 + 16;
    var r = btn.getBoundingClientRect();
    var top = r.bottom + estimatedH > window.innerHeight ? r.top - estimatedH - 4 : r.bottom + 4;
    var el = document.createElement("div");
    el.setAttribute("role", "menu");
    el.className = "fixed z-[60] rounded-md shadow-lg bg-[var(--popover)] border border-[var(--border)] p-1";
    el.style.cssText = "top:" + top + "px;left:" + Math.max(8, r.right - MENU_W) + "px;width:" + MENU_W + "px";
    var safe = actions.filter(function (a) { return !a.danger; }), danger = actions.filter(function (a) { return a.danger; });
    var item = function (a, i) {
      return '<button type="button" role="menuitem" data-i="' + i + '"' + (a.disabled ? " disabled" : "") + (a.hint ? ' title="' + CRM.esc(a.hint) + '"' : "") +
        ' class="' + cn("w-full flex items-center gap-2.5 px-3 py-2 text-left text-[0.85rem] rounded transition-colors disabled:opacity-40 disabled:pointer-events-none",
          a.danger ? "text-[var(--destructive)] hover:bg-[rgba(239,68,68,.1)]" : "text-[var(--foreground)] hover:bg-[var(--accent-soft)] hover:text-[var(--primary)]") + '">' +
        (a.icon ? CRM.icon(a.icon, "w-4 h-4 shrink-0") : "") + CRM.esc(a.label) + "</button>";
    };
    el.innerHTML = safe.map(function (a) { return item(a, actions.indexOf(a)); }).join("") +
      (danger.length && safe.length ? '<div class="my-1 h-px bg-[var(--border)]"></div>' : "") +
      danger.map(function (a) { return item(a, actions.indexOf(a)); }).join("");
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-i]");
      if (!b) return;
      e.stopPropagation();
      closeMenu();
      actions[+b.getAttribute("data-i")].onSelect();
    });
    document.body.appendChild(el);
    btn.setAttribute("aria-expanded", "true");
    openMenu = { el: el, btn: btn };
    var follow = function () {
      if (!openMenu || openMenu.el !== el) { window.removeEventListener("scroll", follow, true); return; }
      var rr = btn.getBoundingClientRect();
      if (rr.bottom < 0 || rr.top > window.innerHeight || !document.body.contains(btn)) { closeMenu(); return; }
      el.style.top = (rr.bottom + estimatedH > window.innerHeight ? rr.top - estimatedH - 4 : rr.bottom + 4) + "px";
      el.style.left = Math.max(8, rr.right - MENU_W) + "px";
    };
    window.addEventListener("scroll", follow, true);
  };

  /** <StatusDropdown status>: badge with chevron; open with ui.statusDropdown(el, status, options, onChange). */
  ui.statusDropdownTrigger = function (status, attrs) {
    var variant = status === "Active" ? "success" : status === "Pending" ? "warning" : status === "Suspended" || status === "Inactive" ? "destructive" : "default";
    return '<div class="relative inline-block select-none"><div class="cursor-pointer inline-block" ' + (attrs || "") + ">" +
      ui.badge(CRM.esc(status) + CRM.icon("ChevronDown", "w-3 h-3"), variant, "flex items-center gap-1 px-2.5 transition-opacity hover:opacity-80") + "</div></div>";
  };
  ui.statusDropdown = function (trigger, status, options, onChange) {
    if (openMenu && openMenu.btn === trigger) { closeMenu(); return; }
    closeMenu();
    options = options || ["Active", "Pending", "Suspended"];
    var el = document.createElement("div");
    el.className = "absolute top-[calc(100%+4px)] left-0 w-[120px] bg-[var(--card)] border border-[var(--border)] rounded-md shadow-lg z-50 p-1";
    el.innerHTML = options.map(function (opt) {
      return '<div data-opt="' + CRM.esc(opt) + '" class="' + cn("px-3 py-1.5 text-[0.8rem] font-medium cursor-pointer rounded transition-colors", status === opt ? "bg-[var(--accent-soft)] text-[var(--primary)] font-semibold" : "text-[var(--foreground)] hover:bg-[var(--accent-soft)] hover:text-[var(--primary)]") + '">' + CRM.esc(opt) + "</div>";
    }).join("");
    el.addEventListener("click", function (e) { var o = e.target.closest("[data-opt]"); if (o) { closeMenu(); onChange(o.getAttribute("data-opt")); } });
    trigger.parentNode.appendChild(el);
    openMenu = { el: el, btn: trigger };
  };

  /** <ColumnToggle>: "Customize View" button. ui.columnToggle(btn, columns [{id,label}], activeIds, onChange). */
  ui.columnToggleButton = function (attrs) {
    return '<div class="relative inline-block text-left"><button type="button" ' + (attrs || "") + ' class="' + ui.btnClass("outline", "sm", "h-9 border-1.5 border-[var(--input)] bg-[var(--card)] text-[var(--foreground)]") + '">' +
      CRM.icon("SlidersHorizontal", "w-4 h-4 mr-2 text-[var(--muted-foreground)]") + "Customize View</button></div>";
  };
  ui.columnToggle = function (btn, columns, active, onChange) {
    if (openMenu && openMenu.btn === btn) { closeMenu(); return; }
    closeMenu();
    var el = document.createElement("div");
    el.className = "absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-[var(--popover)] border border-[var(--border)] z-50 p-1";
    var paint = function () {
      el.innerHTML = '<div class="px-3 py-2 text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider border-b border-[var(--border)] mb-1">Toggle Columns</div><div class="max-h-[250px] overflow-y-auto">' +
        columns.map(function (c) {
          var on = active.indexOf(c.id) >= 0;
          return '<div data-col="' + c.id + '" class="flex items-center px-3 py-2 text-[0.85rem] cursor-pointer rounded-sm hover:bg-[var(--accent-soft)] hover:text-[var(--primary)] transition-colors"><div class="' +
            cn("w-4 h-4 mr-3 flex items-center justify-center rounded-[3px] border", on ? "bg-[var(--primary)] border-[var(--primary)] text-white" : "border-[var(--input)] bg-[var(--background)]") + '">' +
            (on ? CRM.icon("Check", "w-3 h-3 text-[var(--primary-foreground)]") : "") + '</div><span class="text-[var(--popover-foreground)]">' + CRM.esc(c.label) + "</span></div>";
        }).join("") + "</div>";
    };
    paint();
    el.addEventListener("click", function (e) {
      var c = e.target.closest("[data-col]");
      if (!c) return;
      var id = c.getAttribute("data-col");
      if (active.indexOf(id) >= 0) { if (active.length > 3) active = active.filter(function (x) { return x !== id; }); }
      else active = active.concat([id]);
      paint();
      onChange(active);
    });
    btn.parentNode.appendChild(el);
    openMenu = { el: el, btn: btn };
  };

  /** <BarList rows max unit>: rows [{ key, label, value, display, href (Next route) }]. */
  ui.barList = function (rows, max, unit) {
    return '<ul class="flex flex-col gap-3" aria-label="Bar chart">' + rows.map(function (r) {
      return '<li><a href="' + CRM.href(r.href) + '" title="' + CRM.esc(r.label + ": " + r.display + " " + unit) + '" class="group grid grid-cols-[170px_1fr_auto] items-center gap-4 rounded-md -mx-2 px-2 py-1 hover:bg-[var(--sidebar-accent)] focus-visible:outline-2 focus-visible:outline-[var(--ring)]">' +
        '<span class="text-[0.85rem] text-[var(--foreground)] truncate">' + CRM.esc(r.label) + "</span>" +
        '<span class="h-3 rounded-r-[4px] bg-[var(--muted)]/50 overflow-hidden"><span class="block h-full rounded-r-[4px] bg-[var(--primary)] group-hover:opacity-80 transition-opacity" style="width:' + Math.max(r.value ? 2 : 0, (r.value / max) * 100) + '%"></span></span>' +
        '<span class="text-[0.85rem] font-semibold text-[var(--foreground)] font-mono text-right min-w-[80px]">' + CRM.esc(r.display) + "</span></a></li>";
    }).join("") + "</ul>";
  };

  /** <WorkflowStepper /> */
  ui.workflowStepper = function () {
    var steps = [["Request", "Form, email or API"], ["Route", "To the right process"], ["Assign", "Queue or self-claim"], ["Collaborate", "People & documents"], ["Approve", "Rules & sign-off"], ["Fulfil", "Deliver the outcome"], ["Record", "Captured & retained"], ["Measure", "SLA & performance"]];
    return '<div class="w-full bg-gradient-to-r from-[#162032] via-[#0f172a] to-[#162032] p-10 rounded-2xl border border-[#1e293b] shadow-2xl overflow-hidden relative"><div class="absolute top-[48px] left-0 w-full px-12 z-0"><div class="h-1 bg-[var(--primary)] shadow-[0_0_15px_3px_rgba(242,169,59,0.5)] w-full"></div></div><div class="flex items-start justify-between relative z-10 px-4">' +
      steps.map(function (s, i) {
        return '<div class="flex flex-col items-center text-center w-24"><div class="w-5 h-5 rounded-full bg-[var(--primary)] mb-5 shadow-[0_0_20px_5px_rgba(242,169,59,0.4)] relative"><div class="absolute inset-0 bg-white/30 rounded-full"></div></div><div class="flex flex-col gap-1"><span class="font-heading font-bold text-[0.85rem] ' + (i === steps.length - 1 ? "text-[var(--primary)]" : "text-white") + '">' + s[0] + '</span><span class="text-[0.65rem] text-[#9DB0C6] leading-tight font-medium">' + s[1] + "</span></div></div>";
      }).join("") + "</div></div>";
  };

  /* ------------------------------------------------------------------ *
   * App shell: Sidebar
   * ------------------------------------------------------------------ */
  var nav = CRM.lib("nav");
  var favLib = CRM.lib("favorites");
  var NAV = nav.NAV;
  var collapsed = true;
  try { var saved = localStorage.getItem("cicod_crm_sidebar_collapsed"); if (saved !== null) collapsed = saved === "true"; } catch (e) {}
  var openGroups = {}; // accordion state survives sidebar re-renders
  var openFolders = {};

  var ACTION_ICON = { "new-customer": "UserPlus", "new-lead": "Funnel", "new-campaign": "Megaphone", "new-offer": "Tag", "add-partner": "Briefcase", "invite-user": "UserCog", "generate-key": "KeyRound" };
  function favoriteIcon(f) {
    if (f.kind === "action" && f.actionId) return ACTION_ICON[f.actionId] || "Plus";
    var m = nav.matchNav(f.href.split("?")[0]);
    return m ? m.group.icon : "Star";
  }
  function currentFull() {
    var q = CRM.query();
    CRM.lib("useUrlFlag").ACTION_FLAGS.forEach(function (f) { q.delete(f); });
    var qs = q.toString();
    return { pathname: CRM.path, query: q, full: qs ? CRM.path + "?" + qs : CRM.path };
  }

  function sidebarHtml() {
    var match = nav.matchNav(CRM.path);
    var c = collapsed;
    var h = '<div class="h-[70px] px-5 flex items-center ' + (c ? "justify-center px-0" : "justify-between") + ' border-b border-[var(--sidebar-border)] overflow-hidden">' +
      (!c ? '<a href="' + CRM.href("/") + '" class="h-[58px] flex items-center shrink-0" aria-label="CICOD CRM home"><img src="' + CRM.ROOT + 'assets/images/cicod-crm-logo-light.png" alt="CICOD CRM" class="logo-light h-full w-auto object-contain" /><img src="' + CRM.ROOT + 'assets/images/cicod-crm-logo-dark.png" alt="CICOD CRM" class="logo-dark h-full w-auto object-contain" /></a>' : "") +
      '<button type="button" data-sb-toggle aria-label="' + (c ? "Expand sidebar" : "Collapse sidebar") + '" class="text-[var(--sidebar-foreground)] hover:text-[var(--sidebar-accent-foreground)] transition-colors p-1.5 rounded-md hover:bg-[var(--sidebar-accent)] shrink-0">' + CRM.icon("PanelLeft", "w-5 h-5") + "</button></div>";

    h += '<nav aria-label="Main" class="flex-1 overflow-y-auto ' + (c ? "p-2" : "p-4") + ' custom-scrollbar">';
    // Favorites
    var favorites = favLib.favoritesStore.get();
    var full = currentFull().full;
    h += '<ul aria-label="Favorites" class="flex flex-col gap-0.5">';
    h += c ? '<li aria-hidden="true" class="h-0 border-b border-[var(--sidebar-border)] w-8 mx-auto mb-3 mt-1"></li>' :
      '<li class="flex items-center justify-between px-3 pt-2 pb-2"><span class="text-[0.75rem] text-[var(--sidebar-caption)] uppercase font-semibold tracking-wider flex items-center gap-1.5">' + CRM.icon("Star", "w-3.5 h-3.5") + ' Favorites</span>' +
      '<button type="button" data-fav-manage aria-label="Manage favorites" title="Manage favorites" class="p-1 rounded-md text-[var(--sidebar-foreground)] hover:text-[var(--sidebar-accent-foreground)] hover:bg-[var(--sidebar-accent)]">' + CRM.icon("Settings2", "w-4 h-4") + "</button></li>";
    if (!favorites.length && !c) h += '<li class="px-3 pb-1 text-[0.8rem] text-[var(--muted-foreground)]">Star ' + CRM.icon("Star", "w-3.5 h-3.5 inline -mt-0.5") + " a page in the top bar to pin it here.</li>";
    favorites.forEach(function (f) {
      var active = f.kind === "page" && f.href === full;
      h += '<li' + (c ? ' title="' + CRM.esc(f.label) + '"' : "") + '><a href="' + CRM.href(f.href) + '"' + (active ? ' aria-current="page"' : "") + ' class="' +
        cn("flex items-center gap-3 px-3 py-2 rounded-lg transition-colors font-medium", c && "justify-center", active ? "text-[var(--sidebar-accent-foreground)] bg-[var(--accent)] font-heading font-semibold" : "text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-accent-foreground)]") + '">' +
        '<span class="relative shrink-0">' + CRM.icon(favoriteIcon(f), "w-[18px] h-[18px]") +
        (f.kind === "action" ? CRM.icon("Plus", "w-2.5 h-2.5 absolute -right-1.5 -bottom-1 bg-[var(--sidebar-background)] rounded-full text-[var(--primary)]", { "stroke-width": 3 }) : "") + "</span>" +
        (!c ? '<span class="text-[0.88rem] truncate">' + CRM.esc(f.label) + "</span>" : "") + "</a></li>";
    });
    h += "</ul>";

    NAV.forEach(function (section, si) {
      h += '<ul class="flex flex-col gap-1">';
      h += !c ? '<div class="text-[0.75rem] text-[var(--sidebar-caption)] uppercase font-semibold tracking-wider px-3 pb-2 truncate ' + (si === 0 ? "pt-4" : "pt-5") + '">' + CRM.esc(section.caption) + "</div>" :
        '<div class="h-0 border-b border-[var(--sidebar-border)] w-8 mx-auto my-4"></div>';
      section.groups.forEach(function (group) {
        if (group.href) {
          var active = match && match.group.title === group.title && !match.leaf;
          h += '<li class="mb-1"' + (c ? ' title="' + CRM.esc(group.title) + '"' : "") + '><a href="' + CRM.href(group.href) + '"' + (active ? ' aria-current="page"' : "") + ' class="flex items-center ' + (c ? "justify-center" : "") + " gap-3 px-3 py-2.5 rounded-lg transition-colors " +
            (active ? "text-[var(--sidebar-accent-foreground)] bg-[var(--accent-soft)] font-heading font-semibold border-l-[3.5px] border-[var(--brand)] shadow-sm" : "text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-accent-foreground)] font-medium") + '">' +
            CRM.icon(group.icon, "w-5 h-5 shrink-0") + (!c ? '<span class="text-[0.92rem] truncate">' + CRM.esc(group.title) + "</span>" : "") + "</a></li>";
          return;
        }
        var key = section.caption + "/" + group.title;
        if (!(key in openGroups)) openGroups[key] = !!(match && match.group.title === group.title);
        var open = openGroups[key];
        h += '<li class="mb-1"' + (c ? ' title="' + CRM.esc(group.title) + '"' : "") + '><button type="button" data-sb-group="' + CRM.esc(key) + '" aria-expanded="' + (open && !c) + '" class="w-full flex items-center ' + (c ? "justify-center" : "justify-between") + " px-3 py-2.5 rounded-lg transition-colors cursor-pointer " +
          (open && !c ? "text-[var(--sidebar-accent-foreground)] bg-[var(--accent-soft)] font-heading font-semibold" : "text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-accent-foreground)] font-medium") + '">' +
          '<div class="flex items-center gap-3">' + CRM.icon(group.icon, "w-5 h-5 shrink-0") + (!c ? '<span class="text-[0.92rem] truncate">' + CRM.esc(group.title) + "</span>" : "") + "</div>" +
          (!c ? CRM.icon("ChevronDown", "w-4 h-4 shrink-0 transition-transform duration-300 ease-in-out " + (open ? "" : "-rotate-90")) : "") + "</button>";
        if (!c) {
          h += '<div class="grid transition-[grid-template-rows] duration-300 ease-in-out ' + (open ? "grid-rows-[1fr]" : "grid-rows-[0fr]") + '"><div class="overflow-hidden"><ul class="pl-10 mt-1.5 mb-2.5 flex flex-col gap-1">';
          group.children.forEach(function (child) {
            if (nav.isFolder(child)) {
              var fkey = key + "/" + child.label;
              if (!(fkey in openFolders)) openFolders[fkey] = !!(match && match.folder && match.folder.label === child.label);
              var fo = openFolders[fkey];
              h += '<li class="mb-1"><button type="button" data-sb-folder="' + CRM.esc(fkey) + '" aria-expanded="' + fo + '" class="w-full flex items-center justify-between px-3 py-1.5 rounded-md transition-colors cursor-pointer text-[var(--sidebar-foreground)] hover:text-[var(--sidebar-accent-foreground)] font-medium">' +
                '<span class="text-[0.88rem] truncate flex items-center gap-2">' + CRM.icon("Folder", "w-4 h-4") + CRM.esc(child.label) + "</span>" +
                CRM.icon("ChevronDown", "w-3 h-3 shrink-0 transition-transform duration-300 ease-in-out " + (fo ? "" : "-rotate-90")) + "</button>" +
                '<div class="grid transition-[grid-template-rows] duration-300 ease-in-out ' + (fo ? "grid-rows-[1fr]" : "grid-rows-[0fr]") + '"><div class="overflow-hidden"><ul class="pl-6 mt-1 flex flex-col gap-1 border-l border-[var(--sidebar-border)] ml-4">' +
                child.children.map(function (leaf) { return subLink(leaf, match); }).join("") + "</ul></div></div></li>";
            } else {
              h += subLink(child, match);
            }
          });
          h += "</ul></div></div>";
        }
        h += "</li>";
      });
      h += "</ul>";
    });
    h += "</nav>";
    return h;
  }
  function subLink(leaf, match) {
    var active = match && match.leaf && match.leaf.href === leaf.href;
    return '<li><a href="' + CRM.href(leaf.href) + '"' + (active ? ' aria-current="page"' : "") + ' class="flex items-center py-1.5 text-[0.88rem] font-medium transition-colors truncate ' +
      (active ? "text-[var(--primary)] font-heading font-semibold" : "text-[var(--sidebar-foreground)] hover:text-[var(--sidebar-accent-foreground)]") + '">' +
      (active ? '<span class="w-1.5 h-1.5 rounded-full bg-[var(--brand)] inline-block mr-2 shrink-0 shadow-[0_0_6px_rgba(242,169,59,0.5)]"></span>' : '<span class="w-1.5 h-1.5 rounded-full bg-transparent inline-block mr-2 shrink-0"></span>') +
      CRM.esc(leaf.label) + "</a></li>";
  }

  /* ------------------------------------------------------------------ *
   * App shell: Header (breadcrumb, favorite star, theme, profile)
   * ------------------------------------------------------------------ */
  /** Breadcrumb from the nav config, plus the record name on detail pages (Header.tsx useBreadcrumb). */
  function breadcrumb() {
    var pathname = CRM.path;
    var crumbs = [{ label: "Home", href: "/" }];
    if (pathname === "/") return [{ label: "Home" }, { label: "Dashboard" }];
    if (document.body.getAttribute("data-crumbs")) {
      // Pages outside the Next.js nav (UI kit, launch inventory) declare their own trail.
      return crumbs.concat(JSON.parse(document.body.getAttribute("data-crumbs")));
    }
    var match = nav.matchNav(pathname);
    if (!match) return crumbs.concat([{ label: "Not found" }]);
    var leafLabel = match.leaf ? match.leaf.label : match.group.title;
    if (match.leaf && match.group.title !== leafLabel) crumbs.push({ label: match.group.title });
    if (!match.leaf && match.group.href && match.section !== "Daily Operations") crumbs.push({ label: match.section });
    if (match.folder) crumbs.push({ label: match.folder.label });
    var rest = pathname.slice(match.href.length).split("/").filter(Boolean).map(decodeURIComponent);
    if (rest.length === 0) return crumbs.concat([{ label: leafLabel }]);
    crumbs.push({ label: leafLabel, href: match.href });
    var first = rest[0], second = rest[1];
    var find = function (list, k, v) { for (var i = 0; i < list.length; i++) if (list[i][k] === v) return list[i]; return null; };
    var growth = CRM.lib("mock/growth");
    var pm = window.CRM.pm; // only loaded on the Product Management pages themselves — guard every use.
    if (match.href === "/crm/customer-mgt/customers") {
      var cu = find(CRM.lib("mock/customers").customersStore.get(), "cicod", first);
      crumbs.push({ label: cu ? cu.company : "#" + first });
    } else if (pm && match.href === "/crm/service-type") {
      var svc = find(pm.useServiceTypes(), "id", first);
      crumbs.push({ label: first === "new" ? "New service type" : svc ? svc.name : first });
    } else if (pm && match.href === "/crm/product-management/products") {
      var prod = find(pm.useProducts(), "id", first);
      crumbs.push({ label: first === "new" ? "New product" : prod ? prod.name : first });
    } else if (pm && match.href === "/crm/product-management/offers/single-offers") {
      var so = find(pm.useSingleOffers(), "id", first);
      crumbs.push({ label: first === "new" ? "New product offer" : so ? so.offerName : first });
    } else if (pm && match.href === "/crm/product-management/offers/bundles") {
      var bo = find(pm.useBundleOffers(), "id", first);
      crumbs.push({ label: first === "new" ? "New bundle offer" : bo ? bo.bundleName : first });
    } else if (match.href === "/crm/growth/leads") {
      var l = find(growth.leadsStore.get(), "id", first);
      crumbs.push({ label: l ? l.company : first });
    } else if (match.href === "/crm/growth/campaigns") {
      var ca = find(growth.campaignsStore.get(), "id", first);
      crumbs.push({ label: first === "new" ? "New campaign" : ca ? ca.name : first });
    } else if (match.href === "/crm/growth/partners") {
      var pa = find(growth.partnersStore.get(), "id", first);
      crumbs.push({ label: pa ? pa.name : first });
    } else if (match.href === "/crm/billing/dunning") {
      var po = find(CRM.lib("mock/billing").policiesStore.get(), "id", first);
      crumbs.push({ label: first === "new" ? "New policy" : po ? po.name : first });
    } else {
      crumbs.push({ label: first });
    }
    return crumbs;
  }

  function isDark() { return document.documentElement.classList.contains("dark"); }

  function headerHtml() {
    var crumbs = breadcrumb();
    var last = crumbs[crumbs.length - 1].label;
    var me = CRM.lib("mock/settings").useCurrentUser();
    var dark = isDark();
    var h = '<div class="flex items-center gap-2 min-w-0"><nav aria-label="Breadcrumb" class="flex items-center gap-2 text-[0.9rem] text-[var(--muted-foreground)] min-w-0">';
    crumbs.forEach(function (c, i) {
      if (i > 0) h += CRM.icon("ChevronRight", "w-4 h-4 shrink-0");
      if (i === crumbs.length - 1) h += '<span aria-current="page" class="font-heading font-semibold text-[var(--foreground)] truncate">' + CRM.esc(c.label) + "</span>";
      else if (c.href) h += '<a href="' + CRM.href(c.href) + '" class="hover:text-[var(--foreground)] transition-colors whitespace-nowrap">' + CRM.esc(c.label) + "</a>";
      else h += '<span class="whitespace-nowrap">' + CRM.esc(c.label) + "</span>";
    });
    h += "</nav>";
    if (last !== "Not found") h += '<div class="relative shrink-0" data-fav-star-box>' + starButton() + "</div>";
    h += "</div>";
    h += '<div class="flex items-center gap-3">' +
      '<a href="' + CRM.ROOT + 'crm-module-map.html" target="_blank" rel="noopener noreferrer" class="flex items-center gap-1.5 text-[0.85rem] font-semibold bg-[var(--primary)] text-white px-3 py-1.5 rounded-md hover:opacity-90 transition-opacity">' + CRM.icon("Map", "w-4 h-4") + " Module Map</a>" +
      '<div class="flex items-center gap-2">' + CRM.icon("Moon", "w-4 h-4 text-[var(--muted-foreground)]") +
      '<button type="button" role="switch" data-theme-toggle aria-checked="' + dark + '" aria-label="Dark mode" class="relative inline-flex items-center w-10 h-5 rounded-full cursor-pointer transition-colors duration-200 ease-in-out p-0 border-0 focus:outline-none ' + (dark ? "bg-[var(--primary)]" : "bg-[var(--input)]") + '" style="background-color: ' + (dark ? 'var(--primary, #0c1a2e)' : 'var(--input, #d3d9e2)') + '; transition: background-color 0.2s ease-in-out;">' +
      '<div class="pointer-events-none inline-block w-3.5 h-3.5 bg-white rounded-full shadow-sm" style="position: absolute; top: 3px; left: 0; transform: translateX(' + (dark ? '22px' : '3px') + '); transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);"></div></button></div>' +
      '<div class="flex items-center gap-4 border-l border-[var(--border)] pl-6">' +
      '<button type="button" aria-label="Notifications" class="text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">' + CRM.icon("Bell", "w-5 h-5") + "</button>" +
      '<div class="relative" data-profile-box><button type="button" data-profile-trigger aria-haspopup="menu" aria-expanded="false" aria-label="Account menu" title="' + CRM.esc(me.name) + '" class="w-9 h-9 rounded-full bg-[var(--accent)] border-2 flex items-center justify-center text-[var(--primary)] font-heading font-bold text-[0.8rem] shadow-sm transition-colors border-[var(--card)] hover:border-[var(--primary)]/50">' + CRM.esc(CRM.fmt.initials(me.name)) + "</button></div>" +
      "</div></div>";
    return h;
  }
  function starButton() {
    var full = currentFull().full;
    var existing = favLib.favoritesStore.get().filter(function (f) { return f.href === full; })[0];
    return '<button type="button" data-fav-star aria-pressed="' + !!existing + '" aria-label="' + (existing ? "Remove this page from favorites" : "Add this page to favorites") + '" title="' + (existing ? "Remove from favorites" : "Add to favorites") +
      '" class="' + cn("w-8 h-8 rounded-md flex items-center justify-center transition-colors hover:bg-[var(--muted)]", existing ? "text-[var(--primary)]" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]") + '">' +
      CRM.icon("Star", "w-[18px] h-[18px]", { fill: existing ? "currentColor" : "none" }) + "</button>";
  }
  var humanize = function (v) { return v.replace(/[-_+]/g, " ").replace(/^\w/, function (ch) { return ch.toUpperCase(); }); };

  function openStarForm(box) {
    var cur = currentFull();
    var crumbs = breadcrumb();
    var pageLabel = crumbs[crumbs.length - 1].label;
    var filters = [];
    cur.query.forEach(function (v, k) { if (k !== "page") filters.push(humanize(v)); });
    filters = filters.slice(0, 2);
    var hasFilters = Array.from(cur.query.keys()).length > 0;
    var form = document.createElement("form");
    form.setAttribute("role", "dialog");
    form.setAttribute("aria-label", "Add to favorites");
    form.className = "absolute left-0 top-10 z-50 w-[320px] bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-lg p-4 flex flex-col gap-3";
    form.innerHTML = '<div class="font-heading font-bold text-[0.92rem]">Add to favorites</div>' +
      '<label class="flex flex-col gap-1.5"><span class="text-[0.8rem] font-bold">Name</span><input name="favname" maxlength="40" class="h-10 px-3 rounded-md border-[1.5px] border-[var(--input)] bg-[var(--background)] text-[0.9rem] focus:outline-none focus:border-[var(--ring)]" /></label>' +
      (hasFilters ? '<label class="flex items-center gap-2 text-[0.84rem] cursor-pointer"><input type="checkbox" name="withfilters" checked class="w-4 h-4 accent-[var(--primary)]" /> Keep the current filters and tab</label>' : "") +
      '<div class="flex justify-between items-center gap-2 pt-1"><button type="button" data-manage class="text-[0.8rem] font-semibold text-[var(--primary)]">Manage favorites</button><div class="flex gap-2">' +
      '<button type="button" data-cancel class="' + ui.btnClass("outline", "sm") + '">Cancel</button><button type="submit" class="' + ui.btnClass("default", "sm") + '">Add</button></div></div>';
    var input = form.querySelector("input[name=favname]");
    input.value = filters.length ? pageLabel + " · " + filters.join(", ") : pageLabel;
    var submitBtn = form.querySelector("button[type=submit]");
    input.addEventListener("input", function () { submitBtn.disabled = !input.value.trim(); });
    var close = function () { form.remove(); document.removeEventListener("mousedown", outside); };
    var outside = function (e) { if (!box.contains(e.target)) close(); };
    document.addEventListener("mousedown", outside);
    form.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    form.querySelector("[data-cancel]").addEventListener("click", close);
    form.querySelector("[data-manage]").addEventListener("click", function () { close(); openFavoritesManager(); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = input.value;
      if (!name.trim()) return;
      var wf = form.querySelector("input[name=withfilters]");
      var why = favLib.addFavorite({ kind: "page", label: name, href: !wf || wf.checked ? cur.full : cur.pathname });
      if (why) return toast.error(why);
      toast.success("Added “" + name.trim() + "” to favorites");
      close();
    });
    box.appendChild(form);
    input.focus();
  }

  function openProfileMenu(box) {
    var existing = box.querySelector('[role="menu"]');
    var trigger = box.querySelector("[data-profile-trigger]");
    if (existing) { existing.remove(); trigger.setAttribute("aria-expanded", "false"); trigger.classList.remove("border-[var(--primary)]"); return; }
    var settings = CRM.lib("mock/settings");
    var me = settings.useCurrentUser();
    var item = "w-full flex items-center gap-3 px-3 py-2 rounded-md text-left text-[0.88rem] transition-colors focus:outline-none focus:bg-[var(--muted)] hover:bg-[var(--muted)]";
    var menu = document.createElement("div");
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Account");
    menu.className = "absolute right-0 top-12 z-50 w-[270px] bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-lg overflow-hidden";
    menu.innerHTML = '<div class="px-4 py-3 border-b border-[var(--border)] bg-[var(--background)]"><div class="font-heading font-bold text-[0.92rem] truncate">' + CRM.esc(me.name) + '</div><div class="text-[0.8rem] text-[var(--muted-foreground)] truncate">' + CRM.esc(me.email) + "</div>" +
      ui.badge(CRM.esc(settings.roleName(me.roleId)), "secondary", "mt-2") + "</div>" +
      '<div class="p-1.5 flex flex-col"><button role="menuitem" data-go="/crm/settings/profile" class="' + item + '">' + CRM.icon("UserCircle", "w-4 h-4 text-[var(--muted-foreground)]") + ' My profile</button>' +
      '<button role="menuitem" data-favs class="' + item + '">' + CRM.icon("Star", "w-4 h-4 text-[var(--muted-foreground)]") + ' Manage favorites</button>' +
      '<button role="menuitem" data-go="/crm/settings/users" class="' + item + '">' + CRM.icon("Settings", "w-4 h-4 text-[var(--muted-foreground)]") + " Settings</button></div>" +
      '<div class="p-1.5 border-t border-[var(--border)]"><button role="menuitem" data-go="/login?signedout=1" class="' + cn(item, "text-[var(--destructive)] font-semibold") + '">' + CRM.icon("LogOut", "w-4 h-4") + " Log out</button></div>";
    var close = function (refocus) {
      menu.remove(); trigger.setAttribute("aria-expanded", "false"); trigger.classList.remove("border-[var(--primary)]");
      document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey);
      if (refocus) trigger.focus();
    };
    var onDown = function (e) { if (!box.contains(e.target)) close(); };
    var onKey = function (e) {
      if (e.key === "Escape") { close(true); return; }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      var items = CRM.$$('[role="menuitem"]', menu);
      var i = items.indexOf(document.activeElement);
      items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    menu.addEventListener("click", function (e) {
      var b = e.target.closest("[role=menuitem]");
      if (!b) return;
      close();
      if (b.hasAttribute("data-favs")) openFavoritesManager(); else CRM.go(b.getAttribute("data-go"));
    });
    box.appendChild(menu);
    trigger.setAttribute("aria-expanded", "true");
    trigger.classList.add("border-[var(--primary)]");
    menu.querySelector('[role="menuitem"]').focus();
  }

  /** Manage favorites dialog (favorites.tsx FavoritesManager). */
  function openFavoritesManager() {
    var m = ui.modal({ title: "Favorites", maxWidth: "max-w-2xl", body: "", footer: '<button type="button" data-done class="' + ui.btnClass() + '">Done</button>' });
    m.footer.addEventListener("click", function (e) { if (e.target.closest("[data-done]")) m.close(); });
    var btn = "w-8 h-8 rounded-md border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] disabled:opacity-35 disabled:cursor-not-allowed";
    var paint = function () {
      var favorites = favLib.favoritesStore.get();
      var h = '<div class="flex flex-col gap-6"><section aria-labelledby="fav-yours"><div class="flex items-center justify-between mb-2"><h3 id="fav-yours" class="m-0 text-[0.8rem] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">In your sidebar</h3><span class="text-[0.78rem] text-[var(--muted-foreground)]">' + favorites.length + " of " + favLib.MAX_FAVORITES + "</span></div>";
      if (!favorites.length) h += '<p class="m-0 text-[0.86rem] text-[var(--muted-foreground)] rounded-lg border border-dashed border-[var(--border)] p-4">Nothing pinned yet. Add a quick action below, or star ' + CRM.icon("Star", "w-3.5 h-3.5 inline -mt-0.5") + " any page in the top bar.</p>";
      else {
        h += '<ol class="m-0 p-0 list-none flex flex-col gap-2" aria-label="Your favorites">';
        favorites.forEach(function (f, i) {
          h += '<li class="flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2">' + CRM.icon(favoriteIcon(f), "w-4 h-4 text-[var(--primary)] shrink-0") +
            '<input data-fav-rename="' + f.id + '" data-keep="fav-' + f.id + '" aria-label="Name of ' + CRM.esc(f.label) + '" value="' + CRM.esc(f.label) + '" maxlength="40" class="flex-1 min-w-0 h-8 px-2 rounded-md border border-transparent hover:border-[var(--input)] focus:border-[var(--ring)] bg-transparent text-[0.88rem] font-semibold focus:outline-none" />' +
            '<span class="text-[0.72rem] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] w-[52px] text-center">' + (f.kind === "action" ? "Action" : "Page") + "</span>" +
            '<button type="button" class="' + btn + '" aria-label="Move ' + CRM.esc(f.label) + ' up"' + (i === 0 ? " disabled" : "") + ' data-fav-move="' + f.id + '" data-dir="-1">' + CRM.icon("ArrowUp", "w-4 h-4") + "</button>" +
            '<button type="button" class="' + btn + '" aria-label="Move ' + CRM.esc(f.label) + ' down"' + (i === favorites.length - 1 ? " disabled" : "") + ' data-fav-move="' + f.id + '" data-dir="1">' + CRM.icon("ArrowDown", "w-4 h-4") + "</button>" +
            '<button type="button" class="' + cn(btn, "hover:text-[var(--destructive)]") + '" aria-label="Remove ' + CRM.esc(f.label) + '" data-fav-remove="' + f.id + '">' + CRM.icon("Trash2", "w-4 h-4") + "</button></li>";
        });
        h += "</ol>";
      }
      h += '<p class="m-0 mt-2 text-[0.78rem] text-[var(--muted-foreground)]">Tip: star a page while a filter or tab is on (for example Renewal overdue) to pin that exact view.</p></section>';
      h += '<section aria-labelledby="fav-actions"><h3 id="fav-actions" class="m-0 mb-2 text-[0.8rem] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Quick actions</h3><ul class="m-0 p-0 list-none grid grid-cols-2 gap-2">';
      favLib.QUICK_ACTIONS.forEach(function (a) {
        var added = favorites.some(function (f) { return f.href === a.href; });
        h += '<li class="flex items-center gap-3 rounded-lg border border-[var(--border)] px-3 py-2.5"><span class="w-8 h-8 rounded-md bg-[var(--accent)] flex items-center justify-center shrink-0">' + CRM.icon(ACTION_ICON[a.id], "w-4 h-4 text-[var(--primary)]") + "</span>" +
          '<span class="flex-1 min-w-0"><span class="block font-semibold text-[0.86rem]">' + CRM.esc(a.label) + '</span><span class="block text-[0.75rem] text-[var(--muted-foreground)] truncate">' + CRM.esc(a.description) + "</span></span>" +
          (added ? '<span class="text-[0.78rem] font-semibold text-[var(--success)] flex items-center gap-1">' + CRM.icon("Check", "w-3.5 h-3.5") + " Added</span>" :
            '<button type="button" data-fav-add="' + a.id + '" aria-label="Add ' + CRM.esc(a.label) + ' to favorites" class="' + ui.btnClass("outline", "sm") + '">' + CRM.icon("Plus", "w-3.5 h-3.5 mr-1") + " Add</button>") + "</li>";
      });
      h += "</ul></section></div>";
      m.setBody(h);
    };
    paint();
    var off = favLib.favoritesStore.subscribe(paint);
    var oldClose = m.close;
    m.close = function () { off(); oldClose(); };
    m.body.addEventListener("click", function (e) {
      var t;
      if ((t = e.target.closest("[data-fav-move]"))) favLib.moveFavorite(t.getAttribute("data-fav-move"), +t.getAttribute("data-dir"));
      else if ((t = e.target.closest("[data-fav-remove]"))) {
        var f = favLib.favoritesStore.get().filter(function (x) { return x.id === t.getAttribute("data-fav-remove"); })[0];
        favLib.removeFavorite(f.id); toast.success("Removed “" + f.label + "”");
      } else if ((t = e.target.closest("[data-fav-add]"))) { var why = favLib.addQuickAction(t.getAttribute("data-fav-add")); if (why) toast.error(why); }
    });
    var commit = function (input) {
      var id = input.getAttribute("data-fav-rename");
      var f = favLib.favoritesStore.get().filter(function (x) { return x.id === id; })[0];
      if (!f) return;
      if (input.value.trim() && input.value.trim() !== f.label) favLib.renameFavorite(id, input.value); else input.value = f.label;
    };
    m.body.addEventListener("focusout", function (e) { if (e.target.matches("[data-fav-rename]")) commit(e.target); });
    m.body.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.matches("[data-fav-rename]")) e.target.blur(); });
  }
  CRM.openFavoritesManager = openFavoritesManager;

  /* ------------------------------------------------------------------ *
   * Boot
   * ------------------------------------------------------------------ */
  var pageFns = [];
  /** Register the page's code; it runs once the shell is in place (inside the page content). */
  CRM.page = function (fn) { if (booted) fn(CRM.$("#page")); else pageFns.push(fn); };
  var booted = false;

  function boot() {
    var body = document.body;
    CRM.routePattern = body.getAttribute("data-route") || "/";
    computePath();
    favLib.loadFavorites();
    var page = CRM.$("#page");
    var shell = body.getAttribute("data-shell") !== "none";
    if (shell && page) {
      var root = document.createElement("div");
      root.className = "flex h-screen overflow-hidden bg-[var(--background)]";
      root.innerHTML = '<aside id="crm-sidebar"></aside><main id="crm-main"><header id="crm-header" class="h-[70px] bg-[var(--background)] border-b border-[var(--border)] px-8 flex items-center justify-between sticky top-0 z-40 transition-colors"></header>' +
        '<div id="crm-scroll" class="flex-1 overflow-y-auto p-8"><div id="crm-skeleton" class="w-full h-[480px] skeleton rounded-xl opacity-80"></div></div></main>';
      body.insertBefore(root, page);
      var scroll = root.querySelector("#crm-scroll");
      page.style.display = "none";
      scroll.appendChild(page);
      // AppLayout simulates network latency on every route change (500 ms skeleton).
      setTimeout(function () { var sk = CRM.$("#crm-skeleton"); if (sk) sk.remove(); page.style.display = ""; }, 500);

      var paintSidebar = function () {
        var aside = CRM.$("#crm-sidebar");
        aside.className = "bg-[var(--sidebar-background)] text-[var(--sidebar-foreground)] border-r border-[var(--sidebar-border)] flex flex-col h-screen fixed inset-y-0 left-0 z-50 transition-[width] duration-300 ease-in-out " + (collapsed ? "w-[72px]" : "w-[260px]");
        aside.innerHTML = sidebarHtml();
        CRM.$("#crm-main").className = "flex-1 flex flex-col h-screen overflow-hidden transition-[margin-left] duration-300 ease-in-out " + (collapsed ? "ml-[72px]" : "ml-[260px]");
      };
      var paintHeader = function () { CRM.$("#crm-header").innerHTML = headerHtml(); };
      paintSidebar();
      paintHeader();
      favLib.favoritesStore.subscribe(function () { paintSidebar(); var b = CRM.$("[data-fav-star-box]"); if (b) { var f = b.querySelector("form"); b.innerHTML = starButton(); if (f) b.appendChild(f); } });
      window.addEventListener("crm:urlchange", function () { paintSidebar(); paintHeader(); });
      // Record names in the breadcrumb follow edits (e.g. renaming a plan).
      ["mock/customers", "mock/catalogue", "mock/growth", "mock/billing"].forEach(function (id) {
        var lib = CRM.lib(id);
        Object.keys(lib).forEach(function (k) { if (/Store$/.test(k) && lib[k].subscribe) lib[k].subscribe(paintHeader); });
      });

      // paintSidebar() rebuilds the whole <nav> with innerHTML, so its scroll position resets to 0
      // on every toggle; once the newly opened group/folder is back in the DOM, bring it into view
      // instead of leaving the user to scroll down and hunt for what they just opened.
      function scrollToggleIntoView(attr, value) {
        var el = CRM.$$("[" + attr + "]").filter(function (x) { return x.getAttribute(attr) === value; })[0];
        if (el) el.scrollIntoView({ block: "nearest" });
      }

      CRM.$("#crm-sidebar").addEventListener("click", function (e) {
        var t;
        if (e.target.closest("[data-sb-toggle]")) { collapsed = !collapsed; try { localStorage.setItem("cicod_crm_sidebar_collapsed", String(collapsed)); } catch (er) {} paintSidebar(); return; }
        if ((t = e.target.closest("[data-sb-group]"))) {
          if (collapsed) { collapsed = false; try { localStorage.setItem("cicod_crm_sidebar_collapsed", "false"); } catch (er) {} paintSidebar(); return; }
          var k = t.getAttribute("data-sb-group");
          openGroups[k] = !openGroups[k];
          paintSidebar();
          if (openGroups[k]) scrollToggleIntoView("data-sb-group", k);
          return;
        }
        if ((t = e.target.closest("[data-sb-folder]"))) {
          var fk = t.getAttribute("data-sb-folder");
          openFolders[fk] = !openFolders[fk];
          paintSidebar();
          if (openFolders[fk]) scrollToggleIntoView("data-sb-folder", fk);
          return;
        }
        if (e.target.closest("[data-fav-manage]")) openFavoritesManager();
      });
      CRM.$("#crm-header").addEventListener("click", function (e) {
        var t;
        if ((t = e.target.closest("[data-theme-toggle]"))) {
          var next = !isDark();
          document.documentElement.classList.toggle("dark", next);
          try { localStorage.setItem("crm-theme", next ? "dark" : "light"); } catch (er) {}
          window.dispatchEvent(new Event("crm-theme-change"));
          paintHeader();
          return;
        }
        if (e.target.closest("[data-profile-trigger]")) { openProfileMenu(CRM.$("[data-profile-box]")); return; }
        if (e.target.closest("[data-fav-star]")) {
          var box = CRM.$("[data-fav-star-box]");
          if (box.querySelector("form")) return;
          var full = currentFull().full;
          var existing = favLib.favoritesStore.get().filter(function (f) { return f.href === full; })[0];
          if (existing) { favLib.removeFavorite(existing.id); toast.success("Removed “" + existing.label + "” from favorites"); return; }
          openStarForm(box);
        }
      });
    }
    // Table rows: clicks inside the pinned actions cell never trigger the row click.
    document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-stop]")) e.crmStop = true; }, true);

    CRM.hydrateIcons(document);
    iconObserver.observe(document.body, { childList: true, subtree: true });
    booted = true;
    pageFns.forEach(function (fn) { fn(page); });
    pageFns = [];
    replayToast();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else setTimeout(boot);
})();
