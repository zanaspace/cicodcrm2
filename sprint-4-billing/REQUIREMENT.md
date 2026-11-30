# Sprint 4 Implementation Requirement Document
## Billing Operations, Payments, Collections & Dunning Engine

---

## 1. Document Metadata

| Metadata Field | Specification Details |
|---|---|
| **Document Title** | Sprint 4 Implementation Requirement Document — Billing Operations, Payments, Collections & Dunning Engine |
| **Document ID** | `CICOD-CRM-PRD-SP04` |
| **Target Sprint** | Sprint 4 (Week 5 of 9) |
| **Current Version** | 1.1.0 |
| **Status** | Approved Baseline Implementation Guide |
| **Author(s)** | Prince Ekpenyong (Product Manager), Adeola Adesina (Head of Product SaaS), Lead Frontend Architect, Financial Engineering & Billing Architecture Team |
| **Target Platform** | Next.js 16 Enterprise CRM Cockpit (Tailwind CSS v4, Lucide Icons, TypeScript) |
| **Primary Code Artifacts** | `src/app/crm/billing/page.tsx`, `src/app/crm/billing/components/BillingOverview.tsx`, `src/app/crm/billing/payments/page.tsx`, `src/app/crm/billing/components/PaymentsView.tsx`, `src/app/crm/billing/collections/page.tsx`, `src/app/crm/billing/components/CollectionsView.tsx`, `src/app/crm/billing/dunning/page.tsx`, `src/app/crm/billing/components/DunningView.tsx`, `src/app/crm/billing/dunning/[id]/page.tsx`, `src/app/crm/billing/components/PolicyEditor.tsx`, `src/app/crm/billing/components/Timeline.tsx`, `src/app/crm/billing/components/actions.tsx`, `src/app/Dashboard.tsx` |
| **Deliverable Prototype Screens** | `sprint-1-app-shell/dashboard.html` (`/`, Operations Dashboard widgets filled in on the Sprint 1 frame), `sprint-4-billing/overview.html` (`/crm/billing`),`sprint-4-billing/payments.html` (`/crm/billing/payments`), `sprint-4-billing/collections.html` (`/crm/billing/collections`), `sprint-4-billing/dunning-policies.html` (`/crm/billing/dunning`), `sprint-4-billing/policy-editor.html` (`/crm/billing/dunning/[id]`) |
| **Date** | October 16, 2026 |

---

## 2. Executive Summary

### 2.1 The Legacy Architectural Problem
In the legacy CRM system (`internal.cicod.com/crm`), financial operations and billing management were crippled by unreliable transaction recording and fragmented recovery tooling:
1. **Phantom Transaction States:** In the legacy portal, payment transactions routinely displayed as `CONFIRMED` even when the banking gateway had declined or failed the card charge, resulting in catastrophic financial reporting errors.
2. **Disjointed Retry Flooding:** Every automated gateway retry generated an independent unlinked transaction row, flooding the payment ledger with 10+ disconnected entries for a single subscription invoice.
3. **Zero Decline Visibility:** Customer support and collections specialists had no visibility into gateway decline response codes (e.g. `Insufficient Funds`, `Expired Card`, `3DS Verification Failed`), forcing operators to raise manual engineering tickets to query gateway logs.
4. **Uncoordinated Delinquency Collections:** Collections chasing was conducted via ad-hoc phone calls and untracked emails with zero centralized visibility into grace periods, promises to pay, or dunning stages.
5. **Vulnerable Offline Settlements:** Offline bank transfers were credited manually by single operators with no dual-control verification (maker-checker) or mandatory teller reference validation, creating severe fraud exposure.
6. **Hardcoded, Inflexible Dunning Scripts:** Dunning reminders were buried in backend cron scripts with rigid 3-day intervals, zero multi-channel SMS fallback, and no simulation of how policy changes would impact active merchants.
7. **No Operational Landing View:** Operators landed on a static menu with no triage signal; overdue renewals, trials about to lapse, stalled onboardings, and suspended tenants were only discoverable by manually filtering separate customer and billing lists.

### 2.2 The Sprint 4 Modern Solution
Sprint 4 transforms the billing architecture into an enterprise-grade financial cockpit:
- **Billing Executive Overview (`/crm/billing`):** Real-time financial console calculating Total MRR, Outstanding Collections, 7-Day Payment Failure totals, and Dunning Recovery Rate %, with interactive cards acting as instant drilldown filters into transaction queues.
- **True-Status Payments Ledger (`/crm/billing/payments`):** Replaces deceptive legacy statuses with authenticated states (`Paid`, `Failed`, `Pending`, `Refunded`), collating multiple automated retries under a single parent invoice row with attempt counters.
- **Attempt Detail Drawer:** Slides open on transaction click to reveal granular gateway diagnostics (timestamp, card last 4 digits, gateway decline response, processor reference ID) and a 1-click **"Send Payment Link"** action dispatching secure checkout URLs via Email and SMS.
- **Delinquency Collections Workbench (`/crm/billing/collections`):** Structured aging workbench triaging overdue accounts across 4 operational views (`All Overdue <30d, 30-60d, >60d`, `In Grace Period`, `Ready to Suspend`, `Paused`), supporting bulk reminder dispatch and a guarded **"Pause Chasing"** workflow.
- **Guarded Offline Bank Transfer Reconciliation Modal:** Implements strict maker-checker separation of duties, capturing Settled Amount, Payment Method, Settlement Date, Bank Reference / Teller Number, and Internal Notes, with mandatory audit attachment.
- **Visual Dunning Policy Timeline Builder (`/crm/billing/dunning/[id]`):** Interactive visual timeline builder spanning pre-due (-14d to -1d) and post-due (+1d to +30d) reminder stages, supporting multi-channel template assignment (Email & SMS), real-time template preview, and an **"Impact Today"** calculation panel simulating active merchant impacts.
- **Operations Dashboard (`/`):** Sprint 1 shipped the dashboard page only as an app-shell frame (layout, greeting, and empty KPI/chart slots labelled for Sprint 4). Sprint 4 fills that frame in `src/app/Dashboard.tsx`, because every widget depends on customer records (Sprint 3) and billing records (Sprint 4). It adds 4 KPI triage tiles (**Renewals Overdue** with monthly value at risk, **Trials Ending** this week, **Onboarding Stuck** >14 days, **Suspended**), each opening the Customers directory pre-filtered; an onboarding pipeline funnel; an MRR by bundle group / product chart; a **Biggest overdue renewals** table; and a **Catalogue drafts** card. All figures reconcile with the Billing Overview and Collections Workbench.

