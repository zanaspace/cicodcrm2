# Sprint 2 Implementation Requirement Document
## Reference Data, Catalogue Setup, Commercial Catalogue, Plan Engine & Pricing Matrix

---

## 1. Document Metadata

| Metadata Field | Specification Details |
|---|---|
| **Document Title** | Sprint 2 Implementation Requirement Document — Reference Data, Catalogue Setup, Commercial Catalogue, Plan Engine & Pricing Matrix |
| **Document ID** | `CICOD-CRM-PRD-SP02` |
| **Target Sprint** | Sprint 2 (Week 3 of 9) |
| **Current Version** | 1.1.0 |
| **Status** | Approved Baseline Implementation Guide |
| **Author(s)** | Prince Ekpenyong (Product Manager), Adeola Adesina (Head of Product SaaS), Lead Frontend Architect, Commercial Architecture Team |
| **Target Platform** | Next.js 16 Enterprise CRM Cockpit (Tailwind CSS v4, Lucide Icons, TypeScript) |
| **Primary Code Artifacts** | `src/app/crm/catalogue/page.tsx`, `src/app/crm/catalogue/components/CatalogueView.tsx`, `src/app/crm/catalogue/plans/[code]/page.tsx`, `src/app/crm/catalogue/components/PlanEditor.tsx`, `src/app/crm/catalogue/bundles/page.tsx`, `src/app/crm/catalogue/components/BundlesView.tsx`, `src/app/crm/catalogue/bundles/[code]/page.tsx`, `src/app/crm/catalogue/components/BundleEditor.tsx`, `src/app/crm/catalogue/pricing/page.tsx`, `src/app/crm/catalogue/components/PricingView.tsx`, `src/app/crm/catalogue/components/editor.tsx`, `src/lib/mock/catalogue.ts`, `src/app/crm/settings/components/ReferenceView.tsx` |
| **Deliverable Prototype Screens** | 13 prototype screens (9 primary + 4 legacy): `sprint-2-catalogue/reference-data.html` (`/crm/settings/reference`), `sprint-2-catalogue/service-types.html` (`/crm/service-type`), `sprint-2-catalogue/product-types.html` (`/crm/product-management/product-types`), `sprint-2-catalogue/bundle-groups.html` (`/crm/product-management/bundle-groups`), `sprint-2-catalogue/products-plans.html` (`/crm/catalogue`), `sprint-2-catalogue/plan-editor.html` (`/crm/catalogue/plans/[code]`), `sprint-2-catalogue/bundles.html` (`/crm/catalogue/bundles`), `sprint-2-catalogue/bundle-editor.html` (`/crm/catalogue/bundles/[code]`), `sprint-2-catalogue/pricing.html` (`/crm/catalogue/pricing`), `sprint-2-catalogue/legacy-products.html` (`/crm/product-management/products`), `sprint-2-catalogue/legacy-product-captions.html` (`/crm/product-management/product-captions`), `sprint-2-catalogue/legacy-single-offers.html` (`/crm/product-management/offers/single-offers`), `sprint-2-catalogue/legacy-bundle-offers.html` (`/crm/product-management/offers/bundles`) |
| **Date** | October 16, 2026 |

---

## 2. Executive Summary

### 2.1 The Legacy Architectural Problem
In the legacy CRM system (`internal.cicod.com/crm`), commercial product and pricing administration was severely fractured across disconnected screens and brittle data models:
1. **Disconnected Commercial Entities:** Defining a single commercial offer required navigating between 4 disjointed screens: Products, Product Captions (features), Single Offers, and Price Rules. Operators were forced to manually copy IDs across browser tabs.
2. **Deep Three-Tier Menu Clutter:** Commercial management was buried under `Product Management > Offers > Single Offers`, forcing operators through nested flyouts for daily pricing maintenance.
3. **Severe Catalogue Clutter:** 25+ abandoned legacy plans (expired marketing promos, old internal test plans) cluttered active dropdowns because there was no concept of plan archiving or lifecycle isolation.
4. **Missing Rates & Currency Gaps:** Operators had no holistic view to audit pricing completeness. When foreign currencies (USD, GBP) or annual periods were omitted, checkout crashed or fell back to zero-value invoices.
5. **Absence of Bundling Logic:** Legacy bundles were merely static name tags. They lacked automated savings calculations, cross-product constraints (allowing accidental double-subscribing to the same product), and seat/storage quota enforcement.
6. **No Deletion Guard Rails:** Administrators could delete active commercial plans even while paying merchants were actively subscribed, immediately breaking recurring subscription renewal jobs.
7. **Uncurated Reference Data:** Currencies, locations, sectors, and payment methods lived on scattered, unguarded screens. The currency list held 119 uncurated entries (including retired ISO codes such as ZMK and VEF), the country list held 251 entries with no state or LGA drilldown, and sectors could be deleted while tenant merchants were still assigned to them.
8. **Catalogue Setup Lists in Primary Navigation:** Low-volume configuration lists (Service Types, Product Types, Bundle Groups) occupied primary sidebar slots alongside daily operational screens, and displayed inconsistent, uncleaned code badges.

### 2.2 The Sprint 2 Modern Solution
Sprint 2 consolidates the commercial engine into an intuitive, unified, and guarded commercial workspace. Sprint 2 also owns the reference data and catalogue setup that were previously scheduled in Sprint 1. Sprint 1 is now a pure app-shell sprint that registers every route as a "Coming in Sprint N" placeholder; Sprint 2 replaces the reference data and catalogue setup placeholders with working screens. **Rationale:** pricing and plans depend directly on currencies, product types, service types, and bundle groups, so these foundations ship together with the commercial engine that consumes them.
- **Unified Reference Data Hub (`/crm/settings/reference`):** A single tabbed settings workspace (`ReferenceView.tsx`) with 4 tabs:
  - *Currencies:* A curated list of NGN (base), USD, GBP, and EUR with active toggles, replacing the legacy 119-currency uncurated list. A guard rail blocks deactivating any currency bound to live plans (`"NGN is used by 14 active plans and cannot be deactivated"`), and retired ISO codes (ZMK, VEF) cannot be activated.
  - *Operating Locations:* Country → State/Region → LGA/County drilldown with completeness badges (`36 of 36 states`) and inline add of regions and areas, replacing the legacy 251-country flat list.
  - *Sectors & Business Types:* Parent sectors with child business types, active tenant counts, inline type add, and a deletion lock when tenants are assigned.
  - *Payment Methods:* Online methods (Card, USSD) separated from offline methods (Bank Transfer, Cash Deposit, POS), with a mandatory bank teller reference flag for offline methods.
- **Catalogue Setup (Settings › Catalogue Setup):** Service Types (`/crm/service-type`), Product Types (`/crm/product-management/product-types`), and Bundle Groups (`/crm/product-management/bundle-groups`) move out of the primary navigation into Settings, with cleaned code badges and CRUD through the shared list pattern.
- **Unified Two-Pane Products & Plans Workspace (`/crm/catalogue`):** Interactive left sidebar displaying all product suites (COM, UCG, IMS, WFM) with real-time live/draft counts, while the main view presents comparative commercial plan cards with status badges (`Live`, `Draft`, `Archived`), customer subscriber counts, and inline feature matrices.
- **5-Step Guided Plan Editor (`/crm/catalogue/plans/[code]`):** Full-page linkable route featuring an interactive progress stepper:
  - *Step 1 (Basics):* Enforces 3 distinct billing models (`PER_USER`, `PERIODIC`, `PER_TRANSACTION`), automated code suggestion (`nextCode`), and duplicate name/code validation.
  - *Step 2 (Features):* Interactive entitlement checklist with selection counters and inline feature creation (`+ Add Feature`).
  - *Step 3 (Pricing Matrix):* Enforces Nigerian Naira (NGN) as the mandatory base currency, multi-currency support in USD and GBP, and a **"Fill Annual at 10x"** automated calculation shortcut.
  - *Step 4 (Trial & Extras):* Presets for 7, 14, 30-day trials, recommended plan badge toggle (strictly limited to maximum 1 recommended plan per product), and display sort ordering.
  - *Step 5 (Review & Publish):* Complete configuration audit, live pricing card preview, checklist readiness indicator, and guarded publish confirmation dialog.
