# Sprint 7 Implementation Requirement Document
## Administration, Role-Based Access Control (RBAC), API Keys & Immutable Audit Trail

---

## 1. Document Metadata

| Metadata Field | Specification Details |
|---|---|
| **Document Title** | Sprint 7 Implementation Requirement Document — Administration, RBAC, API Keys & Immutable Audit Trail |
| **Document ID** | `CICOD-CRM-PRD-SP07` |
| **Target Sprint** | Sprint 7 (Week 8 of 9) |
| **Current Version** | 1.0.0 |
| **Status** | Approved Baseline Implementation Guide |
| **Author(s)** | Prince Ekpenyong (Product Manager), Adeola Adesina (Head of Product SaaS), Lead Security Architect, Infrastructure & Governance Team |
| **Target Platform** | Next.js 16 Enterprise CRM Cockpit (Tailwind CSS v4, Lucide Icons, TypeScript) |
| **Primary Code Artifacts** | `src/app/crm/settings/users/page.tsx`, `src/app/crm/settings/components/UsersView.tsx`, `src/app/crm/settings/roles/page.tsx`, `src/app/crm/settings/components/RolesView.tsx`, `src/app/crm/settings/audit/page.tsx`, `src/app/crm/settings/components/AuditView.tsx`, `src/app/crm/settings/api-keys/page.tsx`, `src/app/crm/settings/components/ApiKeysView.tsx`, `src/app/crm/settings/notifications/page.tsx`, `src/app/crm/settings/components/NotificationsView.tsx`, `src/app/crm/settings/profile/page.tsx`, `src/app/crm/settings/components/ProfileView.tsx` |
| **Deliverable Prototype Screens** | `sprint-7-admin/users.html` (`/crm/settings/users`), `sprint-7-admin/roles.html` (`/crm/settings/roles`), `sprint-7-admin/audit-log.html` (`/crm/settings/audit`), `sprint-7-admin/api-keys.html` (`/crm/settings/api-keys`), `sprint-7-admin/notifications.html` (`/crm/settings/notifications`), `sprint-7-admin/profile.html` (`/crm/settings/profile`) |
| **Scope Boundary** | Focus is purely on administrative security, user governance, API credentials, and audit compliance |
| **Date** | October 15, 2026 |

---

## 2. Executive Summary

### 2.1 The Legacy Architectural Problem
In the legacy CICOD CRM application, system administration and user access control were characterized by dangerous security liabilities:
1. **Monolithic Binary Permissions:** Access was binary—a user was either a full superadmin with unrestricted database modification powers or had no administrative access at all. Sales reps, support agents, and finance officers shared generic credentials, creating severe insider threat risks and regulatory non-compliance.
2. **Untracked Security Modifications:** Administrative operations (modifying merchant subscription prices, revoking accounts, altering reference data) occurred without structured audit logging. When billing discrepancies or unauthorized customer status flips occurred, management could not determine who performed the mutation or when it happened.
3. **Exposed & Unrotated API Tokens:** Merchant production API keys were stored as plain plaintext in database tables. Once generated, full secret keys remained permanently visible in the administrative interface, violating PCI-DSS and SOC 2 token exposure standards. Keys created years prior remained active indefinitely without usage tracking or automated stale-key alerts.
4. **Stale Staff Accounts & Lingering Access:** When employees transferred departments or departed the organization, accounts remained in 'Active' state indefinitely. There was no triage view to flag dormant staff accounts that had not signed in for 30+ days.
5. **Fragile System Trigger Engine:** The legacy 'Triggers' interface was notoriously brittle, frequently timing out due to unindexed database queries and failing to provide category validation between trigger events and message templates.