---

## 3. Scope Boundaries

### 3.1 In-Scope Deliverables
- **Billing Overview (`/crm/billing`):** Financial KPI cards (MRR, Outstanding Collections, 7-Day Failures, Recovery Rate %), dunning queue preview, and recent settlement ledgers.
- **Payments Ledger (`/crm/billing/payments`):** Filterable transaction table (Status, Billing Group, Date Range, Channel), retry grouping under parent rows, search across Order ID / Invoice No / Reference.
- **Attempt Detail Drawer:** Gateway decline code diagnostics, card brand / last 4 digits, processor reference IDs, and multi-channel "Send Payment Link" dispatch.
- **Collections Workbench (`/crm/billing/collections`):** Delinquency triage tabs, aging bucket badges, "Remind all in view" bulk dispatch, customer dunning stage progress, and "Pause Chasing" modal.
- **Guarded Offline Bank Transfer Recording:** Settlement modal with teller reference verification, bank selection, and maker-checker audit logging.
- **Dunning Policy Suite (`/crm/billing/dunning` & `/crm/billing/dunning/[id]`):**
  - Policy list with visual commercial model coverage meter (`X of 3 models covered`).
  - Visual timeline builder from Day -14 to Day +30.
  - Stage composer (Reminder, Warning, Final Notice) with Email and SMS template pickers.
  - Grace period configuration and automated suspension switches (Day 15 00:00 UTC).
  - Live "Impact Today" customer simulation panel.
- **Operations Dashboard (`/`, `src/app/Dashboard.tsx`, prototype `sprint-1-app-shell/dashboard.html`):** Fills the Sprint 1 dashboard frame with live data:
  - 4 KPI triage tiles: **Renewals Overdue** (count + monthly value at risk, e.g. `5 · ₦202,500/mo at risk`), **Trials Ending** this week (≤ 7 days), **Onboarding Stuck** (> 14 days), **Suspended** (no access to CICOD apps).
  - Tile click-through to the Customers directory pre-filtered: `/crm/customer-mgt/customers?segment=overdue|trial-ending|stuck|suspended`.
  - Onboarding pipeline funnel: Contact details added → Setup approved → Setup completed → Provisioned.
  - MRR / monthly value bar chart by bundle group / product, with the total per month.
  - "Biggest overdue renewals" table with a **View all** link.
  - "Catalogue drafts" card (drafts are not visible to customers until published).
  - Skeleton loading states and explicit empty / zero states for every widget.

### 3.2 Out-of-Scope Deliverables
- Live direct interbank clearing network integrations (handled via payment gateway aggregators).
- Merchant-facing self-service invoice download portal (handled via tenant frontend applications).
- Statutory WHT tax credit certificate generation (scheduled for future accounting enhancements).

---

## 4. Comprehensive User Flows

### 4.1 Primary Operational Workflows

#### Flow 1: Operator Triaging a Failed Payment in Attempt Detail Drawer & Sending Link
```mermaid
flowchart TD
    A["Operator Opens /crm/billing/payments"] --> B["Filters Status to 'Failed' (Finds ₦45,000 Invoice)"]
    B --> C["Clicks Transaction Row: 'Order #ORD-8921'"]
    C --> D["Attempt Detail Drawer Slides Open from Right"]
    D --> E["Diagnostics Reveal: 'Decline: Insufficient Funds · Mastercard *4112'"]
    E --> F["Operator Clicks 'Send Payment Link' Button"]
    F --> G["Selects Channels: [x] Email [x] SMS"]
    G --> H["Clicks 'Dispatch Link' -> Generates Unique Checkout Token"]
    H --> I["Notification Dispatched -> Drawer Logs: 'Link sent to customer'"]
```

#### Flow 2: Recording and Verifying an Offline Bank Transfer Settlement
```mermaid
flowchart TD
    A["Operator Opens Customer 360 or Collections Workbench"] --> B["Clicks 'Record Offline Payment' Action"]
    B --> C["Modal Opens -> Enters Amount: ₦150,000"]
    C --> D["Selects Method: 'Bank Transfer' · Enters Bank: 'Zenith Bank'"]
    D --> E["Enters Teller / Reference Number: 'TXN-99881234'"]
    E --> F["Enters Settlement Date & Internal Verification Note"]
    F --> G["Clicks 'Submit for Verification' -> Status Sets to 'Pending Verification'"]
    G --> H["Supervisor Reviews Transaction Proof -> Clicks 'Approve Settlement'"]
    H --> I["Invoice Marks 'Paid' -> Customer Health Updates to 'Healthy'"]
```

#### Flow 3: Authoring a Multi-Stage Dunning Policy in the Visual Timeline Builder
```mermaid
flowchart TD
    A["Billing Admin Navigates to /crm/billing/dunning"] --> B["Clicks '+ New Policy' -> Selects Model 'PER_USER'"]
    B --> C["Navigates to Policy Editor (/crm/billing/dunning/new)"]
    C --> D["Timeline Renders Days -14 to +30 with Due Date at Day 0"]
    D --> E["Admin Adds Pre-Due Stage at Day -7: 'Reminder' (Email + SMS)"]
    E --> F["Admin Adds Post-Due Stage at Day +3: 'Urgent Warning'"]
    F --> G["Admin Sets Grace Period to 14 Days & Toggles 'Auto-suspend' to ON"]
    G --> H["Impact Simulation Runs: '32 active customers covered · 2 ready to suspend'"]
    H --> I["Admin Clicks 'Publish Policy' -> ConfirmDialog -> Status: 'Live'"]
```

