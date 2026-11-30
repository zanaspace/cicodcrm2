# Sprint 6 Implementation Requirement Document
## Messaging, Trigger Engine, Campaigns & Contact Groups

---

## 1. Document Metadata

| Metadata Field | Specification Details |
|---|---|
| **Document Title** | Sprint 6 Implementation Requirement Document — Messaging, Trigger Engine, Campaigns & Contact Groups |
| **Document ID** | `CICOD-CRM-PRD-SP06` |
| **Target Sprint** | Sprint 6 (Week 7 of 9) |
| **Current Version** | 1.0.0 |
| **Status** | Approved Baseline Implementation Guide |
| **Author(s)** | Prince Ekpenyong (Product Manager), Adeola Adesina (Head of Product SaaS), Lead Frontend Architect, Core Messaging & Communications Team |
| **Target Platform** | Next.js 16 Enterprise CRM Cockpit (Tailwind CSS v4, Lucide Icons, TypeScript) |
| **Primary Code Artifacts** | `src/app/crm/growth/campaigns/page.tsx`, `src/app/crm/growth/components/CampaignsView.tsx`, `src/app/crm/growth/campaigns/[id]/page.tsx`, `src/app/crm/growth/components/CampaignEditor.tsx`, `src/app/crm/growth/messaging/page.tsx`, `src/app/crm/growth/components/TemplatesView.tsx`, `src/app/crm/growth/messaging/subscribers/page.tsx`, `src/app/crm/growth/components/SubscribersView.tsx`, `src/app/crm/manage-contact-group/page.tsx`, `src/app/crm/contact-group-type/page.tsx`, `src/app/crm/contact-group-lifecycle/page.tsx`, `src/app/crm/marketing-channel/page.tsx` |
| **Deliverable Prototype Screens** | `sprint-6-messaging/templates.html` (`/crm/growth/messaging`), `sprint-6-messaging/campaigns.html` (`/crm/growth/campaigns`), `sprint-6-messaging/campaign-editor.html` (`/crm/growth/campaigns/[id]`), `sprint-6-messaging/contact-groups.html` (`/crm/manage-contact-group`), `sprint-6-messaging/contact-group-types.html` (`/crm/contact-group-type`), `sprint-6-messaging/contact-group-lifecycle.html` (`/crm/contact-group-lifecycle`), `sprint-6-messaging/marketing-channels.html` (`/crm/marketing-channel`) |
| **Date** | October 15, 2026 |

---

## 2. Executive Summary

### 2.1 The Legacy Architectural Problem
In the legacy CICOD CRM infrastructure, customer messaging, notification triggers, and marketing broadcasts were plagued by deep architectural fragmentation:
1. **Hardcoded Transactional Email/SMS:** Notification templates (payment receipts, dunning notices, password resets) were embedded as raw strings inside backend database triggers, stored procedures, and cron scripts. Product and marketing teams could not inspect, edit, or test template copy without filing engineering tickets and redeploying backend services.
2. **Contextual Tone Mismatch in Dunning Reminders:** Because no unified governance existed, billing dunning policies frequently invoked marketing-styled messages or generic templates. Late-paying enterprise merchants received cheerful promotional greetings rather than formal overdue notices, causing confusion and reputational damage.
3. **Zero Campaign Velocity or Tracking:** Outbound marketing initiatives were dispatched as one-off blind broadcasts using external third-party mailer scripts. CRM operators had zero visibility into real-time audience reach, delivery rates, open rates, click-through rates, or bounce logs within the CRM interface.
4. **Disjointed Audience Management:** Contact lists were uploaded as isolated, unverified CSV files stored on local operator workstations. There was no central directory of reusable contact groups, no segmentation by customer lifecycle status (e.g. Active vs Suspended), and no classification types.
5. **Brittle Provider Configurations:** SMS and Email delivery gateways were configured via environment variables with zero UI monitoring of sender ID approval, API health, or gateway credit balances, resulting in sudden broadcast failures when credits were depleted.
6. **Regulatory Non-Compliance with Unsubscribes:** Opt-out and unsubscribe requests were handled manually. Operators failed to propagate unsubscribe flags across channels, risking substantial regulatory penalties under NDPR and GDPR regulations.