### 2.2 The Sprint 7 Modern Solution
Sprint 7 delivers an enterprise-grade administration and governance cockpit:
- **Comprehensive Staff Directory (`/crm/settings/users`):** Complete staff lifecycle management with segmented views for `Active`, `Not signed in 30+ days (Stale)`, `Invited (Pending)`, and `Deactivated`. Features slide-out user management drawers, automated invitation tokens, role reassignment, and 1-click session revocation.
- **Granular RBAC Module Permission Matrix (`/crm/settings/roles`):** Explicit permission matrix controlling access levels (`No Access`, `View Only`, `Full Access`) across every CRM module (Customers 360, Catalogue & Pricing, Billing & Dunning, Growth Pipeline, Messaging, Reference Data, Administration). Features built-in system role protections, custom role creation, and role cloning with real-time dirty state tracking.
- **Append-Only Immutable Audit Log (`/crm/settings/audit`):** Forensic audit trail capturing every state modification across Settings (Users, Roles, Profile, Reference Data, API Keys, Notifications). Records Timestamp, Actor, Area, Action & Target, and Detailed Operational Diff. Audit records are strictly read-only and cannot be altered or purged even by root administrators.
- **Secure Merchant API Key Vault (`/crm/settings/api-keys`):** Industry-standard secret management where keys are revealed exactly once upon generation (`cicod_live_••••••••••••7Q2M`) with cryptographic copy action. Features automated unused key scanners flagging tokens inactive for 30+ days and instant revocation controls.
- **Event-Driven Notification Rules (`/crm/settings/notifications`):** Modern replacement for the legacy Triggers screen. Configures system event messages (`payment_success`, `invoice_overdue`, `account_suspended`, `license_provisioned`) with automated mismatch warnings if a rule is bound to a template written for another category.
- **My Profile & Security Suite (`/crm/settings/profile`):** User self-service center managing profile information, international E.164 phone formatting, and password change suite with 4 real-time security validation rules.

---

## 3. Scope Boundaries

### 3.1 In-Scope Deliverables
- **Staff User Directory (`/crm/settings/users`):**
  - Segmented status views: Active, Stale (30+ days), Invited, Deactivated.
  - Role dropdown filter and debounced search by name/email.
  - User slide-out drawer for user details, assigned role, phone number, and last active timestamp.
  - Invite staff drawer with email invite token generation.
- **Roles & Permissions Matrix (`/crm/settings/roles`):**
  - Role selection sidebar with built-in vs custom role indicators and active holder counters.
  - Granular module access toggles (`No Access`, `View Only`, `Full Access`) across 7 core CRM domains.
  - Role duplication ("Copy role") and new custom role creation with inline naming conflict validation.
  - Dirty state diff tracker highlighting unsaved permission alterations.
- **Immutable Audit Log (`/crm/settings/audit`):**
  - Read-only historical log table with actor, area, action, target, and diff detail.
  - Area filter dropdown (Users, Roles, Profile, Reference Data, API Keys, Notifications).
  - Actor filter dropdown and quick shortcut for "My changes" (`?person=me`).
  - 1-click CSV export engine for external compliance and forensic audits.
- **Merchant API Keys Vault (`/crm/settings/api-keys`):**
  - Active and Revoked tabbed directory with masked token display.
  - Unused key security alert banner for tokens active > 30 days without API requests.
  - Secure key generator modal with 1-time full secret reveal and clipboard copy.
  - Instant key revocation confirmation modal.
- **System Event Notifications (`/crm/settings/notifications`):**
  - Event trigger rules with channel icons and template selector.
  - Warning banners for category tone mismatches and missing template fallbacks.
  - Direct navigation bridge to Dunning policies for recurring billing reminders.
- **Operator Profile & Security (`/crm/settings/profile`):**
  - Profile information editor with E.164 phone validation.
  - Real-time password validator enforcing 4 enterprise complexity rules.

### 3.2 Out-of-Scope Deliverables
- Single Sign-On (SSO) SAML / Okta federation (planned for enterprise cloud release).
- Hardware security key (FIDO2 / WebAuthn) authentication.
- Custom granular field-level masking (e.g. masking specific columns per role).
- Automated database-level cold archive storage for audit logs older than 7 years.

---

## 4. Comprehensive User Flows

### 4.1 Primary Operational Workflows

#### Flow 1: System Admin Creating a Custom Role and Inviting a Restricted Operator
```mermaid
flowchart TD
    A["Admin Opens /crm/settings/roles"] --> B["Clicks '+ New Role' or 'Copy Role'"]
    B --> C["Names Role: 'Billing Auditor' & Enters Description"]
    C --> D["Sets Permissions: Billing = Full Access; Customers = View Only; All Others = No Access"]
    D --> E["Clicks 'Save Role' -> Audit Log Records Role Creation"]
    E --> F["Navigates to /crm/settings/users -> Clicks '+ Invite Staff'"]
    F --> G["Enters Name 'Ngozi Eze', Work Email, and Assigns Role 'Billing Auditor'"]
    G --> H["System Generates Cryptographic Invite Token (Expires in 7 Days)"]
    H --> I["Invited User Appears in 'Invited' Tab with Pending Status"]
```

