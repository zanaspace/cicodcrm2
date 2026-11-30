# Sprint 1 Implementation Requirement Document
## App Shell, Navigation & Module Scaffolding

---

## 1. Document Metadata

| Metadata Field | Specification Details |
|---|---|
| **Document Title** | Sprint 1 Implementation Requirement Document — App Shell, Navigation & Module Scaffolding |
| **Document ID** | `CICOD-CRM-PRD-SP01` |
| **Target Sprint** | Sprint 1 (Week 2 of 9) |
| **Current Version** | 2.0.0 |
| **Status** | Revised Baseline Implementation Guide (App Shell rescope) |
| **Author(s)** | Prince Ekpenyong (Product Manager), Adeola Adesina (Head of Product SaaS), Lead Frontend Architect, Core Systems Team |
| **Target Platform** | Next.js 16 Enterprise CRM Cockpit |
| **Primary Code Artifacts** | `src/app/layout.tsx`, `src/components/layout/Sidebar.tsx`, `src/components/layout/Header.tsx`, `src/lib/nav.ts`, `src/lib/favorites.ts`, `src/app/login/LoginView.tsx`, `src/components/layout/ComingSoon.tsx` (placeholder page component) |
| **Deliverable Prototype Screens** | `sprint-1-app-shell/dashboard.html` (`/`, app shell + dashboard frame), `sprint-1-app-shell/login.html` (`/login`) |
| **Date** | October 16, 2026 |

---

## 2. Executive Summary

### 2.1 The Legacy Architectural Problem
The legacy CRM system (`internal.cicod.com/crm`) suffered from structural navigation flaws that crippled operator speed and made incremental delivery of new modules impossible:
1. **Severe Navigation Clutter:** Navigation was fragmented across 8 top-level menu sections. Trivial 1-record tables (`Product Types`) and static 4-record reference lists (`Service Types`) occupied primary top-level menu real estate.
2. **Deep Three-Tier Hierarchy:** Commercial configuration was buried three levels deep (e.g. `Product Management > Offers > Single Offers`), forcing operators to drill through multiple dropdowns for daily tasks.
3. **Hard-Coded Breadcrumbs:** Breadcrumbs across the entire application displayed a static, hardcoded string (`Home > Customer Mgt > Customers`), completely failing to communicate the operator's actual location or identify the entity currently being edited.
4. **No Shared Shell Contract:** Each legacy module shipped its own header, menu wiring and permission checks, so adding a module meant re-implementing chrome and frequently broke neighbouring pages.
5. **Zero Bookmarking or Favorites:** Operators managing high-frequency triage queues had no way to bookmark filtered views, forcing repetitive manual re-filtering on every session.

### 2.2 The Sprint 1 Solution
Sprint 1 is a pure **App Shell** sprint. It delivers the structural backbone that every later sprint builds on, and contains no business-module functionality:
- **Complete Navigation Manifest (`src/lib/nav.ts`):** Every sidebar module of the finished CRM is registered up front in three sections — **Daily Operations**, **Growth**, and **Administration** — so the information architecture is fixed from day one.
- **Placeholder Route Pattern:** Every not-yet-built route renders a "Coming in Sprint N" empty-state page built from Sprint 0 primitives, already wired with breadcrumbs, favorites and RBAC. Each later sprint only replaces page bodies; it never touches navigation or chrome.
- **Two-Level Collapsible Sidebar:** 260px expanded ↔ 72px icon rail with hover flyouts, `localStorage` persistence and an overlay drawer below 1024px.
- **Dynamic Header:** Path-computed breadcrumbs with an entity-name resolution hook (resolvers are registered by later sprints), favorites star, dark-mode toggle, notifications bell and a "Module Map" button.
- **User / Avatar Menu & Favorites Engine:** Profile menu with role chip and quick links; star any view (including query parameters) into a sidebar Favorites rail.
- **Secure Authentication (`/login`):** Work-email sign-in, remember me, return-URL redirect, logout, and session tokens in HttpOnly cookies.
- **Dashboard Frame (`/`):** Page layout, greeting and empty KPI / chart slots labelled for Sprint 4.
- **Resilience:** 404 / not-found state, error boundary around page bodies, and zero-FOUC theme application.

---

## 3. Scope Boundaries

### 3.1 In-Scope Deliverables
- **Navigation Manifest (`src/lib/nav.ts`):** Strictly typed registry of every sidebar module (see 3.3), with section captions, group icons, leaf routes, folder sub-groups, required permission and owning sprint per route.
- **Placeholder Route Pattern:** `ComingSoon` page component (Sprint 0 `EmptyState`, `Card`, `Badge` primitives) rendered for every registered route whose module is not yet built; reads its owning sprint from `nav.ts`.
- **Collapsible Sidebar:** 260px ↔ 72px, hover flyouts in collapsed mode, `localStorage` persistence, max 2 navigable levels, mobile overlay drawer below 1024px.
- **Header Ribbon:** Dynamic breadcrumbs, entity-name resolver registry with `Record #id` fallback, favorites star, dark-mode toggle, notifications bell (empty state until Sprint 7), "Module Map" button.
- **User / Avatar Menu:** Name, email, role chip, My profile, Manage favorites, Settings, Log out (profile and settings link to placeholders until Sprint 7).
- **Favorites Engine (`src/lib/favorites.ts`):** Star any view including query parameters, sidebar Favorites rail, hover remove, "Manage favorites" dialog.
- **Authentication Portal (`/login`):** Work email, password with show/hide, remember me, return-URL redirect, logout, session in HttpOnly cookies, route guard for all `/crm/*` and `/` routes.
- **Dashboard Frame (`/`):** Page layout, time-of-day greeting with operator name, empty KPI tile and chart slots labelled "Arrives in Sprint 4".
- **Resilience:** Global 404 / not-found page, error boundary around page bodies (shell chrome survives a page crash), zero-FOUC theme application in `layout.tsx`.

