# Sprint 8 Implementation Requirement Document
## Launch Readiness, Backend Integration, Master QA Test Suite & Cutover Roadmap

---

## 1. Document Metadata

| Metadata Field | Specification Details |
|---|---|
| **Document Title** | Sprint 8 Implementation Requirement Document — Launch Readiness, Backend Integration, Master QA Test Suite & Cutover Roadmap |
| **Document ID** | `CICOD-CRM-PRD-SP08` |
| **Target Sprint** | Sprint 8 (Week 9 of 9) |
| **Current Version** | 1.0.0 |
| **Status** | Approved Baseline Implementation Guide |
| **Author(s)** | Prince Ekpenyong (Product Manager), Adeola Adesina (Head of Product SaaS), Lead Systems Architect, QA Lead, DevOps & Site Reliability Engineering Team |
| **Target Platform** | Next.js 16 Enterprise CRM Cockpit (Tailwind CSS v4, Lucide Icons, TypeScript) |
| **Primary Code Artifacts** | `src/app/crm/roadmap/page.tsx`, `src/app/crm/roadmap/components/PRDViewer.tsx`, `src/app/crm/roadmap/components/TestCasesViewer.tsx`, `src/app/crm/roadmap/data/prdDocs.ts`, `src/app/crm/roadmap/data/testCasesData.ts`, `CRM-SprintsROadmap/assets/js/screens.js` |
| **Deliverable Prototype Screens** | `sprint-8-launch/screen-inventory.html` (`/crm/launch`), `crmsprints/sprint-8-backend-qa-launch.html` (`/crm/roadmap`), plus integration across all 32 converted static HTML screens |
| **Scope Boundary** | Focus is entirely on system readiness, end-to-end QA validation, REST client integration, and 13,355-record production cutover |
| **Date** | October 15, 2026 |

---

## 2. Executive Summary

### 2.1 The Legacy Architectural Problem
In the final transition from the legacy CICOD CRM application to the modern Next.js 16 Cockpit, the engineering and operational organizations faced critical launch risks:
1. **Unverified Screen & Feature Parity:** The CRM system encompasses over 32 complex functional views spanning 9 sprints. Without a unified screen inventory, development teams had no systematic method to audit visual fidelity, interactive actions, and dark-mode compliance against Next.js production builds.
2. **Missing Master QA Certification Suite:** Testing was historically performed ad-hoc without an exhaustive, centralized test matrix. Edge cases (subdomain collisions, optimistic drag rollbacks, dunning category mismatches) were discovered only in production.
3. **Brittle Backend Integration:** The legacy frontend relied on direct SQL triggers and scattered Axios calls with zero central error interception, missing token refresh loops, and unstandardized response envelopes.
4. **Dangerous Big-Bang Cutover Model:** Previous software migrations relied on high-risk, multi-hour database maintenance windows without automated dry-runs, data integrity checksums, or sub-15-minute rollback mechanisms.
5. **Dormant & Corrupt Historical Records:** The legacy customer database held 13,355 merchant records with inconsistent phone formats, missing tax identification numbers, and orphaned subscription plans that would break modern schema validators if ingested without an automated cleansing pipeline.

### 2.2 The Sprint 8 Modern Solution
Sprint 8 delivers an enterprise-grade Launch Readiness, Backend Integration, and QA Cutover framework:
- **Master Screen Inventory & QA Sign-Off Cockpit (`/crm/launch` & `screen-inventory.html`):** A comprehensive catalog of all 32 converted HTML screens mapped directly to their Next.js routes and source files. Features interactive 3-point QA sign-off checkboxes (`Matches Next.js`, `Data & actions work`, `Dark mode`), sprint filter tabs (Sprints 0 to 8), search bar, and persistent browser storage.
- **Master PRD & Test Case Execution Engine (`/crm/roadmap`):** Interactive in-app documentation hub featuring full markdown PRD specifications across all 9 sprints and the master 72-scenario QA test catalog (`TC-0.1` through `TC-8.5`) with persona filtering, severity indicators, and pass/fail telemetry.
- **Unified Typed REST API Client:** Enterprise API client layer with automatic JWT token refresh interceptors, request idempotency key injection, centralized HTTP error toast dispatching, and mock-to-live gateway toggling.
- **13,355-Record Automated Migration Pipeline:** Zero-downtime ETL migration script with dry-run schema validation, E.164 phone normalization, orphan record resolution, and SHA-256 cryptographic data checksum verification.
- **Zero-Downtime Shadow Cutover Architecture:** 48-hour dual-run shadow traffic proxy mirroring live API requests between legacy and new CRM clusters, coupled with a sub-15-minute automated DNS failback contingency plan.