- **Bundle Package Explorer & Composer (`/crm/catalogue/bundles` & `/crm/catalogue/bundles/[code]`):** Commercial bundle suite management enforcing a strict constraint of at most one plan per constituent product, with a dynamic savings engine calculating discount percentages against standalone prices, plus seat limits and storage quotas.
- **Global Pricing Gap Matrix (`/crm/catalogue/pricing`):** An exhaustive auditing matrix displaying Product x Plan/Bundle x Currency (NGN, USD, GBP) x Period (Monthly, Annual) with a 1-click filter (*"Only show rows with gaps"*) and AlertTriangle warnings for missing rates.
- **Legacy Route Preservation:** Legacy administrative URLs (`/crm/product-management/...`) remain fully functional for compliance reference, but are delisted from the primary sidebar navigation.

---

## 3. Scope Boundaries

### 3.1 In-Scope Deliverables
- **Unified Reference Data Hub (`/crm/settings/reference`):** Replaces the Sprint 1 "Coming in Sprint 2" placeholder.
  - Currencies tab: curated NGN (base), USD, GBP, EUR; active toggles; deactivation guard rail for currencies bound to live plans; retired ISO codes (ZMK, VEF) blocked from activation.
  - Operating Locations tab: Country → State/Region → LGA/County drilldown, completeness badges (`36 of 36 states`), inline add of regions and areas.
  - Sectors & Business Types tab: parent sectors with child types, active tenant counts, inline type add, deletion lock when tenants are assigned.
  - Payment Methods tab: online (Card, USSD) vs offline (Bank Transfer, Cash Deposit, POS), mandatory bank teller reference flag.
  - Administrator-only edits (HTTP 403 otherwise), audit logging of every change (actor, timestamp, before/after), and input sanitization.
- **Catalogue Setup (Settings › Catalogue Setup):** Replaces the Sprint 1 placeholders.
  - Service Types (`/crm/service-type`), Product Types (`/crm/product-management/product-types`), Bundle Groups (`/crm/product-management/bundle-groups`).
  - Delisted from primary navigation and grouped under Settings › Catalogue Setup.
  - Cleaned code badges and full create/edit/deactivate via the shared list pattern.
- **Products & Plans Workspace (`/crm/catalogue`):** Two-pane product switcher, comparative plan cards, customer subscriber metrics, archived plan isolation toggle (`Show archived: 25`), and Plan Comparison Feature Matrix.
- **5-Step Plan Editor (`/crm/catalogue/plans/[code]`):**
  - Progress stepper with back/continue validation.
  - Step 1: Basics, Billing Models (`PER_USER`, `PERIODIC`, `PER_TRANSACTION`), tenant type (Merchant).
  - Step 2: Product features checklist, select all/clear, inline new feature creation.
  - Step 3: Pricing matrix grid (NGN, USD, GBP x Monthly, Annual), "Fill Annual at 10x" automated button, pricing gap indicators.
  - Step 4: Trial length selection (7, 14, 30 days, custom), recommended plan toggle, display sort order.
  - Step 5: Review summary, live pricing card preview, readiness checklist, publish/unpublish/archive actions.
- **Commercial Bundles Management (`/crm/catalogue/bundles` & `/crm/catalogue/bundles/[code]`):**
  - Bundle list grouped by Bundle Group, active customer counts, aggregate monthly value.
  - Bundle Editor with constituent plan pickers (strictly max 1 plan per product).
  - Dynamic bundle package savings evaluation (% savings vs standalone sum).
  - Seat limits (`minUsers`, `maxUsers`) and cloud storage allocation.
- **Global Pricing Gap Matrix (`/crm/catalogue/pricing`):**
  - Tabbed matrix across Plans and Bundles.
  - Multi-currency columns with monthly and annual rate subcolumns.
  - "Only show rows with gaps" filter with badge counter.
  - Click-through navigation from table rows to the Plan/Bundle Editor.
- **Guard Rails & Confirmation Workflows:** Guarded archiving blocking deletion if subscribers > 0 or plan is used in bundles; ConfirmDialog for publish, update, unpublish, and archive.

### 3.2 Out-of-Scope Deliverables
- Dynamic real-time forex ticker integrations (curated administrative exchange rates are enforced).
- End-user merchant checkout gateway widget (handled by separate customer billing portal).
- Generating recurring invoice PDFs (scheduled for Sprint 4).
- Bulk import of operating locations from external geographic datasets (inline add only in Sprint 2).

---

## 4. Comprehensive User Flows

### 4.1 Primary Operational Workflows

#### Flow 1: Operator Authoring a New Commercial Plan via 5-Step Stepper
```mermaid
flowchart TD
    A["Operator Opens /crm/catalogue"] --> B["Clicks '+ New Plan' Button"]
    B --> C["Navigates to /crm/catalogue/plans/new?product=COM"]
    C --> D["Step 1: Basics (Sets Plan Name 'Growth', Selects 'PER_USER')"]
    D --> E["Step 2: Features (Checks 4 features, types '+ Realtime Analytics')"]
    E --> F["Step 3: Pricing (Enters NGN Monthly 15,000; Clicks 'Fill Annual at 10x' -> 150,000)"]
    F --> G["Step 4: Trial & Extras (Selects 30 Days Trial, Toggles 'Recommended')"]
    G --> H["Step 5: Review & Publish (Audits Live Preview Card & Readiness Checklist)"]
    H --> I["Clicks 'Publish' -> ConfirmDialog Opens -> Confirms"]
    I --> J["Toast: 'Growth is live' -> Redirects to /crm/catalogue?product=COM"]
```

#### Flow 2: Composing a Commercial Bundle with Dynamic Savings Evaluation
```mermaid
flowchart TD
    A["Operator Opens /crm/catalogue/bundles"] --> B["Clicks '+ New Bundle'"]
    B --> C["Navigates to /crm/catalogue/bundles/new"]
    C --> D["Selects Bundle Group: 'CICOD Retail Suite'"]
    D --> E["Selects Plan for Product 1 (Commerce: 'Growth' @ ₦15,000)"]
    E --> F["Selects Plan for Product 2 (Inventory: 'Standard' @ ₦20,000)"]
    F --> G["System Evaluates Standalone Total: ₦35,000/mo"]
    G --> H["Operator Sets Bundle Price: ₦28,000/mo"]
    H --> I["Dynamic Savings Engine Renders: '20% Package Discount (Save ₦7,000/mo)'"]
    I --> J["Operator Sets Seat Limits: Min 2, Max 10 -> Clicks 'Publish'"]
```

#### Flow 3: Auditing Missing Rates via Global Pricing Gap Matrix
```mermaid
flowchart TD
    A["Operator Navigates to /crm/catalogue/pricing"] --> B["Views Full Grid: Products x Plans x Currencies (NGN, USD, GBP)"]
    B --> C["Operator Checks 'Only show rows with gaps'"]
    C --> D["Grid Filters to 4 Rows with Incomplete Rates"]
    D --> E["Row 'Enterprise Suite' Displays AlertTriangle on GBP Annual"]
    E --> F["Operator Clicks Row -> Deep-Links to /crm/catalogue/plans/ENT001"]
    F --> G["Plan Editor Opens on Step 3 (Pricing) with Missing GBP Input Focused"]
```