### 3.2 Out-of-Scope (moved to later sprints)
- **Reference Data & Catalogue Setup** (Currencies, Locations, Sectors & Business Types, Payment Methods, Service Types, Product Types, Bundle Groups) — **Sprint 2**. Routes are registered in Sprint 1 and render placeholders only.
- **Operations Dashboard widgets** (KPI triage tiles, drilldowns, onboarding funnel, MRR by product group, top overdue accounts, draft plan alerts) — **Sprint 4**. Sprint 1 ships only the empty frame.
- Multi-organization tenant switching (CRM is strictly an internal administrative console for CICOD staff).
- End-user merchant-facing portal shell (governed by separate tenant frontend applications).
- Cloud synchronisation of favorites across devices (v2.1 roadmap).

### 3.3 Module → Sprint Delivery Map
All routes below are registered in `nav.ts` in Sprint 1 and render the placeholder page until their owning sprint replaces the page body.

| Section | Sidebar Module | Routes (leaves) | Built In |
|---|---|---|:---:|
| Daily Operations | Dashboard | `/` (frame in Sprint 1; KPIs & charts) | Sprint 1 frame / Sprint 4 widgets |
| Daily Operations | Catalogue | Products & Plans, Bundles, Pricing | Sprint 2 |
| Administration | Settings › Reference Data | `/crm/settings/reference` | Sprint 2 |
| Administration | Settings › Catalogue Setup | Service Types, Product Types, Bundle Groups | Sprint 2 |
| Daily Operations | Customer Management | Customers | Sprint 3 |
| Daily Operations | Billing & Payments | Overview, Payments, Collections, Dunning Policies | Sprint 4 |
| Growth | Pipeline | Leads | Sprint 5 |
| Growth | Partners | Partners, Commission Plans | Sprint 5 |
| Growth | Marketing | Campaigns, Contact Groups › Lifecycle / Types / Manage, Marketing Channels | Sprint 6 |
| Growth | Messaging | Templates, Subscribers | Sprint 6 |
| Administration | Settings | Users, Roles & Permissions, Audit Log, My Profile | Sprint 7 |
| Administration | Integrations | Merchant API Keys, Notifications | Sprint 7 |
| — | Launch verification | Zero placeholder routes remain | Sprint 8 |

**Definition of done for every later sprint:** a sprint is complete when its sidebar group has no placeholder routes left.

---

## 4. Comprehensive User Flows

### 4.1 Primary Happy Path Flows

#### Flow 1: Sign In, Navigate & Favorite a View
```mermaid
flowchart TD
    A["Operator opens /crm/billing/collections (unauthenticated)"] --> B["Route guard redirects to /login?returnUrl=/crm/billing/collections"]
    B --> C["Operator signs in with Work Email + Password"]
    C --> D["Session cookie set (HttpOnly) → redirect to returnUrl"]
    D --> E["Placeholder page renders: 'Collections — Coming in Sprint 4'"]
    E --> F["Breadcrumbs: Home › Billing & Payments › Collections"]
    F --> G["Operator clicks ☆ in header"]
    G --> H["Toast: 'Saved to Favorites' → Sidebar Favorites rail updates"]
    H --> I["Clicking favorite later reopens the exact URL incl. query params"]
```

#### Flow 2: A Later Sprint Replaces a Placeholder
```mermaid
flowchart TD
    A["Sprint N team picks a route already registered in nav.ts"] --> B["Replaces ComingSoon body with real page component"]
    B --> C["Registers breadcrumb entity resolver (e.g. customers/:id → customer name)"]
    C --> D["Sets route 'sprint' flag to built in nav.ts"]
    D --> E["Sidebar, breadcrumbs, favorites and RBAC work unchanged"]
    E --> F{"Any placeholder left in this sidebar group?"}
    F -- Yes --> B
    F -- No --> G["Sprint N meets its definition of done"]
```

#### Flow 3: Collapsed & Mobile Navigation
```mermaid
flowchart TD
    A["Operator clicks collapse toggle"] --> B["Sidebar animates 260px → 72px; saved to localStorage"]
    B --> C["Hover 'Marketing' icon → flyout lists Campaigns, Contact Groups, Marketing Channels"]
    C --> D["Operator opens 'Module Map' in header → sees every module with its delivery sprint"]
    D --> E["Viewport shrinks below 1024px"]
    E --> F["Sidebar becomes overlay drawer; backdrop click or Esc dismisses"]
```

### 4.2 Alternate & Exception Flows
- **Exception Flow 1 (Unknown Route):** Navigating to a URL that is not registered in `nav.ts` and has no page (e.g. `/crm/does-not-exist`) renders the global `404 Page Not Found` state inside the shell, with a "Back to Dashboard" action; sidebar and header remain usable.
- **Exception Flow 2 (Entity Resolution Fallback):** On a deep entity route with no registered resolver, or when the resolver returns not-found (e.g. `/crm/customer-mgt/customers/99999`), the breadcrumb falls back to `Home > Customer Management > Customers > Record #99999`.
- **Exception Flow 3 (Page Body Crash):** If a page body throws during render, the error boundary renders a recovery card ("Something went wrong — Retry") in the content area; the sidebar, header and favorites keep working.
- **Exception Flow 4 (Insufficient Permission):** If an operator opens a placeholder or built route whose required permission they lack, the content area renders a `403 Not Authorised` state; the route is also hidden from their sidebar.
- **Exception Flow 5 (Small Viewports):** Between 1024px and 1280px expanding the sidebar pushes content without overlap; below 1024px the sidebar becomes an overlay drawer with backdrop click-to-dismiss.

