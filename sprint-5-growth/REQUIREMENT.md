# Sprint 5 Implementation Requirement Document
## Growth Pipeline, Leads Kanban & Partner Management

---

## 1. Document Metadata

| Metadata Field | Specification Details |
|---|---|
| **Document Title** | Sprint 5 Implementation Requirement Document — Growth Pipeline, Leads Kanban & Partner Management |
| **Document ID** | `CICOD-CRM-PRD-SP05` |
| **Target Sprint** | Sprint 5 (Week 6 of 9) |
| **Current Version** | 1.0.0 |
| **Status** | Approved Baseline Implementation Guide |
| **Author(s)** | Prince Ekpenyong (Product Manager), Adeola Adesina (Head of Product SaaS), Lead Frontend Architect, Commercial Growth & Partnerships Team |
| **Target Platform** | Next.js 16 Enterprise CRM Cockpit (Tailwind CSS v4, Lucide Icons, TypeScript) |
| **Primary Code Artifacts** | `src/app/crm/growth/leads/page.tsx`, `src/app/crm/growth/components/LeadsView.tsx`, `NewLeadDrawer.tsx`, `stages.tsx`, `src/app/crm/growth/leads/[id]/page.tsx`, `src/app/crm/growth/components/LeadView.tsx`, `src/app/crm/growth/partners/page.tsx`, `src/app/crm/growth/components/PartnersView.tsx`, `partnerActions.tsx`, `src/app/crm/growth/partners/[id]/page.tsx`, `src/app/crm/growth/components/PartnerView.tsx`, `src/app/crm/growth/commission/page.tsx`, `src/app/crm/growth/components/CommissionView.tsx` |
| **Deliverable Prototype Screens** | `sprint-5-growth/leads.html` (`/crm/growth/leads`), `sprint-5-growth/lead.html` (`/crm/growth/leads/[id]`), `sprint-5-growth/partners.html` (`/crm/growth/partners`), `sprint-5-growth/partner.html` (`/crm/growth/partners/[id]`), `sprint-5-growth/commission-plans.html` (`/crm/growth/commission`) |
| **Date** | October 15, 2026 |

---

## 2. Executive Summary

### 2.1 The Legacy Architectural Problem
In the legacy CRM system (`internal.cicod.com/crm`), pipeline execution and partner reseller operations were severely disconnected from daily operations:
1. **Disconnected Sales & Provisioning:** When a commercial lead closed, sales agents were forced to manually copy and re-type prospect data, contacts, and email addresses into separate customer onboarding screens, resulting in severe data entry errors and delayed merchant go-lives.
2. **Static, Table-Only Pipeline:** Leads were constrained to a dense, unengaging data table with zero visual deal velocity or Kanban drag-and-drop to track stage progression.
3. **Invisible Follow-Up Queues:** Sales reps had no automated alerts or triage queues for leads with overdue follow-ups, causing over 40% of inbound commercial leads to go stale.
4. **Undocumented Deal Losses:** Marking a lead as lost required zero documentation. Management had no structured reason codes (e.g. Price, Competitor, Feature Gap, Budget Freeze) to analyze win/loss ratios.
5. **Fragmented Partner Operations:** Accredited partner resellers (Independent Commercial Entities / ICEs) were managed across disjointed spreadsheets. There was no single platform to verify corporate registration documents, track referred customer MRR, or credit partner commissions.
6. **Brittle Commission Calculations:** Partner commission rules were hardcoded in database scripts without transparent worked examples, causing persistent commission disputes and partner attrition.