### 2.2 The Sprint 6 Modern Solution
Sprint 6 establishes an enterprise-grade, high-reliability communications and campaign dispatch engine:
- **Centralized Message Template Library (`/crm/growth/messaging`):** A single, governed repository of Email and SMS templates shared between automated billing dunning workflows and outbound growth campaigns. Each template is explicitly categorized (e.g. `Billing`, `Marketing`, `Transactional`, `System`).
- **Contextual Mismatch Warning Engine:** Automated static analysis detects when a live dunning policy or billing step references a template categorized under `Marketing` or non-billing. A prominent warning banner alerts operators: *"Template wording doesn't fit where it's used — used for payment reminders but written for Marketing"* with an instant 1-click editor shortcut.
- **5-Step Campaign Creation Wizard (`/crm/growth/campaigns/[id]`):** A streamlined, multi-step builder guiding marketers through: (1) Basics (name & strategic goal), (2) Audience targeting (all customers, sectors, dynamic segments, contact groups), (3) Message & template selection with live token interpolation, (4) Scheduling (immediate dispatch vs future date/time), and (5) Comprehensive review and launch.
- **Real-Time Campaign Performance Dashboard:** Real-time metrics visualization tracking Total Audience Reach, Sent Volume, Delivery Rate (%), Open Rate (%), Click Rate (%), and Bounces across full campaign lifecycles (Draft, Scheduled, Running, Completed, Cancelled).
- **Contact Group Management Hub (`/crm/manage-contact-group`):** Centralized directory of reusable audience cohorts (e.g. VIP Customers, Newsletter Subscribers, Regional Partners, Inbound Leads Q4) with contact group types, lifecycle status controls, and tenant association.
- **Marketing Channels & Gateway Hub (`/crm/marketing-channel`):** Administrative management of delivery channels (Email, SMS, Push, Social) with gateway credentials, sender ID verification, and routing rules.
- **Subscribers & Suppression Directory (`/crm/growth/messaging/subscribers`):** Opt-in/opt-out status tracking per channel, ensuring 100% automated enforcement of global suppressions and regulatory compliance.

---

## 3. Scope Boundaries

### 3.1 In-Scope Deliverables
- **Message Template Library (`/crm/growth/messaging`):**
  - Searchable template catalog with category filter badges (`Billing`, `Marketing`, `Transactional`).
  - Channel badge indicators (Email vs SMS).
  - Cross-system usage counter (number of active dunning steps and campaigns referencing the template).
  - Contextual mismatch alert banners for inappropriate template assignments.
  - Template modal editor with subject line, body tokens, and category controls.
- **Campaigns Dashboard (`/crm/growth/campaigns`):**
  - Segmented status tabs with live counts: All, Running, Scheduled, Draft, Completed, Cancelled.
  - Campaign table with audience reach, delivery progress, open rate %, click rate %, and status badges.
- **Campaign Wizard & Detail Profile (`/crm/growth/campaigns/[id]`):**
  - 5-step wizard for draft campaigns: Basics, Audience, Message, Schedule, Review & Launch.
  - Campaign results dashboard for live and completed campaigns with deliverability breakdown cards and engagement bar charts.
  - Actions: Edit Draft, Schedule Launch, Pause/Cancel Campaign, Clone Campaign.
- **Contact Groups Management (`/crm/manage-contact-group`):**
  - Reusable contact cohort directory with unique keys, descriptions, and audit timestamps.
  - Contact Group Types classification (`/crm/contact-group-type`).
  - Contact Group Lifecycle stage tracker (`/crm/contact-group-lifecycle`).
- **Marketing Channels Configuration (`/crm/marketing-channel`):**
  - Channel directory (Email, SMS, Push, Social) with status toggles, keys, and descriptions.
- **Subscribers Directory (`/crm/growth/messaging/subscribers`):**
  - Subscriber contact list with channel subscription preferences and suppression status.

### 3.2 Out-of-Scope Deliverables
- In-app interactive voice response (IVR) or outbound call center dialer.
- Generative AI marketing copywriter (scheduled for future intelligence sprint).
- Real-time chat widget SDK for merchant websites.

---

## 4. Comprehensive User Flows

### 4.1 Primary Operational Workflows

#### Flow 1: Marketing Manager Building & Launching an Outbound Email Campaign
```mermaid
flowchart TD
    A["Operator Opens /crm/growth/campaigns"] --> B["Clicks '+ New Campaign' Button"]
    B --> C["Step 1 (Basics): Enters Name 'Q4 Growth Upsell' & Selects Strategic Goal"]
    C --> D["Step 2 (Audience): Selects Cohort 'High-Growth Commerce Merchants' (1,240 Contacts)"]
    D --> E["Step 3 (Message): Selects Template 'Growth Tier Upsell Announcement'"]
    E --> F["Live Token Preview Renders with Sample Merchant Data"]
    F --> G["Step 4 (Schedule): Selects 'Send immediately upon launch'"]
    G --> H["Step 5 (Review & Launch): Reviews Audience Count, Est. Cost, and Final Layout"]
    H --> I["Clicks 'Launch Campaign Now' -> Status Transitions to 'Running'"]
    I --> J["Redirects to Campaign Results Dashboard with Real-Time Delivery Metrics"]
```