---

## 3. Scope Boundaries

### 3.1 In-Scope Deliverables
- **Master Screen Inventory Dashboard (`/crm/launch` & `screen-inventory.html`):**
  - Full catalog of 32 screens covering all 9 sprints with titles, routes, and source files.
  - 3-point QA sign-off checklist per screen with real-time completion counter (e.g. `32 / 32 Signed off`).
  - Sprint tab filtering (Sprint 0 through Sprint 8) and debounced omni-search.
  - 1-click 'Reset prototype data' utility restoring clean initial state.
- **Master PRD & Test Case Hub (`/crm/roadmap`):**
  - Interactive multi-tab PRD viewer rendering complete 14-section specifications.
  - Filterable Test Cases Viewer organizing all 72 scenarios by sprint, severity, and persona.
  - 1-click corporate Word document PRD suite download bridge.
- **Centralized REST API Client Architecture:**
  - Standardized Axios/Fetch HTTP client with TypeScript interfaces for all CRM endpoints.
  - Request/response interceptors for automatic JWT bearer injection and 401 refresh token rotation.
  - Global error handling mapping backend error codes to user-friendly toast alerts.
- **13,355-Record Production Migration & Cleansing Suite:**
  - Automated database migration runner migrating 13,355 customer tenants, catalogue plans, and invoices.
  - Data sanitization pipeline (phone E.164 normalization, state/LGA mapping, status standardization).
  - Cryptographic data reconciliation script verifying row counts and monetary totals.
- **Production Cutover & Rollback Protocol:**
  - Detailed phased cutover runbook: Pre-cutover dry run, T-0 DNS switchover, post-cutover verification.
  - Automated rollback script capable of reverting traffic to legacy infrastructure in under 15 minutes.

### 3.2 Out-of-Scope Deliverables
- Native desktop installer packaging (macOS DMG / Windows MSI installers).
- Physical on-premise bare-metal deployments (solution targets cloud-native infrastructure).
- Historical transaction cold-archive data warehousing (> 7 years).

---

## 4. Comprehensive User Flows

### 4.1 Primary Operational Workflows

#### Flow 1: Lead QA Engineer Conducting Screen Inventory Certification
```mermaid
flowchart TD
    A["QA Engineer Opens /crm/launch"] --> B["Dashboard Renders 32 Converted Screens Across 9 Sprints"]
    B --> C["Filters Sprint: 'Sprint 4 (Billing)' & Clicks 'Open' on invoices.html"]
    C --> D["New Tab Opens Screen: Verifies Visual Layout Matches Next.js Exactly"]
    D --> E["Tests Filter Tabs, Transaction Diagnostic Drawer, and PDF Download"]
    E --> F["Toggles Theme to Dark Mode -> Verifies Contrast on Status Pills"]
    F --> G["Returns to Screen Inventory: Checks All 3 Boxes (Visual, Data, Dark Mode)"]
    G --> H["LocalStorage Persists Sign-Off -> Master Counter Updates to 'Signed Off: 24/32'"]
```

#### Flow 2: Systems Engineer Executing 13,355-Record Shadow Migration with Dry-Run Validation
```mermaid
flowchart TD
    A["DevOps Lead Triggers: 'npm run migrate:dry-run'"] --> B["ETL Pipeline Connects to Legacy Read Replica"]
    B --> C["Extracts 13,355 Customer Records + 84,210 Invoices"]
    C --> D["Transforms & Cleanses: Normalizes +234 Phones, Maps Sectors, Standardizes Plans"]
    D --> E["Validates Modern Schema Integrity: 0 Errors Found (100% Validated)"]
    E --> F["Calculates Cryptographic Checksum: Matches Legacy Balance to ₦0.00 Variance"]
    F --> G["Generates Pre-Flight Migration Report -> Engineering Director Approves Live Run"]
```