#### Flow 4: Operator Triaging from the Operations Dashboard
```mermaid
flowchart TD
    A["Operator Signs In -> Lands on Operations Dashboard (/)"] --> B["Skeleton Tiles & Charts Render (< 1s to Data)"]
    B --> C["KPI Tiles Load: 'Renewals Overdue 5 · ₦202,500/mo at risk' · Trials Ending · Onboarding Stuck · Suspended"]
    C --> D{"Which Signal Needs Action?"}
    D -->|"Renewals Overdue"| E["Navigates to /crm/customer-mgt/customers?segment=overdue"]
    D -->|"Trials Ending (≤ 7 days)"| F["Navigates to /crm/customer-mgt/customers?segment=trial-ending"]
    D -->|"Onboarding Stuck (> 14 days)"| G["Navigates to /crm/customer-mgt/customers?segment=stuck"]
    D -->|"Suspended"| H["Navigates to /crm/customer-mgt/customers?segment=suspended"]
    C --> I["Reviews 'Biggest overdue renewals' Table"]
    I --> J["Clicks 'View all' -> Collections Workbench (/crm/billing/collections)"]
    C --> K["Reviews Onboarding Funnel, MRR by Bundle Group / Product, and Catalogue Drafts Card"]
```

### 4.2 Alternate & Exception Flows
- **Exception Flow 1 (Duplicate Bank Teller Reference):** When an operator submits an offline settlement with a reference number already used in the database, the system highlights the field in red: `"Reference TXN-99881234 was already credited on 12/09/2026 for Customer #21004"` and blocks submission.
- **Exception Flow 2 (Attempting to Pause Chasing Without Resume Date):** In the Collections Workbench, if an operator clicks *Pause Chasing* but fails to specify a future resume date or justification note, the action button remains disabled.
- **Exception Flow 3 (Two Policies Claiming Same Billing Model):** If an administrator attempts to assign a billing model (e.g. `PER_USER`) that is already owned by another active policy, the system alerts: `"PER_USER is already governed by 'Default SaaS Policy'. Deactivate the existing policy first."`
- **Exception Flow 4 (Dashboard Widget Data Unavailable or Zero):** If a KPI or chart query returns zero rows, the widget shows an explicit zero/empty state (e.g. `"0 · No renewals overdue"`, `"No catalogue drafts"`) instead of a blank slot; if a single query fails, only that widget shows an inline `"Couldn't load · Retry"` state while the rest of the dashboard stays usable.

---

## 5. Statement of Functional Requirements (FRs)

| ID | Module / Feature | Statement of Functional Requirement | MoSCoW | System Component |
|---|---|---|:---:|:---:|
| **FR-4.1** | Billing Overview Console | The system must provide a financial overview console (`/crm/billing`) displaying Total MRR, Outstanding Collections, 7-Day Payment Failures, and Dunning Recovery Rate %, each serving as 1-click drilldowns. | Must Have | `BillingOverview.tsx` |
| **FR-4.2** | Authenticated Ledger | The payments ledger (`/crm/billing/payments`) must record authenticated transaction states (`Paid`, `Failed`, `Pending`, `Refunded`), completely eliminating false 'CONFIRMED' statuses. | Must Have | `PaymentsView.tsx` |
| **FR-4.3** | Retry Collation | The system must group multiple automated retry attempts on a single subscription invoice into a collapsed parent row, displaying total retry counts and latest attempt status. | Must Have | `PaymentsView.tsx` |
| **FR-4.4** | Attempt Detail Drawer | Clicking any payment transaction must slide open the Attempt Detail Drawer showing timestamp, card last 4 digits, gateway decline response, and processor reference ID. | Must Have | `PaymentsView.tsx` |
| **FR-4.5** | Send Payment Link | The Attempt Detail Drawer must provide a 'Send Payment Link' action dispatching a secure checkout URL to the customer via Email and SMS. | Must Have | `PaymentsView.tsx` |
| **FR-4.6** | Collections Workbench | The system must provide a Collections Workbench (`/crm/billing/collections`) triaging delinquent accounts across 4 views: All Overdue (<30d, 30-60d, >60d), In Grace Period, Ready to Suspend, and Paused. | Must Have | `CollectionsView.tsx` |
| **FR-4.7** | Bulk Reminder Dispatch | The Collections Workbench must provide a 'Remind all in view' action allowing 1-click bulk dispatch of payment reminders to all filtered delinquent customers. | Should Have | `CollectionsView.tsx` |
| **FR-4.8** | Offline Payment Modal | The system must provide a 'Record Offline Payment' modal capturing Settled Amount, Payment Method, Settlement Date, Bank Reference / Teller Number, and Internal Notes. | Must Have | `actions.tsx` |
| **FR-4.9** | Maker-Checker Gate | Recorded offline settlements must enforce maker-checker separation of duties; a distinct supervisor must verify the bank teller reference before invoice status marks 'Paid'. | Must Have | `actions.tsx` |
| **FR-4.10** | Pause Chasing Workflow | The system must provide a guarded 'Pause Chasing' action requiring a documented justification note and a mandatory resume date before excluding an account from automated dunning queues. | Must Have | `actions.tsx` |
| **FR-4.11** | Dunning Coverage Meter | The system must display a visual Dunning Coverage Meter (`/crm/billing/dunning`) indicating the exact proportion of commercial billing models covered by active dunning policies. | Must Have | `DunningView.tsx` |
| **FR-4.12** | Visual Timeline Builder | The system must implement a visual Dunning Policy Timeline Builder (`/crm/billing/dunning/[id]`) allowing visual addition of pre-due (-14d to -1d) and post-due (+1d to +30d) reminder stages. | Must Have | `PolicyEditor.tsx` / `Timeline.tsx` |
| **FR-4.13** | Multi-Channel Templates | Each dunning stage must support Step Type (Reminder, Warning, Final Notice), multi-channel template assignment (Email & SMS), and real-time template preview rendering sample tenant data. | Must Have | `PolicyEditor.tsx` |
| **FR-4.14** | Automated Suspension Switch | Dunning policies must support automated tenant suspension switches that trigger automatically when an account exceeds the policy grace period (Day 15 00:00 UTC). | Must Have | `PolicyEditor.tsx` |
| **FR-4.15** | Skip Pending Bank Transfers | Dunning policies must provide a 'Skip customers with pending bank transfer' toggle to protect merchants who have submitted offline payment proof from automated harassment. | Must Have | `PolicyEditor.tsx` |
| **FR-4.16** | Live Impact Simulator | The Dunning Policy Editor must render an 'Impact Today' calculation panel showing the exact count of merchants currently due for communication or suspension under the policy rules. | Should Have | `PolicyEditor.tsx` |
| **FR-4.17** | Dashboard KPI Triage Tiles | The Operations Dashboard (`/`) must fill the Sprint 1 KPI slots with 4 triage tiles: Renewals Overdue (count + monthly value at risk, e.g. `5 · ₦202,500/mo at risk`), Trials Ending this week (≤ 7 days), Onboarding Stuck (> 14 days), and Suspended (no access to CICOD apps). | Must Have | `Dashboard.tsx` |
| **FR-4.18** | Tile Drilldown to Customers | Clicking a KPI tile must navigate to the Customers directory pre-filtered via `/crm/customer-mgt/customers?segment=overdue\|trial-ending\|stuck\|suspended`, and the directory row count must equal the tile count. | Must Have | `Dashboard.tsx` |
| **FR-4.19** | Onboarding Pipeline Funnel | The dashboard must render an onboarding funnel with 4 ordered stages (Contact details added → Setup approved → Setup completed → Provisioned), showing the customer count at each stage. | Must Have | `Dashboard.tsx` |
| **FR-4.20** | MRR by Bundle Group / Product | The dashboard must render a monthly value (MRR) bar chart broken down by bundle group / product, displaying the total per month. | Must Have | `Dashboard.tsx` |
| **FR-4.21** | Biggest Overdue Renewals Table | The dashboard must list the largest overdue renewals (customer, product, amount, days overdue) sorted by amount descending, with a 'View all' link to the Collections Workbench. | Must Have | `Dashboard.tsx` |
| **FR-4.22** | Catalogue Drafts Card | The dashboard must show a Catalogue drafts card listing unpublished catalogue drafts, stating that drafts are not visible to customers until published. | Should Have | `Dashboard.tsx` |
| **FR-4.23** | Cross-Screen Figure Reconciliation | Dashboard MRR, overdue count and value at risk must be computed from the same source queries as the Billing Overview (`/crm/billing`) and Collections Workbench (`/crm/billing/collections`), so the figures match exactly. | Must Have | `Dashboard.tsx` / `BillingOverview.tsx` |