#### Flow 2: Generating and Securing a Merchant Production API Key
```mermaid
flowchart TD
    A["Operator Opens /crm/settings/api-keys"] --> B["Clicks 'Generate Key' Button"]
    B --> C["Modal Opens: Selects Merchant Customer 'Alpha Logistics' and Enters Label 'ERP Sync'"]
    C --> D["Clicks 'Generate Secret Token'"]
    D --> E["Server Generates AES-256 Encrypted Token (cicod_live_...)"]
    E --> F["Modal Displays Full Key ONCE with Prominent Copy Button & Warning"]
    F --> G["Operator Copies Secret -> Closes Modal"]
    G --> H["Key Appears in Active Table as 'cicod_live_••••••••••••7Q2M' (Masked)"]
    H --> I["Audit Log Records: 'Generated API Key for Alpha Logistics (ERP Sync)'"]
```

#### Flow 3: Conducting Forensic Compliance Review via Immutable Audit Trail
```mermaid
flowchart TD
    A["Compliance Auditor Opens /crm/settings/audit"] --> B["Applies Filter Area: 'Roles' & Date Range: 'Last 30 Days'"]
    C["System Queries Append-Only Ledger"] --> D["Displays Event: 'Isaac Adegunle updated role Finance permissions'"]
    D --> E["Auditor Inspects Operational Detail: 'Changed Catalogue & Pricing from View to Full Access'"]
    E --> F["Auditor Clicks 'Export CSV'"]
    F --> G["Browser Downloads Cryptographically Timestamped Audit CSV Report"]
```

### 4.2 Operational Exception Flows
- **Exception Flow 1 (Duplicate Role Name Collision):** Operator creates a new role and enters the name "Finance". System immediately displays inline validation error: *"Another role has this name"*. The Save button remains disabled until a unique identifier is provided.
- **Exception Flow 2 (Attempted Revocation of Last Active System Admin):** An administrator attempts to deactivate or reassign the role of the sole remaining active System Admin account. The system intercepts the mutation, displays an error modal: *"Cannot deactivate the only active System Administrator. Assign another user to System Admin before deactivating this account"*, preventing lockout.
- **Exception Flow 3 (Unused API Key Exposure Remediation):** An API key created 45 days prior has recorded zero network calls. The system renders an amber warning banner: *"1 active key has never been used: Alpha Logistics (ERP Sync) generated 45 days ago. Revoke keys nobody needs."* Clicking the alert directly opens the revocation dialogue.

---

## 5. Functional Requirements (FRs)