### 2.2 The Sprint 5 Modern Solution
Sprint 5 delivers a modern, high-velocity growth engine:
- **Dual-Layout Growth Pipeline (`/crm/growth/leads`):** Provides seamless toggle switching between a dense Data Table and an interactive 5-stage **Kanban Board** (New, Qualified, Demo, Proposal, Won / Lost) with optimistic drag-and-drop state transitions and real-time stage value calculations.
- **Quick-Create Lead Slide-Out Drawer (`NewLeadDrawer.tsx`):** Streamlined drawer capturing Business Name, Contact Person, Work Email, Phone (+234 format), Lead Source (Marketing Channels), Desired Product Tier, Estimated MRR Value, and Next Action Date.
- **1-Click "Convert to Customer" Provisioning:** Bridges the gap between sales and operations by pre-populating the 4-step Customer Onboarding Wizard directly from the lead record with company name, subdomain suggestions, and contact info.
- **Structured "Mark as Lost" Modal:** Enforces mandatory structured loss reason selection (Price, Competitor, Feature Gap, Budget Frozen, Timing) with explanatory operational notes.
- **Accredited Partner Directory (`/crm/growth/partners`):** Comprehensive directory managing commercial partners with verification status badges (`Pending Verification`, `Accredited`, `Suspended`), referred merchant counts, and aggregate monthly revenue metrics.
- **Commission Configuration Studio (`/crm/growth/commission`):** Visual commission rule builder with live dynamic worked examples (e.g. "10% recurring MRR = ₦15,000/mo payout on ₦150,000 merchant account").

---

## 3. Scope Boundaries

### 3.1 In-Scope Deliverables
- **Growth Pipeline Workspace (`/crm/growth/leads`):** Dual-view toggle (Table / Board), 5-stage Kanban board with drag-and-drop, segment filter pills (All Open, Unassigned, My Leads, Follow-up Due, Won, Lost), and omni-search.
- **Quick-Create Lead Drawer (`NewLeadDrawer.tsx`):** In-place lead creation with marketing source attribution, product interest selection, and next follow-up scheduling.
- **Dedicated Lead Detail Profile (`/crm/growth/leads/[id]`):** Header summary, interactive visual stage tracker, interaction activity composer (call, note, meeting), and 1-click **Convert to Customer** workflow.
- **Partner Management Hub (`/crm/growth/partners` & `/crm/growth/partners/[id]`):**
  - Partner directory with verification status badges.
  - Partner Onboarding & Accreditation queue with document upload checks.
  - Partner detail view tracking active referred merchants, custom referral links, and historical commission payouts.
- **Commission Configuration Studio (`/crm/growth/commission`):** Commission plan builder (percentage recurring MRR vs one-time bounty) with interactive worked calculation simulator.

### 3.2 Out-of-Scope Deliverables
- Automated outbound telephony autodialer (handled via standard telecommunication integrations).
- External merchant-facing reseller portal (governed by separate external partner portal).
- Automated direct interbank wire payouts for commissions (scheduled for future ERP integration).

---

## 4. Comprehensive User Flows

### 4.1 Primary Operational Workflows

#### Flow 1: Sales Specialist Managing Leads via Drag-and-Drop Kanban Board
```mermaid
flowchart TD
    A["Operator Opens /crm/growth/leads"] --> B["Toggles Layout to 'Board' View"]
    B --> C["Kanban Renders 5 Columns: New, Qualified, Demo, Proposal, Won"]
    C --> D["Operator Drags 'Alpha Logistics' from 'Qualified' to 'Demo'"]
    D --> E["Optimistic Drag Updates UI Immediately -> Toast Confirms Move"]
    E --> F["Activity Log Records: 'Stage changed to Demo by [User]'"]
    F --> G["Column Total Header Re-evaluates Pipeline Value in Real Time"]
```

#### Flow 2: 1-Click Converting a Won Lead to a Provisioned Customer
```mermaid
flowchart TD
    A["Operator Opens Lead Detail (/crm/growth/leads/L-1001)"] --> B["Lead is in 'Proposal' Stage -> Operator Clicks 'Convert to Customer'"]
    B --> C["AddCustomerModal Opens Pre-Populated with Lead Data"]
    C --> D["Company Name, Sector, Contact Name, Email, +234 Phone Auto-Filled"]
    D --> E["Subdomain Suggestion Evaluated: 'alphalogistics.cicod.com'"]
    E --> F["Operator Selects Plan 'Commerce Scale' -> Clicks 'Create Customer'"]
    F --> G["Lead Automatically Marks as 'Won'"]
    G --> H["Redirects to Newly Provisioned Customer 360 Workspace"]
```