---

## 5. Functional Requirements (FRs)

| ID | Module / Feature | Statement of Functional Requirement | MoSCoW | System Component |
|---|---|---|:---:|:---:|
| **FR-1.1** | Navigation Manifest | The system must register every sidebar module of the CRM in `src/lib/nav.ts` up front, grouped into Daily Operations, Growth and Administration exactly as listed in section 3.3, with each leaf declaring its route, required permission and owning sprint. | Must Have | `nav.ts` |
| **FR-1.2** | Placeholder Route Pattern | Every registered route whose module is not yet built must render a `ComingSoon` empty-state page (Sprint 0 primitives) showing the module name, a "Coming in Sprint N" badge and a short description, read from `nav.ts`. | Must Have | `ComingSoon.tsx` |
| **FR-1.3** | Placeholder Shell Wiring | Placeholder pages must be fully wired into the shell: correct breadcrumbs, active sidebar highlight, favoritable via the header star, and RBAC-guarded, so later sprints only replace the page body. | Must Have | `nav.ts` / `ComingSoon.tsx` |
| **FR-1.4** | Collapsible Sidebar | The system must implement a collapsible sidebar strictly constrained to 2 navigable levels, animating from 260px expanded to a 72px icon rail, with collapse state persisted in `localStorage`. | Must Have | `Sidebar.tsx` |
| **FR-1.5** | Floating Flyouts | When collapsed, hovering or focusing a top-level group icon must open a floating flyout listing all child routes (and folder sub-groups) with active selection indicators. | Must Have | `Sidebar.tsx` |
| **FR-1.6** | Mobile Overlay Drawer | Below 1024px the sidebar must render as an overlay drawer opened from a header menu button, dismissed by backdrop click, `Esc`, or route change. | Must Have | `Sidebar.tsx` / `Header.tsx` |
| **FR-1.7** | Path Breadcrumbs | The header must render dynamic, path-computed breadcrumbs resolving URL segments against the `nav.ts` hierarchy, replacing legacy hardcoded breadcrumb strings. | Must Have | `Header.tsx` |
| **FR-1.8** | Entity Resolution Hook | The breadcrumb engine must expose a resolver registry (`registerCrumbResolver(pattern, fn)`) so later sprints can map deep routes (e.g. `/customers/[id]`) to human-readable names; with no resolver or a not-found result it must fall back to `Record #id`. | Must Have | `Header.tsx` |
| **FR-1.9** | Header Utilities | The header must provide a favorites star, dark-mode toggle, notifications bell (empty state until Sprint 7) and a "Module Map" button that opens an overlay listing every module with its delivery sprint. | Must Have | `Header.tsx` |
| **FR-1.10** | User / Avatar Menu | The avatar menu must show the operator's name, email and role chip, with My profile, Manage favorites, Settings and Log out actions; profile and settings link to their placeholder routes until Sprint 7. | Must Have | `Header.tsx` |
| **FR-1.11** | Favorites Engine | Operators must be able to star any view, including all applied URL query parameters (`?segment=...`, `?q=...`, `?tab=...`), into a sidebar Favorites rail. | Must Have | `favorites.ts` / `Header.tsx` |
| **FR-1.12** | Favorites Management | Favorites must persist across browser sessions, support one-click removal via a hover action in the rail, and be renamed, reordered or removed in a "Manage favorites" dialog (cap: 20). | Must Have | `favorites.ts` / `Sidebar.tsx` |
| **FR-1.13** | Authentication | The system must provide a sign-in portal (`/login`) capturing Work Email and Password (with show/hide), supporting "Remember me", and redirecting to the requested `returnUrl` after sign-in; all shell routes are guarded. | Must Have | `LoginView.tsx` |
| **FR-1.14** | Session & Logout | Session tokens must be stored in secure, HttpOnly, SameSite cookies; Log out must clear the session and return the operator to `/login`. | Must Have | `LoginView.tsx` / middleware |
| **FR-1.15** | Dashboard Frame | The home route (`/`) must render the dashboard page layout, a time-of-day greeting with the operator's name, and empty KPI-tile and chart slots labelled "Arrives in Sprint 4". | Must Have | `src/app/page.tsx` |
| **FR-1.16** | Not-Found & Error Boundary | The system must render a 404 not-found state for unknown routes and wrap every page body in an error boundary so that a page crash never takes down the shell chrome. | Must Have | `not-found.tsx` / `error.tsx` |
| **FR-1.17** | Theme & Design System | The shell must enforce the canonical CICOD Design System tokens (Navy Ink `#0C1A2E` primary actions and active states, white chrome `#FFFFFF` on cool canvas `#F6F7F9`, hairline borders `#E6E8EC`, 5-point Amber whisper `#F2A93B` touchpoints, semantic status pills) across light and dark (`#0A1120` / `#111B2D`) modes, applied before first paint with zero FOUC. | Must Have | `layout.tsx` / `globals.css` / `cicod-app-tokens.css` |

---