---

## 6. Statement of Non-Functional Requirements (NFRs)

| ID | Category | Target Attribute | Success Metric & Engineering Criteria |
|---|---|---|---|
| **NFR-4.1** | Performance & Latency | Financial Filter Latency | Filtering 10,000+ payments by status, date range, or billing group must execute in < 60 milliseconds with virtualized row rendering. |
| **NFR-4.2** | Performance & Latency | Dunning Simulation Speed | Running the 'Impact Today' simulation against all active customer accounts must complete in < 120 milliseconds. |
| **NFR-4.3** | Performance & Latency | Attempt Drawer Animation | Attempt Detail Drawer open/close transitions must sustain 60fps (16.6ms) with zero horizontal page shift. |
| **NFR-4.4** | Security & Compliance | PCI-DSS Card Masking | Card numbers must be masked strictly to card brand and last 4 digits (e.g. `Mastercard ···· 4112`); zero raw PAN data stored in CRM database. |
| **NFR-4.5** | Security & Compliance | Dual-Control Authorization | Offline bank transfer verification and payment link dispatch must enforce RBAC privileges; unauthorized roles return HTTP 403. |
| **NFR-4.6** | Security & Compliance | Financial Audit Trail | Every transaction status change, manual payment recording, and dunning pause must log Actor ID, timestamp, and audit metadata. |
| **NFR-4.7** | Reliability & Availability | Idempotent Mutations | Payment link dispatch and offline settlement submissions must enforce UUIDv4 idempotency keys preventing duplicate processing. |
| **NFR-4.8** | Reliability & Availability | Ledger State Integrity | If gateway webhook desynchronization occurs, manual transaction sync must reconcile state against processor API without ledger corruption. |
| **NFR-4.9** | Usability & Accessibility | Financial Number Formatting | All financial figures must enforce standardized locale formatting (`₦1,850,000.00`, `$1,200.00`) with tabular numerals for alignment. |
| **NFR-4.10** | Usability & Accessibility | WCAG 2.1 AA Contrast | Status badges (`Paid`, `Failed`, `Pending`, `Refunded`) must satisfy minimum 4.5:1 contrast in both light and dark themes. |
| **NFR-4.11** | Performance & Latency | Dashboard Load Time | The Operations Dashboard must render real data in < 1 second (p95); skeleton placeholders matching each widget's final size must show until data arrives, with zero layout shift. |
| **NFR-4.12** | Reliability & Availability | Figure Consistency | Dashboard KPI and MRR figures must match Billing Overview and Collections Workbench figures exactly (₦0 variance) for the same point in time. |
| **NFR-4.13** | Usability & Accessibility | Empty, Zero & Error States | Every dashboard widget must render an explicit empty/zero state and an isolated per-widget error state with Retry; KPI tiles must be keyboard-focusable links with descriptive accessible names. |

---

## 7. Detailed User Stories & Sprint Tasks

### User Story 4.1: Financial Billing Overview & Metric Drilldowns
> **As a** Chief Financial Officer,  
> **I want** an executive overview console displaying live MRR, outstanding collections, and 7-day failure totals,  
> **So that** I can monitor financial health and drill straight into delinquent or failing transaction queues.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Drilling down into payment failures from overview
  Given the Billing Overview displays '₦340,000 7-Day Payment Failures'
  When the operator clicks the Payment Failures tile
  Then the application navigates to '/crm/billing/payments?status=Failed&range=Last%207%20days'
  And the payments table filters to show only failed attempts from the past week
```

#### Sprint Engineering Tasks
- [x] `s4-101` (FRONTEND · L): **Build BillingOverview component (`BillingOverview.tsx`)** — 4 KPI metric cards, dunning queue summary, and revenue charts.
- [x] `s4-102` (FRONTEND · S): **Implement drilldown route synchronization** — Query parameter binding from metric cards to ledger queues.

---

### User Story 4.2: True-Status Payments Ledger & Attempt Detail Drawer
> **As a** Billing Operations Specialist,  
> **I want** a payments ledger showing authenticated gateway states with an Attempt Detail Drawer,  
> **So that** I can diagnose why a payment failed and immediately dispatch a checkout link to the customer.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Diagnosing failed payment and sending checkout link
  Given an operator is on the payments ledger '/crm/billing/payments'
  When the operator clicks on a failed transaction 'ORD-8921'
  Then the Attempt Detail Drawer opens showing 'Decline: Insufficient Funds'
  And clicking 'Send Payment Link' dispatches checkout URL to customer via Email & SMS
  And the drawer timeline logs the dispatch event with the operator's timestamp
```

