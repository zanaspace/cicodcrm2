# Sprint 3 Implementation Requirement Document
## Customer Management, Customer 360 & Guided Onboarding

---

## 1. Document Metadata

| Metadata Field | Specification Details |
|---|---|
| **Document Title** | Sprint 3 Implementation Requirement Document — Customer Management, Customer 360 & Guided Onboarding |
| **Document ID** | `CICOD-CRM-PRD-SP03` |
| **Target Sprint** | Sprint 3 (Week 4 of 9) |
| **Current Version** | 1.0.0 |
| **Status** | Approved Baseline Implementation Guide |
| **Author(s)** | Prince Ekpenyong (Product Manager), Adeola Adesina (Head of Product SaaS), Lead Frontend Architect, Customer Operations Team |
| **Target Platform** | Next.js 16 Enterprise CRM Cockpit (Tailwind CSS v4, Lucide Icons, TypeScript) |
| **Primary Code Artifacts** | `src/app/crm/customer-mgt/customers/page.tsx`, `src/app/crm/customer-mgt/customers/components/CustomersView.tsx`, `src/app/crm/customer-mgt/customers/components/AddCustomerModal.tsx`, `src/app/crm/customer-mgt/customers/[id]/page.tsx`, `src/app/crm/customer-mgt/customers/[id]/components/CustomerView.tsx`, `CustomerHeader.tsx`, `CustomerTabs.tsx`, `BusinessStructure.tsx`, `SubscriptionTab.tsx`, `BillingHistoryTab.tsx`, `UserManagementTab.tsx`, `TicketsTab.tsx`, `ActivityTab.tsx`, `NoteTab.tsx` |
| **Deliverable Prototype Screens** | `sprint-3-customers/customers.html` (`/crm/customer-mgt/customers`), `sprint-3-customers/customer-360.html` (`/crm/customer-mgt/customers/[id]`) |
| **Date** | October 15, 2026 |

---

## 2. Executive Summary

### 2.1 The Legacy Architectural Problem
In the legacy CRM system (`internal.cicod.com/crm`), customer relationship management suffered from debilitating fragmentation and lack of contextual data:
1. **Scattered Customer Profiles:** Customer data was splintered across 6 disconnected screens. Operators trying to understand a merchant's health had to click between separate pages for subscriptions, billing receipts, support tickets, contact persons, and users.
2. **Dropdown-Gated Search Latency:** Searching for a customer required first selecting a search field from a dropdown (e.g. "Search by Email" vs "Search by Phone"). If an operator had a domain or company name, they had to constantly re-select dropdown options, quadrupling customer support lookup times.
3. **Rigid, Unguarded Customer Suspensions:** Suspending a delinquent or abusive merchant took a single unconfirmed click. Operators could suspend accounts without leaving an explanation or reason code, creating severe cross-departmental confusion when merchants called support.
4. **Disruptive Full-Page Edits:** Updating basic merchant details (phone number, address, business sector) navigated completely away from the customer profile to a separate legacy form, wiping out the operator's mental context and breadcrumb trail.
5. **Clunky Merchant Provisioning:** Creating a new customer was an unguided multi-page ordeal with zero real-time domain availability checks, frequently resulting in database duplicate key crashes on final submission.
6. **Absence of Shared Operational Notes:** Support, billing, and success specialists had no unified place to log customer notes, resulting in duplicate chasing and lost customer history.

### 2.2 The Sprint 3 Modern Solution
Sprint 3 consolidates customer relationship operations into a high-performance command center:
- **Omni-Search Customer Directory (`/crm/customer-mgt/customers`):** An all-in-one search input querying simultaneously across Company Name, Subdomain, CICOD ID, Primary Email, and Phone number without dropdown gating, debounced at 250ms with instant URL synchronization (`?q=`).
- **Segmented Operational Triage Tabs:** Real-time count-badged tabs allowing 1-click filtering across operational queues: **All**, **Trials Ending** (`<= 7 days`), **Renewal Overdue**, **Due this week**, **Onboarding Stuck** (`> 14 days`), and **Suspended**.
- **Unified 5-Tab Customer 360 Cockpit (`/crm/customer-mgt/customers/[id]`):**
  - *Header Ribbon:* Standardized KPI cards (Plan Tier, Current MRR, Users vs License Limit, Next Renewal Date, Last Payment Status) with dynamic status health pills (`Healthy`, `Trial`, `Due Soon`, `Overdue`, `Suspended`).
  - *Tab 1 (Overview):* Visual onboarding lifecycle progress tracker, registered business structure, authorized contact persons, and attached compliance documents.
  - *Tab 2 (Subscription & Billing):* Active subscription plans, add-on modules, complete chronological invoice transaction histories with PDF receipts, and a guarded 'Record Offline Payment' modal.
  - *Tab 3 (Users & Licenses):* List of all tenant employee accounts, assigned permissions, and a visual seat consumption progress bar (e.g. `8 of 10 seats consumed`).
  - *Tab 4 (Support Tickets):* Live list of open and resolved customer support tickets with severity indicators and assignment status.
  - *Tab 5 (Activity & Notes):* Interactive inline note composer (textarea + 'Post Note') and an append-only chronological activity timeline interleaving system events, billing updates, and staff notes.