## 6. Non-Functional Requirements (NFRs)

### 6.1 Performance & Latency
- **Client Route Transitions:** Navigating between sidebar routes (built or placeholder) must complete in < 50 milliseconds leveraging Next.js Link prefetching and route code splitting.
- **Sidebar Animation Budget:** Sidebar expand and collapse animations must sustain 60 frames per second (16.6ms frame budget) with zero layout jitter.
- **Shell First Paint:** First Contentful Paint of the shell must be < 800ms on standard broadband; the placeholder page adds no data fetching.
- **Cumulative Layout Shift (CLS):** Global layout shift score must remain < 0.02 across all screen resolutions.

### 6.2 Security & Compliance
- **Route Guarding:** Every route except `/login` must require an authenticated session; unauthenticated requests redirect to `/login?returnUrl=...`.
- **Return-URL Safety:** `returnUrl` must be restricted to same-origin relative paths to prevent open redirects.
- **Shell RBAC:** Each `nav.ts` leaf declares a required permission; the sidebar hides leaves the operator cannot access and direct navigation renders a 403 state.
- **Session Protection:** Authentication tokens must be stored in secure, HttpOnly, SameSite cookies with automated background rotation; no tokens in `localStorage`.

### 6.3 Reliability & Availability
- **Client-Side Routing Availability:** Guaranteed 99.9% availability for all shell navigation.
- **Deep-Link Resilience:** Direct navigation via bookmarked URLs must correctly resolve sidebar active highlights and breadcrumb hierarchy even after a cold browser cache restart.
- **State Fallback:** If local storage is unavailable or corrupted, the sidebar must default to expanded mode (260px), favorites to an in-memory list, and theme to light, without crashing.
- **Manifest Integrity:** A CI check must fail the build if any `nav.ts` leaf has no matching route (placeholder or real) or any route is missing from `nav.ts`.

### 6.4 Usability & Accessibility
- **WCAG 2.1 AA Compliance:** High contrast text ratio (minimum 4.5:1) between typography and surface tokens in both light and dark modes.
- **Keyboard Operability:** `Tab` through sidebar links, `Space`/`Enter` to trigger actions, `Esc` to dismiss flyouts, drawer, Module Map and profile menu.
- **ARIA Semantics:** Proper landmark roles (`role="navigation"`, `role="banner"`, `role="main"`, `aria-expanded`, `aria-current="page"`).

---

## 7. Detailed User Stories & Sprint Tasks

### User Story 1.1: Navigation Manifest & Module Scaffolding
> **As a** CRM Product Owner,  
> **I want** every CRM module registered in the sidebar from Sprint 1 with a clear "Coming in Sprint N" placeholder,  
> **So that** the information architecture is fixed early and each later sprint only replaces page bodies.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Every module is visible from day one
  Given the operator is signed in with full permissions
  When the sidebar renders
  Then it shows the sections 'Daily Operations', 'Growth' and 'Administration'
  And every module listed in the module-to-sprint map appears under its section

Scenario: Opening a module that is not yet built
  Given 'Billing & Payments › Collections' is owned by Sprint 4
  When the operator clicks 'Collections'
  Then the page shows 'Collections' with a 'Coming in Sprint 4' badge
  And the breadcrumb reads 'Home › Billing & Payments › Collections'
  And the header star can add the page to Favorites
```

#### Sprint Engineering Tasks
- [x] `s1-101` (FRONTEND · M): **Implement 2-level navigation manifest in `src/lib/nav.ts`** — Strictly typed sections, groups, folders and leaves.
- [ ] `s1-102` (FRONTEND · S): **Register every sidebar module up front** — All routes from section 3.3 with `permission` and `sprint` fields per leaf.
- [ ] `s1-103` (FRONTEND · M): **Build `ComingSoon` placeholder page component** — Sprint 0 `EmptyState`, `Card`, `Badge`; reads module name and sprint from `nav.ts`.
- [ ] `s1-104` (FRONTEND · M): **Generate placeholder routes for all unbuilt leaves** — Thin `page.tsx` per route rendering `ComingSoon`; RBAC guard applied.
- [ ] `s1-105` (QA · S): **Manifest integrity CI check** — Fail build when a `nav.ts` leaf and the route tree disagree.

---

### User Story 1.2: Collapsible App Sidebar Navigation
> **As a** Daily CRM Operations Specialist,  
> **I want** a clean 2-level collapsible sidebar grouped by Daily Operations, Growth, and Administration,  
> **So that** I can switch modules quickly without getting lost in nested 3-tier submenus.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Collapsing the sidebar to icon rail
  Given the operator is logged into the CRM with the sidebar expanded at 260px
  When the operator clicks the sidebar collapse toggle button
  Then the sidebar width animates smoothly to 72px
  And main content area margin adjusts from 260px to 72px without layout shift
  And the collapsed state is saved to localStorage as 'crm-sidebar-collapsed=true'

Scenario: Accessing submenus in collapsed mode
  Given the sidebar is in collapsed icon rail mode (72px)
  When the operator hovers over the 'Customer Management' icon
  Then a floating flyout menu opens to the right of the icon rail
  And all sub-navigation items are clickable with active item highlighting

Scenario: Using the sidebar on a small screen
  Given the viewport is narrower than 1024px
  When the operator taps the header menu button
  Then the sidebar opens as an overlay drawer over a dimmed backdrop
  And tapping the backdrop or pressing Esc closes it
```