#### Sprint Engineering Tasks
- [x] `s4-103` (FRONTEND · L): **Build PaymentsView component (`PaymentsView.tsx`)** — Filterable ledger, retry parent grouping, and search bar.
- [x] `s4-104` (FRONTEND · M): **Build Attempt Detail Drawer** — Gateway decline codes, card brand/last 4, and 'Send Payment Link' dispatch form.

---

### User Story 4.3: Collections Delinquency Workbench
> **As a** Collections Specialist,  
> **I want** a delinquency workbench categorizing overdue accounts by aging buckets,  
> **So that** I can prioritize collections chasing and execute bulk reminder notifications.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Dispatching bulk reminders to accounts in grace period
  Given there are 8 accounts under 'In Grace Period'
  When the operator clicks 'Remind all in view (8)'
  Then the system dispatches multi-channel dunning reminders to all 8 customers
  And displays toast: '8 payment reminders dispatched'
```

#### Sprint Engineering Tasks
- [x] `s4-105` (FRONTEND · L): **Build CollectionsView component (`CollectionsView.tsx`)** — Delinquency tabs, aging badges, and bulk actions.
- [x] `s4-106` (FRONTEND · M): **Implement 'Pause Chasing' modal workflow** — Reason documentation, mandatory resume date, and exclusion tagging.

---

### User Story 4.4: Guarded Offline Bank Transfer Reconciliation
> **As a** Financial Controller,  
> **I want** manual bank transfers to require structured teller references and maker-checker verification,  
> **So that** offline payments are credited accurately and fraudulent manual credits are prevented.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Recording and approving an offline bank transfer
  Given an operator opens the 'Record Offline Payment' modal for Customer #23488
  When the operator enters Amount ₦150,000, Bank 'Zenith Bank', and Teller Ref 'TXN-99881234'
  And submits for verification
  Then status records as 'Pending Verification'
  And when a supervisor clicks 'Approve Settlement', the invoice marks 'Paid'
```

#### Sprint Engineering Tasks
- [x] `s4-107` (FRONTEND · M): **Build Record Offline Payment Modal in `actions.tsx`** — Bank picker, teller validation, and amount inputs.
- [x] `s4-108` (FRONTEND · S): **Implement Maker-Checker authorization gate** — Enforce supervisor approval step before invoice state mutation.

---

### User Story 4.5: Visual Dunning Policy Timeline Builder & Impact Simulator
> **As a** Billing Systems Architect,  
> **I want** a visual timeline builder to configure dunning stages (-14d to +30d) and simulate customer impact,  
> **So that** I can design progressive communication schedules without deploying code.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Simulating policy impact on active customers
  Given an administrator is configuring a dunning policy for 'PER_USER'
  When the administrator toggles 'Auto-suspend' to ON at Day 14
  Then the Impact Simulator updates in real time: '32 customers covered · 2 ready to suspend'
  And publishing the policy activates it for all matching billing models
```

#### Sprint Engineering Tasks
- [x] `s4-109` (FRONTEND · L): **Build PolicyEditor & Timeline components (`PolicyEditor.tsx`, `Timeline.tsx`)** — Visual stage builder from Day -14 to +30.
- [x] `s4-110` (FRONTEND · M): **Implement Live Impact Simulator** — Real-time calculation of covered merchants and suspension counts.
- [x] `s4-111` (FRONTEND · S): **Build DunningView component (`DunningView.tsx`)** — Policy list with visual model coverage meter.

---

### User Story 4.6: Operations Dashboard Triage & Revenue Snapshot
> **As a** CRM Operations Lead,
> **I want** the dashboard I land on to show overdue renewals, trials ending, stuck onboardings, and suspended tenants alongside onboarding and MRR trends,
> **So that** I can see what needs action today and open the exact list of affected customers in one click.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Drilling from a KPI tile into the pre-filtered Customers directory
  Given 5 customers have overdue renewals worth ₦202,500 per month in total
  When the operator opens the Operations Dashboard at '/'
  Then skeleton placeholders show and real data renders in under 1 second
  And the Renewals Overdue tile reads '5 · ₦202,500/mo at risk'
  When the operator clicks the Renewals Overdue tile
  Then the application navigates to '/crm/customer-mgt/customers?segment=overdue'
  And the Customers directory lists exactly 5 customers

Scenario: Dashboard figures reconcile with Billing
  Given the Billing Overview shows Total MRR and the Collections Workbench shows the overdue total
  When the operator compares them with the dashboard MRR chart total and Renewals Overdue value
  Then the figures match exactly

Scenario: Zero state when nothing is overdue
  Given no customer has an overdue renewal
  When the operator opens the Operations Dashboard
  Then the Renewals Overdue tile reads '0' with the caption 'No renewals overdue'
  And the 'Biggest overdue renewals' table shows an empty state instead of a blank panel
```

#### Sprint Engineering Tasks
- [ ] `s4-112` (FRONTEND · M): **Build KPI triage tiles in `Dashboard.tsx`** — Renewals Overdue (count + monthly value at risk), Trials Ending (≤ 7 days), Onboarding Stuck (> 14 days), Suspended; each tile links to `/crm/customer-mgt/customers?segment=...`.
- [ ] `s4-113` (FRONTEND · M): **Build onboarding funnel and MRR by bundle group / product chart** — 4-stage funnel (Contact details added → Setup approved → Setup completed → Provisioned) and monthly bar chart with total per month.
- [ ] `s4-114` (FRONTEND · S): **Build 'Biggest overdue renewals' table and 'Catalogue drafts' card** — Sorted by amount, 'View all' link to Collections Workbench; drafts card notes drafts are hidden from customers until published.
- [ ] `s4-115` (FRONTEND · S): **Implement skeleton, empty/zero and per-widget error states** — Sub-1s load with no layout shift; isolated Retry per widget.
- [ ] `s4-116` (BACKEND · M): **Expose shared dashboard aggregates** — Reuse Billing Overview and Collections source queries so dashboard MRR, overdue count and value at risk reconcile exactly; support the `segment` filter on the Customers directory.