- **Guarded Customer Suspension Modal:** Accessible from the `⋯` header menu, strictly requiring a mandatory `reasonCode` selection and a minimum 10-character operational explanation before updating state to `Suspended`, writing the incident to the audit timeline.
- **Slide-Out Edit Profile Drawer:** Allows updating business and contact info in-place without leaving the Customer 360 screen, complete with E.164 phone formatting and searchable state/country selectors.
- **4-Step Guided Customer Onboarding Wizard (`/crm/customer-mgt/customers?new=1`):** Step-by-step modal capturing Business Info with debounced subdomain availability checks (`acme.cicod.com`), Primary Contact details, Commercial Plan Selection, and Provisioning Review.

---

## 3. Scope Boundaries

### 3.1 In-Scope Deliverables
- **Customer Directory Workspace (`/crm/customer-mgt/customers`):** Omni-search bar, segment tabs with real-time badges, rich data table with CICOD IDs, health triage pills, plan badges, renewal dates, and 48px sticky actions column.
- **Customer 360 Cockpit (`/crm/customer-mgt/customers/[id]`):**
  - KPI summary header: Plan Tier, MRR, Seat Quota, Next Renewal, Last Payment Status.
  - Tab 1: Overview (Lifecycle tracker, business registration details, contact persons, attached files).
  - Tab 2: Subscription & Billing (Active plan cards, add-on packs, invoice ledger, PDF links).
  - Tab 3: Users (Employee account directory, assigned roles, visual seat consumption bar).
  - Tab 4: Tickets (Support ticket queue, priority pills, status badges).
  - Tab 5: Activity & Notes (Inline note composer, append-only chronological timeline).
- **Guarded Action Workflows:**
  - Destructive Customer Suspension modal with mandatory reason codes and operational notes.
  - Account Reactivation workflow.
  - In-place Edit Profile slide-out drawer with E.164 phone validation.
- **Guided Customer Onboarding Wizard (`AddCustomerModal.tsx`):**
  - Step 1: Business Info with debounced subdomain availability check (`acme.cicod.com`).
  - Step 2: Primary Contact Person with phone formatting.
  - Step 3: Plan Selection from active commercial catalogue.
  - Step 4: Summary review and instant tenant provisioning.
- **Lead-to-Customer Conversion Integration:** Pre-populating the Onboarding Wizard from Sales Lead data.

### 3.2 Out-of-Scope Deliverables
- Direct merchant portal self-service dashboard (governed by customer-facing tenant apps).
- Live telecommunication SMS dispatch (scheduled for Sprint 6).
- Automated dunning policy rule engine execution (scheduled for Sprint 4).
- Support ticket resolution workbench / email ingestion parser (governed by Helpdesk module).

---

## 4. Comprehensive User Flows

### 4.1 Primary Operational Workflows

#### Flow 1: Operator Triaging Overdue Account to Customer 360 & Posting Note
```mermaid
flowchart TD
    A["Operator Opens /crm/customer-mgt/customers"] --> B["Clicks 'Renewal Overdue' Segment Tab (Badge: 12)"]
    B --> C["Table Filters to Overdue Accounts Sorted by Value"]
    C --> D["Operator Clicks Row 'Acme Logistics Ltd (#23488)'"]
    D --> E["Navigates to Customer 360 Profile (/customers/23488)"]
    E --> F["Header Renders Red 'Overdue' Health Badge & ₦150,000 MRR"]
    F --> G["Operator Clicks 'Activity & Notes' Tab"]
    G --> H["Types: 'Spoke with CFO Mr. John; payment promised by Friday'"]
    H --> I["Clicks 'Post Note' -> Appends Note to Timeline with Operator Avatar"]
```