#### Flow 2: Operational Trigger Notification Lifecycle with Variable Substitution
```mermaid
flowchart TD
    A["System Event: Payment Webhook Confirmed (₦150,000)"] --> B["Trigger Engine Identifies Event: 'payment_success'"]
    B --> C["Fetches Approved Template: 'Receipt for Payment - {{invoice_no}}'"]
    C --> D["Interpolates Dynamic Tokens: {{contact_name}}, {{amount}}, {{plan_name}}"]
    D --> E["Checks Subscriber Suppression Directory: Is Merchant Opted Out of Email?"]
    E -- No --> F["Dispatches via Primary Email Gateway (SendGrid)"]
    E -- Yes --> G["Checks Fallback Channel: Is SMS Opt-in Active?"]
    G -- Yes --> H["Dispatches Compressed SMS Receipt via Termii Gateway"]
    F --> I["Webhook Returns Delivery Confirmation (200 OK)"]
    I --> J["Notification Log Records Timestamp, Provider Message ID & Delivery Status"]
```

#### Flow 3: Managing Reusable Contact Groups for Multi-Campaign Targeting
```mermaid
flowchart TD
    A["Growth Specialist Opens /crm/manage-contact-group"] --> B["Clicks '+ New Contact Group'"]
    B --> C["Modal Opens: Enters Name 'Lagos Key Accounts' & Key 'lagos_vip'"]
    C --> D["Selects Group Type: 'Key Accounts' & Assigns Lifecycle Stage 'Active'"]
    D --> E["Saves Contact Group -> Table Updates Immediately"]
    E --> F["Navigates to /crm/growth/campaigns/new"]
    F --> G["Audience Step Dropdown Now Features 'Lagos Key Accounts' as Selectable Target"]
```

### 4.2 Operational Exception Flows
- **Exception Flow 1 (Template Mismatch Detection):** Operator navigates to Message Templates. System detects Template `TMP-104` ("Summer Promo Discount") is assigned as Step 2 in a live Billing Dunning Policy. System displays an amber warning banner: *"Template wording doesn't fit where it's used. Today it says: 'Enjoy 20% off your next renewal' for a late payment notice."* Clicking **Fix wording** opens the template editor immediately with a recommendation to clone or update copy to formal billing tone.
- **Exception Flow 2 (Gateway Provider Credit Depletion):** During a bulk SMS campaign blast, provider returns HTTP 402 (Insufficient Credits). Campaign execution automatically pauses, transitions state to `Suspended (Provider Credit Exceeded)`, and triggers an urgent operational alert to the System Administrator with credit purchase instructions.
- **Exception Flow 3 (Unsubscribe Suppression Collision):** Campaign targets 5,000 merchants. 142 recipients have previously unsubscribed from promotional marketing. Pre-flight audience sizing automatically filters out suppressed recipients, displaying a clear notice: *"142 recipients excluded due to active unsubscribe preferences. Net dispatch audience: 4,858."*

---

## 5. Functional Requirements (FRs)