| Req ID | Requirement Title | MoSCoW | System Component | Technical Specification & Functional Rule |
|---|---|:---:|---|---|
| **FR-7.1** | Staff User Directory | **Must Have** | `UsersView.tsx` | Table rendering all staff accounts with name, email avatar, assigned role badge, status pill, and last active timestamp. |
| **FR-7.2** | Segmented User Status Views | **Must Have** | `UsersView.tsx` | Tabbed segmentation for Active, Stale (not active in 30+ days), Invited, and Deactivated with live counts. |
| **FR-7.3** | Staff Invite & Provisioning | **Must Have** | `UsersView.tsx` | Slide-out drawer capturing Full Name, Work Email, Phone, and Assigned Role, generating time-limited invite tokens. |
| **FR-7.4** | User Account Deactivation | **Must Have** | `UsersView.tsx` | 1-click account deactivation immediately terminating active JWT sessions and blocking further authentication. |
| **FR-7.5** | Granular RBAC Permissions Matrix | **Must Have** | `RolesView.tsx` | Module-level access controls (`No Access`, `View Only`, `Full Access`) across all 7 primary CRM modules. |
| **FR-7.6** | System Role Immutability | **Must Have** | `RolesView.tsx` | Built-in system roles (System Admin, Finance, Customer Success, Sales Rep) cannot be deleted or renamed. |
| **FR-7.7** | Custom Role Creation & Duplication | **Must Have** | `RolesView.tsx` | Allow creating custom roles or cloning existing roles ('Copy role') with real-time dirty state change detection. |
| **FR-7.8** | Append-Only Audit Trail | **Must Have** | `AuditView.tsx` | Immutable logging table recording timestamp, actor, area, action, target, and before/after operational diffs. |
| **FR-7.9** | Audit Filtering & Forensic Search | **Must Have** | `AuditView.tsx` | Multi-parameter filtering by Area, Actor (with 'My changes' shortcut), and full-text search across actions and details. |
| **FR-7.10** | Audit CSV Export Engine | **Must Have** | `AuditView.tsx` | Client-side and server-side CSV export generating formatted compliance records matching active filter criteria. |
| **FR-7.11** | One-Time API Key Generation | **Must Have** | `ApiKeysView.tsx` | Secret tokens (`cicod_live_...`) are displayed in full exactly once upon creation with explicit copy acknowledgement. |
| **FR-7.12** | Masked API Key Vault & Status | **Must Have** | `ApiKeysView.tsx` | API key table displays permanently masked keys (`cicod_live_••••7Q2M`) with Active/Revoked tabs and last-used dates. |
| **FR-7.13** | Unused API Key Risk Detection | **Should Have** | `ApiKeysView.tsx` | Automated scanner rendering warning banners for active API keys that have recorded zero API calls for 30+ days. |
| **FR-7.14** | Instant API Key Revocation | **Must Have** | `ApiKeysView.tsx` | Revoke action immediately invalidates key in API gateway cache with mandatory operational reason logging. |
| **FR-7.15** | Notification Rule Governance | **Must Have** | `NotificationsView.tsx` | System event triggers with category mismatch validation and missing template fallback warnings. |
| **FR-7.16** | Self-Service Security & Password | **Must Have** | `ProfileView.tsx` | Profile editor with E.164 phone formatting and real-time 4-rule password complexity validator. |

---

## 6. Non-Functional Requirements (NFRs)

### 6.1 Performance Benchmarks
- **RBAC Permission Evaluation Latency:** Evaluated in middleware with sub-2ms overhead per API request using in-memory cached permission bitmasks.
- **Audit Log Query Performance:** Searching 1,000,000+ audit rows by actor or area must return initial page results in under 120ms with indexed composite timestamps.
- **API Key Invalidation Propagation:** Key revocation must propagate to all edge API gateway nodes in under 500ms via Redis pub/sub cache eviction.

### 6.2 Security & Compliance Standards
- **Zero Plaintext Secret Storage:** API secret tokens must be hashed using SHA-256 before database persistence; raw secret is never recoverable after initial modal dismissal.
- **Append-Only Immutability:** Audit log table must enforce PostgreSQL database-level triggers blocking `UPDATE` and `DELETE` statements on the audit ledger.
- **Session Revocation upon Role Change:** Any permission downgrade or deactivation must instantly revoke active user JWT refresh tokens.

### 6.3 Reliability & Fault Tolerance
- **Audit Logging Fail-Safe:** If the audit logging service is unavailable, all sensitive administrative operations (role edits, key generation) must abort and rollback transactions.
- **Sole Admin Lockout Protection:** The system must hard-block any operation that would result in zero active System Administrators.

### 6.4 Usability & Accessibility
- **WCAG 2.1 AA Compliance:** Minimum 4.5:1 contrast ratios on all permission pills, role tags, and alert banners in both light and dark themes.

---

## 7. Detailed User Stories & Engineering Tasks

### US-7.1: Security Administrator Defining Granular Custom Roles
> **As a** Corporate Security Administrator,  
> **I want to** create a custom role with selective module permissions,  
> **So that** customer support personnel can view merchant accounts without accessing financial billing ledgers.

```gherkin
Scenario: Creating a restricted support role
  Given I am on the Roles & Permissions workspace (/crm/settings/roles)
  When I click "New Role"
  And I specify Name "Tier 1 Support" and Description "Frontline customer assistance"
  And I set Customers to "Full Access", Catalogue to "View Only", and Billing to "No Access"
  And I click "Save Role"
  Then the role "Tier 1 Support" is created
  And the changes diff highlights 2 updated module permissions
  And the audit trail records the creation event with actor ID
```