#### Flow 2: 4-Step Guided Customer Onboarding with Subdomain Check
```mermaid
flowchart TD
    A["Operator Clicks '+ Add Customer' on Directory"] --> B["AddCustomerModal Opens on Step 1: Business Info"]
    B --> C["Types Company Name: 'Zeta Haulage'"]
    C --> D["Types Subdomain: 'zetahaulage'"]
    D --> E["System Debounces (300ms) -> Checks DNS/DB Registry"]
    E --> F["Green Indicator: 'zetahaulage.cicod.com is available'"]
    F --> G["Step 2: Primary Contact (Enters Name, Work Email, +234 Phone)"]
    G --> H["Step 3: Plan Selection (Picks 'Commerce Scale' @ ₦25,000/mo)"]
    H --> I["Step 4: Review & Provision -> Operator Clicks 'Create Customer'"]
    I --> J["Tenant Provisioned -> Success Toast -> Routes to Customer 360"]
```

#### Flow 3: Guarded Tenant Suspension Workflow with Mandatory Reason Code
```mermaid
flowchart TD
    A["Operator Opens Customer 360 Profile"] --> B["Clicks ⋯ (More Actions) Header Menu"]
    B --> C["Selects 'Suspend Customer'"]
    C --> D["Destructive Modal Opens -> Details Impact of Suspension"]
    D --> E["Operator Selects Reason: 'Non-payment > 30 Days'"]
    E --> F["Operator Types Note: '3 notices sent, phone disconnected'"]
    F --> G["'Confirm Suspension' Button Enables -> Operator Clicks"]
    G --> H["Health Badge Updates to Red 'Suspended'"]
    H --> I["Timeline Logs: 'Tenant Suspended by [User]: Non-payment > 30 Days'"]
```

### 4.2 Alternate & Exception Flows
- **Exception Flow 1 (Subdomain Collision During Onboarding):** If an operator inputs a subdomain already registered (e.g. `acme`), the validator displays a red error badge: `"acme.cicod.com is already taken. Try acme-logistics or acmeng"` and blocks advancing to Step 2.
- **Exception Flow 2 (Attempting Suspension Without Justification):** If the operator leaves the reason code unselected or writes fewer than 10 characters in the explanation textarea, the *Confirm Suspension* button remains disabled.
- **Exception Flow 3 (Suspending Customer with Pending Offline Payment):** If the customer has an unverified bank transfer recorded within the last 48 hours, the suspension modal renders an amber warning banner: `"Notice: An unverified bank transfer of ₦150,000 is pending verification. Verify payment before suspending."`

---

## 5. Statement of Functional Requirements (FRs)

| ID | Module / Feature | Statement of Functional Requirement | MoSCoW | System Component |
|---|---|---|:---:|:---:|
| **FR-3.1** | Omni-Search Directory | The system must provide an all-in-one search input executing queries across Company Name, Subdomain, CICOD ID, Primary Email, and Phone number without requiring prior dropdown filter selection. | Must Have | `CustomersView.tsx` |
| **FR-3.2** | Segmented Triage Tabs | The system must render 6 segmented tabs with dynamic count badges: All, Trials Ending (<= 7d), Renewal Overdue, Due this week, Onboarding Stuck (> 14d), and Suspended. | Must Have | `CustomersView.tsx` |
| **FR-3.3** | Customer Data Table | The customer table must display rich company records including CICOD ID, health triage pills (Healthy, Trial, Due Soon, Overdue, Suspended), Plan Tier, Renewal Date, and 48px sticky actions. | Must Have | `CustomersView.tsx` |
| **FR-3.4** | Dynamic Customer 360 | The system must provide a linkable Customer 360 profile route (`/crm/customer-mgt/customers/[id]`) displaying company header, subdomain hyperlink, industry sector, and lifecycle health badge. | Must Have | `CustomerView.tsx` |
| **FR-3.5** | Customer 360 KPI Header | The Customer 360 header ribbon must display 5 standardized KPI summary cards: Plan Tier, Current MRR, Users vs License Limit, Next Renewal Date, and Last Payment Status. | Must Have | `CustomerHeader.tsx` |
| **FR-3.6** | Overview Tab: Lifecycle | The Overview Tab must render an interactive onboarding lifecycle tracker (Lead → KYC → Provisioned → Active) with completion percentages and registered business information. | Must Have | `BusinessStructure.tsx` |
| **FR-3.7** | Overview Tab: Contacts | The Overview Tab must display authorized corporate contact persons, designated primary billing representatives, and uploaded compliance verification files. | Must Have | `ContactPersons.tsx` / `AttachedFiles.tsx` |
| **FR-3.8** | Subscription Tab | The Subscription & Billing Tab must detail active subscription plans, add-on modules, next billing cycle, and a 'Change Plan' administrative shortcut. | Must Have | `SubscriptionTab.tsx` |
| **FR-3.9** | Invoices & Receipts | The Billing Tab must display complete chronological invoice transaction histories with authenticated status badges, payment channels, and PDF download links. | Must Have | `BillingHistoryTab.tsx` |
| **FR-3.10** | Users & Seat Quotas | The Users Tab must list all registered tenant employee accounts, assigned roles, active sessions, and a visual seat consumption progress bar (e.g. `8 of 10 seats consumed`). | Must Have | `UserManagementTab.tsx` |
| **FR-3.11** | Support Tickets Tab | The Tickets Tab must render active and resolved customer support tickets with severity indicators, assignment avatars, and direct links to helpdesk records. | Must Have | `TicketsTab.tsx` |
| **FR-3.12** | Inline Note Composer | The Activity & Notes Tab must provide an inline note composer (textarea + 'Post Note') allowing operators to post operational notes directly to the customer profile. | Must Have | `NoteTab.tsx` |
| **FR-3.13** | Activity Timeline | The system must maintain an append-only chronological activity timeline interleaving system events, billing updates, status changes, and staff notes. | Must Have | `ActivityTab.tsx` |
| **FR-3.14** | Guarded Suspension Modal | The system must guard tenant suspension inside a destructive modal in the ⋯ menu requiring a mandatory reasonCode dropdown selection and a minimum 10-character operational explanation before updating state to Suspended. | Must Have | `CustomerHeader.tsx` |
| **FR-3.15** | Edit Profile Drawer | The system must provide an in-place Edit Profile slide-out drawer supporting business name, sector, address, and E.164 formatted telephone updates without page reloads. | Must Have | `ProfileInformation.tsx` |
| **FR-3.16** | 4-Step Onboarding Wizard | The system must provide a 4-step guided Customer Onboarding Wizard (`AddCustomerModal.tsx`) capturing Business Info with debounced subdomain check (`acme.cicod.com`), Primary Contact, Plan Selection, and Review Provisioning. | Must Have | `AddCustomerModal.tsx` |