| Req ID | Requirement Title | MoSCoW | System Component | Technical Specification & Functional Rule |
|---|---|:---:|---|---|
| **FR-6.1** | Message Template Catalog | **Must Have** | `TemplatesView.tsx` | Provide unified table listing all message templates with name, category pill (`Billing`, `Marketing`, `Transactional`), channel icon (Email vs SMS), and usage counter. |
| **FR-6.2** | Variable Tokenizer & Live Preview | **Must Have** | `TemplatesView.tsx` | Support curly-brace tokens (`{{contact_name}}`, `{{company}}`, `{{amount}}`, `{{invoice_no}}`, `{{due_date}}`) with real-time preview panel rendering sample mock values. |
| **FR-6.3** | Mismatch Warning Analysis | **Must Have** | `TemplatesView.tsx` | Continuously cross-reference live dunning policies against template categories. If a non-billing template is linked to dunning, render warning alert banner with quick-fix button. |
| **FR-6.4** | 5-Step Campaign Creation Wizard | **Must Have** | `CampaignEditor.tsx` | Guided multi-step sequence: Step 1 (Basics), Step 2 (Audience), Step 3 (Message), Step 4 (Schedule), Step 5 (Review & Launch) with step validation guards. |
| **FR-6.5** | Dynamic Audience Sizing | **Must Have** | `CampaignEditor.tsx` | Audience step allows selecting All Customers, Sector Filters, Plan Tiers, or Reusable Contact Groups, displaying live recipient counts. |
| **FR-6.6** | Scheduling & Immediate Dispatch | **Must Have** | `CampaignEditor.tsx` | Support both immediate execution ("Send now upon launch") and future scheduling with ISO date-time picker and time-zone localization. |
| **FR-6.7** | Campaign Results Dashboard | **Must Have** | `CampaignEditor.tsx` | Render real-time deliverability cards (Sent, Delivered %, Open %, Click %, Bounces) with visual status indicators for live, completed, and cancelled campaigns. |
| **FR-6.8** | Campaign Lifecycle State Machine | **Must Have** | `CampaignsView.tsx` | Enforce valid state transitions: `Draft` -> `Scheduled` -> `Running` -> `Completed`. Allow manual `Pause` / `Cancel` from Running or Scheduled states. |
| **FR-6.9** | Contact Group Management | **Must Have** | `manage-contact-group` | Complete CRUD table managing reusable contact cohorts with name, description, alphanumeric key, created by, and audit timestamps. |
| **FR-6.10** | Contact Group Lifecycle Stages | **Should Have** | `contact-group-lifecycle` | Maintain lifecycle stages for contact groups (`Draft`, `Active`, `Archived`, `Deprecated`) ensuring archived groups cannot be selected for new campaigns. |
| **FR-6.11** | Contact Group Classification Types | **Should Have** | `contact-group-type` | Categorize groups into types (`Static Cohort`, `Dynamic Segment`, `System List`, `Partner Directory`) for governance and access filtering. |
| **FR-6.12** | Marketing Channels Directory | **Must Have** | `marketing-channel` | Manage communication channels (`Email`, `SMS`, `Push`, `Social`) with active status toggles, unique channel keys, and configuration parameters. |
| **FR-6.13** | Gateway Provider Health & Balance | **Should Have** | `marketing-channel` | Monitor upstream delivery provider status (SendGrid, Termii, Twilio) with ping health indicators and remaining SMS unit balance alerts. |
| **FR-6.14** | Subscribers & Unsubscribe Center | **Must Have** | `SubscribersView.tsx` | Central directory tracking customer subscription preferences per channel with 1-click unsubscribe suppression override and audit logs. |
| **FR-6.15** | Multi-Channel Automated Failover | **Should Have** | Trigger Engine | When critical transactional notification fails on Email (e.g. bounce or invalid address), trigger automatic failover to SMS gateway if recipient phone exists. |
| **FR-6.16** | Transactional Notification Dispatch | **Must Have** | Trigger Engine | Event-driven webhook handler processing system events (`payment_success`, `invoice_overdue`, `account_suspended`) with sub-second token interpolation. |

---

## 6. Non-Functional Requirements (NFRs)

### 6.1 Performance Benchmarks
- **High-Velocity Token Substitution:** Template token replacement engine must process at least 2,500 messages per second per worker thread with under 5ms latency overhead per message.
- **Campaign Dispatch Job Enqueue:** Enqueueing a campaign blast of 10,000 recipients must complete in under 2.0 seconds into the Redis BullMQ distribution queue.
- **Template Search & Filter Response:** Client-side template search, category filtering, and mismatch analysis must execute in under 50ms across catalogs up to 1,000 templates.

### 6.2 Security & Compliance Standards
- **Zero Suppression Leakage:** Automated suppression verification must guarantee that zero messages are dispatched to recipients on the channel opt-out or unsubscribe suppression list.
- **Token Injection Sanitization:** All dynamic user inputs injected into HTML email templates must undergo strict HTML entity encoding and sanitization to prevent Cross-Site Scripting (XSS).
- **API Key Encryption at Rest:** Upstream gateway provider credentials (SendGrid API keys, Termii Secret Keys) must be encrypted using AES-256-GCM in the database.

### 6.3 Reliability & Fault Tolerance
- **Idempotency Guarantees:** Transactional notification webhooks must support unique idempotency keys (`event_id`) to guarantee that no customer receives duplicate invoice receipts or dunning notices.
- **Exponential Backoff Retries:** Transient gateway errors (HTTP 429 Too Many Requests, HTTP 503 Service Unavailable) must trigger automated retries with exponential jitter (1s, 5s, 30s, 5m).