---

## 8. Edge Cases & Defensive Error Handling

| Edge Case Scenario | Impact / Operational Risk | Defensive Handling & Error Strategy |
|---|---|---|
| **Duplicate Bank Teller Reference** | Accidental double-crediting of single bank transfer causes accounting deficit. | System queries historical teller references; displays red inline alert: `"Teller ref already credited on [Date] for Customer #[ID]"` and blocks submission. |
| **Rapid Double-Clicking on 'Send Link'** | Customer receives duplicate SMS and email notifications with conflicting tokens. | CTA immediately enters disabled/loading state; generates single idempotent token for request duration. |
| **Customer Accesses Expired Checkout Link** | Customer enters card details on stale link; transaction fails at processor. | Link token encodes 72-hour TTL; expired link redirects to friendly recovery page: `"Link expired. Request new link from support."` |
| **Pausing Dunning with Past Resume Date** | Account immediately drops into suspension queue unexpectedly. | Datepicker validates `resumeDate > today`; disables confirmation button if selected date is in the past. |
| **Payment Gateway Timeout During Dispatch** | Customer does not receive checkout link; operator assumes sent. | System catches network timeout (5000ms); shows retry toast: `"Gateway dispatch timed out. Click to retry."` with zero ledger corruption. |
| **Currency Mismatch in Offline Settlement** | Bank transfer settled in USD for an NGN subscription invoice. | Modal enforces currency lock matching invoice currency; requires explicit exchange rate specification if cross-currency. |
| **Multiple Policies Claiming Same Model** | Conflicting communication schedules execute simultaneously for one merchant. | System enforces 1-to-1 model exclusivity; attempting to select an already-claimed model displays error tooltip and blocks save. |
| **Dashboard Figures Drift from Billing** | Dashboard shows a different MRR or overdue total than the Billing Overview, eroding trust in both screens. | Dashboard reads the same aggregate queries as `/crm/billing` and `/crm/billing/collections`; a reconciliation check in the E2E suite fails the build on any variance. |
| **Single Dashboard Widget Query Fails** | Whole landing page appears broken. | Each widget loads independently; a failed widget shows `"Couldn't load · Retry"` while the other widgets render normally. |

---

## 9. Key Performance Indicators (KPIs)

| Key Performance Indicator | Legacy Baseline | Sprint 4 Target Benchmark | Measurement Methodology |
|---|---|---|---|
| **Payment Failure Recovery Rate** | 32% recovery within 14 days | ≥ 74% recovery within 14 days | Cohort analysis tracking invoices recovered via automated dunning and payment links. |
| **Decline Resolution Velocity** | 3 business days (via manual tickets) | < 15 minutes (via Attempt Drawer) | Time from transaction decline event to operator payment link dispatch. |
| **Erroneous Phantom Transactions** | 45 'CONFIRMED' false positives / month | 0 false positive transaction states | Reconciliation audit between CRM ledger records and payment gateway settlement reports. |
| **Dunning Policy Setup Velocity** | 2 days (requiring backend code deploy) | < 8 minutes (via visual builder) | Telemetry timing from '+ New Policy' click to live policy activation. |
| **Delinquent Account Chasing Coverage** | 42% of overdue accounts contacted | 100% of overdue accounts governed | Percentage of overdue customer records covered by an active, running dunning policy. |
| **Time to Identify At-Risk Accounts** | Manual filtering across separate customer and billing lists | < 10 seconds from sign-in (via dashboard tiles) | Telemetry timing from dashboard load to first KPI tile drilldown click. |

---

## 10. Release Plan, Milestones & Definition of Done

### 10.1 Phased Delivery Milestones
- **Milestone 4.1 (Days 1–2): Payments Ledger & Attempt Detail Drawer**
  - Implement `PaymentsView.tsx` with authenticated statuses and retry collation.
  - Implement Attempt Detail Drawer with decline code diagnostics and "Send Payment Link".
- **Milestone 4.2 (Days 3–4): Collections Delinquency Workbench & Offline Payments**
  - Implement `CollectionsView.tsx` with delinquency aging tabs and bulk reminder actions.
  - Implement Record Offline Payment modal in `actions.tsx` with maker-checker duties.
  - Implement "Pause Chasing" workflow with mandatory documentation.
- **Milestone 4.3 (Days 5–6): Dunning Policy Suite & Visual Timeline Builder**
  - Implement `DunningView.tsx` with commercial model coverage meter.
  - Implement `PolicyEditor.tsx` and `Timeline.tsx` visual builder (-14d to +30d).
  - Implement Multi-Channel template picker and live "Impact Today" simulator.
- **Milestone 4.4 (Day 7): Billing Overview Console & Financial QA Verification**
  - Implement `BillingOverview.tsx` financial console with metric drilldowns.
  - Fill the Sprint 1 dashboard frame in `src/app/Dashboard.tsx`: KPI triage tiles, onboarding funnel, MRR by bundle group / product, biggest overdue renewals, and catalogue drafts; verify figures reconcile with Billing Overview and Collections.
  - Execute automated Playwright E2E financial test suites.
  - Final UAT sign-off and merge into main release branch.

### 10.2 Definition of Done (DoD) Checklist
- [x] All 5 billing prototype screens (`overview.html`, `payments.html`, `collections.html`, `dunning-policies.html`, `policy-editor.html`) fully functional in Next.js and static HTML.
- [ ] Operations Dashboard (`sprint-1-app-shell/dashboard.html`, `/`) filled in `src/app/Dashboard.tsx`, bringing the sprint to 6 deliverable screens.
- [x] Payments ledger correctly groups automated retry attempts under parent invoice rows.
- [x] Attempt Detail Drawer displays true gateway decline reasons and dispatches payment links.
- [x] Collections Workbench filters delinquency queues and executes bulk reminder notifications.
- [x] Offline bank transfer modal enforces maker-checker supervisor approval.
- [x] Visual timeline builder configures stages from Day -14 to +30 and simulates customer impact accurately.
- [x] Dunning coverage meter reflects exact proportion of covered commercial billing models.
- [ ] Dashboard KPI tiles (Renewals Overdue, Trials Ending, Onboarding Stuck, Suspended) show correct counts and open the Customers directory pre-filtered by `segment`.
- [ ] Dashboard MRR and overdue figures reconcile exactly with Billing Overview and Collections Workbench.
- [ ] Dashboard loads in < 1 second with skeleton states; every widget has empty/zero and error states.
- [x] Zero TypeScript compilation errors with strict types across all billing components.
- [x] WCAG 2.1 AA accessibility contrast standards verified on all financial badges and tabular numerals.