#### Flow 3: Partner Reseller Accreditation & Commission Rate Assignment
```mermaid
flowchart TD
    A["Partnership Manager Opens /crm/growth/partners"] --> B["Filters Status to 'Pending Verification'"]
    C["Clicks Partner: 'FinTech Resellers Ltd'"] --> D["Reviews Corporate Registration & Tax TIN Documents"]
    D --> E["Clicks 'Accredit Partner' Action Button"]
    E --> F["Assigns Commission Plan: 'Standard Tier (10% Recurring MRR)'"]
    F --> G["Status Updates to 'Accredited' -> Generates Unique Referral Code: 'FINTECH-2026'"]
```

### 4.2 Alternate & Exception Flows
- **Exception Flow 1 (Subdomain Collision During Conversion):** When converting a lead to a customer, if the auto-suggested subdomain is already registered, the wizard marks the field in red, prompts for a custom prefix/suffix, and blocks provisioning until unique.
- **Exception Flow 2 (Marking Lead as Lost Without Reason):** If a sales rep clicks *Mark as lost* but does not select a reason from the dropdown, the confirmation button remains disabled.
- **Exception Flow 3 (Partner Verification Rejection):** If a partner's uploaded documentation is invalid, the manager selects *Reject Accreditation*, types an audit explanation note, and the partner status transitions to *Rejected*.

---

## 5. Statement of Functional Requirements (FRs)

| ID | Module / Feature | Statement of Functional Requirement | MoSCoW | System Component |
|---|---|---|:---:|:---:|
| **FR-5.1** | Dual-Layout Pipeline | The system must provide a toggleable Growth Pipeline (`/crm/growth/leads`) supporting both a dense Data Table and a 5-stage visual Kanban Board (New, Qualified, Demo, Proposal, Won / Lost). | Must Have | `LeadsView.tsx` |
| **FR-5.2** | Kanban Drag-and-Drop | The Kanban board must support fluid drag-and-drop stage updates with optimistic UI updates and instant toast feedback. | Must Have | `LeadsView.tsx` / `stages.tsx` |
| **FR-5.3** | Pipeline Segment Pills | The pipeline filter bar must render real-time opportunity counters across segments: All Open, Unassigned, My Leads, Follow-up Due, Won, and Lost. | Must Have | `LeadsView.tsx` |
| **FR-5.4** | Quick-Create Lead Drawer | The system must provide a slide-out drawer capturing Business Name, Contact Person, Work Email, Phone (+234 format), Lead Source, Desired Tier, Estimated Value, and Next Action Date. | Must Have | `NewLeadDrawer.tsx` |
| **FR-5.5** | Lead Detail Profile | The system must provide a dedicated Lead Detail route (`/crm/growth/leads/[id]`) displaying complete prospect details, interaction timeline, and interactive stage progression controls. | Must Have | `LeadView.tsx` |
| **FR-5.6** | 1-Click Customer Conversion | Qualified and Proposal leads must present a prominent 1-click 'Convert to Customer' CTA that pre-populates the Onboarding Wizard with Company Name, Subdomain suggestion, and Contact details. | Must Have | `LeadView.tsx` |
| **FR-5.7** | Structured Lost Reason Modal | The system must enforce a structured 'Mark as Lost' modal requiring a mandatory loss reason selection (Price, Competitor, Feature Gap, Budget Freeze) and explanation note before closing a lead. | Must Have | `stages.tsx` |
| **FR-5.8** | Lead Activity Composer | The Lead Detail profile must provide an inline interaction composer supporting Note, Call, and Meeting entries with chronological activity appending. | Must Have | `LeadView.tsx` |
| **FR-5.9** | Follow-Up Due Indicators | The system must highlight leads with overdue next follow-up dates using prominent amber/red warning badges across both Table and Kanban layouts. | Must Have | `LeadsView.tsx` |
| **FR-5.10** | Accredited Partner Directory | The system must provide an Accredited Partner Directory (`/crm/growth/partners`) tracking partner name, corporate type (ICE / Reseller), verification status, referred merchants, and active MRR. | Must Have | `PartnersView.tsx` |
| **FR-5.11** | Partner Verification Queue | The system must provide a partner accreditation workflow allowing managers to verify corporate registration documents, tax TIN, and bank settlement details. | Must Have | `partnerActions.tsx` |
| **FR-5.12** | Dedicated Partner Detail | The system must provide a dedicated Partner Detail route (`/crm/growth/partners/[id]`) tracking active referred merchants, custom referral links, and historical commission payouts. | Must Have | `PartnerView.tsx` |
| **FR-5.13** | Commission Configuration Studio | The system must provide a Commission Configuration Studio (`/crm/growth/commission`) defining multi-tier partner commission structures (e.g. 10% recurring MRR, one-off bounty). | Must Have | `CommissionView.tsx` |
| **FR-5.14** | Dynamic Calculation Simulator | The Commission Studio must render an interactive worked calculation simulator showing exact merchant subscription scenarios and resulting partner payouts. | Should Have | `CommissionView.tsx` |
| **FR-5.15** | Marketing Source Attribution | The system must attribute each lead to a designated Marketing Channel (Website, Referral, Event, Cold Outreach) for ROI analysis. | Must Have | `NewLeadDrawer.tsx` |
| **FR-5.16** | Reopen Opportunity Workflow | The system must allow reopening closed/lost opportunities, returning them to the active pipeline with full historical audit preservation. | Must Have | `LeadView.tsx` |