- **Frontend Tasks:** Implement permission toggle state in `RolesView.tsx`; calculate `dirty` state and change diffs; enforce unique name validation.
- **Backend Tasks:** Implement `POST /api/v1/crm/roles` with module bitmask validation; log creation to audit ledger.

---

### US-7.2: Compliance Officer Conducting Security Audit via Immutable Logs
> **As a** Compliance & Regulatory Auditor,  
> **I want to** inspect and export immutable logs of administrative changes,  
> **So that** I can satisfy SOC 2 and NDPR governance requirements for our annual audit.

```gherkin
Scenario: Filtering and exporting audit log entries
  Given I am on the Audit Log screen (/crm/settings/audit)
  When I select Area "API keys" and set Actor to "Everyone"
  And I enter search query "Alpha Logistics"
  Then the table filters to show all key generations and revocations for Alpha Logistics
  When I click "Export CSV"
  Then the browser downloads a structured CSV file containing timestamp, actor, area, and diff details
```

- **Frontend Tasks:** Build debounced search and multi-dropdown filter in `AuditView.tsx`; implement client-side CSV generation utility.
- **Backend Tasks:** Implement `GET /api/v1/crm/audit-logs` with pagination, area filtering, and indexed search.

---

### US-7.3: Developer Generating Secure Production API Key
> **As a** Technical Integration Lead,  
> **I want to** generate a production API key for an approved merchant,  
> **So that** their external ERP can securely synchronize transaction data with CICOD CRM.

```gherkin
Scenario: Generating a new merchant API key
  Given I am on the Merchant API Keys screen (/crm/settings/api-keys)
  When I click "Generate Key"
  And I select merchant "Beta Retailers" and enter label "POS Cloud Sync"
  And I click "Generate Secret Token"
  Then the modal displays the full unmasked token once with a copy button
  And clicking "Copy Key" copies the token to my clipboard
  When I dismiss the modal
  Then the key appears in the table as "cicod_live_••••••••••••9X4K"
  And the full secret is never shown again
```

- **Frontend Tasks:** Build generation dialog in `ApiKeysView.tsx`; implement copy-to-clipboard feedback; enforce 1-time view lifecycle.
- **Backend Tasks:** Implement cryptographic token generator (`crypto.randomBytes`); hash token with SHA-256 for storage; return raw secret only in generation response.

---

### US-7.4: IT Administrator Triage of Stale Staff Accounts
> **As an** IT Security Operations Officer,  
> **I want to** identify and deactivate staff accounts that have been dormant for over 30 days,  
> **So that** former contractors cannot retain unauthorized access to CRM records.

```gherkin
Scenario: Identifying and deactivating dormant staff accounts
  Given I am on the Users directory (/crm/settings/users)
  When I click the "Not signed in 30+ days" tab
  Then the table filters to show all active users with lastActiveAt >= 30 days
  When I click on user "Tunde Bakare"
  And I click "Deactivate user" in the slide-out drawer
  Then user status updates immediately to "Deactivated"
  And user is moved from the Stale view to the Deactivated view
  And active JWT tokens for "Tunde Bakare" are revoked
```

- **Frontend Tasks:** Implement `isStale()` calculation; wire view tabs with live counts in `UsersView.tsx`; implement user drawer deactivation action.
- **Backend Tasks:** Implement `POST /api/v1/crm/users/{id}/deactivate` endpoint; broadcast token blacklist event to Redis.

---

### US-7.5: System Operator Updating Security Password
> **As a** CRM System Operator,  
> **I want to** update my account password with real-time validation checks,  
> **So that** my credentials comply with enterprise password complexity standards.

```gherkin
Scenario: Changing account password successfully
  Given I am on the My Profile screen (/crm/settings/profile)
  When I enter my valid current password
  And I enter a new password with 10 characters, letters, and numbers
  Then all 4 validation indicators turn green (Length, Character diversity, Difference, Match)
  And the "Update password" button becomes enabled
  When I click "Update password"
  Then a green toast confirms password update and audit trail records password modification
```