#### Flow 4: Administrator Curating Currencies in the Reference Data Hub
```mermaid
flowchart TD
    A["Administrator Opens /crm/settings/reference"] --> B["Selects 'Currencies' Tab"]
    B --> C["Views Curated List: NGN (Base), USD, GBP, EUR with Active Toggles"]
    C --> D["Toggles EUR to Active -> ConfirmDialog -> Confirms"]
    D --> E["Audit Log Records Actor, Timestamp, Before (Inactive) / After (Active)"]
    E --> F["EUR Becomes Available as a Pricing Column in Plan Editor Step 3"]
    C --> G["Attempts to Deactivate NGN"]
    G --> H["Guard Rail Blocks: 'NGN is used by 14 active plans and cannot be deactivated'"]
```

#### Flow 5: Drilling Down Operating Locations and Adding an Area
```mermaid
flowchart TD
    A["Administrator Opens 'Operating Locations' Tab"] --> B["Selects Country 'Nigeria' (Badge: '36 of 36 states')"]
    B --> C["Selects State 'Lagos' -> LGA/County List Renders (< 120ms)"]
    C --> D["Clicks '+ Add Area' Inline -> Enters Name -> Saves"]
    D --> E["Completeness Badge and Counts Update Immediately; Change Audit-Logged"]
```

#### Flow 6: Maintaining Catalogue Setup Lists under Settings
```mermaid
flowchart TD
    A["Operator Opens Settings › Catalogue Setup"] --> B["Selects 'Bundle Groups' (/crm/product-management/bundle-groups)"]
    B --> C["Clicks '+ New Bundle Group' in Shared List Pattern"]
    C --> D["Enters Name 'CICOD Retail Suite' -> Code Badge Auto-Formatted 'BG-RETAIL'"]
    D --> E["Saves -> Toast Confirms -> Group Available in Bundle Editor Picker"]
```

### 4.2 Alternate & Exception Flows
- **Exception Flow 1 (Archiving Plan with Active Subscribers):** When an operator clicks *Archive* on a plan with 1 or more paying customers or active bundle associations, the system disables the action and renders a warning notification: `"Cannot archive plan: 14 active merchants and 2 commercial bundles currently rely on this plan."`
- **Exception Flow 2 (Duplicate Plan Code or Name Collision):** When entering a plan name or code that matches an existing live plan within the same product suite, the Step 1 validator instantly highlights the field in red: `"Code COM002 is already used"` and blocks progression to Step 2.
- **Exception Flow 3 (Pricing Parity Anomaly):** If an operator inputs an annual price lower than the monthly price, or leaves NGN Monthly blank, the readiness checklist displays a warning badge and the *Publish* CTA remains disabled.
- **Exception Flow 4 (Deactivating a Currency Bound to Live Plans):** When an administrator toggles off a currency referenced by 1 or more live plans, the toggle reverts and the system displays: `"NGN is used by 14 active plans and cannot be deactivated."`
- **Exception Flow 5 (Activating a Retired ISO Currency):** Retired ISO codes (ZMK, VEF) are displayed as read-only with a `Retired` badge; the activation toggle is disabled and cannot be enabled.
- **Exception Flow 6 (Deactivating a Sector with Assigned Tenants):** When an administrator attempts to deactivate or delete a sector with active tenant merchants, the action is blocked: `"Cannot deactivate Sector: 28 tenant merchants are actively assigned to Healthcare & Pharmaceuticals."`
- **Exception Flow 7 (Unauthorized Reference Data Edit):** A non-administrator attempting any create, edit, or toggle on reference data receives HTTP 403; edit controls are rendered read-only for that role.

---

## 5. Statement of Functional Requirements (FRs)

| ID | Module / Feature | Statement of Functional Requirement | MoSCoW | System Component |
|---|---|---|:---:|:---:|
| **FR-2.1** | Products & Plans Workspace | The system must provide a two-pane Products & Plans workspace (`/crm/catalogue`) with an interactive product list in the left rail and comparative plan cards in the main view displaying live subscriber counts and active bundle counters. | Must Have | `CatalogueView.tsx` |
| **FR-2.2** | Archived Plan Isolation | The system must isolate obsolete or discontinued legacy plans behind a collapsible toggle (`Show archived: 25`), ensuring default commercial views display only active operational plans. | Must Have | `CatalogueView.tsx` |
| **FR-2.3** | Plan Comparison Matrix | The system must render a Plan Comparison & Feature Matrix allowing inline addition of new features (`+ Add Feature`) and immediate entitlement assignment across tiers without navigating away. | Must Have | `CatalogueView.tsx` |
| **FR-2.4** | 5-Step Plan Editor Stepper | The system must provide a dedicated 5-Step Plan Editor as a full-page linkable route (`/crm/catalogue/plans/[code]`) featuring an interactive progress stepper, back/continue actions, and state validation. | Must Have | `PlanEditor.tsx` / `editor.tsx` |
| **FR-2.5** | Plan Editor: Basics | Step 1 (Basics) must enforce 3 distinct billing models (`PER_USER`, `PERIODIC`, `PER_TRANSACTION`), automated plan code generation (`nextCode`), and duplicate name/code collision validation. | Must Have | `PlanEditor.tsx` |
| **FR-2.6** | Plan Editor: Features | Step 2 (Features) must render a product-specific feature checklist with selection counters (`X of Y selected`), select-all/clear shortcuts, and an inline feature creation form. | Must Have | `PlanEditor.tsx` |
| **FR-2.7** | Plan Editor: Pricing Matrix | Step 3 (Pricing) must enforce Nigerian Naira (NGN) as the mandatory base currency and support multi-currency pricing in USD and GBP across Monthly and Annual billing periods. | Must Have | `PlanEditor.tsx` |
| **FR-2.8** | 'Fill Annual at 10x' Shortcut | Step 3 must provide a 'Fill Annual at 10x' automated calculation button that populates all empty annual price inputs with 10 times the monthly rate across all active currencies. | Should Have | `PlanEditor.tsx` |
| **FR-2.9** | Plan Editor: Trial & Extras | Step 4 (Trial & Extras) must support trial presets (7, 14, 30 days, custom), recommended plan badge toggles (strictly limited to maximum 1 recommended plan per parent product), and display sort ordering. | Must Have | `PlanEditor.tsx` |
| **FR-2.10** | Plan Editor: Review & Preview | Step 5 (Review & Publish) must render an interactive live pricing card preview toggling between monthly/annual rates, a readiness checklist, and a guarded publish confirmation modal. | Must Have | `PlanEditor.tsx` |
| **FR-2.11** | Plan Status State Machine | The system must govern plan statuses through a formal state machine (`Draft` ↔ `Live` → `Archived` → `Draft`), preserving historical customer pricing upon plan updates. | Must Have | `PlanEditor.tsx` |
| **FR-2.12** | Guarded Archiving & Deletion Lock | The system must strictly block the archiving or deletion of any plan actively assigned to 1 or more paying customers or bundled into an active commercial package. | Must Have | `PlanEditor.tsx` |
| **FR-2.13** | Bundle Package Explorer | The system must provide a Bundle Package Explorer (`/crm/catalogue/bundles`) grouping commercial bundles by Bundle Group with active subscriber counts and aggregate monthly value. | Must Have | `BundlesView.tsx` |
| **FR-2.14** | Bundle Editor Constraints | The Bundle Package Editor (`/crm/catalogue/bundles/[code]`) must allow bundling multiple commercial products while enforcing a strict constraint of at most one plan per constituent product. | Must Have | `BundleEditor.tsx` |
| **FR-2.15** | Dynamic Bundle Savings Engine | The Bundle Editor must dynamically calculate and display the bundle package discount percentage against the standalone sum of constituent plan prices, and allow setting seat limits and storage quotas. | Must Have | `BundleEditor.tsx` |
| **FR-2.16** | Global Pricing Gap Matrix | The system must provide an auditing Pricing Gap Matrix (`/crm/catalogue/pricing`) aggregating Product x Plan/Bundle x Currency x Period with a 1-click filter (`Only show rows with gaps`) and AlertTriangle indicators. | Must Have | `PricingView.tsx` |
| **FR-2.17** | Unified Reference Data Hub | The system must provide a Unified Reference Data Hub (`/crm/settings/reference`) with 4 tabs (Currencies, Operating Locations, Sectors & Business Types, Payment Methods), replacing the Sprint 1 `Coming in Sprint 2` placeholder. | Must Have | `ReferenceView.tsx` |
| **FR-2.18** | Curated Currencies | The Currencies tab must present a curated list of NGN (base), USD, GBP, and EUR with active toggles, replacing the legacy 119-currency uncurated list; NGN must remain flagged as the base currency. | Must Have | `ReferenceView.tsx` |
| **FR-2.19** | Currency Deactivation Guard Rail | The system must block deactivating any currency bound to live plans and display the dependency count (e.g. `"NGN is used by 14 active plans and cannot be deactivated"`). Retired ISO codes (ZMK, VEF) must not be activatable. | Must Have | `ReferenceView.tsx` |
| **FR-2.20** | Operating Locations Drilldown | The Operating Locations tab must provide a Country → State/Region → LGA/County drilldown with completeness badges (`36 of 36 states`) and inline add of regions and areas, replacing the legacy 251-country flat list. | Must Have | `ReferenceView.tsx` |
| **FR-2.21** | Sectors & Business Types | The Sectors & Business Types tab must display parent sectors with child business types and active tenant counts, and support inline addition of business types. | Must Have | `ReferenceView.tsx` |
| **FR-2.22** | Sector Deletion Lock | The system must block deactivation or deletion of any sector with assigned tenants (e.g. `"Cannot deactivate Sector: 28 tenant merchants are actively assigned to Healthcare & Pharmaceuticals."`). | Must Have | `ReferenceView.tsx` |
| **FR-2.23** | Payment Methods | The Payment Methods tab must separate online methods (Card, USSD) from offline methods (Bank Transfer, Cash Deposit, POS) and expose a mandatory bank teller reference flag for offline methods. | Must Have | `ReferenceView.tsx` |
| **FR-2.24** | Reference Data Governance | All reference data edits must be restricted to Administrators (HTTP 403 otherwise), and every change must be audit-logged with actor, timestamp, and before/after values. | Must Have | `ReferenceView.tsx` |
| **FR-2.25** | Catalogue Setup Navigation | Service Types (`/crm/service-type`), Product Types (`/crm/product-management/product-types`), and Bundle Groups (`/crm/product-management/bundle-groups`) must be delisted from the primary navigation and grouped under Settings › Catalogue Setup, replacing the Sprint 1 placeholders. | Must Have | Settings navigation |
| **FR-2.26** | Catalogue Setup CRUD | Each Catalogue Setup list must support create, edit, and deactivate through the shared list pattern with cleaned, consistently formatted code badges; Product Types and Bundle Groups must feed the Plan Editor and Bundle Editor pickers. | Must Have | Shared list pattern |

