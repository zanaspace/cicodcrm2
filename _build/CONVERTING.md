# Converting a Next.js screen to static HTML

Source app: `C:\Users\CI-STAFF\Documents\CICOD TEST\Cicod CRM` (Next.js 16 + React 19 + Tailwind v4).
Output site: `C:\Users\CI-STAFF\Documents\CICOD TEST\CRM-SprintsROadmap` (plain HTML + CSS + vanilla JS, opens from `file://`).

**Goal: every screen looks and behaves exactly like the Next.js version.** Same markup structure, same
Tailwind class strings, same copy, same mock data, same interactions (tabs, filters, search, pagination,
modals, drawers, row menus, wizards, validation messages, toasts, URL params). Do not redesign, simplify,
drop features, or invent new ones. When in doubt, mirror the TSX line by line.

**Reference page — read it first:** `sprint-1-app-shell/dashboard.html` (port of `src/app/Dashboard.tsx`).
**Runtime to use:** `assets/js/core.js` (read its doc comments), `assets/js/shared/editor.js`, `assets/js/shared/settings-shared.js`.

## Page skeleton

Copy the `<head>` of `dashboard.html` exactly; fix the `../` depth.
Add extra scripts after core.js when needed (`shared/editor.js`, `shared/settings-shared.js`, other `shared/*.js`).

```html
<body class="font-vars antialiased bg-[var(--background)] text-[var(--foreground)]" data-route="/crm/customer-mgt/customers/[id]">
  <div id="page" class="<the TSX root element's className>"></div>
  <script> CRM.page(function (root) { ... render into root ... }); </script>
</body>
```

- `data-route` = the Next.js route pattern (see `CRM.ROUTES` in core.js). `[id]`/`[code]` come from `?id=`/`?code=`.
  `CRM.routeParams.id` gives the value; `CRM.query()` gives the other search params (Next `searchParams`).
- Full-screen routes with no sidebar/header (login): add `data-shell="none"` to `<body>`.
- core.js builds the sidebar, header (breadcrumb, favorite star, theme switch, profile menu), the 500 ms
  skeleton and toasts. Don't rebuild any of that.
- Put a comment above `<body>` naming the source files, like dashboard.html does.

## Mapping React → this runtime