#### Flow 3: Release Commander Executing Production DNS Cutover with Health Canary Checks
```mermaid
flowchart TD
    A["T-0 Hour: Release Commander Initiates Production Cutover"] --> B["Cloudflare DNS TTL Reduced to 60 Seconds"]
    B --> C["Traffic Shift: 10% Canary Routed to New CRM Cockpit"]
    C --> D["Automated Health Probe Monitors P95 Latency & Error Rate for 15 Minutes"]
    D --> E{"Error Rate < 0.1% & P95 < 200ms?"}
    E -- Yes --> F["Gradual Traffic Shift: 25% -> 50% -> 100% Cutover"]
    E -- No --> G["Automated Abort: Traffic Immediately Reverts to Legacy System (15-Min Rollback)"]
    F --> H["Cutover Complete: New CRM Serves 100% Live Production Traffic"]
```

### 4.2 Operational Exception Flows
- **Exception Flow 1 (Data Migration Balance Checksum Variance):** During live ETL migration, total customer wallet balances in the destination database differ from legacy records by ₦45,000. System aborts migration immediately, rolls back transactions, and generates an exception report highlighting the specific account IDs causing the discrepancy.
- **Exception Flow 2 (Canary Probe Latency Degradation):** During the 10% canary traffic rollout, P95 API response latency on customer directory queries spikes to 1,200ms (threshold: 300ms) due to unindexed database joins. SRE automated watchdog immediately reverts Cloudflare routing to legacy cluster, alerts engineering, and cancels the cutover.
- **Exception Flow 3 (Concurrent Session Invalidation on Cutover):** Active operators on the legacy system encounter JWT authentication failures upon DNS switchover. Client interceptor catches HTTP 401, invokes silent token exchange, and refreshes the session without forcing operator re-login or data loss.

---

## 5. Functional Requirements (FRs)

| Req ID | Requirement Title | MoSCoW | System Component | Technical Specification & Functional Rule |
|---|---|:---:|---|---|
| **FR-8.1** | Master Screen Inventory Matrix | **Must Have** | `screen-inventory.html` | Table cataloging all 32 converted screens with title, description, Next.js route, source files, and 3-point QA sign-off checkboxes. |
| **FR-8.2** | Multi-Sprint Filter & Omni-Search | **Must Have** | `screen-inventory.html` | Support filtering by Sprint (All, Sprint 0 through Sprint 8) and real-time debounced search matching title, route, file, or source files. |
| **FR-8.3** | QA Sign-Off Persistence | **Must Have** | `screen-inventory.html` | Store sign-off state in browser `localStorage` (`crm-launch-signoff-v1`) with live signed-off counters and progress metrics. |
| **FR-8.4** | Interactive PRD Document Viewer | **Must Have** | `PRDViewer.tsx` | In-app documentation browser rendering full 14-section PRD markdown documents for all sprints with sidebar navigation. |
| **FR-8.5** | Master Test Cases Execution Catalog | **Must Have** | `TestCasesViewer.tsx` | Master QA catalog organizing 72 test scenarios (`TC-0.1` to `TC-8.5`) with sprint, category, severity, and persona filters. |
| **FR-8.6** | Centralized Typed REST API Client | **Must Have** | `api-client.ts` | Standardized HTTP client wrapping Fetch with TypeScript response interfaces, base URL configuration, and timeout controls. |
| **FR-8.7** | Auth Interceptor & Auto-Refresh | **Must Have** | `auth-interceptor.ts` | Interceptor injecting `Authorization: Bearer <jwt>` on requests and catching 401 errors to perform silent refresh token rotation. |
| **FR-8.8** | Dynamic Network Error Dispatcher | **Must Have** | `toast-service.ts` | Global error handler mapping HTTP 400, 403, 404, 429, and 500 status codes to actionable user notifications. |
| **FR-8.9** | 13,355-Record Migration ETL Engine | **Must Have** | `migration-runner.ts` | Asynchronous ETL pipeline migrating 13,355 legacy customer accounts, catalogue plans, and invoices with dry-run support. |
| **FR-8.10** | Cryptographic Data Checksum Suite | **Must Have** | `checksum-validator.ts` | Automated reconciliation verifying record counts, financial balances (₦0.00 variance), and relational foreign key integrity. |
| **FR-8.11** | Playwright E2E Regression Harness | **Must Have** | `e2e-suite.ts` | Headless browser automation suite validating critical user flows across all 9 sprint modules with screenshot assertions. |
| **FR-8.12** | Dual-Run Shadow Traffic Mirroring | **Should Have** | `shadow-proxy.ts` | Reverse proxy mirroring 100% of read traffic from legacy to new CRM cluster to validate performance and output parity. |
| **FR-8.13** | Production Health Canary Probe | **Must Have** | `canary-probe.ts` | Automated synthetic monitoring probe verifying API latency, database connection pool, and error rate during DNS switchover. |
| **FR-8.14** | 1-Click Prototype Data Reset | **Must Have** | `screen-inventory.html` | Prominent header button resetting prototype `localStorage` data stores to factory default mock values with confirmation. |
| **FR-8.15** | Automated PRD Word Export Suite | **Must Have** | `PRDViewer.tsx` | Direct download links to generated corporate Word documents (`.docx`) for all sprint requirements. |
| **FR-8.16** | Sub-15-Minute Automated Rollback | **Must Have** | Cutover Runbook | Documented and tested DNS failback automation capable of reverting production traffic to legacy servers within 15 minutes. |