---

## 6. Statement of Non-Functional Requirements (NFRs)

| ID | Category | Target Attribute | Success Metric & Engineering Criteria |
|---|---|---|---|
| **NFR-2.1** | Performance & Latency | Product Switcher Latency | Switching between products in the left rail of `/crm/catalogue` must render in < 40 milliseconds without full page reloads. |
| **NFR-2.2** | Performance & Latency | Live Card Preview Updates | Modifying price inputs or feature checkboxes must recompute the live preview card and readiness checklist within 16 milliseconds (60fps). |
| **NFR-2.3** | Performance & Latency | Pricing Gap Filtering | Filtering 100+ pricing matrix rows via `Only show rows with gaps` must execute in < 60 milliseconds with zero layout jitter. |
| **NFR-2.4** | Security & Compliance | Commercial Authorization | Publishing, modifying, or archiving commercial plans and pricing must strictly require Administrator role privileges; unauthorized attempts return HTTP 403. |
| **NFR-2.5** | Security & Compliance | Input Sanitization | All plan names, feature descriptions, and bundle descriptions must be sanitized against XSS and script injection before persisting. |
| **NFR-2.6** | Security & Compliance | Commercial Audit Trail | Every price change, publish event, and archive mutation must log Actor ID, timestamp, and before/after rates to the immutable audit log. |
| **NFR-2.7** | Reliability & Availability | Deep-Link State Recovery | Direct navigation to `/crm/catalogue/plans/[code]` must correctly load the plan, initialize the stepper to Step 5 (or Step 0 for new), and resolve all product references. |
| **NFR-2.8** | Reliability & Availability | Non-Destructive Live Updates | Updating an active live plan must preserve existing customer contract rates, applying changes exclusively to new merchant subscriptions upon next renewal. |
| **NFR-2.9** | Usability & Accessibility | WCAG 2.1 AA Compliance | All pricing badges, status pills, and comparison tables must satisfy a minimum 4.5:1 contrast ratio in both light and dark themes. |
| **NFR-2.10** | Usability & Accessibility | Stepper Keyboard Operability | Operators must be able to navigate the 5-step wizard using `Tab`, `Enter`, and `Esc`, with auto-focus appropriately managed on step transitions. |
| **NFR-2.11** | Performance & Latency | Location Drilldown Rendering | Expanding a country in the Operating Locations tab must render all 36 states and 774 LGAs in < 120 milliseconds. |
| **NFR-2.12** | Security & Compliance | Reference Data Authorization | All reference data and Catalogue Setup mutations must require Administrator role privileges; unauthorized attempts return HTTP 403. |
| **NFR-2.13** | Security & Compliance | Reference Data Audit & Sanitization | Every reference data change must log actor, timestamp, and before/after values to the immutable audit log, and all names and codes must be sanitized against XSS and script injection before persisting. |

---

## 7. Detailed User Stories & Sprint Tasks

### User Story 2.1: Two-Pane Products & Plans Catalogue
> **As a** Commercial Product Manager,  
> **I want** a unified two-pane workspace displaying product suites alongside comparative plan cards,  
> **So that** I can review all commercial offerings for a product without navigating across disconnected screens.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Browsing plans for a selected product
  Given the operator navigates to '/crm/catalogue'
  When the operator clicks on 'Commerce' (COM) in the left product sidebar
  Then the main view renders all active Commerce plans with live customer counts
  And obsolete legacy plans are hidden behind 'Show archived (25)'
  And the Plan Comparison & Feature Matrix displays all features mapped to their tier entitlements
```

#### Sprint Engineering Tasks
- [x] `s2-101` (FRONTEND · L): **Build Two-Pane CatalogueView component (`CatalogueView.tsx`)** — Left product navigation rail, stat headers, and comparative plan cards.
- [x] `s2-102` (FRONTEND · M): **Implement Plan Comparison & Feature Matrix** — Inline feature checklist, entitlement mapping, and '+ Add Feature' action.
- [x] `s2-103` (FRONTEND · S): **Implement archived plans collapsible filter** — Hide archived plans by default with URL query sync (`?archived=1`).

---

### User Story 2.2: 5-Step Commercial Plan Editor
> **As a** Pricing Specialist,  
> **I want** a guided 5-step stepper to create and edit commercial plans,  
> **So that** all required commercial fields, billing models, and features are validated before publishing.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Creating a new commercial plan through the stepper
  Given an operator opens '/crm/catalogue/plans/new?product=COM'
  When the operator completes Step 1 (Name: 'Scale', Model: 'PER_USER')
  And selects 3 features in Step 2
  And inputs NGN Monthly price of ₦25,000 in Step 3
  And sets a 30-day trial in Step 4
  Then Step 5 displays a live pricing card preview matching the entered configuration
  And the readiness checklist validates all mandatory criteria
  And clicking 'Publish' updates status to 'Live' and routes back to '/crm/catalogue'
```

