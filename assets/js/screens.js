/*
 * Every HTML screen in this site, grouped by the roadmap sprint that delivers it.
 * Read by roadmap.html (roadmap "Built Screens" tab) and sprint-8-launch/screen-inventory.html.
 * file: path from the site root · route: the Next.js route it replaces · source: Next.js files it was converted from.
 * open: optional query string used for the "Open" link (detail pages need a record id).
 */
window.CRM_SCREENS = [
  // Sprint 0 — Design System & Core UI Atoms
  { sprint: 0, title: "UI Kit — core atoms", file: "sprint-0-design-system/ui-kit.html", route: "/crm/ui-kit (new)", source: ["src/components/ui/*.tsx", "src/app/globals.css"], desc: "Tokens, buttons, badges, status colours, alerts, table, pagination, select, modal, drawer, confirm dialog, toasts, row menus, column toggle, switch rows, stepper and charts — every shared primitive, live." },
  { sprint: 0, title: "Premium style guide", file: "sprint-0-design-system/styleguide.html", route: "—", source: ["cicod_premium_styleguide.html"], desc: "The source style guide the tokens were translated from (Paper & Navy, Sora + Inter)." },

  // Sprint 1 — App Shell, Navigation & Module Scaffolding
  { sprint: 1, title: "Dashboard (app shell)", file: "sprint-1-app-shell/dashboard.html", route: "/", source: ["src/app/Dashboard.tsx", "src/components/layout/*"], desc: "Collapsible 2-level sidebar, favorites, dynamic breadcrumbs, theme switch, profile menu and the ops home." },
  { sprint: 1, title: "Sign in", file: "sprint-1-app-shell/login.html", route: "/login", source: ["src/app/login/LoginView.tsx"], desc: "Sign-in screen shown after Log out." },

  // Sprint 2 — Commercial Catalogue & Pricing Matrix
  { sprint: 2, title: "Currencies", file: "sprint-2-catalogue/currencies.html", route: "/crm/settings/currencies", source: ["src/app/crm/settings/components/ReferenceView.tsx"], desc: "Settings > Business Setup, restored as its own flat page matching the legacy IA." },
  { sprint: 2, title: "Continents", file: "sprint-2-catalogue/continents.html", route: "/crm/settings/continents", source: ["src/app/crm/settings/components/ReferenceView.tsx"], desc: "Settings > Business Setup; read-only, derived from Countries." },
  { sprint: 2, title: "Countries", file: "sprint-2-catalogue/countries.html", route: "/crm/settings/countries", source: ["src/app/crm/settings/components/ReferenceView.tsx"], desc: "Settings > Business Setup, restored as its own flat page; States live on their own page." },
  { sprint: 2, title: "States", file: "sprint-2-catalogue/states.html", route: "/crm/settings/states", source: ["src/app/crm/settings/components/ReferenceView.tsx"], desc: "Settings > Business Setup; flat list across every country, with a Country column." },
  { sprint: 2, title: "Counties", file: "sprint-2-catalogue/counties.html", route: "/crm/settings/counties", source: ["src/app/crm/settings/components/ReferenceView.tsx"], desc: "Settings > Business Setup; flat list across every state, with Country and State columns." },
  { sprint: 2, title: "Business Sectors", file: "sprint-2-catalogue/business-sectors.html", route: "/crm/settings/business-sectors", source: ["src/app/crm/settings/components/ReferenceView.tsx"], desc: "Settings > Business Setup, restored as its own flat page; Business Types live on their own page." },
  { sprint: 2, title: "Business Types", file: "sprint-2-catalogue/business-types.html", route: "/crm/settings/business-types", source: ["src/app/crm/settings/components/ReferenceView.tsx"], desc: "Settings > Business Setup; flat list across every sector, with a Sector column." },
  { sprint: 2, title: "Payment Channel", file: "sprint-2-catalogue/payment-channel.html", route: "/crm/settings/payment-channel", source: ["src/app/crm/settings/components/ReferenceView.tsx"], desc: "Settings > Business Setup, restored as its own flat page matching the legacy IA." },
  { sprint: 2, title: "Service Types", file: "sprint-2-catalogue/service-types.html", route: "/crm/service-type", source: ["src/app/crm/service-type/page.tsx"], desc: "Top-level Service Configuration, matching the legacy IA." },
  { sprint: 2, title: "Service Type Editor", file: "sprint-2-catalogue/service-type-editor.html", route: "/crm/service-type/[id]", open: "id=new", source: ["src/app/crm/service-type/components/ServiceTypeModal.tsx"], desc: "Create/edit as a separate full page, matching the legacy flow." },
  { sprint: 2, title: "Product Types", file: "sprint-2-catalogue/product-types.html", route: "/crm/product-management/product-types", source: ["src/app/crm/product-management/product-types/page.tsx", "ProductTypeModal.tsx"], desc: "Top-level Product Management, matching the legacy IA." },
  { sprint: 2, title: "Bundle Groups", file: "sprint-2-catalogue/bundle-groups.html", route: "/crm/product-management/bundle-groups", source: ["src/app/crm/product-management/bundle-groups/page.tsx", "BundleGroupModal.tsx"], desc: "Top-level Product Management; the single live source Bundles reads from." },
  { sprint: 2, title: "Products", file: "sprint-2-catalogue/legacy-products.html", route: "/crm/product-management/products", source: ["src/app/crm/product-management/products/page.tsx"], desc: "Restored to the sidebar; create/edit moved to a separate full page." },
  { sprint: 2, title: "Product Editor", file: "sprint-2-catalogue/product-editor.html", route: "/crm/product-management/products/[id]", open: "id=new", source: ["src/app/crm/product-management/products/components/ProductModal.tsx"], desc: "View/create/edit as a separate full page, matching the legacy flow." },
  { sprint: 2, title: "Product Captions", file: "sprint-2-catalogue/legacy-product-captions.html", route: "/crm/product-management/product-captions", source: ["src/app/crm/product-management/product-captions/page.tsx"], desc: "Restored to the sidebar; Product picker now reads the live Products list." },
  { sprint: 2, title: "Single Offers", file: "sprint-2-catalogue/legacy-single-offers.html", route: "/crm/product-management/offers/single-offers", source: ["src/app/crm/product-management/offers/single-offers/page.tsx"], desc: "Restored to the sidebar; create/edit moved to a separate 4-step editor." },
  { sprint: 2, title: "Single Offer Editor (4 steps)", file: "sprint-2-catalogue/single-offer-editor.html", route: "/crm/product-management/offers/single-offers/[id]", open: "id=new", source: ["src/app/crm/product-management/offers/single-offers/components/SingleOfferModal.tsx"], desc: "Product Information, Features Setup, Subscription (7 types + pricing), Other Information — restored to the full legacy field set." },
  { sprint: 2, title: "Bundles", file: "sprint-2-catalogue/legacy-bundle-offers.html", route: "/crm/product-management/offers/bundles", source: ["src/app/crm/product-management/offers/bundles/page.tsx"], desc: "Restored to the sidebar; create/edit moved to a separate 5-step editor." },
  { sprint: 2, title: "Bundle Offer Editor (5 steps)", file: "sprint-2-catalogue/bundle-offer-editor.html", route: "/crm/product-management/offers/bundles/[id]", open: "id=new", source: ["src/app/crm/product-management/offers/bundles/components/BundleOfferModal.tsx"], desc: "Bundle Information, Product Offer Selection, Add Bundle Group, Subscription Options (license min/max, storage), Others — restored to the full legacy field set." },

  // Sprint 3 — Customer Management & Customer 360
  { sprint: 3, title: "Customers", file: "sprint-3-customers/customers.html", route: "/crm/customer-mgt/customers", source: ["src/app/crm/customer-mgt/customers/components/CustomersView.tsx", "AddCustomerModal.tsx"], desc: "Omni-search directory with segment pills, health badges and the 4-step New Customer wizard (?new=1)." },
  { sprint: 3, title: "Customer 360", file: "sprint-3-customers/customer-360.html", route: "/crm/customer-mgt/customers/[id]", open: "id=23491", source: ["src/app/crm/customer-mgt/customers/[id]/components/*"], desc: "Header KPIs, tabs, safe suspend workflow, record payment." },

  // Sprint 4 — Billing, Payments, Collections & Dunning
  { sprint: 4, title: "Billing Overview", file: "sprint-4-billing/overview.html", route: "/crm/billing", source: ["src/app/crm/billing/components/BillingOverview.tsx"], desc: "Executive financial health dashboard." },
  { sprint: 4, title: "Payments", file: "sprint-4-billing/payments.html", route: "/crm/billing/payments", source: ["src/app/crm/billing/components/PaymentsView.tsx"], desc: "Real payment states with attempt drawer and payment links." },
  { sprint: 4, title: "Collections", file: "sprint-4-billing/collections.html", route: "/crm/billing/collections", source: ["src/app/crm/billing/components/CollectionsView.tsx", "actions.tsx"], desc: "Collections workbench and ready-to-suspend queue." },
  { sprint: 4, title: "Dunning Policies", file: "sprint-4-billing/dunning-policies.html", route: "/crm/billing/dunning", source: ["src/app/crm/billing/components/DunningView.tsx"], desc: "Policies with coverage indicator." },
  { sprint: 4, title: "Dunning Policy Editor", file: "sprint-4-billing/policy-editor.html", route: "/crm/billing/dunning/[id]", open: "id=new", source: ["src/app/crm/billing/components/PolicyEditor.tsx", "Timeline.tsx"], desc: "Policy builder with interactive timeline." },

  // Sprint 5 — Growth Pipeline: Leads & Partners
  { sprint: 5, title: "Leads", file: "sprint-5-growth/leads.html", route: "/crm/growth/leads", source: ["src/app/crm/growth/components/LeadsView.tsx", "NewLeadDrawer.tsx", "stages.tsx"], desc: "Leads list and Kanban board by stage." },
  { sprint: 5, title: "Lead detail", file: "sprint-5-growth/lead.html", route: "/crm/growth/leads/[id]", open: "id=L-1001", source: ["src/app/crm/growth/components/LeadView.tsx"], desc: "Lead record with conversion to customer." },
  { sprint: 5, title: "Partners", file: "sprint-5-growth/partners.html", route: "/crm/growth/partners", source: ["src/app/crm/growth/components/PartnersView.tsx", "partnerActions.tsx"], desc: "Partner directory with verification." },
  { sprint: 5, title: "Partner detail", file: "sprint-5-growth/partner.html", route: "/crm/growth/partners/[id]", open: "id=p-ice-01", source: ["src/app/crm/growth/components/PartnerView.tsx"], desc: "Partner record, referrals and commission." },
  { sprint: 5, title: "Commission Plans", file: "sprint-5-growth/commission-plans.html", route: "/crm/growth/commission", source: ["src/app/crm/growth/components/CommissionView.tsx"], desc: "Commission plans for partners." },

  // Sprint 6 — Messaging, Campaigns & Trigger Engine
  { sprint: 6, title: "Campaigns", file: "sprint-6-messaging/campaigns.html", route: "/crm/growth/campaigns", source: ["src/app/crm/growth/components/CampaignsView.tsx"], desc: "Campaign list." },
  { sprint: 6, title: "Campaign builder", file: "sprint-6-messaging/campaign-editor.html", route: "/crm/growth/campaigns/[id]", open: "id=new", source: ["src/app/crm/growth/components/CampaignEditor.tsx"], desc: "5-step campaign builder and results." },
  { sprint: 6, title: "Message Templates", file: "sprint-6-messaging/templates.html", route: "/crm/growth/messaging", source: ["src/app/crm/growth/components/TemplatesView.tsx"], desc: "Unified template library with live variable tags." },
  { sprint: 6, title: "Subscribers", file: "sprint-6-messaging/subscribers.html", route: "/crm/growth/messaging/subscribers", source: ["src/app/crm/growth/components/SubscribersView.tsx"], desc: "Newsletter subscribers." },
  { sprint: 6, title: "Contact Group Lifecycle", file: "sprint-6-messaging/contact-group-lifecycle.html", route: "/crm/contact-group-lifecycle", source: ["src/app/crm/contact-group-lifecycle/page.tsx"], desc: "Marketing › Contact Groups." },
  { sprint: 6, title: "Contact Group Types", file: "sprint-6-messaging/contact-group-types.html", route: "/crm/contact-group-type", source: ["src/app/crm/contact-group-type/page.tsx"], desc: "Marketing › Contact Groups." },
  { sprint: 6, title: "Manage Contact Groups", file: "sprint-6-messaging/contact-groups.html", route: "/crm/manage-contact-group", source: ["src/app/crm/manage-contact-group/page.tsx"], desc: "Marketing › Contact Groups." },
  { sprint: 6, title: "Marketing Channels", file: "sprint-6-messaging/marketing-channels.html", route: "/crm/marketing-channel", source: ["src/app/crm/marketing-channel/page.tsx"], desc: "Marketing channels." },

  // Sprint 7 — Administration, RBAC, Keys & Audit Logging
  { sprint: 7, title: "Users", file: "sprint-7-admin/users.html", route: "/crm/settings/users", source: ["src/app/crm/settings/components/UsersView.tsx"], desc: "Staff users and invitations." },
  { sprint: 7, title: "Roles & Permissions", file: "sprint-7-admin/roles.html", route: "/crm/settings/roles", source: ["src/app/crm/settings/components/RolesView.tsx"], desc: "Fine-grained permission matrix." },
  { sprint: 7, title: "Audit Log", file: "sprint-7-admin/audit-log.html", route: "/crm/settings/audit", source: ["src/app/crm/settings/components/AuditView.tsx"], desc: "Immutable audit trail." },
  { sprint: 7, title: "My Profile", file: "sprint-7-admin/profile.html", route: "/crm/settings/profile", source: ["src/app/crm/settings/components/ProfileView.tsx"], desc: "Profile and security." },
  { sprint: 7, title: "Merchant API Keys", file: "sprint-7-admin/api-keys.html", route: "/crm/settings/api-keys", source: ["src/app/crm/settings/components/ApiKeysView.tsx"], desc: "Secure API key generation." },
  { sprint: 7, title: "Notifications", file: "sprint-7-admin/notifications.html", route: "/crm/settings/notifications", source: ["src/app/crm/settings/components/NotificationsView.tsx"], desc: "Notification rules." },

  // Sprint 8 — Backend Integration, QA & Production Launch
  { sprint: 8, title: "Screen inventory & launch checklist", file: "sprint-8-launch/screen-inventory.html", route: "/crm/launch (new)", source: ["assets/js/screens.js"], desc: "Every converted screen, its Next.js route and source, with a per-screen sign-off checklist." },
];