---

## 6. Statement of Non-Functional Requirements (NFRs)

| ID | Category | Target Attribute | Success Metric & Engineering Criteria |
|---|---|---|---|
| **NFR-5.1** | Performance & Latency | Kanban Drag Latency | Dragging a lead card between Kanban columns must execute with 60fps smoothness and < 50ms state update latency. |
| **NFR-5.2** | Performance & Latency | Conversion Pre-population | Clicking 'Convert to Customer' must open the Onboarding Wizard fully pre-populated in < 80 milliseconds. |
| **NFR-5.3** | Performance & Latency | Pipeline Search & Filter | Filtering 5,000+ leads by source, owner, or query must complete in < 60 milliseconds with debounced input. |
| **NFR-5.4** | Security & Compliance | Partner TIN Protection | Partner tax identification numbers (TIN) and corporate bank accounts must be encrypted at rest and masked in standard views. |
| **NFR-5.5** | Security & Compliance | RBAC Lead Access | Sales representatives must be restricted to their assigned leads unless granted Commercial Manager privileges. |
| **NFR-5.6** | Security & Compliance | Immutable Conversion Audit | Lead conversion to customer must permanently record Lead ID, Merchant CICOD ID, Actor ID, and timestamp in the audit trail. |
| **NFR-5.7** | Reliability & Availability | Optimistic Drag Rollback | If an asynchronous Kanban stage update fails due to network dropouts, the card must snap back to its original column with an error toast. |
| **NFR-5.8** | Reliability & Availability | Conversion Atomic Lock | Submitting a customer conversion must execute as an atomic transaction, preventing orphan customer records if provisioning halts. |
| **NFR-5.9** | Usability & Accessibility | WCAG 2.1 AA Stage Colors | Pipeline stage badges (New, Qualified, Demo, Proposal, Won, Lost) must satisfy minimum 4.5:1 contrast in both light and dark themes. |
| **NFR-5.10** | Usability & Accessibility | Keyboard Navigation | Operators must be able to navigate Kanban cards using arrow keys and trigger stage changes via accessible dropdown menus. |

---

## 7. Detailed User Stories & Sprint Tasks

### User Story 5.1: Dual-Layout Growth Pipeline & Kanban Board
> **As a** Sales Director,  
> **I want** to toggle between a dense data table and an interactive Kanban board by stage,  
> **So that** my team can visually track deal progression and identify pipeline bottlenecks.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Dragging a lead card to a new pipeline stage
  Given an operator is on the Growth Pipeline in 'board' layout
  When the operator drags 'Zeta Logistics' from 'Qualified' to 'Demo'
  Then the card drops into the 'Demo' column immediately
  And the Demo column total value increases by the lead's estimated value
  And a toast notification confirms: 'Zeta Logistics moved to Demo'