---

## 6. Statement of Non-Functional Requirements (NFRs)

| ID | Category | Target Attribute | Success Metric & Engineering Criteria |
|---|---|---|---|
| **NFR-3.1** | Performance & Latency | Omni-Search Response | Omni-search queries against 15,000+ customer records must return filtered results in < 150 milliseconds with 250ms debounce. |
| **NFR-3.2** | Performance & Latency | Customer 360 Tab Switching | Switching between the 5 Customer 360 tabs must execute instantaneously in < 30 milliseconds with cached tab content. |
| **NFR-3.3** | Performance & Latency | Subdomain Availability Check | Asynchronous subdomain availability checks must return validation responses in < 200 milliseconds. |
| **NFR-3.4** | Security & Compliance | PII Data Protection | Contact person details, email addresses, and billing records must enforce role-based masking for unauthorized viewer roles. |
| **NFR-3.5** | Security & Compliance | Suspension Authorization | Suspending or reactivating a customer workspace must strictly require Supervisor or Administrator role privileges; unauthorized attempts return HTTP 403. |
| **NFR-3.6** | Security & Compliance | Append-Only Note Integrity | Customer notes and audit timeline entries must be immutable; once submitted, entries cannot be modified or deleted by operators. |
| **NFR-3.7** | Reliability & Availability | Deep-Link Navigation | Direct URLs (`/crm/customer-mgt/customers/[id]?tab=billing`) must reliably resolve the tenant record, open the specified tab, and preserve breadcrumbs. |
| **NFR-3.8** | Reliability & Availability | Optimistic Note Updates | Posting an operational note must optimistically append the card to the timeline immediately, rolling back gracefully if the network request fails. |
| **NFR-3.9** | Usability & Accessibility | Health Status Contrast | Customer health triage pills (Healthy, Trial, Due Soon, Overdue, Suspended) must maintain a minimum 4.5:1 contrast ratio against both light and dark backgrounds. |
| **NFR-3.10** | Usability & Accessibility | Keyboard Navigation in Modals | Onboarding Wizard and Suspension Modal must support full keyboard focus trapping, `Esc` to cancel, and `Enter` to submit. |

---

## 7. Detailed User Stories & Sprint Tasks

### User Story 3.1: Omni-Search Customer Directory & Triage Tabs
> **As a** Customer Success Specialist,  
> **I want** an all-in-one search bar and segmented triage tabs,  
> **So that** I can instantly find merchants by name, domain, email, or phone and filter overdue accounts in a single click.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Searching customers across multiple fields simultaneously
  Given an operator is on the Customer Directory '/crm/customer-mgt/customers'
  When the operator enters '+2348012345678' into the search box
  Then the table filters to show the matching customer record
  And the search query is synchronized to the URL as '?q=+2348012345678'
  And no dropdown field selection is required