#### Sprint Engineering Tasks
- [x] `s2-104` (FRONTEND · L): **Build 5-step PlanEditor component (`PlanEditor.tsx` & `editor.tsx`)** — Interactive stepper with forward validation and autofocus.
- [x] `s2-105` (FRONTEND · M): **Implement Billing Model picker** — `PER_USER`, `PERIODIC`, and `PER_TRANSACTION` with descriptive labels and customer edit locks.
- [x] `s2-106` (FRONTEND · M): **Build live pricing card preview & readiness checklist** — Real-time reactive card preview and validation indicators.

---

### User Story 2.3: Multi-Currency Pricing & "Fill Annual at 10x"
> **As an** Operations Lead,  
> **I want** a pricing matrix supporting NGN, USD, and GBP with an automated "Fill Annual at 10x" button,  
> **So that** I can establish annual billing parity in seconds without manual calculation errors.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Applying the Fill Annual at 10x shortcut
  Given the operator is on Step 3 (Pricing) with NGN Monthly set to ₦10,000 and USD Monthly set to $20
  When the operator clicks the 'Fill Annual at 10x' button
  Then NGN Annual is automatically calculated and set to ₦100,000
  And USD Annual is automatically calculated and set to $200
  And the pricing gap warnings for annual rates clear immediately
```

#### Sprint Engineering Tasks
- [x] `s2-107` (FRONTEND · M): **Build Multi-Currency Pricing Grid** — NGN (mandatory base), USD, GBP across Monthly and Annual billing intervals.
- [x] `s2-108` (FRONTEND · S): **Implement 'Fill Annual at 10x' automation logic** — Calculate and populate annual rates for all non-empty monthly prices.

---

### User Story 2.4: Commercial Bundle Composer & Savings Engine
> **As a** Commercial Director,  
> **I want** to compose multi-product bundle packages that automatically display the percentage savings,  
> **So that** cross-product suites are priced attractively while preventing duplicate plan assignments.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Composing a bundle with dynamic savings calculation
  Given an operator opens '/crm/catalogue/bundles/new'
  When the operator selects Commerce Growth (₦15,000) and Inventory Standard (₦20,000)
  And sets the bundle monthly price to ₦28,000
  Then the system displays: '20% Package Discount (Save ₦7,000/mo)'
  And attempting to add a second plan from Commerce is blocked
```

#### Sprint Engineering Tasks
- [x] `s2-109` (FRONTEND · L): **Build Bundle Package Explorer & Editor (`BundlesView.tsx`, `BundleEditor.tsx`)** — Bundle grouping, constituent pickers, and seat limits.
- [x] `s2-110` (FRONTEND · M): **Implement Dynamic Bundle Savings Engine** — Calculate aggregate standalone price, bundle delta, and percentage discount.

---

### User Story 2.5: Global Pricing Gap Matrix
> **As a** Finance & Billing Auditor,  
> **I want** an aggregated Pricing Gap Matrix highlighting missing currency and annual rates,  
> **So that** I can immediately identify and resolve unpriced offerings before customer launch.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Auditing missing pricing rates
  Given the operator navigates to '/crm/catalogue/pricing'
  When the operator toggles 'Only show rows with gaps'
  Then the table filters to show only plans or bundles with missing currency or annual rates
  And each incomplete cell displays an AlertTriangle badge
  And clicking any row navigates directly to Step 3 of that plan's editor
```

#### Sprint Engineering Tasks
- [x] `s2-111` (FRONTEND · M): **Build PricingView component (`PricingView.tsx`)** — Multi-currency matrix with plans/bundles tab switching.
- [x] `s2-112` (FRONTEND · S): **Implement 'Only show rows with gaps' filtering logic** — Audit NGN monthly base and currency period completeness.

---

### User Story 2.6: Curated Currencies & Payment Methods
> **As a** System Administrator,
> **I want** a curated, guarded list of currencies and payment methods in a single Reference Data Hub,
> **So that** plan pricing only uses supported currencies and offline payments always capture a bank teller reference.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Blocking deactivation of a currency bound to live plans
  Given the administrator navigates to '/crm/settings/reference' and opens the 'Currencies' tab
  And the curated list shows NGN (Base), USD, GBP, and EUR
  When the administrator toggles NGN to inactive
  Then the toggle reverts to active
  And the system displays 'NGN is used by 14 active plans and cannot be deactivated'

Scenario: Retired ISO codes cannot be activated
  Given the Currencies tab lists retired codes ZMK and VEF
  Then their activation toggles are disabled and display a 'Retired' badge

Scenario: Offline payment methods require a teller reference
  Given the administrator opens the 'Payment Methods' tab
  When the administrator views 'Bank Transfer' under Offline methods
  Then the 'Bank teller reference required' flag is shown as mandatory
```

#### Sprint Engineering Tasks
- [ ] `s2-113` (FRONTEND · L): **Build Unified Reference Data Hub shell (`ReferenceView.tsx`)** — 4-tab layout at `/crm/settings/reference` replacing the Sprint 1 placeholder, with URL tab sync.
- [ ] `s2-114` (FRONTEND · M): **Implement curated Currencies tab** — NGN base, USD, GBP, EUR active toggles, live-plan dependency guard rail, and retired ISO code lock (ZMK, VEF).
- [ ] `s2-115` (FRONTEND · S): **Implement Payment Methods tab** — Online (Card, USSD) vs offline (Bank Transfer, Cash Deposit, POS) grouping with mandatory bank teller reference flag.

---

### User Story 2.7: Operating Locations & Sectors
> **As a** System Administrator,
> **I want** a drilldown of operating locations and a guarded sector/business type hierarchy,
> **So that** tenant onboarding uses complete geographic data and sectors in use can never be removed.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Drilling down operating locations
  Given the administrator opens the 'Operating Locations' tab
  When the administrator selects 'Nigeria'
  Then the completeness badge shows '36 of 36 states'
  And selecting a state renders its LGAs in under 120 milliseconds
  And the administrator can add a new area inline

Scenario: Locking a sector with assigned tenants
  Given the sector 'Healthcare & Pharmaceuticals' has 28 active tenant merchants
  When the administrator attempts to deactivate the sector
  Then the action is blocked with 'Cannot deactivate Sector: 28 tenant merchants are actively assigned to Healthcare & Pharmaceuticals.'
```

#### Sprint Engineering Tasks
- [ ] `s2-116` (FRONTEND · L): **Implement Operating Locations drilldown** — Country → State/Region → LGA/County, completeness badges, inline add of regions and areas, virtualized rendering for 774 LGAs.
- [ ] `s2-117` (FRONTEND · M): **Implement Sectors & Business Types tab** — Parent/child hierarchy, active tenant counts, inline type add, and tenant-assignment deletion lock.
- [ ] `s2-118` (BACKEND · M): **Enforce reference data governance** — Administrator-only mutations (HTTP 403), audit log entries with actor, timestamp, before/after, and input sanitization.

---

### User Story 2.8: Catalogue Setup under Settings
> **As a** Commercial Operations Lead,
> **I want** Service Types, Product Types, and Bundle Groups maintained under Settings › Catalogue Setup,
> **So that** low-volume configuration lists no longer clutter primary navigation while still feeding the plan and bundle editors.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Managing Bundle Groups through the shared list pattern
  Given the operator opens Settings › Catalogue Setup › Bundle Groups ('/crm/product-management/bundle-groups')
  When the operator creates a Bundle Group named 'CICOD Retail Suite'
  Then the new group appears in the list with a cleaned code badge
  And the group is selectable in the Bundle Editor's Bundle Group picker
  And Service Types, Product Types, and Bundle Groups are not shown in the primary sidebar
```