### 6.4 Usability & Accessibility
- **WCAG 2.1 AA Contrast Compliance:** All status badges (`Running`, `Completed`, `Draft`, `Cancelled`) and category pills must maintain a minimum contrast ratio of 4.5:1 against card backgrounds in both light and dark themes.

---

## 7. Detailed User Stories & Engineering Tasks

### US-6.1: Marketing Manager Launching Targeted Campaign
> **As a** Commercial Marketing Specialist,  
> **I want to** build and launch an email campaign using a guided 5-step wizard,  
> **So that** I can engage high-value merchants with tailored promotions without relying on engineering assistance.

```gherkin
Scenario: Successfully launching an outbound campaign
  Given I am on the Campaigns workspace (/crm/growth/campaigns)
  When I click "New Campaign"
  And I specify name "Q4 Enterprise Upsell" and select goal "Upsell / Expand MRR"
  And I select audience "VIP Customers" (count: 420)
  And I select template "Enterprise ERP Suite Introduction"
  And I choose "Send immediately upon launch"
  And I click "Launch Campaign Now" on the Review step
  Then the campaign status updates to "Running"
  And I am redirected to the Campaign Results dashboard showing 420 queued recipients
```

- **Frontend Tasks:** Implement step progression in `CampaignEditor.tsx`; bind form state across `Basics`, `Audience`, `Message`, `Schedule`, and `Review`; add live mock preview.
- **Backend Tasks:** Implement `POST /api/v1/crm/campaigns` endpoint with payload validation; calculate estimated audience count from audience criteria.

---

### US-6.2: Billing Administrator Governed Template Authoring
> **As a** Billing Operations Administrator,  
> **I want to** maintain governed message templates with automated mismatch alerts,  
> **So that** late-paying customers receive formal dunning notices rather than marketing copy.

```gherkin
Scenario: System flags marketing template attached to a dunning policy
  Given template "Summer Discount Promo" is categorized as "Marketing"
  When an operator attaches this template to "Day 7 Late Dunning Policy"
  And I navigate to the Message Templates library (/crm/growth/messaging)
  Then an amber warning alert displays at the top of the screen
  And the alert indicates that "Summer Discount Promo" is used for payment reminders but written for Marketing
  And clicking "Fix wording" opens the template editor for immediate correction
```

- **Frontend Tasks:** Implement `mismatch()` heuristic in `TemplatesView.tsx`; render alert banners; provide modal editor with category reassignment.
- **Backend Tasks:** Implement cross-table relational check between `dunning_policies.template_id` and `message_templates.category`.

---

### US-6.3: Growth Specialist Managing Reusable Contact Groups
> **As a** Growth Operations Specialist,  
> **I want to** define and organize reusable contact groups with unique keys,  
> **So that** marketing campaigns can target consistent merchant cohorts across multiple quarters.

```gherkin
Scenario: Creating a new active contact group
  Given I am on the Manage Contact Groups screen (/crm/manage-contact-group)
  When I click "+ New Contact Group"
  And I enter name "Regional Partners WA", key "reg_part_wa", and description "West Africa Resellers"
  And I set status to "Active" and submit
  Then the new group appears in the contact group table
  And it is immediately selectable in the Campaign Creator audience dropdown
```

- **Frontend Tasks:** Mount `CRM.contactGroups` table; wire modal creation drawer; update autocomplete stores.
- **Backend Tasks:** Create `contact_groups` repository with unique constraint on `group_key` per tenant.

---

### US-6.4: Growth Lead Analyzing Campaign Deliverability
> **As a** Growth Marketing Director,  
> **I want to** monitor real-time delivery, open, and click rates for active campaigns,  
> **So that** I can assess outreach ROI and optimize future campaign timing.

```gherkin
Scenario: Viewing live campaign analytics
  Given campaign "Q4 Enterprise ERP Upsell" is in "Completed" status
  When I click on the campaign row in /crm/growth/campaigns
  Then the Results dashboard displays: Total Sent (1,240), Delivered Rate (98.2%), Open Rate (42.4%), Click Rate (18.6%)
  And delivery breakdown cards illustrate successful vs bounced dispatches
```

- **Frontend Tasks:** Implement `CampaignResults` view in `CampaignEditor.tsx` rendering KPI cards, percentage badges, and bar visualizations.
- **Backend Tasks:** Aggregate delivery webhook receipts from provider tables into summary statistics.

---