```

#### Sprint Engineering Tasks
- [x] `s5-101` (FRONTEND · L): **Build LeadsView component (`LeadsView.tsx` & `stages.tsx`)** — Dual layout (Table/Board), stage headers, and drag-and-drop handler.
- [x] `s5-102` (FRONTEND · M): **Implement optimistic Kanban drag-and-drop engine** — HTML5 Drag and Drop with instant state update and rollback.
- [x] `s5-103` (FRONTEND · S): **Implement pipeline segment filter pills** — All Open, Unassigned, My Leads, Follow-up Due, Won, Lost.

---

### User Story 5.2: Quick-Create Lead Drawer
> **As a** Sales Representative,  
> **I want** a quick slide-out drawer to log inbound leads with contact and marketing source info,  
> **So that** I can capture prospective opportunities in under 60 seconds without leaving my current view.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Creating a new sales lead from the drawer
  Given an operator clicks '+ New Lead' on the Growth Pipeline
  When the operator enters Company: 'Apex Health', Contact: 'Dr. Ayo', Phone: '+2348011122233', Source: 'Website'
  And clicks 'Save Lead'
  Then the drawer closes and 'Apex Health' appears at the top of the 'New' pipeline column
  And a toast confirms: 'Lead Apex Health created'
```

#### Sprint Engineering Tasks
- [x] `s5-104` (FRONTEND · M): **Build NewLeadDrawer component (`NewLeadDrawer.tsx`)** — Form inputs, marketing channel selector, phone validation.
- [x] `s5-105` (FRONTEND · S): **Implement lead source attribution mapping** — Link leads to active Marketing Channels.

---

### User Story 5.3: 1-Click Lead-to-Customer Conversion
> **As an** Account Executive,  
> **I want** a 1-click 'Convert to Customer' button on qualified leads,  
> **So that** prospective customer data seamlessly flows into provisioning without manual re-entry.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Converting a closed-won lead to an active tenant
  Given an operator is on the Lead Detail route for 'Apex Health'
  When the operator clicks 'Convert to Customer'
  Then the Onboarding Wizard opens pre-filled with company name, sector, contact, and phone
  And completing the wizard automatically marks the lead as 'Won'
  And navigates to the new Customer 360 profile
```

#### Sprint Engineering Tasks
- [x] `s5-106` (FRONTEND · L): **Build LeadView component (`LeadView.tsx`)** — Header KPIs, visual stage bar, interaction composer.
- [x] `s5-107` (FRONTEND · M): **Integrate Lead-to-Onboarding pre-population bridge** — Pass lead metadata into `AddCustomerModal.tsx`.

---

### User Story 5.4: Structured Lost Deal Analysis
> **As a** Head of Sales,  
> **I want** mandatory loss reason codes whenever a lead is marked as lost,  
> **So that** our product and pricing teams can analyze why deals are lost and adapt strategy.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Marking a lead as lost with mandatory justification
  Given an operator clicks 'Mark as Lost' on a lead
  When the confirmation modal opens
  Then selecting a structured reason (e.g. 'Price too high') and entering notes enables 'Mark as lost'
  And confirming moves the lead to the 'Lost' view and logs the loss reason to the timeline
```

#### Sprint Engineering Tasks
- [x] `s5-108` (FRONTEND · M): **Build Structured Loss Modal in `stages.tsx`** — Standardized loss reason dropdown, notes, confirmation logic.

---

### User Story 5.5: Accredited Partner Management & Commission Configuration
> **As a** Partnerships Director,  
> **I want** a partner directory with verification queues and a commission plan studio,  
> **So that** reseller partners are accredited securely and commission structures are simulated transparently.

#### Acceptance Criteria (Gherkin Format)
```gherkin
Scenario: Accrediting a partner and assigning commission structure
  Given an unverified partner 'FinTech Resellers'
  When the partnerships manager reviews documents and clicks 'Accredit Partner'
  And assigns the '10% Recurring MRR' commission plan
  Then the partner status updates to 'Accredited'
  And the Commission Studio simulator shows accurate payout calculations
```

#### Sprint Engineering Tasks
- [x] `s5-109` (FRONTEND · L): **Build PartnersView & PartnerView components (`PartnersView.tsx`, `PartnerView.tsx`)** — Partner directory, accreditation badge, referrals.
- [x] `s5-110` (FRONTEND · M): **Build CommissionView component (`CommissionView.tsx`)** — Multi-tier plan builder with worked calculation examples.
- [x] `s5-111` (FRONTEND · S): **Build partner accreditation action workflows in `partnerActions.tsx`** — Document approval, status transitions.

---

## 8. Edge Cases & Defensive Error Handling