#### Sprint Engineering Tasks
- [ ] `s2-119` (FRONTEND · M): **Build Catalogue Setup screens** — Service Types (`/crm/service-type`), Product Types (`/crm/product-management/product-types`), Bundle Groups (`/crm/product-management/bundle-groups`) on the shared list pattern with cleaned code badges and CRUD.
- [ ] `s2-120` (FRONTEND · S): **Relocate Catalogue Setup navigation** — Remove the three lists from primary navigation, group them under Settings › Catalogue Setup, and replace the Sprint 1 placeholders.

---

## 8. Edge Cases & Defensive Error Handling

| Edge Case Scenario | Impact / Operational Risk | Defensive Handling & Error Strategy |
|---|---|---|
| **Archiving Plan with Active Subscribers** | Paying customers lose active subscription mapping; billing renewal crashes. | System checks `plan.customers > 0` or `usedBy.length > 0`; disables archive action and displays alert tooltip: `"Cannot archive: Used by {n} customers and {m} bundles."` |
| **Duplicate Plan Code / Name Collision** | Ambiguous invoice line items; database unique constraint violation. | Step 1 validates plan code against active store; displays inline error: `"Code {code} is already used"` and blocks advancing to Step 2. |
| **Annual Price Lower than Monthly Price** | Severe commercial under-pricing resulting in corporate revenue loss. | Pricing matrix highlights field with warning: `"Annual price should be at least 10x monthly price"` and flags in readiness checklist. |
| **Missing NGN Monthly Base Price** | Plan published without local domestic currency; Nigerian checkout fails. | Readiness checklist marks `Monthly price in NGN` as false; `Publish` CTA remains strictly disabled until resolved. |
| **Selecting Multiple Plans from Same Product in Bundle** | Customer workspace provisioned with conflicting product tiers. | Bundle editor constituent picker enforces 1 plan per product; previously selected product options are disabled in other slots. |
| **Browser Navigation During Multi-Step Wizard** | Operator accidentally loses unsaved pricing and feature configuration. | `dirty` state flag prompts browser unload confirmation modal: `"You have unsaved changes. Are you sure you want to leave?"` |
| **Rapid Double-Clicking on 'Publish'** | Concurrent API calls create duplicate plan versions or webhook triggers. | Publish CTA immediately enters loading/disabled state and initiates idempotent transaction token. |
| **Deactivating a Currency Bound to Live Plans** | Live plans lose a priced currency; checkout and renewals in that currency fail. | System counts live plans referencing the currency; toggle reverts and displays: `"{code} is used by {n} active plans and cannot be deactivated"`. |
| **Activating a Retired ISO Currency (ZMK, VEF)** | Plans priced in a non-existent currency; payment gateway rejects transactions. | Retired codes render read-only with a `Retired` badge; activation toggle is disabled server- and client-side. |
| **Deactivating a Sector with Assigned Tenants** | Tenant merchant records orphaned; segmentation and reporting break. | Deletion lock checks tenant count; displays: `"Cannot deactivate Sector: {n} tenant merchants are actively assigned to {sector}."` |
| **Duplicate Location or Business Type Name** | Ambiguous addresses and duplicate segmentation buckets. | Inline add validates uniqueness within the same parent (state, country, or sector) and blocks save with an inline error. |
| **Non-Administrator Reference Data Edit** | Unauthorized changes to platform-wide master data. | API returns HTTP 403; edit controls are rendered read-only for non-administrator roles. |

---

## 9. Key Performance Indicators (KPIs)

| Key Performance Indicator | Legacy Baseline | Sprint 2 Target Benchmark | Measurement Methodology |
|---|---|---|---|
| **Plan Creation Velocity** | 22 minutes (across 4 screens) | < 3.5 minutes (via 5-step stepper) | User telemetry timing from '+ New Plan' click to successful 'Live' publish toast. |
| **Pricing Rate Completeness** | 34 unpriced currency/period gaps | 0 unintended pricing gaps | Global Pricing Gap Matrix audit showing 0 unresolved gap flags. |
| **In-Use Plan Deletion Errors** | 6 incidents / year causing billing crashes | 0 broken subscriber plans | Database foreign key integrity audit and zero customer-facing billing exceptions. |
| **Bundle Authoring Efficiency** | 45 minutes with manual spreadsheets | < 5 minutes with automated savings | End-to-end bundle creation time including savings verification. |
| **Catalogue Clutter Reduction** | 25+ obsolete plans visible to sales | 100% obsolete plans isolated | Audit confirming archived plans are segregated behind the collapsible toggle. |
| **Currency List Curation** | 119 uncurated currencies | 4 curated currencies (NGN, USD, GBP, EUR) | Reference Data Hub audit confirming only curated currencies are activatable for pricing. |
| **Location Data Completeness** | 251 flat countries, no state/LGA drilldown | 36 of 36 states and 774 LGAs for Nigeria | Completeness badges in the Operating Locations tab. |
| **Primary Navigation Clutter** | 3 low-volume setup lists in primary nav | 0 setup lists in primary nav | Navigation audit confirming Service Types, Product Types, and Bundle Groups live under Settings › Catalogue Setup. |

---

## 10. Release Plan, Milestones & Definition of Done

### 10.1 Phased Delivery Milestones
- **Milestone 2.0 (Days 1–2, foundation track in parallel with 2.1): Reference Data Hub & Catalogue Setup**
  - Replace the Sprint 1 `Coming in Sprint 2` placeholders for `/crm/settings/reference`, `/crm/service-type`, `/crm/product-management/product-types`, and `/crm/product-management/bundle-groups`.
  - Implement `ReferenceView.tsx` with Currencies, Operating Locations, Sectors & Business Types, and Payment Methods tabs and their guard rails.
  - Implement Catalogue Setup lists on the shared list pattern and relocate them under Settings › Catalogue Setup.
  - Must land before Milestone 2.2, because the Plan Editor pricing step consumes the curated currencies.
- **Milestone 2.1 (Days 1–2): Products & Plans Workspace Infrastructure**
  - Implement two-pane `CatalogueView.tsx` with product switcher and comparative plan cards.
  - Implement archived plan isolation toggle (`Show archived: 25`).
  - Implement Plan Comparison & Feature Matrix with inline feature creation.
- **Milestone 2.2 (Days 3–4): 5-Step Plan Editor Stepper**
  - Implement `PlanEditor.tsx` and `editor.tsx` supporting 5-step guided wizard.
  - Implement Billing Model picker (`PER_USER`, `PERIODIC`, `PER_TRANSACTION`).
  - Implement multi-currency pricing matrix with **"Fill Annual at 10x"** automation.
  - Implement live pricing card preview and checklist readiness indicator.
- **Milestone 2.3 (Days 5–6): Commercial Bundles & Pricing Gap Matrix**
  - Implement Bundle Package Explorer (`BundlesView.tsx`) and Bundle Editor (`BundleEditor.tsx`).
  - Implement dynamic bundle savings calculation engine.
  - Implement Global Pricing Gap Matrix (`PricingView.tsx`) with 1-click gap filter.
- **Milestone 2.4 (Day 7): Guard Rails, Confirmation Modals & QA Verification**
  - Implement guarded archiving and deletion protection locks.
  - Execute automated Playwright E2E test suites for catalogue workflows.
  - Final UAT sign-off and merge into main release branch.