- **Frontend Tasks:** Build 4-rule reactive validator in `ProfileView.tsx`; validate current vs new password; render visual checkmark list.
- **Backend Tasks:** Implement password hash update using Argon2id; terminate all other active sessions for user.

---

## 8. Critical Edge Cases & Defensive Engineering

| Edge Case ID | Failure Scenario | Risk Impact | Defensive Engineering Strategy |
|---|---|---|---|
| **EC-7.1** | Last System Admin Deactivation Attempt | Organization locks itself out of administrative access. | System inspects active admin count prior to status change; aborts mutation if active admin count is 1. |
| **EC-7.2** | Concurrent Permission Mutation | Two admins edit the same custom role simultaneously, overwriting changes. | Implement optimistic concurrency locking via `version_id`; alert second admin if role has been modified. |
| **EC-7.3** | Audit Service Outage / Disk Exhaustion | Administrative actions occur without being recorded in audit ledger. | Strict transaction coupling: mutations are executed in atomic DB transactions with audit writes; if audit insert fails, action rolls back. |
| **EC-7.4** | API Key Replay Attack on Revocation | Revoked key continues to make API requests due to stale edge gateway cache. | Broadcast revocation via Redis pub/sub to all API gateway edge instances; purge local cache within 500ms. |
| **EC-7.5** | Malicious Actor Bulk CSV Export Attempt | Rogue insider attempts to scrape entire user/audit directory for data harvesting. | Rate limit CSV export actions to max 3 exports per hour per administrator; log full export event in security alerts. |
| **EC-7.6** | Stale Invitation Token Exploitation | Prospective user attempts to activate account using an expired invite link. | Tokens expire in exactly 7 days (168 hours); server validates expiration timestamp; prompts for admin re-invitation. |
| **EC-7.7** | Self-Demotion of Active Admin | Admin accidentally removes 'Full Access' on Settings module from their own role. | System blocks self-removal of admin privileges; requires secondary administrator to enact administrative downgrades. |

---

## 9. Key Performance Indicators (KPIs)

| Metric Category | Performance Indicator | Legacy Baseline | Sprint 7 Target | Business Impact |
|---|---|:---:|:---:|---|
| **Security** | Dormant account (>30 days) remediation time | 42 days | **< 24 hours** | Eliminates orphaned account vulnerability |
| **Governance** | Unaudited administrative mutations | 100% unaudited | **0.00% (100% Logged)** | Full SOC 2 & NDPR regulatory compliance |
| **Security** | Plaintext API secret exposures | 100% exposed in UI | **0 (Zero Exposure)** | High-security 1-time reveal vault architecture |
| **Security** | Unused API keys active > 30 days | 34% of keys | **< 2% of keys** | Proactive warning alerts prevent credential leaks |
| **Productivity** | Time to provision staff with custom role | 3.5 hours | **< 60 seconds** | Streamlined slide-out invite drawer |
| **Governance** | Audit report generation time | 2 business days | **< 2 seconds** | 1-click instant CSV export |

---

## 10. Phased Release Plan & Definition of Done

### 10.1 Phased Implementation Milestones
- **Milestone 1 (Days 1–3): Staff Directory & RBAC Matrix Engine**
  - Deliver `UsersView.tsx` with Active, Stale, Invited, and Deactivated views.
  - Implement `RolesView.tsx` granular module matrix with built-in role locks and custom role cloning.
- **Milestone 2 (Days 4–6): Immutable Audit Trail & Forensic Export**
  - Implement `AuditView.tsx` append-only ledger with area/actor filtering.
  - Wire client-side and server-side CSV export engine.
- **Milestone 3 (Days 7–9): API Key Vault & System Notification Rules**
  - Implement `ApiKeysView.tsx` 1-time token generation, masked storage, and unused key scanners.
  - Deliver `NotificationsView.tsx` event trigger rules with category mismatch analysis.
- **Milestone 4 (Day 10): Profile Security Suite & E2E Verification**
  - Deliver `ProfileView.tsx` with 4-rule password validator and E.164 phone formatting.
  - Execute end-to-end security penetration test and browser validation.