### US-6.5: Compliance Officer Enforcing Global Unsubscribes
> **As a** Data Privacy & Compliance Officer,  
> **I want to** manage subscriber channel preferences and suppressions,  
> **So that** our organization complies with NDPR regulations and respects customer opt-outs.

```gherkin
Scenario: Suppressed contact is omitted from campaign audience
  Given contact "john@merchants.ng" has opted out of Email marketing
  When an operator launches a campaign targeting "All Active Merchants"
  Then the campaign recipient list excludes "john@merchants.ng"
  And the pre-launch review screen indicates suppressed recipients were safely bypassed
```

- **Frontend Tasks:** Build `SubscribersView.tsx` table with opt-out toggle switches and suppression audit trail.
- **Backend Tasks:** Implement SQL exclusion join `WHERE contact_id NOT IN (SELECT contact_id FROM email_suppressions)`.

---

## 8. Critical Edge Cases & Defensive Engineering

| Edge Case ID | Failure Scenario | Risk Impact | Defensive Engineering Strategy |
|---|---|---|---|
| **EC-6.1** | Missing Replacement Token Values | Message displays raw unrendered tokens like `Dear {{contact_name}}` to customer. | Enforce fallback default values in tokenizer (e.g. `{{contact_name | "Valued Merchant"}}`). Block campaign dispatch if required tokens cannot be resolved. |
| **EC-6.2** | Campaign Scheduled in the Past | Operator selects a schedule timestamp that has already elapsed due to local clock drift. | Validate schedule date-time on client and server against `NOW() + 5 minutes`. Reject past timestamps with inline error. |
| **EC-6.3** | Provider SMS Account Zero Balance | SMS gateway runs out of credits during high-volume batch broadcast. | Pre-flight balance check against estimated campaign cost before triggering dispatch. Pause job and notify admin if credits are insufficient. |
| **EC-6.4** | Simultaneous Campaign Cancellation | Operator clicks "Cancel Campaign" while background workers are actively processing batches. | Atomic distributed lock; update status flag to `Cancelled`; worker threads inspect status before each chunk and abort remaining queue. |
| **EC-6.5** | High-Frequency Notification Flood | Buggy client code triggers thousands of invoice receipt requests in seconds. | Rate limiting per recipient and per event type (max 5 transactional notices per minute per merchant); queue excess events with deduplication. |
| **EC-6.6** | Template Deletion Active in Dunning | Operator attempts to delete a template actively linked to live dunning steps. | Referential integrity constraint; system prevents deletion and displays modal listing all active workflows blocking removal. |
| **EC-6.7** | Non-Existent Fallback Phone Number | Transactional email bounces and failover to SMS is triggered, but merchant has no mobile number. | Log deliverability failure in notification audit trail; mark status as `Failed (No Valid Channel)`; dispatch alert to account manager. |

---

## 9. Key Performance Indicators (KPIs)

| Metric Category | Performance Indicator | Legacy Baseline | Sprint 6 Target | Business Impact |
|---|---|:---:|:---:|---|
| **Productivity** | Time to create & schedule an outbound campaign | 45 minutes | **< 4 minutes** | **91% reduction** in marketing cycle time |
| **Productivity** | Template authoring & token testing turnaround | 2.5 business days | **< 3 minutes** | Eliminates engineering bottleneck for copy updates |
| **Reliability** | Transactional notification delivery success rate | 89.2% | **≥ 99.4%** | Mission-critical receipts reliably delivered |
| **Governance** | Dunning tone mismatch incidents | 38 complaints/mo | **0 (Eliminated)** | Automated mismatch detection prevents brand errors |
| **Compliance** | Unsubscribe suppression leakage | 4.2% failure rate | **0.00% (Strict Zero)** | Guarantees NDPR/GDPR compliance |
| **Engagement** | Average promotional campaign open rate | 14.2% | **≥ 32.0%** | Reusable contact cohorts increase audience relevancy |

---

## 10. Phased Release Plan & Definition of Done

### 10.1 Phased Implementation Milestones
- **Milestone 1 (Days 1–3): Message Template Library & Governance**
  - Implement `TemplatesView.tsx` catalog with category pills and token substitution.
  - Deliver automated `mismatch()` detection engine with amber alert banners.
- **Milestone 2 (Days 4–6): Contact Groups, Lifecycles & Marketing Channels**
  - Implement `manage-contact-group`, `contact-group-type`, and `contact-group-lifecycle`.
  - Wire `marketing-channel` administrative settings with provider configurations.