Scenario: Triage overdue accounts
  Given there are 12 overdue accounts in the system
  When the operator clicks the 'Renewal Overdue' segment tab
  Then the table renders only the 12 overdue accounts sorted by descending monthly subscription value
```

#### Sprint Engineering Tasks
- [x] `s3-101` (FRONTEND · L): **Build CustomersView component (`CustomersView.tsx`)** — Omni-search bar, segment tabs with real-time badges, and responsive table.
- [x] `s3-102` (FRONTEND · M): **Implement multi-field search debounce engine** — Filter across company, subdomain, CICOD ID, email, and phone with 250ms debounce.
- [x] `s3-103` (FRONTEND · S): **Build Health Status Badge pills** — Render Healthy, Trial, Due Soon, Overdue, Suspended with WCAG 2.1 AA contrast.

---

### User Story 3.2: Unified Customer 360 Cockpit
> **As an** Account Operations Lead,  
> **I want** a unified 5-tab Customer 360 profile with a KPI summary header,  
> **So that** I can review complete company, subscription, billing, user, and ticket details from a single linkable workspace.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Viewing unified customer profile
  Given an operator navigates to '/crm/customer-mgt/customers/23488'
  When the profile loads
  Then the header ribbon displays Company Name, Subdomain link, and 5 KPI cards (Plan Tier, MRR, Users, Renewal, Payment Status)
  And 5 interactive tabs are rendered: Overview, Subscription & Billing, Users, Tickets, Activity & Notes
  And switching tabs preserves the active tab in URL query params ('?tab=billing')
```

#### Sprint Engineering Tasks
- [x] `s3-104` (FRONTEND · L): **Build CustomerView and CustomerHeader components (`CustomerView.tsx`, `CustomerHeader.tsx`)** — KPI header ribbon, subdomain link, and tab switcher.
- [x] `s3-105` (FRONTEND · M): **Implement Overview Tab (`BusinessStructure.tsx`, `ContactPersons.tsx`)** — Lifecycle tracker, business info, contacts, and files.
- [x] `s3-106` (FRONTEND · M): **Implement Subscription & Billing Tab (`SubscriptionTab.tsx`, `BillingHistoryTab.tsx`)** — Active plans, add-ons, and invoice history with PDF links.
- [x] `s3-107` (FRONTEND · M): **Implement Users and Tickets Tabs (`UserManagementTab.tsx`, `TicketsTab.tsx`)** — Employee directory, seat progress bar, and tickets list.

---

### User Story 3.3: 4-Step Guided Customer Onboarding Wizard
> **As an** Operations Onboarding Agent,  
> **I want** a guided 4-step wizard with real-time subdomain verification,  
> **So that** I can provision new merchant accounts quickly without encountering duplicate domain crashes.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Provisioning a new customer through the wizard
  Given an operator opens the '+ Add Customer' modal
  When the operator enters company name 'Beta Ventures' and subdomain 'betaventures'
  Then the system verifies subdomain availability with a green checkmark
  And advancing to Step 2 captures Primary Contact details with E.164 phone formatting
  And Step 3 selects a commercial plan from the active catalogue
  And Step 4 displays complete review summary
  And clicking 'Create Customer' provisions the workspace and redirects to Customer 360
```

#### Sprint Engineering Tasks
- [x] `s3-108` (FRONTEND · L): **Build 4-Step AddCustomerModal component (`AddCustomerModal.tsx`)** — Step progress bar, form validation, and navigation controls.
- [x] `s3-109` (FRONTEND · M): **Implement asynchronous subdomain availability validator** — Debounced DNS/DB check against reserved and registered subdomains.

---

### User Story 3.4: Guarded Tenant Suspension & Reason Tracking
> **As a** Risk & Compliance Supervisor,  
> **I want** tenant suspensions to be guarded behind a modal requiring structured reason codes and explanatory notes,  
> **So that** customer suspensions are intentional, documented, and traceable by customer support.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Suspending a delinquent customer
  Given an operator opens the '⋯' menu on Customer 360 for an active merchant
  When the operator selects 'Suspend Customer'
  Then a destructive modal appears explaining service impact
  And selecting reason 'Non-payment > 30 Days' and writing '3 reminders sent with zero response' enables the confirmation CTA
  And confirming updates status to 'Suspended' and writes the incident to Activity & Notes
```

#### Sprint Engineering Tasks
- [x] `s3-110` (FRONTEND · M): **Build Guarded Suspension Modal in CustomerHeader** — Reason code dropdown, mandatory 10-char note, and confirmation button.
- [x] `s3-111` (FRONTEND · S): **Implement status change audit logging** — Dispatch structured suspension event to the timeline and audit log.

---