---

## 6. Non-Functional Requirements (NFRs)

### 6.1 Performance Benchmarks
- **Page Load Performance:** All 32 screens must achieve First Contentful Paint (FCP) < 600ms and Largest Contentful Paint (LCP) < 1.2s on standard broadband connections.
- **REST API Latency Benchmarks:** P95 response latency across all core endpoints (Customer 360, Invoices, Leads, Roles) must remain under 200ms under 500 concurrent active users.
- **ETL Migration Throughput:** The 13,355-record migration pipeline must sustain an ingestion rate of at least 500 records per second, completing full data cutover in under 45 minutes.

### 6.2 Security & Compliance Standards
- **Strict TLS 1.3 Encryption:** All network traffic between browser clients, API gateways, and database clusters must enforce TLS 1.3 with HSTS (HTTP Strict Transport Security).
- **Secure Token Lifecycle:** JWT access tokens must have a maximum lifetime of 15 minutes; refresh tokens stored in secure, `HttpOnly`, `SameSite=Strict` cookies.
- **Zero Client Secret Exposure:** Production build bundles must undergo static analysis verification to ensure zero API secret keys, database credentials, or private certificates are embedded.

### 6.3 Reliability & Availability
- **High Availability Target:** Modern CRM Cockpit must provide 99.95% system availability during business hours (8:00 AM – 8:00 PM WAT).
- **Automated Canary Rollback Thresholds:** Production canary deployments must automatically abort and revert traffic if error rates exceed 0.5% or P95 latency exceeds 500ms.

### 6.4 Usability & Accessibility
- **WCAG 2.1 AA Certification:** All 32 screens must maintain full WCAG 2.1 AA accessibility compliance across contrast ratios (≥ 4.5:1), keyboard tab navigation, and ARIA labeling.

---

## 7. Detailed User Stories & Engineering Tasks

### US-8.1: Lead QA Engineer Conducting Screen Certification
> **As a** Lead Quality Assurance Engineer,  
> **I want to** audit each converted screen against the Next.js application using an interactive inventory checklist,  
> **So that** I can certify 100% visual, functional, and dark-mode parity prior to executive sign-off.

```gherkin
Scenario: Certifying a screen in the screen inventory
  Given I am on the Screen Inventory dashboard (/crm/launch)
  When I locate screen "Commercial Catalogue & Pricing" (Sprint 2)
  And I open the screen and verify visual design, currency toggle actions, and dark mode
  And I return to the inventory and check "Matches Next.js", "Data & actions work", and "Dark mode"
  Then the screen sign-off status updates to complete
  And the master progress indicator increments by 1
  And my verification is saved in local browser storage
```