#### Sprint Engineering Tasks
- [x] `s1-106` (FRONTEND · M): **Build collapsible Sidebar component with Tailwind v4 transitions** — 260px expanded and 72px compact rail states with `localStorage` persistence.
- [x] `s1-107` (FRONTEND · S): **Implement floating hover flyout menus for collapsed state** — Absolute positioning with viewport boundary detection.
- [ ] `s1-108` (FRONTEND · S): **Implement mobile overlay drawer below 1024px** — Backdrop, focus trap, `Esc` and route-change dismissal.

---

### User Story 1.3: Dynamic Contextual Breadcrumbs
> **As an** Account Support Agent,  
> **I want** path-computed breadcrumbs that will show the real customer or plan name once those modules exist,  
> **So that** I always know my exact location within the CRM.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Breadcrumbs follow the navigation manifest
  Given an operator navigates to '/crm/growth/commission'
  When the route resolves in Header.tsx
  Then the breadcrumb displays: 'Home › Partners › Commission Plans'

Scenario: Entity resolver registered by a later sprint
  Given a resolver is registered for '/crm/customer-mgt/customers/:id'
  When the operator opens '/crm/customer-mgt/customers/23488'
  Then the breadcrumb displays: 'Home › Customer Management › Customers › crmdemo (#23488)'

Scenario: No resolver available
  Given no resolver returns a name for '/crm/customer-mgt/customers/99999'
  When the route resolves
  Then the last crumb displays 'Record #99999'
```

#### Sprint Engineering Tasks
- [x] `s1-109` (FRONTEND · M): **Build path-computed dynamic breadcrumb parser in `Header.tsx`** — Map URL segments against `nav.ts` entries.
- [ ] `s1-110` (FRONTEND · S): **Expose entity-name resolver registry** — `registerCrumbResolver(pattern, fn)` with cached results and `Record #id` fallback.
- [x] `s1-111` (QA · S): **Automated breadcrumb regression suite** — Verify trails across every route registered in `nav.ts`.

---

### User Story 1.4: Header Utilities & User Menu
> **As a** CRM Operator,  
> **I want** a consistent header with theme, notifications, module map and my profile menu,  
> **So that** common actions are always one click away on every page.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Opening the avatar menu
  Given the operator 'Ada Obi' with role 'Billing Specialist' is signed in
  When the operator clicks the avatar in the header
  Then the menu shows 'Ada Obi', her email and a 'Billing Specialist' role chip
  And it offers 'My profile', 'Manage favorites', 'Settings' and 'Log out'
  And 'My profile' opens the placeholder page 'Coming in Sprint 7'

Scenario: Opening the Module Map
  When the operator clicks 'Module Map' in the header
  Then an overlay lists every module grouped by section with its delivery sprint
```

#### Sprint Engineering Tasks
- [ ] `s1-112` (FRONTEND · M): **Header utilities** — Dark-mode toggle, notifications bell with empty state, "Module Map" overlay driven by `nav.ts`.
- [ ] `s1-113` (FRONTEND · S): **User / avatar menu** — Name, email, role chip, My profile, Manage favorites, Settings, Log out.

---

### User Story 1.5: User Favorites Bookmarking
> **As a** Billing Operations Specialist,  
> **I want** to star filtered views into a Favorites list in the sidebar,  
> **So that** I can jump straight to the queues I use most with a single click.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Starring a filtered view
  Given the operator is on '/crm/customer-mgt/customers?segment=overdue'
  When the operator clicks the ☆ (Star) button in the header
  Then the button updates to a solid filled star ★
  And 'Customers · Overdue' appears in the sidebar under the 'Favorites' section
  And clicking the favorite link in a new session opens the exact same URL

Scenario: Managing favorites
  Given the operator has 3 favorites
  When the operator opens 'Manage favorites' from the avatar menu
  Then they can rename, reorder or remove each favorite
```

#### Sprint Engineering Tasks
- [x] `s1-114` (FRONTEND · M): **Build Favorites manager with localStorage persistence (`src/lib/favorites.ts`)** — Add, rename, remove; 20-item cap; in-memory fallback.
- [x] `s1-115` (FRONTEND · S): **Implement URL query string serialization for favorites** — Preserve search terms, segment filters, and active tab states.
- [ ] `s1-116` (FRONTEND · S): **Build "Manage favorites" dialog** — Rename, reorder and remove from one place.

---

### User Story 1.6: Secure Sign-In & Session
> **As a** CICOD staff member,  
> **I want** to sign in once and land on the page I was trying to reach,  
> **So that** deep links shared by colleagues work and my session stays secure.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Redirect to requested page after sign-in
  Given the operator is not signed in
  When the operator opens '/crm/growth/leads'
  Then they are redirected to '/login?returnUrl=/crm/growth/leads'
  And after a successful sign-in they land on '/crm/growth/leads'

Scenario: Logging out
  Given the operator is signed in
  When the operator chooses 'Log out' from the avatar menu
  Then the session cookie is cleared
  And the operator is returned to '/login'
```

#### Sprint Engineering Tasks
- [x] `s1-117` (FRONTEND · M): **Build `LoginView.tsx`** — Work email, password with show/hide, remember me, inline validation.
- [ ] `s1-118` (FULLSTACK · M): **Route guard, return-URL redirect and logout** — Middleware guard, same-origin `returnUrl` validation, HttpOnly cookie session, logout endpoint.

---

### User Story 1.7: Dashboard Frame & Shell Resilience
> **As an** Operations Lead,  
> **I want** the home page frame and robust error states in place from the first release,  
> **So that** Sprint 4 can drop in KPIs and charts without layout changes and a broken page never locks me out of navigation.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Dashboard frame before Sprint 4
  Given the operator signs in at 09:00
  When the home page '/' renders
  Then it shows 'Good morning, Ada'
  And it shows empty KPI-tile and chart slots labelled 'Arrives in Sprint 4'

Scenario: A page body crashes
  Given a page component throws during render
  When the operator opens that page
  Then the content area shows 'Something went wrong' with a Retry button
  And the sidebar and header remain fully usable
```