- **Milestone 3 (Days 7–9): 5-Step Campaign Wizard & Analytics Dashboard**
  - Implement `CampaignEditor.tsx` (5-step builder) and `CampaignsView.tsx` table.
  - Implement `CampaignResults` dashboard with deliverability cards and engagement graphs.
- **Milestone 4 (Day 10): Trigger Engine Integration & QA Validation**
  - Wire transactional notification webhooks and subscriber suppression rules.
  - Execute end-to-end test suite and browser validation.

### 10.2 Definition of Done (DoD) Checklist
- [x] All 7 prototype screens (`templates.html`, `campaigns.html`, `campaign-editor.html`, `contact-groups.html`, `contact-group-types.html`, `contact-group-lifecycle.html`, `marketing-channels.html`) fully operational.
- [x] 5-step campaign wizard successfully validates inputs, calculates audience counts, and schedules dispatches.
- [x] Message template library displays category mismatch alerts when non-billing templates are bound to dunning.
- [x] Contact group management supports full CRUD operations with lifecycle state tracking.
- [x] Marketing channels directory allows toggling channel states and configuring keys.
- [x] Subscribers suppression center prevents message delivery to opted-out contacts.
- [x] Zero TypeScript compilation errors with strict types across all growth and messaging components.
- [x] WCAG 2.1 AA accessibility contrast standards verified on all campaign status badges.

---

## 11. Architectural Risks, Dependencies & Mitigations

| Risk Description | Severity | Impact Description | Mitigation Strategy |
|---|:---:|---|---|
| **Upstream Gateway Throttling / Rate Limits** | High | Bulk campaign blast exceeding provider HTTP rate limits (e.g. 50 req/sec). | Implement token-bucket rate limiter in queue worker with automated adaptive throttling. |
| **Large Audience Dynamic Query Latency** | Medium | Sizing audience with 50,000+ contacts causing UI timeout during campaign wizard. | Asynchronous audience pre-computation with Redis caching and 60-second TTL. |
| **Regulatory Privacy Penalties (NDPR/GDPR)** | High | Delivering promotional SMS to unsubscribed consumer numbers. | Hard database foreign key check against global suppression blacklist prior to socket write. |
| **Shared IP Reputation Degradation** | Medium | High bounce rates on unverified email lists triggering spam filter blacklisting. | Automatic syntax verification, MX record validation, and suppression of hard bounces. |

---

## 12. Open Questions & Architectural Decisions

1. **Question:** Why enforce template category mismatch warnings rather than hard blocking saves?
   - **Decision:** Soft warning banners with 1-click quick-fix buttons prevent breaking legacy operational dunning workflows during migration while guiding operators toward prompt remediation.
2. **Question:** How is campaign audience size calculated during draft creation?
   - **Decision:** Evaluated dynamically via lightweight database `COUNT(*)` queries based on selected filters, cached in component state to provide instant feedback without server strain.
3. **Question:** Why manage contact group lifecycles separately from group types?
   - **Decision:** Group types define classification (e.g. VIP, Partner, Regional), whereas lifecycles govern operational status (Draft, Active, Archived). This separation enables archiving old cohorts without altering their business classification.
4. **Question:** How are multi-channel fallbacks prioritized for critical billing notifications?
   - **Decision:** Primary delivery is Email for cost-efficiency and rich PDF invoice attachments. If an email bounces or is undelivered within 15 minutes, automated fallback triggers an SMS summary with a secure payment link.

---

## 13. Comprehensive Test Cases & QA Validation Matrix

### 13.1 Test Case Execution Matrix