---

## 11. Architectural Risks, Dependencies & Mitigations

| Risk Description | Severity | Impact Description | Mitigation Strategy |
|---|:---:|---|---|
| **Gateway Webhook Desynchronization** | High | Network dropouts cause CRM ledger to miss gateway success webhooks. | Implement automated 15-minute polling cron job checking unresolved 'Pending' transactions against processor APIs. |
| **Concurrent Retry Race Conditions** | High | Customer pays link while automated gateway retry is in flight, double-charging. | Atomic database transaction lock; gateway webhook checks if invoice is already settled before capturing. |
| **Offline Bank Transfer Fraud** | Critical | Rogue operator credits fictitious bank transfer without funds settling. | Strict maker-checker segregation of duties; supervisor role required to approve settlements > ₦50,000. |
| **High Dunning SMS Dispatch Volume Costs** | Medium | Large delinquency spikes could cause high SMS gateway costs. | Implement operator throttling and enforce primary Email channel preference with optional SMS fallback. |

---

## 12. Open Questions & Architectural Decisions

1. **Question:** Why constrain the visual dunning timeline from Day -14 to Day +30?
   - **Decision:** SaaS industry benchmarks confirm sending reminders earlier than 14 days before due causes customer annoyance, while chasing beyond 30 days post-due yields < 3% recovery. Accounts > 30 days delinquent transition to legal or debt recovery.
2. **Question:** Why enforce a 1-to-1 relationship between commercial billing models and live dunning policies?
   - **Decision:** Prevents conflicting reminder schedules from executing against the same merchant. Each billing model (`PER_USER`, `PERIODIC`, `PER_TRANSACTION`) has distinct operational payment behaviors.
3. **Question:** What is the monetary threshold for maker-checker offline settlement approval?
   - **Decision:** Settlements ≤ ₦20,000 require single-operator verification; settlements > ₦20,000 strictly require dual-control supervisor sign-off to mitigate fraud risks.
4. **Question:** What exact hour does automated tenant suspension trigger?
   - **Decision:** Automated suspensions trigger at 00:00 UTC following the final day of the grace period, providing merchants the entirety of Day 14 to complete settlement.
5. **Question:** Why use UUIDv4 idempotency keys on payment link dispatch?
   - **Decision:** Guarantees that network retries or accidental double-clicks cannot generate conflicting checkout sessions or duplicate charges at the payment gateway.

---

## 13. Comprehensive Test Cases & QA Validation Matrix

### 13.1 Test Case Execution Matrix

| Test ID | Category | Severity | Persona | Test Scenario Title | Expected Verification Outcome |
|---|---|:---:|---|---|---|
| **TC-4.1** | Functional | **Critical** | Billing Specialist | Attempt Detail Drawer Decline Diagnostics | Clicking failed transaction opens drawer; displays decline reason (e.g. 'Insufficient Funds'); reveals card last 4 digits. |
| **TC-4.2** | Functional | **Critical** | Billing Specialist | Send Payment Link Multi-Channel Dispatch | Clicking 'Send Payment Link' generates checkout token; dispatches Email/SMS; logs event in drawer timeline. |
| **TC-4.3** | Functional | **High** | Billing Specialist | Retry Attempt Parent Grouping | Multiple retries on single invoice collate under parent row; expanding row shows chronological retry attempt cards. |
| **TC-4.4** | Security / Guard | **Critical** | Financial Controller | Guarded Offline Settlement Recording | Submitting offline bank transfer marks transaction as 'Pending Verification'; requires supervisor approval to mark 'Paid'. |
| **TC-4.5** | Validation | **High** | Financial Controller | Duplicate Bank Teller Reference Rejection | Submitting an offline payment with an already-used teller reference triggers instant validation rejection. |
| **TC-4.6** | Functional | **High** | Collections Lead | Collections Aging Bucket Filter | Clicking 'In Grace Period' filters workbench to accounts between Day 1 and Day 14 post-due. |
| **TC-4.7** | Functional | **Critical** | Billing Architect | Dunning Timeline Builder & Impact Simulator | Adding pre-due (-7d) and post-due (+3d) stages updates visual timeline; impact simulator reflects accurate customer counts. |
| **TC-4.8** | Validation | **High** | Billing Architect | Dunning Billing Model Exclusivity Check | Attempting to assign an already-claimed billing model displays warning tooltip and blocks policy activation. |
| **TC-4.9** | Functional | **High** | Collections Lead | Guarded 'Pause Chasing' Workflow | Pausing dunning requires justification note and future resume date; excludes merchant from automated dunning queues. |
| **TC-4.10** | Functional | **High** | Executive Lead | Billing Overview Metric Drilldowns | Clicking 'Outstanding Collections' card navigates to Collections Workbench pre-filtered to all overdue accounts. |
| **TC-4.11** | Visual / A11y | **Medium** | A11y Auditor | Financial Status Pill Contrast Compliance | All status badges ('Paid', 'Failed', 'Pending', 'Refunded') satisfy WCAG 2.1 AA (≥ 4.5:1) in light and dark modes. |
| **TC-4.12** | UX / Error | **Medium** | Billing Specialist | Expired Payment Link Recovery Page | Opening an expired checkout token displays friendly recovery page explaining link expiration with support link. |
| **TC-4.13** | Functional | **Critical** | Operations Lead | Dashboard KPI Tile Counts & Value at Risk | Tiles show Renewals Overdue (e.g. '5 · ₦202,500/mo at risk'), Trials Ending (≤ 7 days), Onboarding Stuck (> 14 days), and Suspended counts matching seeded data. |
| **TC-4.14** | Functional | **Critical** | Operations Lead | KPI Tile Drilldown to Pre-Filtered Customers | Each tile opens '/crm/customer-mgt/customers?segment=overdue\|trial-ending\|stuck\|suspended'; directory row count equals tile count. |
| **TC-4.15** | Data Integrity | **Critical** | Financial Controller | Dashboard Reconciles with Billing & Collections | Dashboard MRR total and overdue value equal Billing Overview MRR and Collections overdue total (₦0 variance). |
| **TC-4.16** | Functional | **High** | Operations Lead | Onboarding Funnel, MRR Chart, Overdue Table & Drafts Card | Funnel shows 4 ordered stages; MRR chart shows per-bundle bars and monthly total; overdue table sorts by amount with working 'View all'; drafts card shows unpublished drafts note. |
| **TC-4.17** | Performance / UX | **High** | Operations Lead | Dashboard Load, Skeleton & Empty States | Skeletons show immediately and data renders in < 1s; with zero data each widget shows an explicit empty/zero state; a failed widget shows Retry without breaking others. |

