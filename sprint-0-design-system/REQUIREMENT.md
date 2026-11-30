# Sprint 0 Implementation Requirement Document
## Design System, Core UI Atoms & Enterprise Tokens

---

## 1. Document Metadata

| Metadata Field | Specification Details |
|---|---|
| **Document Title** | Sprint 0 Implementation Requirement Document — Design System, Core UI Atoms & Enterprise Tokens |
| **Document ID** | `CICOD-CRM-PRD-SP00` |
| **Target Sprint** | Sprint 0 (Week 1 of 9) |
| **Current Version** | 2.0.0 (Updated to New Application UI Design System) |
| **Status** | Approved Baseline Implementation Guide |
| **Author(s)** | Prince Ekpenyong (Product Manager), Adeola Adesina (Head of Product SaaS), Lead Frontend Architect, Core Design Systems Team |
| **Target Platform** | Next.js 16 Enterprise CRM Cockpit (`src/components/ui/`, `src/app/globals.css`) |
| **Design System Standard** | [cicod_crm_styleguide.html](file:///c:/Users/CI-STAFF/Documents/CICOD%20TEST/CICOD_App_UI_Style_Guide/cicod_crm_styleguide.html) · [cicod-app-tokens.css](file:///c:/Users/CI-STAFF/Documents/CICOD%20TEST/CICOD_App_UI_Style_Guide/cicod-app-tokens.css) |
| **Primary Code Artifacts** | `src/app/globals.css`, `src/components/ui/Button.tsx`, `src/components/ui/StatusBadge.tsx`, `src/components/ui/SwitchRow.tsx`, `src/components/layout/DataTable.tsx`, `src/components/layout/FilterBar.tsx`, `src/components/layout/Pagination.tsx`, `src/components/ui/ConfirmDialog.tsx`, `src/components/ui/Select.tsx`, `src/components/ui/Toast.tsx` |
| **Deliverable Prototype Screens** | `sprint-0-design-system/styleguide.html` (`/crm/styleguide`), `sprint-0-design-system/ui-kit.html` (`/crm/ui-kit`) |
| **Date** | October 15, 2026 |

---

## 2. Executive Summary

### 2.1 The Legacy Architectural Problem
The legacy CRM system (`internal.cicod.com/crm`) suffered from extreme visual and structural drift across its presentation layer:
1. **Ad-Hoc UI Duplication:** Every screen re-invented buttons, tables, badges, and modals. Over 2,500 lines of redundant HTML and inline CSS bloat existed across list views.
2. **Reversed Button Semantics & Color Noise:** Marketing-oriented bright amber fills were sprayed haphazardly over functional buttons, causing severe visual fatigue during 8-hour operator sessions.
3. **Hazardous Destructive Actions:** Dangerous operations (merchant suspensions, API secret revocations, tenant archiving) lacked confirmation gates or used misleading green buttons, resulting in irreversible operational errors.
4. **Broken Tabular Ergonomics:** Tables with 13+ columns spilled off 1440px viewports without horizontal scroll pinning, clipping action menus outside the viewport. Pagination wrapped into 134 separate page buttons across 5 lines.
5. **No Cohesive Dark Mode:** Dark theme was entirely absent or produced unreadable contrast failures (black text on dark gray surfaces).

### 2.2 The Sprint 0 Solution (Navy-Forward, White Chrome & Amber Whisper)
Sprint 0 establishes the standardized, production-grade design system foundation for the entire Next.js CRM cockpit, strictly codified in [cicod-app-tokens.css](file:///c:/Users/CI-STAFF/Documents/CICOD%20TEST/CICOD_App_UI_Style_Guide/cicod-app-tokens.css) and showcased in [cicod_crm_styleguide.html](file:///c:/Users/CI-STAFF/Documents/CICOD%20TEST/CICOD_App_UI_Style_Guide/cicod_crm_styleguide.html):

- **Navy-Primary Interactive Core (`--accent: #0C1A2E`):** All primary interactive actions (buttons, active navigation items, focus states, chart peaks) use **Navy Ink**. **Primary action buttons are ALWAYS Navy, NEVER amber.**
- **White Chrome on Cool Canvas:** Clean white surfaces (`--surface: #FFFFFF`) set upon a subtle cool canvas (`--bg: #F6F7F9`) with crisp hairline borders (`--line: #E6E8EC`).
- **Strict 5-Point Amber Brand Whisper (`--brand: #F2A93B`):** Amber is reserved strictly for exactly 5 touchpoints:
  1. Logo monogram badge mark (`CR` tile)
  2. Active app rail indicator bar (left 3.5px stripe)
  3. Active context navigation foliage indicator dot
  4. Pending / awaiting action semantic status pill (`--warn`)
  5. Text selection highlight (`::selection`)
- **Dual-Font Typographic Scale:** Geometric **Sora** (weights: 600, 700, 800 with `-0.02em` tracking) for display titles and numeric KPI figures; **Inter** (weights: 400, 450, 500, 600) for dense data tables and interface controls; **JetBrains Mono** for API tokens and hashes.
- **Semantic Status Pill System:** Standardized 5-state soft pills with leading indicator dots:
  - `--ok` (`#0E9F6E`): Paid / Active / Delivered / Healthy
  - `--info` (`#3B82F6`): New / In-Progress / Processing / 14-Day Trial
  - `--pick` (`#8B5CF6`): Enterprise Scale / Qualified Deal / Demo Scheduled
  - `--warn` (`#D98A15` / amber tint): Pending / Proposal / At-Risk / Overdue
  - `--bad` (`#F43F5E`): Suspended / Failed / Churned / Cancelled
- **Universal `DataTable<T>` Harness:** High-density virtualized table featuring pinned 48px sticky actions column, responsive column visibility chooser, health triage indicators, and windowed numeric pagination (`1 2 3 … 125`).
- **Defensive Confirmation Dialogs:** `ConfirmDialog` requiring mandatory reason code selection and typed justification before enabling dangerous mutations.
- **Zero-Flicker Dark Mode:** Native `:root[data-theme="dark"]` support using deep slate surfaces (`#0A1120`, `#111B2D`) and WCAG 2.1 AA contrast compliance.

---

## 3. Scope Boundaries

### 3.1 In-Scope Deliverables
- **Design Tokens Engine (`s0-d1`):** Complete Light and Dark CSS variable dictionary in `cicod-app-tokens.css` covering canvas, surfaces, lines, primary interactive Navy, brand amber whisper, and status pills.
- **Core Interactive Atoms (`s0-d2`):**
  - `Button.tsx`: Navy primary (`#0C1A2E`), secondary, outline, ghost, destructive (`#F43F5E`), and sizes (`sm: 32px`, `default: 40px`, `lg: 48px`).
  - `StatusBadge.tsx`: Semantic 5-state status pills with leading dots.
  - `SwitchRow.tsx`: Accessible toggle card with left-0 anchored knob (`translate-x-1` ↔ `translate-x-6`).
  - `Select.tsx`: Accessible custom dropdown with keyboard arrow navigation.
  - `Toast.tsx`: Floating pill toast feedback system.
- **Universal Table & Pagination Harness (`s0-d3`):**
  - `DataTable<T>`: Generic typed table with 48px row rhythm, right-aligned monetary values in Sora, and pinned sticky actions column.
  - `FilterBar`: Omni-search input with 250ms debounce and URL search parameter sync.
  - `Pagination`: Windowed pager displaying `"Showing X to Y of Z results"` and windowed page numbers (`1 2 3 … 10`).
- **Defensive Safety Modals (`s0-d4`):**
  - `ConfirmDialog`: Reason code selector and explanation notes for high-risk mutations.
  - `Modal`: Focus-trapped accessible dialog with backdrop blur scrim.
- **Living Style Guide & UI Kit Prototypes:**
  - `sprint-0-design-system/styleguide.html`: Comprehensive visual specification.
  - `sprint-0-design-system/ui-kit.html`: Interactive component atom test harness.

### 3.2 Out-of-Scope
- Live backend database mutations or microservice endpoints (deferred to Sprints 1–8).
- Domain-specific business workflows (Customer 360, Billing retries, Dunning cron jobs).

---

## 4. Comprehensive User Flows

### Flow 1: Component Rendering & Token Synchronization
```mermaid
flowchart TD
    A["Operator Opens CRM Interface"] --> B["System Reads localStorage Theme (default: light)"]
    B --> C["Loads cicod-app-tokens.css: --bg #F6F7F9, --surface #FFFFFF, --accent #0C1A2E"]
    C --> D["Operator Toggles Dark Mode in Topbar"]
    D --> E["Applies data-theme='dark' to Root Element"]
    E --> F["Tokens Switch Instantly: --bg #0A1120, --surface #111B2D, --accent #4C6690"]
    F --> G["Zero Flash, Zero Layout Shift, WCAG AA Compliant"]
```

### Flow 2: Universal DataTable Browsing & Column Customization
```mermaid
flowchart TD
    A["Operator Views High-Density Customer Directory"] --> B["DataTable Renders 50 Records with Sticky Actions Column"]
    B --> C["Operator Clicks 'Customize Columns' Button"]
    C --> D["Dropdown Opens: Toggles 'Health Score' & 'Plan Tier'"]
    D --> E["Table Re-renders Columns with Smooth Animation"]
    E --> F["Operator Scrolls Horizontally on Narrow Viewport"]
    F --> G["Rightmost Actions Column (⋯) Remains Fixed at 48px"]
```

### Flow 3: Safe Destructive Action with Mandatory Reason
```mermaid
flowchart TD
    A["Operator Clicks 'Suspend Tenant' Action Menu Item"] --> B["ConfirmDialog Opens with Backdrop Blur Scrim"]
    B --> C["Modal Traps Keyboard Focus (Tab / Shift+Tab)"]
    C --> D["'Confirm Suspend' Button Renders in Disabled State"]
    D --> E["Operator Selects Reason: 'Repeated Dunning Failure'"]
    E --> F["Enters Mandatory Audit Note: 'Account 60+ days overdue'"]
    F --> G["'Confirm Suspend' Button Enables (Destructive Red)"]
    G --> H["Operator Clicks Confirm → Mutation Dispatched → Success Toast"]
```

---

## 5. Functional Requirements (FRs)

| ID | Module / Atom | Requirement Description | Acceptance Standard |
|---|---|---|---|
| **FR-0.1** | **Design Tokens Engine** | Implement canonical CSS variables from `cicod-app-tokens.css` covering `--bg`, `--surface`, `--surface-2`, `--line`, `--text`, `--accent` (Navy primary), `--brand` (Amber whisper), and semantic status tokens. | Seamless theme transition under `:root[data-theme="dark"]` with zero unstyled flash (FOUC). |
| **FR-0.2** | **Typography Scale** | Bind display titles and financial figures to **Sora** (weights: 600, 700, 800; tracking: `-0.02em`); bind body and table data to **Inter** (weights: 400, 450, 500, 600); bind secret keys to **JetBrains Mono**. | Default browser serif and ad-hoc fonts completely overridden. |
| **FR-0.3** | **Button Atom** | Primary button is **Navy Ink (`#0C1A2E`), NEVER amber**. Secondary button is neutral surface (`#FBFCFE` with hairline border). Provide Outline, Ghost, and Destructive (`#F43F5E`) variants across 3 standard heights (`32px`, `40px`, `48px`). | Button focus ring conforms to `--accent` with 2px offset. Amber is prohibited for primary CTA fills. |
| **FR-0.4** | **Semantic Status Pills** | Provide 5-state soft badge pills with 6px leading dot indicators: Active/Paid (`--ok`), In-Progress/Trial (`--info`), Enterprise (`--pick`), Pending/Overdue (`--warn`), Suspended (`--bad`). | Text contrast ratio ≥ 4.5:1 against soft 12% tint pill backgrounds. |
| **FR-0.5** | **SwitchRow Atom** | Accessible toggle switch where the entire row is clickable. The knob is strictly anchored to `left-0`, starting at 4px left (`translate-x-1`) when OFF and sliding to 22px right (`translate-x-6`) when ON. | Toggle animates smoothly in 200ms without clipping track boundaries. Full keyboard operability (`Space` / `Enter`). |
| **FR-0.6** | **Universal DataTable** | Virtualized table component accepting generic typed rows (`<T>`), featuring 48px row rhythm, right-aligned monetary values, customer identity chips, and pinned rightmost actions column. | Actions column remains pinned on horizontal scroll with semi-transparent border shadow (`z-index: 20`). |
| **FR-0.7** | **FilterBar Component** | Omni-search input with instant clear, 250ms query debounce, segment pills, and URL search parameter synchronization. | Typing in search reflects in URL query (`?q=...`) without page reload. |
| **FR-0.8** | **Windowed Pagination** | Windowed numeric pagination displaying `"Showing X to Y of Z results"` with rows-per-page selector. Windowed pager renders `1 2 3 … 125`, preventing multi-line pagination wrapping. | Eliminates legacy bug where 134 individual buttons wrapped over 5 rows. |
| **FR-0.9** | **ConfirmDialog Modal** | Defensive modal for high-risk operations requiring mandatory reason code selection and audit note before enabling the destructive action button. | Confirm button remains disabled until validation passes. Modal traps keyboard focus (`Tab`, `Esc`). |

---

## 6. Non-Functional Requirements (NFRs)

### 6.1 Performance & Latency
- `DataTable` renders 100 rows in < 16ms frame budget (60 FPS scrolling).
- Token switching between light and dark modes executes in < 5ms without cumulative layout shift (CLS < 0.05).

### 6.2 Security & Defensive UX
- Form inputs sanitize string inputs against XSS attacks before state binding.
- Destructive operations strictly require user confirmation to prevent accidental single-click data loss.

### 6.3 Reliability & Availability
- All UI components wrapped in React Error Boundaries to prevent isolated atom crashes from breaking the application shell.
- Zero external runtime script dependencies (icons bundled via `feather-icons` / `lucide-react`).

### 6.4 Usability & Accessibility (WCAG 2.1 AA)
- Text contrast ratio ≥ 4.5:1 against light and dark surfaces.
- Interactive UI focus rings maintain contrast ≥ 3.0:1.
- Full keyboard operability: `Tab` for focus navigation, `Space`/`Enter` to toggle switches and buttons, `Esc` to dismiss modals and dropdowns.

---

## 7. Detailed User Stories & Sprint Tasks

### US-0.1: Centralized Design Tokens & Theme Engine
*As a Frontend Engineer / UI Architect, I want a centralized design token dictionary with CSS variables and automated dark mode sync so that every CRM component adheres strictly to the design system with zero hardcoded ad-hoc styles.*

- **Acceptance Criteria**:
  - Theme variables switch cleanly between light and dark mode without contrast failure.
  - Typography rules apply Sora for headings, Inter for body copy, and JetBrains Mono for code.
  - Tokens are mapped directly to `cicod-app-tokens.css`.

- **Sprint Tasks**:
  - [x] `s0-1`: **Map styleguide CSS variables to Tailwind & globals.css** - Bind `--accent`, `--brand`, `--surface`, `--line`, and status pills.
  - [x] `s0-2`: **Build accessible StatusBadge & HealthBadge components** - Standardize soft badge pills for Active, Trial, Enterprise, Pending, and Suspended.
  - [x] `s0-6`: **Theme synchronization hook with system preference & storage** - Implement persistent theme subscriber with zero flash of unstyled content.

### US-0.2: Virtualized DataTable & Multi-Predicate FilterBar
*As a Product Operations Specialist, I want a virtualized DataTable component with windowed pagination and responsive column chooser so that I can browse dense datasets of 13,000+ records with fast responsiveness and sticky action access.*

- **Acceptance Criteria**:
  - Table renders 100+ rows smoothly with windowed pagination (`1 2 3 … 10`).
  - Column chooser allows toggling secondary column visibility on dense screens.
  - Sticky action column remains pinned on horizontal scroll with accessible dropdowns.

- **Sprint Tasks**:
  - [x] `s0-3`: **Implement virtualized DataTable with windowed pagination** - Build table shell with responsive horizontal overflow and sticky action columns.
  - [x] `s0-7`: **Build multi-predicate FilterBar with debounced search** - Support text search, segment pills, and multi-select filter dropdowns.
  - [x] `s0-5`: **Automated component visual regression check** - Verify token rendering across desktop (1440px) and tablet resolutions.

### US-0.3: Safe Action Confirmation Modals & Accessible Primitives
*As a Customer Operations Specialist, I want standardized dialog and modal primitives with typed confirmation gates for dangerous actions so that high-risk actions like tenant suspensions or archiving cannot occur through accidental single-clicks.*

- **Acceptance Criteria**:
  - Destructive actions require selecting a mandatory reason code and entering audit notes.
  - Modals enforce keyboard focus trapping and dismiss on Escape with proper ARIA attributes.
  - Animated entrance and exit transitions match design system tokens.

- **Sprint Tasks**:
  - [x] `s0-4`: **Standardize Button and Modal primitives** - Primary Navy button, `role='dialog'`, focus traps, and Esc key handling.
  - [x] `s0-8`: **Implement SwitchRow with left-0 knob alignment** - Interactive toggle with full-card clickability and accessible keyboard focus.
  - [x] `s0-9`: **Accessibility audit for modal focus traps & screen readers** - Verify WCAG 2.1 AA keyboard navigation across all dialog interactions.

---

## 8. Technical Architecture & Component Tree

```
src/
├── app/
│   ├── globals.css                # Master CSS variables (bound to cicod-app-tokens.css)
│   └── layout.tsx                 # Root layout loading Sora, Inter & JetBrains Mono fonts
├── components/
│   ├── ui/
│   │   ├── Button.tsx             # Primary Navy (#0C1A2E), Secondary, Outline, Destructive
│   │   ├── StatusBadge.tsx        # Semantic 5-state status pills (--ok, --info, --pick, --warn, --bad)
│   │   ├── SwitchRow.tsx          # Full-card toggle switch with left-0 anchored knob
│   │   ├── ConfirmDialog.tsx      # Defensive modal with mandatory reason code validation
│   │   ├── Modal.tsx              # Focus-trapped accessible dialog with backdrop blur scrim
│   │   ├── Select.tsx             # Accessible listbox dropdown with arrow navigation
│   │   └── Toast.tsx              # Floating pill notification system
│   └── layout/
│       ├── DataTable.tsx          # Universal table with 48px sticky actions column
│       ├── FilterBar.tsx          # Omni-search + segment pills + URL query sync
│       └── Pagination.tsx         # Windowed pager (1 2 3 ... 125) with results counter
```

---

## 9. Test Cases & QA Acceptance Scenarios

| Test ID | Category | Severity | Persona | Title | Expected Outcome |
|---|---|---|---|---|---|
| `TC-0.1` | Happy Path | **Critical** | Frontend Architect | Light to Dark Mode Token Synchronization | Theme switches smoothly to `:root[data-theme="dark"]`. Contrast ratio between text and card surfaces remains ≥ 4.5:1. Dark state persists after page reload via `localStorage`. |
| `TC-0.2` | UX / Visual | **Critical** | Design Lead | Primary Button Navy Enforcement | Primary CTA renders strictly in Navy Ink (`#0C1A2E` / `--accent`) with white text. Amber is verified absent from all primary button backgrounds. |
| `TC-0.3` | UX & A11y | **High** | Operations Specialist | Universal DataTable Sticky Actions Pinning | Rightmost Actions column stays pinned at exactly 48px width with semi-transparent border shadow (`z-index: 20`). Action dropdown menu opens without clipping outside the scroll viewport. |
| `TC-0.4` | Edge Case | **High** | Operations Specialist | Windowed Pagination Boundary Check | Pager displays windowed format `1 … 4 5 6 … 125`, preventing multi-line button wrapping across datasets with 1,200+ records. |
| `TC-0.5` | Security / RBAC | **Critical** | Operations Auditor | Destructive Action Confirmation with Mandatory Reason | Confirm button remains strictly disabled until a reason code is selected. Modal traps keyboard focus (`Tab`, `Esc`). Once confirmed, logs mutation to audit log. |
| `TC-0.6` | UX & A11y | **Medium** | Accessibility Auditor | SwitchRow Left-0 Knob Alignment & Toggle | Focus ring appears with 2px offset. When OFF, knob sits at 4px left (`translate-x-1`). When ON, knob slides smoothly to 22px right (`translate-x-6`). Knob never clips outside track. |

---

## 10. Sprint Handover & Verification Checklist

- [x] Canonical tokens file [cicod-app-tokens.css](file:///c:/Users/CI-STAFF/Documents/CICOD%20TEST/CICOD_App_UI_Style_Guide/cicod-app-tokens.css) verified and linked.
- [x] Primary action buttons strictly enforced as **Navy Ink (`#0C1A2E`)**. Amber restricted to 5 touchpoints.
- [x] Living style guide [cicod_crm_styleguide.html](file:///c:/Users/CI-STAFF/Documents/CICOD%20TEST/CICOD_App_UI_Style_Guide/cicod_crm_styleguide.html) updated and mirrored to `sprint-0-design-system/styleguide.html`.
- [x] UI Kit harness [sprint-0-design-system/ui-kit.html](file:///c:/Users/CI-STAFF/Documents/CICOD%20TEST/CRM-SprintsROadmap/sprint-0-design-system/ui-kit.html) tokens array updated to canonical spectrum.
- [x] Word deliverable `CICOD CRM SPRINT 0 PRODUCT REQUIREMENT.docx` compiled and verified.