#### Sprint Engineering Tasks
- [ ] `s1-119` (FRONTEND · S): **Dashboard frame at `/`** — Layout grid, greeting, labelled empty KPI and chart slots.
- [ ] `s1-120` (FRONTEND · S): **404 not-found page and error boundary** — `not-found.tsx` and `error.tsx` rendered inside the shell.
- [x] `s1-121` (FRONTEND · S): **Zero-FOUC theme application** — Pre-paint theme script in `layout.tsx` reading the saved preference.

---

## 8. Edge Cases & Defensive Error Handling

| Edge Case Scenario | Impact / Risk | Defensive Handling Strategy |
|---|---|---|
| **Route Missing from `nav.ts`** | Page renders without breadcrumbs or active highlight; later sprints drift from the IA. | Manifest integrity CI check fails the build; breadcrumbs fall back to humanised URL segments at runtime. |
| **Unknown URL** | Blank screen or framework error page breaks the shell. | Global `not-found.tsx` renders inside the shell with a "Back to Dashboard" action. |
| **Page Body Throws** | Entire app unmounts; operator loses navigation. | `error.tsx` boundary isolates the content area; Retry re-mounts the page only. |
| **Placeholder Opened Without Permission** | Operator sees modules they are not entitled to. | Leaf hidden from sidebar; direct URL renders 403 state; favorites to that route are shown disabled. |
| **LocalStorage Quota Exceeded on Favorites** | Browser throws `QuotaExceededError`; favorite fails silently. | Favorites capped at 20 items; gentle notice asks the operator to remove unused favorites. |
| **Deep Link to Non-Existent Entity ID** | Breadcrumb shows raw token or spinner never ends. | Resolver timeout / 404 falls back to `Record #${id}`. |
| **Malicious `returnUrl`** | Open redirect to a phishing site after sign-in. | Only same-origin relative paths accepted; anything else redirects to `/`. |
| **Session Expires Mid-Navigation** | Requests fail with 401 and the page breaks. | Middleware redirects to `/login?returnUrl=<current path>`; favorites and sidebar state are preserved locally. |

---

## 9. Key Performance Indicators (KPIs)

- **Navigation Efficiency:** Average clicks to reach any module reduced from **4.2 clicks** to **≤ 2 clicks**.
- **Scaffolding Coverage:** **100% of sidebar leaves** resolve to a real page or placeholder at the end of Sprint 1 (zero 404s from the sidebar).
- **Operator Adoption:** **≥ 85% of daily active staff** use the collapsed sidebar mode or have at least 1 saved Favorite.
- **Client Render Speed:** First Contentful Paint (FCP) of the application shell achieved in **< 800ms** on standard broadband connections.
- **Theme Transition Stability:** **0 instances** of unstyled content flashes (FOUC) during light/dark theme switches.

---

## 10. Release Plan, Milestones & Definition of Done

### 10.1 Phased Delivery Schedule
- **Milestone 1.1 (Days 1–2): Navigation Manifest & Sidebar**
  - Register every module in `src/lib/nav.ts` (3 sections, permission and sprint per leaf).
  - Collapsible sidebar (260px ↔ 72px), hover flyouts, `localStorage` persistence, mobile overlay drawer.
- **Milestone 1.2 (Days 3–4): Header, Breadcrumbs, User Menu & Favorites**
  - Breadcrumb parser with entity resolver registry and `Record #id` fallback.
  - Favorites star, rail and "Manage favorites"; avatar menu; dark-mode toggle; notifications bell; Module Map.
- **Milestone 1.3 (Days 5–6): Authentication, Placeholders & Dashboard Frame**
  - `/login`, route guard, return-URL redirect, logout, HttpOnly cookie session.
  - `ComingSoon` component and placeholder routes for every unbuilt leaf; dashboard frame at `/`.
- **Milestone 1.4 (Day 7): Resilience & QA Verification**
  - 404 page, error boundary, zero-FOUC theme check, manifest integrity CI check.
  - Automated Playwright navigation suite across every registered route; UAT sign-off.

### 10.2 Definition of Done (DoD) Checklist
- [ ] Both prototype screens (`dashboard.html`, `login.html`) fully functional in Next.js and static HTML.
- [ ] Every module in section 3.3 is registered in `nav.ts` and reachable from the sidebar.
- [ ] Every unbuilt route renders the "Coming in Sprint N" placeholder with breadcrumbs, favorites and RBAC working.
- [x] Sidebar navigation constrained strictly to 2 levels maximum; collapses smoothly between 260px and 72px.
- [ ] Breadcrumbs follow `nav.ts` on every route; resolver registry and `Record #id` fallback verified.
- [x] User favorites star and persist filtered query parameters across browser restarts.
- [ ] Sign-in, return-URL redirect and logout verified; tokens only in HttpOnly cookies.
- [ ] 404 page and error boundary verified; a crashing page never removes the shell.
- [x] Zero TypeScript compilation errors with strict mode enabled.
- [x] WCAG 2.1 AA accessibility contrast standards verified on all shell tokens.