| Edge Case Scenario | Impact / Operational Risk | Defensive Handling & Error Strategy |
|---|---|---|
| **Subdomain Collision During Conversion** | Tenant provisioning fails on final step due to duplicate subdomain. | Onboarding wizard runs debounced availability check; suggests clean alternative (e.g. `apexhealth-ng`) and blocks submit until unique. |
| **Invalid Stage Drag Transition** | Dragging a lead directly from 'New' to 'Won' skips mandatory qualification. | System displays confirmation warning: `"Convert to Customer directly?"` and opens the onboarding wizard instead of silent move. |
| **Converting Lead with Incomplete Contact Data** | Onboarding fails with missing email or phone foreign key errors. | Wizard pre-flight validates contact fields; prompts operator to input missing email/phone before advancing to Plan step. |
| **Duplicate Partner Corporate TIN / Reg Number** | Duplicate reseller accounts created, causing conflicting commission attribution. | Partner onboarding checks TIN against active directory; displays inline error: `"Partner with TIN already exists: [Company]"`. |
| **Negative or Exorbitant Commission Rate** | Arithmetic errors result in company paying > 100% of revenue in commissions. | Input fields enforce range constraints (`0.5% ≤ rate ≤ 50%`); displays warning badge if rate exceeds 25%. |
| **Deleting Partner with Active Merchant Referrals** | Merchants lose partner attribution; audit logs broken. | System checks `activeReferrals > 0`; strictly blocks deletion and enforces deactivation instead. |
| **Network Failure During Kanban Drag** | Card appears moved in UI but database remains in old stage. | Optimistic drag handler catches mutation failure; snaps card back to source column and shows error toast. |

---

## 9. Key Performance Indicators (KPIs)

| Key Performance Indicator | Legacy Baseline | Sprint 5 Target Benchmark | Measurement Methodology |
|---|---|---|---|
| **Lead-to-Customer Conversion Velocity** | 18 minutes (manual re-entry) | < 90 seconds (1-click conversion) | Telemetry timing from 'Convert to Customer' click to tenant creation. |
| **Lead Follow-Up Compliance** | 52% of leads followed up on time | ≥ 94% on-time follow-ups | Percentage of leads contacted on or before `nextFollowUp` date. |
| **Lost Deal Reason Documentation** | 14% documented loss reasons | 100% documented loss reasons | Proportion of closed-lost leads with structured reasonCode recorded. |
| **Partner Accreditation Turnaround** | 5 business days | < 4 hours | Time from partner document submission to accreditation approval. |
| **Kanban Pipeline Rendering Speed** | N/A (legacy was table only) | 60fps drag-and-drop animation | Chrome UX performance audit tracking DOM frame times during card dragging. |

---

## 10. Release Plan, Milestones & Definition of Done

### 10.1 Phased Delivery Milestones
- **Milestone 5.1 (Days 1–2): Growth Pipeline & Kanban Board Infrastructure**
  - Implement `LeadsView.tsx` supporting Table and Board layouts.
  - Implement 5-stage Kanban board with optimistic drag-and-drop in `stages.tsx`.
  - Implement Quick-Create Lead Drawer (`NewLeadDrawer.tsx`).
- **Milestone 5.2 (Days 3–4): Lead Detail Profile & 1-Click Conversion Bridge**
  - Implement `LeadView.tsx` with visual stage progression and activity composer.
  - Implement 1-click 'Convert to Customer' bridge pre-populating `AddCustomerModal.tsx`.
  - Implement structured 'Mark as Lost' modal with mandatory reason codes.
- **Milestone 5.3 (Days 5–6): Partner Management Hub & Commission Studio**
  - Implement `PartnersView.tsx` and `PartnerView.tsx` with accreditation workflows.
  - Implement `CommissionView.tsx` with interactive worked calculation simulator.
  - Implement partner action modals in `partnerActions.tsx`.
- **Milestone 5.4 (Day 7): Playwright E2E Testing & Final Release Verification**
  - Execute automated Playwright E2E tests for Kanban dragging, lead conversion, and partner workflows.
  - Final UAT sign-off and merge into main release branch.