### 10.2 Definition of Done (DoD) Checklist
- [x] All 6 prototype screens (`users.html`, `roles.html`, `audit-log.html`, `api-keys.html`, `notifications.html`, `profile.html`) fully operational.
- [x] Staff directory accurately isolates stale accounts (>30 days) and supports 1-click deactivation.
- [x] RBAC permission matrix enforces No Access, View Only, and Full Access across all 7 modules.
- [x] Built-in system roles cannot be deleted or renamed.
- [x] Audit log captures all Settings mutations with append-only database immutability.
- [x] API keys are revealed in full exactly once and stored permanently masked.
- [x] Unused API keys (>30 days) trigger prominent security warning alerts.
- [x] Password validator actively enforces all 4 enterprise complexity rules in real time.
- [x] Zero TypeScript compilation errors with strict types across all settings components.
- [x] WCAG 2.1 AA accessibility contrast standards verified across all administration screens.

---

## 11. Architectural Risks, Dependencies & Mitigations

| Risk Description | Severity | Impact Description | Mitigation Strategy |
|---|:---:|---|---|
| **High Audit Log Table Growth** | Medium | Audit table accumulating millions of rows over multi-year operations, slowing queries. | Implement PostgreSQL range partitioning by month; index on composite `(area, created_at)`. |
| **Accidental Root Administrator Lockout** | Critical | Deactivating or demoting the last active administrator, leaving system unmanageable. | Database trigger hard-preventing any update that reduces active System Admin count below 1. |
| **API Gateway Invalidation Race Conditions** | High | Revoked key successfully authenticating for minutes due to distributed caching. | Enforce Redis Pub/Sub instant eviction combined with short 60-second gateway TTL fallback. |
| **Privilege Escalation via Custom Roles** | High | Operator with role-editing permissions assigning 'Full Access' to their own account. | Enforce separation of duties: only System Admins can assign or elevate administrative roles. |

---

## 12. Open Questions & Architectural Decisions

1. **Question:** Why make the Audit Log strictly read-only with no row actions (no edit, no delete)?
   - **Decision:** Forensic integrity requires that audit logs are immutable. Allowing editing or deletion—even by root administrators—violates SOC 2, ISO 27001, and NDPR regulatory compliance standards.
2. **Question:** Why reveal API secret keys only once upon generation?
   - **Decision:** Storing recoverable secrets in plaintext is a severe security vulnerability. Once generated, only the SHA-256 hash and masked preview (`••••7Q2M`) are retained, ensuring keys cannot be extracted even during a database compromise.
3. **Question:** Why categorize dormant users at 30 days of inactivity?
   - **Decision:** 30 days is the enterprise security standard for flagging stale credentials, allowing IT administrators to revoke unneeded seats and reduce the attack surface.
4. **Question:** Why provide role cloning ("Copy role")?
   - **Decision:** Configuring permissions across 7 modules with multiple access levels is tedious. Role cloning allows administrators to take an existing role (e.g. Finance) and make minor adjustments without starting from scratch.
5. **Question:** Why are notification event rules validated against template categories?
   - **Decision:** Prevents marketing copy from accidentally being sent for critical system alerts (e.g. sending a promotional discount template for an account suspension notification).

---

## 13. Comprehensive Test Cases & QA Validation Matrix

### 13.1 Test Case Execution Matrix