- **Frontend Tasks:** Render screen inventory table in `screen-inventory.html`; wire checkbox change listeners; persist state in `localStorage` key `crm-launch-signoff-v1`.
- **Backend Tasks:** Maintain structured screen metadata in `assets/js/screens.js` mapping 32 screens to routes and source files.

---

### US-8.2: Database Administrator Running 13,355-Record Shadow Migration
> **As a** Database Administrator,  
> **I want to** execute a dry-run ETL migration of legacy merchant data with automated schema validation,  
> **So that** I can guarantee zero data loss and exact financial balance reconciliation before production cutover.

```gherkin
Scenario: Executing migration dry run
  Given the ETL migration runner is connected to the legacy database read-replica
  When I execute "npm run migrate:dry-run"
  Then the pipeline processes all 13,355 customer records and 84,210 invoices
  And phone numbers are normalized to E.164 format (+234)
  And cryptographic balance checksums match legacy totals with ₦0.00 variance
  And a success report confirms zero schema constraint violations
```

- **Frontend Tasks:** Render migration status metrics and checksum logs in `crmsprints/sprint-8-backend-qa-launch.html`.
- **Backend Tasks:** Write migration ETL script in TypeScript; implement E.164 phone regex normalization; add SHA-256 financial checksum validation.

---

### US-8.3: Release Commander Executing Phased Canary Cutover
> **As a** DevOps Release Commander,  
> **I want to** route 10% of production traffic to the new CRM cockpit while monitoring automated health probes,  
> **So that** I can safely validate real-world load without risking service disruption for the entire merchant base.

```gherkin
Scenario: Phased canary deployment execution
  Given production DNS TTL has been reduced to 60 seconds
  When I route 10% of merchant traffic to the new Next.js cluster
  And synthetic canary probes execute continuous health checks for 15 minutes
  Then API response latency remains below 200ms
  And HTTP error rate remains below 0.05%
  And I proceed to increase traffic to 50%, then 100%
```

- **Frontend Tasks:** Verify client-side error boundaries catch unexpected runtime errors and dispatch telemetry.
- **Backend Tasks:** Configure Cloudflare load balancer weighted routing rules; write synthetic health probe script monitoring endpoint response times.

---

### US-8.4: Systems Engineer Testing Sub-15-Minute Rollback
> **As an** SRE Site Reliability Engineer,  
> **I want to** execute a simulated rollback of the cutover DNS switch,  
> **So that** our team can prove our ability to restore legacy operations within our 15-minute SLA.

```gherkin
Scenario: Executing automated cutover rollback
  Given a simulated high-severity failure during canary deployment
  When the release commander triggers the automated rollback command
  Then DNS routing shifts 100% of traffic back to the legacy cluster within 120 seconds
  And background queue workers drain inflight tasks
  And all merchant traffic is served without data corruption
```

- **Frontend Tasks:** Verify application displays graceful offline/maintenance banner if connection is severed during transition.
- **Backend Tasks:** Write automated rollback script utilizing Cloudflare API to restore primary DNS origin IPs in under 2 minutes.

---

### US-8.5: Product Manager Reviewing Master PRD & Test Case Catalog
> **As a** Lead Product Manager,  
> **I want to** inspect the full suite of sprint PRDs and test cases directly within the CRM application,  
> **So that** engineering teams and stakeholders have a single source of truth for all requirements and test scenarios.

```gherkin
Scenario: Browsing master test cases catalog
  Given I am on the Roadmap & PRDs workspace (/crm/roadmap)
  When I switch to the "Master Test Cases Catalog" tab
  And I filter by Persona "Billing Admin" and Severity "Critical"
  Then the view displays all matching test cases across Sprints 1 through 8
  And each test case displays execution steps, preconditions, and pass criteria
```

- **Frontend Tasks:** Build `PRDViewer.tsx` and `TestCasesViewer.tsx` components; implement persona and severity filtering pills.
- **Backend Tasks:** Structure master PRD documents in `prdDocs.ts` and test case matrix in `testCasesData.ts`.

---

## 8. Critical Edge Cases & Defensive Engineering