### 10.2 Definition of Done (DoD) Checklist
- [x] All 5 prototype screens (`leads.html`, `lead.html`, `partners.html`, `partner.html`, `commission-plans.html`) fully operational in Next.js and static HTML.
- [x] Kanban board supports fluid drag-and-drop with optimistic UI updates and column total calculations.
- [x] Quick-create lead drawer validates E.164 phone numbers and captures marketing sources.
- [x] 1-click 'Convert to Customer' successfully pre-populates onboarding wizard and creates tenants.
- [x] Marking a lead as lost strictly requires a structured reason code and explanation.
- [x] Partner directory correctly tracks accreditation status and active referred customer MRR.
- [x] Commission studio simulates multi-tier partner payout models accurately.
- [x] Zero TypeScript compilation errors with strict types across all growth components.
- [x] WCAG 2.1 AA accessibility contrast standards verified on all pipeline cards and stage pills.

---

## 11. Architectural Risks, Dependencies & Mitigations

| Risk Description | Severity | Impact Description | Mitigation Strategy |
|---|:---:|---|---|
| **High Kanban DOM Node Count** | Medium | Pipelines with 500+ open leads could cause drag lag on low-end laptops. | Implement virtualized card rendering within each Kanban column and cap open view to 50 cards per column. |
| **Partner Referral Attribution Disputes** | High | Two partners claiming the same converted customer lead. | Enforce 'First Cookie / Registered Link' attribution model with immutable lead creation source logging. |
| **Optimistic State Desynchronization** | Medium | Concurrent drag events could result in conflicting stage updates. | Database atomic update with optimistic locking; rollback card position on mutation failure. |
| **Sales PII Data Leakage** | High | Unauthorized staff viewing high-value prospect contact numbers. | Enforce RBAC lead ownership visibility rules; mask prospect phone numbers for unauthorized viewer roles. |

---

## 12. Open Questions & Architectural Decisions

1. **Question:** Why standardize on a 5-stage pipeline (New, Qualified, Demo, Proposal, Won/Lost)?
   - **Decision:** Aligns with enterprise B2B SaaS sales cycles for CICOD software suites. Standardizing stages prevents pipeline fragmentation and enables reliable revenue forecasting.
2. **Question:** Why mandate structured reason codes when closing a deal as lost?
   - **Decision:** Free-text explanations cannot be aggregated for executive reporting. Standardized reason codes allow product managers to see that e.g. 40% of lost deals cite "Feature Gap: Offline POS".
3. **Question:** Can a converted lead be edited after becoming an active customer?
   - **Decision:** No. Once converted, the lead record is locked as 'Won' for historical audit integrity. All subsequent merchant edits occur directly in Customer 360.
4. **Question:** How are partner referral links structured?
   - **Decision:** Unique partner code parameter appended to domain (e.g. `cicod.com/signup?ref=FINTECH-2026`), stored in merchant onboarding metadata.
5. **Question:** Why allow both recurring percentage and one-off commission models?
   - **Decision:** Independent Commercial Entities (ICEs) prefer monthly recurring annuities (e.g. 10% MRR), whereas affiliate referral brokers prefer upfront one-time bounties.

---

## 13. Comprehensive Test Cases & QA Validation Matrix

### 13.1 Test Case Execution Matrix