| Test ID | Category | Severity | Persona | Test Scenario Title | Expected Verification Outcome |
|---|---|:---:|---|---|---|
| **TC-7.1** | Functional | **Critical** | SecAdmin | Custom Role Creation & Matrix Setup | Creating 'Billing Auditor' role with custom module access saves record; appears in role selector. |
| **TC-7.2** | Security | **Critical** | SecAdmin | Last Active Admin Deactivation Guard | Attempting to deactivate the sole active System Admin displays blocking modal; status unchanged. |
| **TC-7.3** | Functional | **High** | IT Admin | Staff Invitation Token Generation | Inviting user generates valid invite token; user appears in 'Invited' tab with pending status. |
| **TC-7.4** | Security | **Critical** | SecAdmin | Instant Session Revocation on Deactivation | Clicking 'Deactivate user' updates status to 'Deactivated' and invalidates active session tokens. |
| **TC-7.5** | Functional | **Critical** | SecAdmin | One-Time API Key Generation & Vault Masking | Key is displayed once with copy button; subsequent table renders key permanently masked (`••••7Q2M`). |
| **TC-7.6** | Security | **High** | SecAdmin | Unused API Key Risk Banner Alert | Key active > 30 days with no network calls triggers amber alert banner with direct revocation link. |
| **TC-7.7** | Functional | **High** | SecAdmin | Immediate API Key Revocation | Clicking 'Revoke' immediately invalidates key; moves record to 'Revoked' tab; logs audit entry. |
| **TC-7.8** | Governance | **Critical** | Compliance | Append-Only Audit Logging Verification | Performing role modification writes immutable log row containing actor, timestamp, and diff detail. |
| **TC-7.9** | Governance | **High** | Compliance | Audit Log Filter & CSV Export | Filtering audit log by Area 'API keys' and clicking 'Export CSV' downloads complete matching dataset. |
| **TC-7.10** | Validation | **High** | Operator | 4-Rule Password Complexity Validation | Password change validates length, character diversity, difference from current, and match in real time. |
| **TC-7.11** | Governance | **High** | SecAdmin | System Role Immutability Guard | Built-in roles (System Admin, Finance) have delete and rename actions strictly disabled. |
| **TC-7.12** | Visual / A11y | **Medium** | A11y Auditor | Administrative Badge Contrast Compliance | Status pills (Active, Invited, Stale, Deactivated) meet WCAG 2.1 AA (≥ 4.5:1) in light and dark themes. |

---

### 13.2 Detailed Step-by-Step QA Procedures

#### [TC-7.1] Custom Role Creation & Module Permission Setup
- **Category:** Functional | **Severity:** Critical | **Persona:** Security Administrator
- **Preconditions:** Operator authenticated as System Administrator; on `/crm/settings/roles`.
- **Execution Steps:**
  1. Click **+ New Role** button.
  2. In the role editor pane, enter Role Name: `Support Specialist` and Description: `Frontline merchant helpdesk`.
  3. Under Module Permissions:
     - Set **Customers & 360** to `Full Access`.
     - Set **Catalogue & Pricing** to `View Only`.
     - Set **Billing & Invoicing** to `No Access`.
     - Set **Settings & Administration** to `No Access`.
  4. Verify the unsaved changes banner shows: `4 changes made`.
  5. Click **Save Role**.
- **Pass Criteria:** Toast notification confirms `Support Specialist role created`; role appears in sidebar; Audit Log records creation with user timestamp.

---

#### [TC-7.5] One-Time API Key Generation & Masked Vault Storage
- **Category:** Functional | **Severity:** Critical | **Persona:** Security Administrator
- **Preconditions:** Operator on `/crm/settings/api-keys`.
- **Execution Steps:**
  1. Click the **Generate Key** button.
  2. Select Customer: `Alpha Logistics` and enter Label: `Warehouse Logistics Bridge`.
  3. Click **Generate Secret Token**.
  4. Verify the modal displays the full unmasked token (`cicod_live_...`) with an alert: *"This token is shown once. Copy it now."*
  5. Click the **Copy Key** button. Verify clipboard confirmation.
  6. Click **Done** to close the dialog.
  7. Locate the new key row in the Active table.
- **Pass Criteria:** Key row displays as `cicod_live_••••••••••••[last4]`. There is no mechanism to unmask the secret again. Audit log records: `Generated API key for Alpha Logistics (Warehouse Logistics Bridge)`.

---

#### [TC-7.10] 4-Rule Password Complexity Real-Time Validation
- **Category:** Validation | **Severity:** High | **Persona:** CRM Operator
- **Preconditions:** Operator on `/crm/settings/profile`.
- **Execution Steps:**
  1. Scroll to the **Change Password** card.
  2. Enter valid Current Password.
  3. In New Password, type `secret` (6 chars, all letters).
  4. Observe the 4 validation checkmarks.
  5. Expand to `Secret2026!` and enter matching value in Confirm Password.
- **Pass Criteria:**
  - With `secret`: 'At least 8 characters' and 'Includes letter and number' remain red/incomplete; 'Update password' button is disabled.
  - With `Secret2026!`: All 4 rules turn green with checkmarks; 'Update password' button becomes active and enabled.