---

### 13.2 Detailed Step-by-Step QA Procedures

#### [TC-4.1] Attempt Detail Drawer Decline Diagnostics & Payment Link
- **Category:** Functional | **Severity:** Critical | **Persona:** Billing Specialist
- **Preconditions:** Operator signed in; on `/crm/billing/payments`; failed transactions exist.
- **Execution Steps:**
  1. Filter payments table by Status: **Failed**.
  2. Locate an invoice with multiple retries (e.g. `Order #ORD-8921`).
  3. Click the transaction row.
  4. Verify the Attempt Detail Drawer slides open from the right without layout jitter.
  5. Inspect the diagnostic section: verify Gateway Status (`Declined`), Decline Reason (`Insufficient Funds`), Card Brand (`Mastercard`), and Last 4 (`···· 4112`).
  6. Click the **Send Payment Link** button.
  7. In the link composer, check both **Email** and **SMS** channels. Click **Dispatch Link**.
- **Pass Criteria:** Toast notification confirms `"Payment link dispatched to customer via Email & SMS"`. The drawer timeline updates immediately with a new dispatch entry containing the operator's timestamp.

---

#### [TC-4.4] Guarded Offline Settlement Recording
- **Category:** Security / Guard | **Severity:** Critical | **Persona:** Financial Controller
- **Preconditions:** Customer has an overdue subscription invoice of ₦150,000.
- **Execution Steps:**
  1. Open the Customer 360 profile or Collections Workbench.
  2. Click the **Record Offline Payment** action button.
  3. Enter Amount: `150000`. Select Payment Method: `Bank Transfer`.
  4. Select Bank: `Zenith Bank`. Enter Teller Ref: `TXN-99881234`.
  5. Select Settlement Date: Today's date. Type internal note: `Direct transfer confirmed by finance ops`.
  6. Click **Submit for Verification**.
  7. Log in as a distinct Supervisor user; open the pending settlements queue.
  8. Click **Approve Settlement**.
- **Pass Criteria:** Invoice status updates from `Pending Verification` to `Paid`. Customer health badge immediately updates to `Healthy`. Audit trail records both Maker and Checker user IDs with timestamps.

---

#### [TC-4.7] Dunning Timeline Builder & Impact Simulator
- **Category:** Functional | **Severity:** Critical | **Persona:** Billing Architect
- **Preconditions:** Signed in with Billing Administrator privileges; on `/crm/billing/dunning`.
- **Execution Steps:**
  1. Click **+ New Policy** button.
  2. Enter Policy Name: `Enterprise Dunning Suite`. Select Billing Model: `PERIODIC`.
  3. In the Visual Timeline Builder, observe the horizontal axis from Day -14 to Day +30 with Day 0 marked as `Due Date`.
  4. Click **+ Add Stage** at Day -7. Select Step Type: `Reminder`. Select Template: `Email Friendly Reminder`.
  5. Click **+ Add Stage** at Day +3. Select Step Type: `Warning`.
  6. Set Grace Period to `14 days`. Toggle `Auto-suspend` switch to ON.
  7. Inspect the **Impact Today** calculation panel on the right sidebar.
  8. Click **Publish Policy**. Confirm in the modal dialog.
- **Pass Criteria:** The Impact Today simulator displays the exact count of active merchants currently covered and flags merchants approaching suspension. The policy publishes to `Live` status and appears in the Dunning Coverage Meter.

---

#### [TC-4.13] Operations Dashboard KPI Tiles, Drilldowns & Reconciliation
- **Category:** Functional | **Severity:** Critical | **Persona:** Operations Lead
- **Preconditions:** Seeded data: 5 customers with overdue renewals totalling ₦202,500/mo, 3 trials ending within 7 days, 2 onboardings stuck > 14 days, 1 suspended tenant. Operator signed in.
- **Execution Steps:**
  1. Navigate to `/`. Verify skeleton placeholders appear for every tile and chart, then real data renders in under 1 second with no layout shift.
  2. Verify the tiles read: Renewals Overdue `5 · ₦202,500/mo at risk`, Trials Ending `3`, Onboarding Stuck `2`, Suspended `1`.
  3. Click **Renewals Overdue**. Verify the URL is `/crm/customer-mgt/customers?segment=overdue` and the directory lists exactly 5 customers. Go back.
  4. Repeat for **Trials Ending** (`segment=trial-ending`), **Onboarding Stuck** (`segment=stuck`) and **Suspended** (`segment=suspended`).
  5. Verify the onboarding funnel shows Contact details added → Setup approved → Setup completed → Provisioned in order.
  6. Note the MRR chart's current-month total; open `/crm/billing` and compare with Total MRR. Open `/crm/billing/collections` and compare the overdue total with the Renewals Overdue value.
  7. In "Biggest overdue renewals", verify rows sort by amount descending; click **View all** and verify it opens the Collections Workbench.
  8. Verify the "Catalogue drafts" card states drafts are not visible to customers until published.
- **Pass Criteria:** All tile counts match seeded data and their drilldown lists; dashboard MRR and overdue figures equal the Billing Overview and Collections figures exactly; every widget renders correctly, including the empty/zero state when its data set is cleared.