### 10.2 Definition of Done (DoD) Checklist
- [x] 5 commercial catalogue prototype screens (`products-plans.html`, `plan-editor.html`, `bundles.html`, `bundle-editor.html`, `pricing.html`) fully functional in Next.js and static HTML.
- [ ] 4 reference data and catalogue setup prototype screens (`reference-data.html`, `service-types.html`, `product-types.html`, `bundle-groups.html`) fully functional in Next.js and static HTML, bringing the total to 9 primary prototype screens.
- [ ] Sprint 1 placeholders for Reference Data and Catalogue Setup routes replaced with working screens.
- [ ] Currency deactivation guard rail, retired ISO code lock, and sector deletion lock verified.
- [ ] Operating Locations drilldown renders 36 states / 774 LGAs in < 120ms.
- [ ] Reference data edits restricted to Administrators (HTTP 403 otherwise) and audit-logged with before/after values.
- [x] 4 legacy product management screens retained at original URLs for audit compliance.
- [x] 5-step Plan Editor enforces step-by-step state validation with back/continue controls.
- [x] "Fill Annual at 10x" button calculates and populates annual pricing correctly.
- [x] Attempting to archive a plan with active customers or bundle associations is strictly blocked.
- [x] Bundle editor enforces max 1 plan per constituent product and calculates % savings accurately.
- [x] Global Pricing Gap Matrix correctly filters rows with missing rates and links to editors.
- [x] Zero TypeScript compilation errors with strict type definitions across all catalogue components.
- [x] WCAG 2.1 AA accessibility contrast standards verified on all pricing cards and status pills.

---

## 11. Architectural Risks, Dependencies & Mitigations

| Risk Description | Severity | Impact Description | Mitigation Strategy |
|---|:---:|---|---|
| **Commercial Plan Code Collisions** | High | Duplicate plan codes corrupt billing invoices and accounting ledgers. | Enforce strict uppercase alphanumeric regex (`^[A-Z0-9-]{3,20}$`) and asynchronous uniqueness validation on blur. |
| **Historical Subscriber Rate Corruption** | High | Modifying a live plan could inadvertently alter rates for existing subscribed merchants. | Enforce price immutability for active subscriptions; plan price edits apply exclusively to future renewals and new signups. |
| **Circular Bundle Dependencies** | Medium | A bundle including another bundle could cause infinite calculation loops. | Architectural rule: Bundles may only contain standalone Product Plans; bundle nesting is strictly forbidden in schema. |
| **Mobile Tablet Layout Clipping in Editor** | Medium | 5-step wizard and live preview card could overflow on 1024px tablet screens. | Responsive grid switches from side-by-side (`grid-cols-[1fr_360px]`) to stacked layout on screens < 1280px width. |
| **Reference Data Dependency Ordering** | High | Plan pricing and bundle grouping cannot be built or tested without currencies, product types, and bundle groups in place. | Milestone 2.0 ships reference data and catalogue setup first; mock seed data in `src/lib/mock` unblocks parallel UI work. |
| **Large Location Tree Rendering** | Medium | Rendering 774 LGAs at once could exceed the 120ms budget and freeze the tab. | Lazy-load children per expanded node and virtualize long LGA lists. |

---

## 12. Open Questions & Architectural Decisions

1. **Question:** Why enforce the "Fill Annual at 10x" rule instead of 12x or custom discounts?
   - **Decision:** Industry standard SaaS pricing incentivizes annual upfront commitment by offering "2 months free" (10x monthly rate). Automating this eliminates operator math errors while ensuring corporate pricing consistency.
2. **Question:** Why must Nigerian Naira (NGN) remain the mandatory base currency?
   - **Decision:** CICOD is headquartered in Nigeria; statutory taxation (7.5% VAT) and domestic accounting ledgers require NGN as the primary functional reporting currency.
3. **Question:** Should commercial bundles be permitted to bundle other bundles?
   - **Decision:** No. To prevent recursive pricing dependencies, inventory reconciliation errors, and complex provisioning logic, bundles strictly contain individual Product Plans.
4. **Question:** Why can a plan's code not be modified after it is published?
   - **Decision:** The plan code acts as an immutable external identifier across payment gateways, webhook events, and financial invoices. Renaming it breaks historical transaction traceability.
5. **Question:** What is the operational purpose of retaining the 4 legacy screens?
   - **Decision:** Legacy routes (`/crm/product-management/...`) are preserved for compliance audit purposes and backward compatibility with external operational bookmarks, but are completely delisted from the primary sidebar.
6. **Question:** Why does reference data and catalogue setup ship in Sprint 2 rather than Sprint 1?
   - **Decision:** Sprint 1 is a pure app-shell sprint that registers every route as a `Coming in Sprint N` placeholder. Pricing and plans depend on currencies, product types, service types, and bundle groups, so these foundations ship together with the commercial engine in Sprint 2.
7. **Question:** Why curate currencies down to 4 instead of keeping the full ISO list?
   - **Decision:** CICOD only prices in NGN, USD, GBP, and EUR. The legacy 119-entry list included retired codes (ZMK, VEF) that payment gateways reject; a curated list removes invalid pricing options.

---

## 13. Comprehensive Test Cases & QA Validation Matrix

### 13.1 Test Case Execution Matrix

| Test ID | Category | Severity | Persona | Test Scenario Title | Expected Verification Outcome |
|---|---|:---:|---|---|---|
| **TC-2.1** | Functional | **Critical** | Product Manager | 5-Step Plan Creation with 10x Shortcut | Creating a plan from Step 1 to 5 with 'Fill Annual at 10x' publishes plan with correct monthly and annual pricing; reflects immediately on `/crm/catalogue`. |
| **TC-2.2** | Validation | **High** | Pricing Specialist | Duplicate Plan Code & Name Validation | Entering an existing plan code (e.g. 'COM001') triggers instant validation error; blocks progression to Step 2. |
| **TC-2.3** | Functional | **High** | Product Manager | Inline Feature Creation in Plan Editor | Adding a new feature in Step 2 appends it immediately to the product's feature store and selects it for the active plan. |
| **TC-2.4** | Functional | **Critical** | Commercial Lead | Multi-Currency Pricing Grid Validation | Entering NGN, USD, and GBP rates correctly stores all currency intervals; missing NGN monthly blocks publishing. |
| **TC-2.5** | Security / Guard | **Critical** | System Admin | Guarded In-Use Plan Archiving Lock | Attempting to archive a plan with `customers > 0` is blocked; system shows tooltip explaining active subscriber count. |
| **TC-2.6** | Functional | **High** | Commercial Lead | Recommended Plan Mutual Exclusivity | Toggling 'Recommended' on a plan clears the recommended flag from other plans under the same parent product. |
| **TC-2.7** | Functional | **High** | Operations Lead | Archived Plans Collapsible Filter | Toggling 'Show archived' reveals discontinued plans; re-clicking hides them; state syncs with `?archived=1` query parameter. |
| **TC-2.8** | Functional | **Critical** | Commercial Lead | Bundle Composition & Savings Calculation | Selecting constituent plans calculates sum of standalone prices; entering bundle price dynamically computes correct % discount. |
| **TC-2.9** | Validation | **High** | Commercial Lead | Bundle Single Plan Per Product Constraint | Attempting to select a second plan from the same product in a bundle is blocked by disabled select options. |
| **TC-2.10** | Functional | **High** | Billing Auditor | Pricing Gap Matrix 'Gaps Only' Filter | Toggling 'Only show rows with gaps' filters matrix to only rows with incomplete currency or annual rates. |
| **TC-2.11** | UX / Nav | **High** | Support Agent | Pricing Gap Row Deep-Link Navigation | Clicking an incomplete row in the Pricing Gap Matrix navigates directly to Step 3 of that plan's editor. |
| **TC-2.12** | Visual / A11y | **Medium** | A11y Auditor | Catalogue Light/Dark Theme Consistency | Pricing cards, status badges, and comparison tables maintain WCAG 2.1 AA contrast (≥ 4.5:1) in both light and dark themes. |
| **TC-2.13** | Security / Guard | **Critical** | System Admin | Currency Deactivation Guard Rail | Toggling NGN off while bound to live plans reverts the toggle and shows `"NGN is used by 14 active plans and cannot be deactivated"`. |
| **TC-2.14** | Validation | **High** | System Admin | Retired ISO Currency Lock | Retired codes ZMK and VEF display a `Retired` badge with disabled activation toggles. |
| **TC-2.15** | Performance | **High** | System Admin | Operating Locations Drilldown | Selecting Nigeria shows `36 of 36 states`; drilldown renders 36 states / 774 LGAs in < 120ms; inline area add updates counts. |
| **TC-2.16** | Security / Guard | **Critical** | System Admin | Sector Deletion Lock | Deactivating a sector with assigned tenants is blocked with `"Cannot deactivate Sector: 28 tenant merchants are actively assigned to Healthcare & Pharmaceuticals."` |
| **TC-2.17** | Functional | **High** | Operations Lead | Payment Methods Grouping & Teller Flag | Online (Card, USSD) and offline (Bank Transfer, Cash Deposit, POS) methods display in separate groups; offline methods show the mandatory bank teller reference flag. |
| **TC-2.18** | Security | **Critical** | Support Agent | Reference Data Authorization & Audit | Non-administrator edits return HTTP 403; administrator edits create audit entries with actor, timestamp, and before/after values. |
| **TC-2.19** | Functional | **High** | Operations Lead | Catalogue Setup CRUD & Navigation | Service Types, Product Types, and Bundle Groups are absent from primary nav, reachable via Settings › Catalogue Setup, and support create/edit/deactivate with cleaned code badges. |