| Test ID | Category | Severity | Persona | Test Scenario Title | Expected Verification Outcome |
|---|---|:---:|---|---|---|
| **TC-5.1** | Functional | **Critical** | Sales Rep | Kanban Drag-and-Drop Stage Update | Dragging lead card from 'Qualified' to 'Demo' drops smoothly into new column; toast confirms; column totals update. |
| **TC-5.2** | Functional | **High** | Sales Rep | Quick-Create Lead Drawer Capture | Clicking '+ New Lead', filling company, contact, phone, and source saves lead; card appears at top of 'New' column. |
| **TC-5.3** | Functional | **Critical** | Account Executive | 1-Click Lead-to-Customer Conversion | Clicking 'Convert to Customer' opens Onboarding Wizard pre-filled; completing wizard creates tenant; marks lead 'Won'. |
| **TC-5.4** | Validation | **High** | Account Executive | Conversion Subdomain Collision Guard | If lead company name generates existing subdomain, wizard flags error and prompts for custom prefix before submit. |
| **TC-5.5** | Security / Guard | **High** | Sales Manager | Structured Loss Reason Enforcement | Attempting to mark a lead as lost without selecting a structured reason keeps confirmation button strictly disabled. |
| **TC-5.6** | Functional | **High** | Sales Rep | Follow-Up Due Queue Triage | Clicking 'Follow-up Due' segment tab filters pipeline to only leads where `nextFollowUp` is today or in the past. |
| **TC-5.7** | Functional | **Critical** | Partnerships Lead | Partner Reseller Accreditation | Reviewing pending partner and clicking 'Accredit Partner' updates status to 'Accredited' and assigns commission plan. |
| **TC-5.8** | Validation | **High** | Partnerships Lead | Duplicate Partner TIN Rejection | Submitting partner registration with already-registered corporate TIN triggers instant validation rejection. |
| **TC-5.9** | Functional | **High** | Commercial Lead | Commission Studio Dynamic Simulator | Adjusting commission slider to 15% updates worked scenario payout calculation immediately across all sample tiers. |
| **TC-5.10** | Functional | **Medium** | Sales Rep | Reopen Lost Opportunity | Clicking 'Reopen Lead' on a lost deal restores opportunity to 'Qualified' stage with timeline notation. |
| **TC-5.11** | Visual / A11y | **Medium** | A11y Auditor | Pipeline Stage Pill Contrast Compliance | All stage badges (New, Qualified, Demo, Proposal, Won, Lost) satisfy WCAG 2.1 AA (≥ 4.5:1) in light and dark themes. |
| **TC-5.12** | UX / Error | **Medium** | Sales Rep | Optimistic Drag Rollback on Network Failure | Simulating network offline during card drag snaps card back to source column and displays error notification. |

---

### 13.2 Detailed Step-by-Step QA Procedures

#### [TC-5.1] Kanban Drag-and-Drop Stage Update
- **Category:** Functional | **Severity:** Critical | **Persona:** Sales Rep
- **Preconditions:** Operator signed in; on `/crm/growth/leads` with layout set to **board**.
- **Execution Steps:**
  1. Locate lead card `Zeta Logistics` in the **Qualified** column.
  2. Click and hold the card handle; drag it horizontally over the **Demo** column.
  3. Verify the drop target highlight activates in the Demo column.
  4. Release the mouse button to drop the card.
  5. Observe column header totals.
- **Pass Criteria:** Card drops into the Demo column immediately without flicker. A green toast notification confirms: `"Zeta Logistics moved to Demo"`. The Demo column header aggregate value increases by the lead's estimated value.

---

#### [TC-5.3] 1-Click Lead-to-Customer Conversion
- **Category:** Functional | **Severity:** Critical | **Persona:** Account Executive
- **Preconditions:** Lead exists in **Proposal** stage with company name and contact details.
- **Execution Steps:**
  1. Navigate to the Lead Detail profile for `Apex Health` (`/crm/growth/leads/L-1001`).
  2. Click the prominent **Convert to customer** button in the stage card.
  3. Verify the AddCustomerModal opens automatically.
  4. Verify Company Name (`Apex Health`), Sector, Contact Name (`Dr. Ayo`), and Phone (`+2348011122233`) are pre-populated.
  5. Select commercial plan: `Commerce Scale`. Click **Create Customer**.
- **Pass Criteria:** Onboarding wizard completes; toast confirms tenant creation. The original lead status marks as `Won` with a link to the new customer record. Application redirects directly to the new Customer 360 profile.

---

#### [TC-5.7] Partner Reseller Accreditation Workflow
- **Category:** Functional | **Severity:** Critical | **Persona:** Partnerships Lead
- **Preconditions:** Partner exists in `Pending Verification` status (e.g. `FinTech Resellers`).
- **Execution Steps:**
  1. Navigate to `/crm/growth/partners`.
  2. Filter list by Status: **Pending Verification**.
  3. Click on `FinTech Resellers` to open the partner profile.
  4. Review uploaded corporate registration certificate and Tax TIN.
  5. Click the **Accredit Partner** button.
  6. In the modal, select Commission Plan: `10% Recurring MRR`.
  7. Click **Confirm Accreditation**.
- **Pass Criteria:** Partner status updates immediately from `Pending Verification` to green `Accredited` badge. A unique referral code is generated (e.g. `FINTECH-2026`). The audit trail records the accreditation timestamp and approving user ID.