### 10.3 Technical Implementation Tree
```text
src/
├── app/
│   ├── layout.tsx                 # Shell frame, pre-paint theme script, providers
│   ├── page.tsx                   # Dashboard frame (greeting + empty Sprint 4 slots)
│   ├── not-found.tsx              # 404 state inside the shell
│   ├── error.tsx                  # Error boundary around page bodies
│   ├── login/
│   │   ├── page.tsx
│   │   └── LoginView.tsx          # Work email, password, remember me, returnUrl
│   └── crm/**/page.tsx            # One thin page per nav.ts leaf → <ComingSoon />
├── components/layout/
│   ├── Sidebar.tsx                # 260/72px rail, flyouts, drawer, Favorites rail
│   ├── Header.tsx                 # Breadcrumbs, star, theme, bell, Module Map, avatar menu
│   ├── ModuleMap.tsx              # Overlay listing modules and delivery sprints
│   └── ComingSoon.tsx             # "Coming in Sprint N" placeholder (Sprint 0 primitives)
├── lib/
│   ├── nav.ts                     # Full manifest: sections, groups, leaves, permission, sprint
│   ├── breadcrumbs.ts             # registerCrumbResolver(), Record #id fallback
│   └── favorites.ts               # localStorage store, query serialisation, 20-item cap
└── middleware.ts                  # Auth route guard and returnUrl redirect
```

### 10.4 Handover Checklist for Sprints 2–8
- [ ] To build a module, replace the `<ComingSoon />` body in its existing `page.tsx`; do not add sidebar entries or chrome.
- [ ] Register breadcrumb resolvers for any new deep entity routes via `registerCrumbResolver`.
- [ ] Mark the leaf as built in `nav.ts` so the Module Map and placeholder audit update.
- [ ] Confirm the sprint's sidebar group has zero placeholder routes left (sprint definition of done).
- [ ] Sprint 8 runs the placeholder audit across the whole manifest and must report zero.

---

## 11. Architectural Risks, Dependencies & Mitigations

| Risk Description | Severity | Impact | Mitigation Strategy |
|---|:---:|---|---|
| **Placeholder Drift** | High | Later sprints add routes outside `nav.ts` or rename leaves, breaking breadcrumbs and favorites. | `nav.ts` is the single source of truth; manifest integrity CI check blocks merges that diverge. |
| **Entity Breadcrumb Network Latency** | Medium | Breadcrumbs might display raw ID tokens while waiting for entity fetch. | Resolver results cached; skeleton crumb shown during fetch; `Record #id` fallback on timeout. |
| **Small Tablet Viewport Layout Clipping** | Medium | Content could clip when the sidebar expands on 1024px displays. | Sidebar switches to overlay drawer below 1024px with background dimming. |
| **Dependency on Sprint 0 Primitives** | Medium | Placeholder and shell visuals block on `EmptyState`, `Card`, `Badge`, `Menu`. | Sprint 0 primitives are a hard entry criterion; shell uses only exported tokens and components. |
| **Dependency on LocalStorage Availability** | Low | Private browsing modes may restrict localStorage, causing favorites to fail. | In-memory session fallback when `window.localStorage` throws. |

---

## 12. Open Questions & Architectural Decisions

1. **Question:** Should user favorites synchronize to the central database or remain client-side in `localStorage`?
   - **Decision:** Sprint 1 uses `localStorage` for instant responsiveness with zero backend overhead. Cloud synchronization across devices is scheduled for the v2.1 roadmap.
2. **Question:** How many levels deep should dynamic breadcrumbs resolve live entity titles?
   - **Decision:** Maximum of 3 levels (`Module > Section > Entity Name`) to prevent header overflow on narrow displays.
3. **Question:** Should placeholder modules be visible to operators, or hidden until built?
   - **Decision:** Visible, clearly labelled "Coming in Sprint N". This fixes the information architecture early, lets UAT exercise navigation end to end, and makes delivery progress obvious.
4. **Question:** Where do Reference Data and Catalogue Setup (Service Types, Product Types, Bundle Groups) live?
   - **Decision:** Registered under Administration › Settings in Sprint 1 as placeholders; built in Sprint 2 together with the Catalogue that depends on them.
5. **Question:** When do the dashboard KPIs and charts arrive?
   - **Decision:** Sprint 4, once customer and billing data exist. Sprint 1 ships only the frame with labelled empty slots.

---

## 13. Comprehensive Test Cases & QA Validation Matrix

### 13.1 Test Case Execution Matrix