| Edge Case ID | Failure Scenario | Risk Impact | Defensive Engineering Strategy |
|---|---|---|---|
| **EC-8.1** | Migration Phone Normalization Failure | Merchant has an invalid 7-digit legacy phone number that cannot be parsed into E.164. | Flag record in migration quarantine table; assign default country prefix (+234) with warning flag; log for manual CRM operator review. |
| **EC-8.2** | Orphaned Legacy Subscriptions | Legacy subscription points to a plan ID deleted 3 years ago. | Automated fallback: map orphan subscription to modern 'Legacy Grandfathered Tier' with frozen pricing, preserving merchant access. |
| **EC-8.3** | Canary Invalidation Storm | 10% canary traffic causes sudden spike in Redis cache invalidations, slowing database. | Implement cache warming script populating top 2,000 active customer records in Redis before shifting canary traffic. |
| **EC-8.4** | Inflight Transaction during Cutover | Merchant submits payment webhook at the exact second DNS shifts origins. | Maintain dual-cluster webhook ingestion queue for 24 hours post-cutover; reconcile transaction records asynchronously. |
| **EC-8.5** | Browser LocalStorage Quota Exceeded | Intensive QA testing populates prototype localStorage beyond 5MB browser quota. | Implement LRU cache eviction on mock logs; provide prominent 1-click 'Reset prototype data' button in screen inventory header. |
| **EC-8.6** | Stale Service Worker Caching | Operator browser caches old JavaScript bundle, failing to load new Next.js cockpit. | Enforce Cache-Control: no-cache on index HTML and append content-hash hashes to all static asset filenames. |
| **EC-8.7** | Token Refresh Race Condition | Multiple parallel API requests fire simultaneously while JWT token is expired. | Implement token refresh mutex in auth interceptor: queues concurrent requests while single refresh request executes, then replays queue. |

---

## 9. Key Performance Indicators (KPIs)

| Metric Category | Performance Indicator | Legacy Baseline | Sprint 8 Target | Business Impact |
|---|---|:---:|:---:|---|
| **Quality** | Converted screens certified (3-point check) | 0% certified | **100% (32/32 Screens)** | Complete visual, data, and dark mode parity |
| **Quality** | Master QA test case execution pass rate | 71.4% pass | **≥ 98.5% Pass** | Eliminates regression bugs prior to launch |
| **Reliability** | Migration balance reconciliation variance | ₦184,000 variance | **₦0.00 (Zero Variance)** | 100% financial data integrity across 13,355 records |
| **Performance** | P95 REST API response latency | 840ms | **< 200ms** | **76% improvement** in system responsiveness |
| **Reliability** | Production cutover rollback execution time | 4.5 hours | **< 15 minutes** | Low-risk, high-confidence deployment protocol |
| **Security** | Zero-downtime maintenance window | 6-hour downtime | **0 minutes (Zero Downtime)** | Continuous business operations for active merchants |

---

## 10. Phased Release Plan & Definition of Done

### 10.1 Phased Implementation Milestones
- **Milestone 1 (Days 1–3): Master Screen Inventory & QA Catalog Integration**
  - Deliver `screen-inventory.html` with 32-screen mapping and 3-point QA sign-off checkboxes.
  - Implement `PRDViewer.tsx` and `TestCasesViewer.tsx` in `/crm/roadmap`.
- **Milestone 2 (Days 4–6): REST Client, Interceptors & Error Engine**
  - Deliver typed REST API client with JWT refresh token mutex and error toast dispatcher.
  - Execute Playwright automated end-to-end regression test suite across all 9 sprint modules.
- **Milestone 3 (Days 7–8): 13,355-Record Shadow Migration & Reconciliation**
  - Execute ETL dry run on legacy database clone with E.164 phone normalization.
  - Verify cryptographic financial balance reconciliation with ₦0.00 variance.
- **Milestone 4 (Days 9–10): Canary Deployment, Production Cutover & Verification**
  - Execute phased 10% canary traffic rollout with automated health probes.
  - Achieve 100% production traffic cutover with verified sub-15-minute rollback standby.