### User Story 3.5: Inline Note Composer & Chronological Activity Timeline
> **As a** Support Operations Agent,  
> **I want** to post notes directly on the customer profile and view an append-only timeline of all account activities,  
> **So that** all team members share full visibility into customer communications and history.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Posting an operational note
  Given an operator is on the 'Activity & Notes' tab of Customer 360
  When the operator enters 'Customer requested invoice reprint for December' in the textarea
  And clicks 'Post Note'
  Then the note appends immediately to the top of the timeline with the operator's name and timestamp
  And the textarea clears
```

#### Sprint Engineering Tasks
- [x] `s3-112` (FRONTEND · M): **Build ActivityTab and NoteTab components (`ActivityTab.tsx`, `NoteTab.tsx`)** — Inline note composer and chronological activity timeline.
- [x] `s3-113` (FRONTEND · S): **Implement optimistic timeline updates** — Instant UI rendering with background persistence.
- [x] `s3-114` (FRONTEND · S): **Build in-place Edit Profile slide-out drawer** — Searchable location dropdowns and E.164 phone formatting.

---

## 8. Edge Cases & Defensive Error Handling

| Edge Case Scenario | Impact / Operational Risk | Defensive Handling & Error Strategy |
|---|---|---|
| **Subdomain Collision During Onboarding** | Tenant workspace creation fails with database unique constraint error. | System debounces subdomain input (300ms); queries registry; displays inline error: `"Subdomain is already taken. Try alternative"` and disables Step 2 CTA. |
| **Suspending Account with Pending Bank Transfer** | Customer pays offline; operator suspends account accidentally; customer disputes. | System queries unverified payments; renders amber banner in suspension modal: `"Notice: ₦150,000 unverified bank transfer recorded 2h ago. Verify before suspending."` |
| **Invalid E.164 Phone Formatting** | SMS notifications and call logging fail silently. | Phone input enforces international E.164 regex (`^\+[1-9]\d{1,14}$`); formats automatically with country code prefix. |
| **Empty or Truncated Suspension Reason** | Arbitrary suspension without documented cause leaves support unable to answer merchant. | Modal enforces mandatory `reasonCode` selection AND minimum 10 characters in explanation note before enabling confirmation button. |
| **Rapid Multiple Note Submissions** | Network latency causes duplicate note cards on customer timeline. | 'Post Note' CTA enters disabled/loading state upon click; resets only after server promise settles. |
| **Seat License Limit Overflow** | Tenant provisions more employees than purchased plan licenses. | Users Tab renders red quota warning badge: `"License limit exceeded: 12 of 10 seats used"` and highlights upgrade prompt. |
| **Deep Link to Non-Existent Customer ID** | Page crashes or hangs in loading state. | Router catches 404 response; displays accessible empty state card: `"Customer #99999 not found"` with link back to directory. |

---

## 9. Key Performance Indicators (KPIs)

| Key Performance Indicator | Legacy Baseline | Sprint 3 Target Benchmark | Measurement Methodology |
|---|---|---|---|
| **Customer Lookup Velocity** | 4.8 minutes (via dropdown search) | < 45 seconds (via omni-search) | Telemetry timing from operator search keystroke to Customer 360 profile load. |
| **Merchant Onboarding Time** | 18 minutes (across multi-page forms) | < 3 minutes (via 4-step wizard) | Time elapsed from '+ Add Customer' click to tenant provisioning completion. |
| **Erroneous Customer Suspensions** | 12 disputes / month | 0 accidental suspensions | Audit of merchant suspension disputes and customer support reopening rates. |
| **Subdomain Provisioning Collisions** | 8% collision rate on final submission | 0% collision rate | Real-time pre-flight availability check eliminating final-step submission errors. |
| **Customer 360 Tab Switch Latency** | 1,400ms (legacy full-page reload) | < 30ms (instant client switch) | Client performance timing across Overview, Billing, Users, Tickets, and Notes tabs. |

---

## 10. Release Plan, Milestones & Definition of Done

### 10.1 Phased Delivery Milestones
- **Milestone 3.1 (Days 1–2): Customer Directory & Omni-Search Infrastructure**
  - Implement `CustomersView.tsx` with debounced omni-search across 5 fields.
  - Implement 6 segmented triage tabs with dynamic count badges.
  - Implement Customer Data Table with health status pills and pinned actions.
- **Milestone 3.2 (Days 3–4): Customer 360 Profile & 5-Tab Architecture**
  - Implement `CustomerView.tsx` and `CustomerHeader.tsx` with 5 KPI summary cards.
  - Implement Tab 1 (Overview: `BusinessStructure.tsx`, `ContactPersons.tsx`).
  - Implement Tab 2 (Subscription & Billing: `SubscriptionTab.tsx`, `BillingHistoryTab.tsx`).
  - Implement Tab 3 (Users: `UserManagementTab.tsx`) and Tab 4 (Tickets: `TicketsTab.tsx`).
- **Milestone 3.3 (Days 5–6): Guided Onboarding Wizard & Guarded Workflows**
  - Implement 4-step `AddCustomerModal.tsx` with real-time subdomain check.
  - Implement Guarded Suspension Modal with mandatory reason codes and notes.
  - Implement Activity Timeline and Inline Note Composer (`ActivityTab.tsx`, `NoteTab.tsx`).
  - Implement in-place Edit Profile slide-out drawer.
- **Milestone 3.4 (Day 7): Playwright E2E Testing & Final Release Verification**
  - Execute automated Playwright E2E test suites for onboarding, search, and suspension.
  - Final UAT sign-off and merge into main release branch.

### 10.2 Definition of Done (DoD) Checklist
- [x] Both primary prototype screens (`customers.html`, `customer-360.html`) fully operational in Next.js and static HTML.
- [x] Omni-search correctly matches records across company, subdomain, CICOD ID, email, and phone.
- [x] Segmented triage tabs display accurate live count badges and filter tables instantly.
- [x] Customer 360 renders all 5 KPI header cards and seamlessly navigates across all 5 tabs.
- [x] 4-step Onboarding Wizard validates subdomain availability and successfully provisions new tenants.
- [x] Guarded suspension modal strictly blocks submission if reason code is unselected or note < 10 characters.
- [x] Inline note composer successfully posts notes to the chronological activity timeline.
- [x] Zero TypeScript compilation errors with strict types across all customer management components.
- [x] WCAG 2.1 AA accessibility contrast standards verified on all health badges and triage pills.

---

## 11. Architectural Risks, Dependencies & Mitigations

| Risk Description | Severity | Impact Description | Mitigation Strategy |
|---|:---:|---|---|
| **Subdomain Registry Race Conditions** | High | Two operators provisioning identical subdomains simultaneously could cause collisions. | Enforce database-level unique constraints and atomic transaction locking on tenant creation. |
| **Large Transaction Ledger Rendering** | Medium | Merchants with 500+ invoice transactions could cause DOM lag on Billing Tab. | Implement segmented pagination / windowed rendering on `BillingHistoryTab.tsx`. |
| **Concurrent Note Posting Overwrites** | Medium | Multiple support agents posting notes at the same time could cause sync issues. | Append-only database architecture with unique UUIDv4 record keys and optimistic client updates. |
| **PII Data Exposure in Export** | High | Exporting customer directory without masking could leak sensitive merchant contact data. | Restrict customer list CSV export privileges strictly to Super Administrators with audit trail logging. |

---

## 12. Open Questions & Architectural Decisions

1. **Question:** Should customer notes be editable or deletable after submission?
   - **Decision:** No. Customer notes form part of the legal and operational audit trail. Notes are strictly append-only and immutable. If an operator makes an error, they must post a clarifying follow-up note.
2. **Question:** Why require both a reason code AND a minimum 10-character explanation for suspensions?
   - **Decision:** Reason codes enable structured reporting and analytics, while free-text notes provide essential context for customer support agents handling incoming merchant inquiries.
3. **Question:** How should the onboarding wizard handle company logo uploads?
   - **Decision:** Optional in initial onboarding to minimize friction; logos can be uploaded immediately post-provisioning via the Edit Profile drawer.
4. **Question:** Why use omni-search instead of individual column filters?
   - **Decision:** User observation showed operators frequently receive partial information (e.g. only a phone number or only a domain). Omni-search eliminates the cognitive friction of dropdown switching.
5. **Question:** How are license seat quotas enforced?
   - **Decision:** Soft warnings are displayed when seats reach 100% capacity; provisioning beyond capacity triggers an administrative prompt to upgrade commercial plan tier.

---

## 13. Comprehensive Test Cases & QA Validation Matrix

### 13.1 Test Case Execution Matrix

| Test ID | Category | Severity | Persona | Test Scenario Title | Expected Verification Outcome |
|---|---|:---:|---|---|---|
| **TC-3.1** | Functional | **Critical** | Customer Success | Omni-Search Multi-Field Lookup | Searching by phone number '+2348012345678' filters directory to matching merchant record in < 150ms without dropdown selection. |
| **TC-3.2** | Functional | **High** | Support Lead | Segmented Triage Filter Navigation | Clicking 'Renewal Overdue' tab filters table to only overdue accounts and updates URL query to '?segment=overdue'. |
| **TC-3.3** | Functional | **Critical** | Onboarding Agent | 4-Step Onboarding with Subdomain Check | Entering available subdomain displays green checkmark; completing wizard provisions tenant and routes to Customer 360. |
| **TC-3.4** | Validation | **High** | Onboarding Agent | Duplicate Subdomain Collision Handling | Entering already registered subdomain displays inline error; blocks advancing to Step 2. |
| **TC-3.5** | Functional | **Critical** | Support Lead | Customer 360 5-Tab Navigation | Clicking through Overview, Billing, Users, Tickets, and Notes renders all corresponding views without page reloads. |
| **TC-3.6** | Functional | **High** | Billing Specialist | Subscription & Billing Invoice PDF Access | Invoices table renders authenticated status pills and clicking PDF download opens receipt document. |
| **TC-3.7** | Security / Guard | **Critical** | Supervisor | Guarded Tenant Suspension Workflow | Selecting reason code and writing 10+ character note enables confirmation; confirms suspension; badge updates to 'Suspended'. |
| **TC-3.8** | Validation | **High** | Supervisor | Suspension Modal Validation Guard | Attempting to suspend without reason code or with < 10 characters keeps confirmation button strictly disabled. |
| **TC-3.9** | Functional | **High** | Support Agent | Inline Note Composer & Timeline Append | Posting a note appends card to top of timeline immediately with operator avatar and timestamp; persists across page reload. |
| **TC-3.10** | Functional | **Medium** | Operations Agent | In-Place Edit Profile Drawer | Updating contact telephone in Edit Profile drawer updates header information immediately without page navigation. |
| **TC-3.11** | Visual / A11y | **High** | A11y Auditor | Health Status Badge Contrast Compliance | All 5 health status badges (Healthy, Trial, Due Soon, Overdue, Suspended) satisfy WCAG 2.1 AA (≥ 4.5:1) in light and dark modes. |
| **TC-3.12** | UX / Error | **Medium** | Support Agent | Deep-Link 404 Non-Existent Customer Recovery | Navigating to '/crm/customer-mgt/customers/99999' renders accessible empty state tile with button to return to directory. |

---

### 13.2 Detailed Step-by-Step QA Procedures

#### [TC-3.1] Omni-Search Multi-Field Lookup
- **Category:** Functional | **Severity:** Critical | **Persona:** Customer Success
- **Preconditions:** Operator signed in; on `/crm/customer-mgt/customers`.
- **Execution Steps:**
  1. Observe the default customer directory table with all records visible.
  2. In the omni-search input, type a partial phone number: `08012345678`.
  3. Observe table response after 250ms debounce.
  4. Clear the search input; type a subdomain: `crmdemo`.
  5. Clear the search input; type a CICOD ID: `23488`.
- **Pass Criteria:** In each case, the table filters accurately to the matching customer record without requiring any dropdown field selection. The search parameter reflects in the URL (`?q=...`).

---

#### [TC-3.4] Duplicate Subdomain Collision Handling
- **Category:** Validation | **Severity:** High | **Persona:** Onboarding Agent
- **Preconditions:** Subdomain `crmdemo` is actively registered to an existing merchant.
- **Execution Steps:**
  1. Click the **+ Add Customer** button on the Customer Directory.
  2. In Step 1 (Business Info), enter Company Name: `CRM Demo New`.
  3. In the Subdomain input, type: `crmdemo`.
  4. Wait 300ms for asynchronous availability check.
  5. Attempt to click the **Continue** button.
- **Pass Criteria:** System displays a red error badge stating `"crmdemo.cicod.com is already taken"`. The **Continue** button remains strictly disabled.

---

#### [TC-3.7] Guarded Tenant Suspension Workflow
- **Category:** Security / Guard | **Severity:** Critical | **Persona:** Supervisor
- **Preconditions:** Logged in with Supervisor privileges; viewing an active customer on `/crm/customer-mgt/customers/23488`.
- **Execution Steps:**
  1. Click the **⋯** (More actions) menu button in the customer profile header.
  2. Select **Suspend Customer**.
  3. Verify the destructive suspension modal appears with service impact warning.
  4. Observe that the **Confirm Suspension** button is initially disabled.
  5. In the Reason dropdown, select **Non-payment > 30 Days**.
  6. In the Explanation textarea, type fewer than 10 characters (e.g. `Late pay`). Verify button is still disabled.
  7. Complete the note: `Late payment over 45 days, 3 notices sent with zero response`.
  8. Verify the **Confirm Suspension** button is now enabled.
  9. Click **Confirm Suspension**.
- **Pass Criteria:** Modal closes; header health badge immediately updates from `Healthy` to red `Suspended`. The Activity & Notes timeline appends a new incident card: `"Tenant Suspended by [User]: Non-payment > 30 Days"`.