| Test ID | Category | Severity | Persona | Test Scenario Title | Expected Verification Outcome |
|---|---|:---:|---|---|---|
| **TC-6.1** | Functional | **Critical** | Marketing Mgr | 5-Step Campaign Wizard Full Execution | Completing all 5 steps (Basics -> Audience -> Message -> Schedule -> Review) launches campaign; status changes to 'Running'. |
| **TC-6.2** | Validation | **High** | Marketing Mgr | Campaign Wizard Step Validation Guard | Attempting to advance past Step 1 without campaign name or goal keeps 'Next' button strictly disabled. |
| **TC-6.3** | Governance | **Critical** | Billing Admin | Template Category Mismatch Detection | Template categorized as 'Marketing' used in live dunning triggers amber alert banner with 'Fix wording' action. |
| **TC-6.4** | Functional | **High** | Billing Admin | Template Variable Tokenizer Preview | Typing '{{contact_name}}' into body immediately updates live preview pane with sample customer data. |
| **TC-6.5** | Functional | **Critical** | Compliance Lead | Unsubscribe Suppression Enforcement | Recipient with active opt-out flag is excluded from campaign audience dispatch count. |
| **TC-6.6** | Functional | **High** | Growth Lead | Campaign Cancellation from Running State | Clicking 'Cancel Campaign' on a running campaign stops background queue and sets status to 'Cancelled'. |
| **TC-6.7** | Functional | **High** | Operations Lead | Reusable Contact Group CRUD | Creating new contact group 'Lagos Key Accounts' saves record and renders it in campaign audience selector. |
| **TC-6.8** | Functional | **Medium** | System Admin | Marketing Channel Status Toggle | Toggling SMS channel to 'Inactive' disables SMS options in campaign builder channel dropdowns. |
| **TC-6.9** | Validation | **High** | Marketing Mgr | Scheduled Campaign Past Timestamp Guard | Selecting a dispatch timestamp in the past displays validation error: 'Schedule time must be in the future'. |
| **TC-6.10** | Functional | **High** | Growth Lead | Campaign Results KPI Card Rendering | Completed campaign detail renders correct Sent, Delivered %, Open %, Click %, and Bounce % cards. |
| **TC-6.11** | Visual / A11y | **Medium** | A11y Auditor | Status Badge Contrast Compliance | Status badges (Running, Completed, Draft, Cancelled) meet WCAG 2.1 AA (≥ 4.5:1) in both themes. |
| **TC-6.12** | Performance | **Medium** | QA Engineer | Bulk Token Interpolation Throughput | Tokenizer interpolates 1,000 recipient payloads in under 5ms without memory leaks. |

---

### 13.2 Detailed Step-by-Step QA Procedures

#### [TC-6.1] 5-Step Campaign Wizard Full Execution
- **Category:** Functional | **Severity:** Critical | **Persona:** Marketing Manager
- **Preconditions:** Operator authenticated; on `/crm/growth/campaigns`.
- **Execution Steps:**
  1. Click **+ New Campaign** button.
  2. In Step 1 (Basics): Enter Campaign Name `Q4 Enterprise Expansion` and select Goal `Upsell / Expand MRR`. Click **Next**.
  3. In Step 2 (Audience): Select Cohort `VIP Customers`. Verify audience counter displays active recipient count. Click **Next**.
  4. In Step 3 (Message): Select Channel `Email` and Template `Enterprise ERP Suite Introduction`. Verify live preview. Click **Next**.
  5. In Step 4 (Schedule): Select **Send immediately upon launch**. Click **Next**.
  6. In Step 5 (Review & Launch): Verify summary card details match inputs. Click **Launch Campaign Now**.
- **Pass Criteria:** Application transitions to `/crm/growth/campaigns/[id]` results view; status badge shows `Running` or `Completed`; total sent metric matches audience count.

---

#### [TC-6.3] Template Category Mismatch Detection
- **Category:** Governance | **Severity:** Critical | **Persona:** Billing Admin
- **Preconditions:** Template `TMP-104` exists with category `Marketing` and is referenced in a live dunning policy.
- **Execution Steps:**
  1. Navigate to `/crm/growth/messaging` (Message Templates).
  2. Inspect the top of the page.
  3. Verify presence of the amber alert banner: *"“Summer Promo” doesn't fit where it's used"*.
  4. Verify alert explanation: *"Used for payment reminders (Standard Policy › Step 2) but written for Marketing"*.
  5. Click the **Fix wording** button inside the alert.
- **Pass Criteria:** Warning banner renders prominently; clicking **Fix wording** immediately opens the template editor pre-loaded with `TMP-104` for copy adjustment.

---

#### [TC-6.7] Reusable Contact Group Creation & Campaign Selection
- **Category:** Functional | **Severity:** High | **Persona:** Operations Lead
- **Preconditions:** Operator on `/crm/manage-contact-group`.
- **Execution Steps:**
  1. Click **+ New Contact Group** button.
  2. In the modal, enter:
     - Group Name: `Lagos FinTech Cohort`
     - Description: `High-volume payment aggregators in Lagos State`
     - Key: `lagos_fintech`
     - Status: `Active`
  3. Click **Save Contact Group**. Verify row appears in table.
  4. Navigate to `/crm/growth/campaigns/new`.
  5. Advance to Step 2 (Audience). Click the audience selection dropdown.
- **Pass Criteria:** Newly created group `Lagos FinTech Cohort` is present and selectable in the audience dropdown with active count.