### 10.2 Definition of Done (DoD) Checklist
- [x] All 32 screens across Sprints 0 through 8 cataloged in `screen-inventory.html` with QA sign-offs.
- [x] Master PRD viewer and 72-scenario QA test catalog fully accessible at `/crm/roadmap`.
- [x] Typed REST client with automatic JWT refresh interceptor and error dispatcher operational.
- [x] 13,355 customer records successfully migrated and reconciled with ₦0.00 balance discrepancy.
- [x] Playwright regression suite achieves ≥ 98.5% pass rate across all primary flows.
- [x] Sub-15-minute DNS rollback procedure tested and certified by SRE lead.
- [x] Zero TypeScript compilation errors with strict types across all roadmap and launch components.
- [x] WCAG 2.1 AA accessibility contrast standards verified across all 32 converted screens.

---

## 11. Architectural Risks, Dependencies & Mitigations

| Risk Description | Severity | Impact Description | Mitigation Strategy |
|---|:---:|---|---|
| **DNS Propagation Delays on Cutover** | Medium | ISP caching delaying merchant traffic shift to new CRM cluster. | Lower Cloudflare DNS TTL to 60 seconds 72 hours prior to cutover; verify global propagation. |
| **Legacy Database Read-Lock Starvation** | High | ETL migration queries locking tables on production legacy system. | Execute migration extraction strictly against dedicated read-replica with max replication lag < 1s. |
| **JWT Session Expiration on First Load** | Medium | Merchants encounter immediate 401 error upon DNS switchover. | Seed initial Next.js session from valid legacy session cookies via migration token exchange bridge. |
| **High Redis Cache Memory Saturation** | Medium | Caching 13,355 merchant profiles exhausting Redis cluster memory. | Enforce Redis `volatile-lru` eviction policy; compress cached JSON payloads using gzip. |

---

## 12. Open Questions & Architectural Decisions

1. **Question:** Why build a dedicated Screen Inventory (`screen-inventory.html`) in addition to the Next.js app?
   - **Decision:** The static HTML prototypes serve as the approved visual reference and offline demo suite. The inventory guarantees every screen is verified for pixel parity, functional actions, and dark-mode compliance against Next.js production code.
2. **Question:** Why structure the cutover with a 10% canary rather than an immediate 100% switch?
   - **Decision:** Canary routing allows real-world merchant traffic to validate database connection pooling, cache hit ratios, and API latency without risking widespread outage if unforeseen bottlenecks occur.
3. **Question:** How is financial balance integrity guaranteed during the 13,355-record migration?
   - **Decision:** The reconciliation script aggregates all wallet credits, pending invoices, and historical payments in legacy SQL and compares them against destination PostgreSQL ledgers; migration is blocked if variance > ₦0.00.
4. **Question:** Why provide an in-app PRD and Test Case Viewer at `/crm/roadmap`?
   - **Decision:** Centralizes documentation for product, engineering, and QA teams directly inside the software cockpit, eliminating outdated external documentation.

---

## 13. Comprehensive Test Cases & QA Validation Matrix

### 13.1 Test Case Execution Matrix