---

### 13.2 Detailed Step-by-Step QA Procedures

#### [TC-2.1] 5-Step Plan Creation with 'Fill Annual at 10x' Shortcut
- **Category:** Functional | **Severity:** Critical | **Persona:** Product Manager
- **Preconditions:** Operator is signed in with Commercial Editor privileges; on `/crm/catalogue`.
- **Execution Steps:**
  1. Click **+ New Plan** button in the header.
  2. In Step 1 (Basics), verify the suggested Plan Code (e.g. `COM004`).
  3. Enter Plan Name: `Enterprise Growth`. Select Billing Model: `PER_USER`. Click **Continue**.
  4. In Step 2 (Features), select 3 features from the checklist. Type `Real-time Audit Logs` in the inline input and click **+ Add**. Verify it is checked. Click **Continue**.
  5. In Step 3 (Pricing), enter NGN Monthly: `25000`. Enter USD Monthly: `30`. Leave Annual fields empty.
  6. Click the **Fill Annual at 10x** button.
  7. Verify NGN Annual auto-populates to `250000` and USD Annual auto-populates to `300`. Click **Continue**.
  8. In Step 4 (Trial & Extras), click `30 days` trial pill. Toggle `Recommended plan` to ON. Click **Continue**.
  9. In Step 5 (Review & Publish), verify the live pricing card preview displays `Enterprise Growth`, `₦25,000/mo`, `₦250,000/yr`, and the 4 selected features.
  10. Verify all readiness checklist items display green checkmarks.
  11. Click **Publish**. In the ConfirmDialog modal, click **Publish plan**.
- **Pass Criteria:** System displays toast `“Enterprise Growth” is live`, redirects to `/crm/catalogue?product=COM`, and the new plan card appears in the Live section with the `Recommended` badge.

---

#### [TC-2.5] Guarded In-Use Plan Archiving Lock
- **Category:** Security / Guard | **Severity:** Critical | **Persona:** System Administrator
- **Preconditions:** System contains a plan with `customers > 0` (e.g. `COM001` with 142 live customers).
- **Execution Steps:**
  1. Navigate to `/crm/catalogue/plans/COM001`.
  2. Click the **⋯** (More actions) menu in the header.
  3. Inspect the **Archive plan** menu option.
  4. Attempt to trigger the archive action.
- **Pass Criteria:** The **Archive plan** option is disabled with a lock icon, or displays an explanatory tooltip stating `"Cannot archive: 142 active customers rely on this plan"`. The plan status remains strictly `Live`.

---

#### [TC-2.8] Bundle Composition & Savings Calculation
- **Category:** Functional | **Severity:** Critical | **Persona:** Commercial Lead
- **Preconditions:** At least 2 active products exist with live plans.
- **Execution Steps:**
  1. Navigate to `/crm/catalogue/bundles` and click **+ New Bundle**.
  2. Select Bundle Group: `Retail Suite`. Enter Bundle Name: `Omnichannel Power Pack`.
  3. Under Constituent Plans, select Product 1 (`Commerce - Growth`, standalone price `₦15,000`).
  4. Select Product 2 (`Inventory - Standard`, standalone price `₦20,000`).
  5. Observe the calculated standalone total: `₦35,000/mo`.
  6. In the Bundle Price input, enter `28000`.
  7. Observe the calculated discount badge.
- **Pass Criteria:** The savings engine immediately renders: `20% Package Discount (Save ₦7,000/mo)`. The live bundle preview updates reactively with both constituent plans and the discounted package price.

---

#### [TC-2.13] Currency Deactivation Guard Rail
- **Category:** Security / Guard | **Severity:** Critical | **Persona:** System Administrator
- **Preconditions:** Administrator signed in; NGN is referenced by 14 live plans.
- **Execution Steps:**
  1. Navigate to `/crm/settings/reference` and open the **Currencies** tab.
  2. Verify the curated list shows NGN (Base), USD, GBP, and EUR.
  3. Toggle **NGN** to inactive.
  4. Scroll to retired codes and attempt to activate **ZMK**.
- **Pass Criteria:** The NGN toggle reverts to active and the message `"NGN is used by 14 active plans and cannot be deactivated"` is shown. The ZMK toggle is disabled with a `Retired` badge. No audit entry is written for the blocked actions.

---

#### [TC-2.16] Sector Deletion Lock
- **Category:** Security / Guard | **Severity:** Critical | **Persona:** System Administrator
- **Preconditions:** Sector `Healthcare & Pharmaceuticals` has 28 active tenant merchants.
- **Execution Steps:**
  1. Navigate to `/crm/settings/reference` and open the **Sectors & Business Types** tab.
  2. Verify the sector row displays an active tenant count of 28.
  3. Click **Deactivate** on the sector.
- **Pass Criteria:** The action is blocked with `"Cannot deactivate Sector: 28 tenant merchants are actively assigned to Healthcare & Pharmaceuticals."` and the sector remains active.

---

#### [TC-2.19] Catalogue Setup CRUD & Navigation
- **Category:** Functional | **Severity:** High | **Persona:** Operations Lead
- **Preconditions:** Operator signed in with Administrator privileges.
- **Execution Steps:**
  1. Inspect the primary sidebar and verify Service Types, Product Types, and Bundle Groups are not listed.
  2. Open **Settings › Catalogue Setup** and select **Bundle Groups** (`/crm/product-management/bundle-groups`).
  3. Click **+ New Bundle Group**, enter `CICOD Retail Suite`, and save.
  4. Open `/crm/catalogue/bundles/new` and expand the Bundle Group picker.
  5. Repeat a create/edit on **Service Types** (`/crm/service-type`) and **Product Types** (`/crm/product-management/product-types`).
- **Pass Criteria:** Each list saves the new entry with a cleaned code badge, the new Bundle Group is selectable in the Bundle Editor, and no Sprint 1 placeholder is shown on any of the three routes.