| React / Next | Static HTML |
|---|---|
| `<Link href="/crm/x/1">`, `router.push` | `<a href="${CRM.href('/crm/x/1')}">`, `CRM.go('/crm/x/1')` — ALWAYS use Next route paths through CRM.href/CRM.go |
| `useSearchParams`, `router.replace(?q)` | `CRM.query().get('tab')`, `CRM.setParams({ tab: 'billing', page: null })` |
| `useUrlFlag("new")` | `CRM.query().get('new') === '1'` to open on load; `CRM.setParams({ new: open ? 1 : null })` |
| `useState` + re-render | a plain `state` object + a `render()` that calls `CRM.render(el, html)` (keeps focus/caret for inputs with `id`, `name` or `data-keep`) |
| `useCustomers()` etc. | `var C = CRM.lib("mock/customers"); C.useCustomers()` (= store.get()); mutate with the module's own functions / `store.set(...)` exactly like the TSX does |
| store subscriptions | `CRM.watch([C.customersStore, ...], render)` |
| `cn(...)` | `CRM.cn(...)` (real clsx + tailwind-merge) |
| lucide `<Users className="w-4 h-4" />` | `CRM.icon("Users", "w-4 h-4")` or `<i data-icon="Users" class="w-4 h-4"></i>` (same PascalCase name as the import; extra props as attrs: `CRM.icon("Star","w-4 h-4",{fill:"currentColor"})`) |
| `<Button variant size className>` | `CRM.ui.button(labelHtml, { variant, size, cls, icon, attrs })` or `class="${CRM.ui.btnClass(variant,size,cls)}"` |
| `<Badge>`, `<StatusBadge>` | `CRM.ui.badge(html, variant, cls)`, `CRM.ui.statusBadge(status, label, cls, dot)` |
| `<PageHeader>`, `<Alert>` | `CRM.ui.pageHeader(titleHtml, subtitleHtml, actionsHtml, childrenHtml)`, `CRM.ui.alert({tone,title,body,actions,cls})` |
| `<Table>…` | `CRM.ui.T.*` class strings, `CRM.ui.th/td/actionsTh/actionsTd` |
| `<Pagination>` | `CRM.ui.pagination({page,pageSize,total,pageSizes})` → clicks on `[data-page-go]`, size changes via `crm:select` from `[data-page-size]` |
| `<Select>` | `CRM.ui.select({options,value,placeholder,ariaLabel,searchable,invalid,cls,attrs,name})` → bubbling `crm:select` event, `e.detail.value`; `CRM.ui.setSelect(el,v)` |
| `<Modal>`, `<Drawer>` | `var m = CRM.ui.modal({title,body,footer,maxWidth,onClose})` / `CRM.ui.drawer({title,subtitle,body,footer})`; then `m.setBody(html)`, `m.setFooter(html)`, `m.close()`; attach listeners to `m.el` |
| `<ConfirmDialog>` | `CRM.ui.confirm({title,description,impact,confirmLabel,tone,reasons,icon}).then(r => { if (!r) return; ... })` |
| `<RowActionsMenu actions>` | `CRM.ui.rowActionsTrigger('data-row="ID"')` in the cell; on click `CRM.ui.rowActions(btn, [{label,icon,onSelect,danger,disabled,hint}])` |
| `<StatusDropdown>`, `<ColumnToggle>` | `ui.statusDropdownTrigger` + `ui.statusDropdown(...)`; `ui.columnToggleButton` + `ui.columnToggle(...)` |
| `<BarList>`, `<WorkflowStepper>` | `CRM.ui.barList(rows,max,unit)`, `CRM.ui.workflowStepper()` |
| `toast.success(...)` | `CRM.toast.success(...)` (a toast right before `CRM.go` shows on the next page) |
| editor.tsx (`Stepper`, `Card`, `Field`, `SwitchRow`, `PricingMatrix`, `OfferPreview`, `Readiness`, `PriceSummary`, `inputClass`) | `CRM.editor.*` — see shared/editor.js |
| settings/components/shared.tsx (`Tabs`, `SearchBox`, `Switch`, `Avatar`, `Panel`, `ago`, `dateTime`, `plural`) | `CRM.settingsShared.*` |
| table row `onClick` + actions cell `stopPropagation` | delegate row clicks on `[data-row-href]`/etc. and ignore when `e.target.closest('[data-stop]')` (ui.actionsTd adds `data-stop`) |

Escaping: build HTML with the `CRM.html\`...\`` tagged template (escapes `${}` values; wrap trusted HTML in
`CRM.raw()`; arrays are joined) or concatenate with `CRM.esc()`. Never inject unescaped data.

Inputs: keep form state in JS; listen for `input`/`change` on the container (delegation) and re-render only
the parts that change, or re-render all with `CRM.render` (focus is kept when inputs have an `id`/`data-keep`).
Don't re-render the element the user is typing in if that would reset IME/caret — give it an id.

Component-local helpers in the TSX (sub-components, constants, formatting functions) are ported into the
page's script. Helpers used by more than one page go in `assets/js/shared/<name>.js` (only the files you own).

## Tailwind classes

Use the exact class strings from the TSX. `assets/css/app.css` is compiled from all HTML + JS under the site,
so any class you write is generated. After writing pages run:

```
cd "C:/Users/CI-STAFF/Documents/CICOD TEST/CRM-SprintsROadmap" && node _build/build-css.mjs
```

Class names built by string concatenation at runtime (e.g. `"w-" + n`) are NOT seen by the compiler — always
write complete class names literally somewhere in your HTML/JS.

## Verify every page

```
_build/shot.sh <page path> "<windows path to a png in your scratch dir>" "<query, e.g. id=23488>"
```

Then Read the PNG. It prints console errors (fix all of them). Check: layout matches the TSX, data shows,
no "unknown icon" warnings. Also exercise key interactions by reading your code paths carefully (modals open
from buttons, filters update lists, URL params are honoured on load).

Don't edit `core.js`, `data.js`, `icons.js`, `app.css`, `shared/editor.js`, `shared/settings-shared.js` or other agents'
files. If you need a core change or hit a core bug, describe it in your final report (with the fix you'd make).
Don't touch the Next.js source.