| Test ID | Category | Severity | Persona | Title | Expected Outcome |
|---|---|:---:|---|---|---|
| **TC-1.1** | Functional | **Critical** | Product Owner | Navigation Manifest Completeness | Sidebar shows Daily Operations, Growth and Administration with every module and leaf from section 3.3. |
| **TC-1.2** | Functional | **Critical** | Daily CRM Operator | Placeholder Page Rendering | Opening an unbuilt route (e.g. Collections) shows the module name and a "Coming in Sprint 4" badge built from Sprint 0 primitives. |
| **TC-1.3** | Functional | **High** | Daily CRM Operator | Placeholder Shell Wiring | On a placeholder page the breadcrumb, active sidebar highlight and header star all work; operators without permission get a 403 and no sidebar entry. |
| **TC-1.4** | Functional | **Critical** | Daily CRM Operator | Collapsible Sidebar Toggle & LocalStorage Persistence | Sidebar animates between 260px and 72px without jitter; state persists across reloads. |
| **TC-1.5** | UX / Navigation | **High** | Daily CRM Operator | Collapsed Sidebar Hover Flyout Menus | Hovering an icon in the 72px rail opens a flyout listing all child links with active route highlighting. |
| **TC-1.6** | UX / Navigation | **High** | Daily CRM Operator | Mobile Overlay Drawer | Below 1024px the sidebar opens as an overlay drawer; backdrop click, `Esc` or navigation closes it. |
| **TC-1.7** | Functional | **High** | Support Agent | Breadcrumb Trail & Resolver Fallback | `/crm/growth/commission` renders `Home › Partners › Commission Plans`; a deep route with no resolver renders `Record #id`; a mock resolver renders the entity name. |
| **TC-1.8** | Functional | **Medium** | Daily CRM Operator | Header Utilities & Module Map | Dark-mode toggle switches theme; bell opens empty state; Module Map lists every module with its sprint. |
| **TC-1.9** | Functional | **Medium** | Billing Specialist | Avatar Menu Contents | Menu shows name, email, role chip, My profile, Manage favorites, Settings, Log out; profile and settings open placeholders. |
| **TC-1.10** | Functional | **High** | Billing Specialist | Favorites Starring with Query Params | Starring `/crm/customer-mgt/customers?segment=overdue` adds it to the Favorites rail; clicking reopens the exact URL. |
| **TC-1.11** | Functional | **Medium** | Billing Specialist | Favorites Removal & Management | Hover remove deletes a favorite from rail and storage; Manage favorites allows rename, reorder and remove. |
| **TC-1.12** | Security | **Critical** | Anonymous User | Route Guard & Return-URL Redirect | Unauthenticated access to `/crm/growth/leads` redirects to `/login?returnUrl=...`; after sign-in operator lands on the original route; external `returnUrl` is rejected. |
| **TC-1.13** | Security | **High** | Daily CRM Operator | Logout & Session Cookie | Log out clears the HttpOnly session cookie and returns to `/login`; Back button does not reveal protected pages. |
| **TC-1.14** | Functional | **Medium** | Operations Lead | Dashboard Frame | `/` shows layout, greeting with operator name and empty KPI / chart slots labelled "Arrives in Sprint 4". |
| **TC-1.15** | Resilience | **High** | Daily CRM Operator | 404 State & Error Boundary | Unknown URL renders 404 inside the shell; a throwing page shows a recovery card while sidebar and header keep working. |
| **TC-1.16** | Visual / A11y | **Medium** | Accessibility Auditor | Light/Dark Theme Switching Zero Flash | Theme switch is instant; contrast satisfies WCAG 2.1 AA (≥ 4.5:1); no unstyled flash on reload. |

---

### 13.2 Detailed Step-by-Step QA Procedures

#### [TC-1.2] Placeholder Page Rendering
- **Category:** Functional | **Severity:** Critical | **Persona:** Daily CRM Operator
- **Preconditions:** Operator is signed in with full permissions; Billing & Payments is not yet built.
- **Execution Steps:**
  1. In the sidebar expand **Billing & Payments** and click **Collections**.
  2. Verify the URL is `/crm/billing/collections`.
  3. Verify the content area shows the title "Collections", a "Coming in Sprint 4" badge and a short module description.
  4. Verify the breadcrumb reads `Home › Billing & Payments › Collections` and the sidebar highlights Collections.
  5. Click the ☆ star in the header and confirm the page appears in the Favorites rail.
  6. Repeat for one leaf in each section (e.g. Leads → Sprint 5, Reference Data → Sprint 2, Merchant API Keys → Sprint 7).
- **Pass Criteria:** Every placeholder shows the correct owning sprint from `nav.ts`, with breadcrumbs, highlight and favorites working; no console errors.

---

#### [TC-1.4] Collapsible Sidebar Toggle & LocalStorage Persistence
- **Category:** Functional | **Severity:** Critical | **Persona:** Daily CRM Operator
- **Preconditions:** Operator is signed in; browser viewport width ≥ 1440px.
- **Execution Steps:**
  1. Observe the default sidebar width (260px expanded).
  2. Click the collapse arrow button at the bottom of the sidebar rail.
  3. Verify the sidebar width shrinks to 72px and child text labels fade out smoothly.
  4. Inspect the main content area margin; verify it shifts from `ml-[260px]` to `ml-[72px]` without horizontal scrollbar appearance.
  5. Open browser DevTools > Application > Local Storage; verify key `crm-sidebar-collapsed` is set to `"true"`.
  6. Refresh the browser page (`F5`).
- **Pass Criteria:** The sidebar renders in 72px collapsed state immediately upon page reload without expanding or flashing.

---

#### [TC-1.12] Route Guard & Return-URL Redirect
- **Category:** Security | **Severity:** Critical | **Persona:** Anonymous User
- **Preconditions:** No active session (cookies cleared).
- **Execution Steps:**
  1. Open `/crm/growth/leads` directly in the browser.
  2. Verify redirect to `/login?returnUrl=%2Fcrm%2Fgrowth%2Fleads`.
  3. Sign in with valid work email and password.
  4. Verify the browser lands on `/crm/growth/leads` (placeholder "Coming in Sprint 5").
  5. Log out, then open `/login?returnUrl=https://evil.example.com` and sign in.
- **Pass Criteria:** Step 4 lands on the original route; step 5 lands on `/` and never leaves the CRM origin. Session cookie is HttpOnly and SameSite.