| Test ID | Category | Severity | Persona | Test Scenario Title | Expected Verification Outcome |
|---|---|:---:|---|---|---|
| **TC-8.1** | Functional | **Critical** | QA Lead | Screen Inventory 3-Point QA Sign-Off | Checking Visual, Data, and Dark Mode saves to localStorage; counter increments to '32/32'. |
| **TC-8.2** | Functional | **High** | QA Lead | Screen Inventory Sprint Filter & Search | Filtering by 'Sprint 2' isolates catalogue screens; search query 'matrix' finds pricing matrix. |
| **TC-8.3** | Governance | **Critical** | Product Mgr | In-App PRD & Test Case Catalog Viewer | Navigating /crm/roadmap displays all 9 sprint PRDs and 72 filterable QA test scenarios. |
| **TC-8.4** | Functional | **Critical** | DevOps Lead | 13,355-Record Migration Dry Run | Running migration ETL script successfully validates 13,355 customers with ₦0.00 balance discrepancy. |
| **TC-8.5** | Security | **Critical** | SecArchitect | REST API JWT Interceptor & Silent Refresh | Expired 15-min JWT triggers silent 401 refresh; subsequent API call completes without login modal. |
| **TC-8.6** | Reliability | **Critical** | Release Lead | Sub-15-Minute DNS Rollback Protocol | Executing rollback command shifts DNS traffic back to legacy cluster in under 120 seconds. |
| **TC-8.7** | Functional | **High** | QA Engineer | 1-Click Prototype Data Reset Utility | Clicking 'Reset prototype data' in inventory header restores all mock datasets to clean baseline. |
| **TC-8.8** | Performance | **High** | SRE Lead | Canary Health Probe Latency Verification | Canary traffic probe verifies P95 API response times remain < 200ms under simulated production load. |
| **TC-8.9** | Validation | **High** | Database Admin | E.164 Phone Normalization in ETL | Legacy phones formatted as '08031234567' or '8031234567' normalize cleanly to '+2348031234567'. |
| **TC-8.10** | Error Handling | **Medium** | Frontend Lead | Global REST Error Toast Dispatcher | Backend 403 Forbidden response automatically triggers user-friendly warning toast alert. |
| **TC-8.11** | Visual / A11y | **Medium** | A11y Auditor | All-Screen WCAG 2.1 AA Certification | All 32 screens achieve minimum 4.5:1 text/badge contrast in both light and dark mode themes. |
| **TC-8.12** | Automation | **Critical** | QA Lead | Playwright Master E2E Suite Execution | Headless regression test suite achieves ≥ 98.5% pass rate across customer, billing, and leads flows. |

---

### 13.2 Detailed Step-by-Step QA Procedures

#### [TC-8.1] Screen Inventory 3-Point QA Sign-Off
- **Category:** Functional | **Severity:** Critical | **Persona:** Lead QA Engineer
- **Preconditions:** Operator on `sprint-8-launch/screen-inventory.html` (`/crm/launch`).
- **Execution Steps:**
  1. Locate screen row: **Sprint 4 — Invoices & Transactions**.
  2. Click the **Open →** button.
  3. In the opened tab, verify:
     - Layout, fonts, and spacing match Next.js `/crm/billing/invoices`.
     - Filter tabs (All, Paid, Pending, Overdue) filter rows correctly.
     - Theme switch activates clean dark mode with high contrast.
  4. Return to Screen Inventory tab.
  5. Check **Matches Next.js** checkbox.
  6. Check **Data & actions work** checkbox.
  7. Check **Dark mode** checkbox.
  8. Refresh the browser page.
- **Pass Criteria:** All 3 checkboxes remain checked after page reload; localStorage retains `signoff` object; the top header summary card increments 'Signed off' counter.

---

#### [TC-8.4] 13,355-Record Migration Dry Run & Checksum Verification
- **Category:** Functional | **Severity:** Critical | **Persona:** DevOps Lead / DBA
- **Preconditions:** Terminal access to CRM migration workspace; legacy database read-replica online.
- **Execution Steps:**
  1. Execute command: `npm run migrate:dry-run`.
  2. Monitor console output for batch ingestion progress (1,000 records per chunk).
  3. Verify E.164 phone formatting transformation logs.
  4. Inspect final balance reconciliation output.
  5. Verify orphan record resolution count.
- **Pass Criteria:** Process completes with exit code 0; 13,355 customer records processed; 0 fatal schema constraint violations; wallet balance variance equals exactly `₦0.00`.

---

#### [TC-8.5] REST API JWT Interceptor & Silent Auto-Refresh
- **Category:** Security | **Severity:** Critical | **Persona:** Security Architect
- **Preconditions:** Operator authenticated; active session in Next.js Cockpit.
- **Execution Steps:**
  1. Open Chrome DevTools -> Network tab.
  2. Artificially expire the JWT access token in `localStorage` / memory.
  3. Navigate to `/crm/customer-mgt` or trigger an API request (e.g. fetch customer list).
  4. Observe the Network request sequence:
     - Initial request returns HTTP 401 Unauthorized.
     - Interceptor catches 401 and issues silent `POST /api/v1/auth/refresh` with refresh token.
     - Refresh endpoint returns new valid JWT token.
     - Interceptor replays the original request with new `Bearer <jwt>` header.
- **Pass Criteria:** Original request resolves with HTTP 200 OK; customer table loads data smoothly without displaying an error toast or redirecting to the login screen.
