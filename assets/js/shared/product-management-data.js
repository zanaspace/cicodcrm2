/*
 * Shared in-memory data for the restored legacy-shaped Product Management screens
 * (Service Types, Product Types, Products, Product Captions, Bundle Groups, Single Offers, Bundles).
 * Not transpiled from the Next.js source (there is no Next.js-side change in this effort) — a hand-authored
 * module in the same spirit as shared/crud-list.js and shared/editor.js, so every page reads/writes one
 * live store per entity instead of holding its own disconnected literal array.
 * Load after core.js (and after data.js, since it reads mock/catalogue's currency/period constants):
 *   <script src="../assets/js/shared/product-management-data.js"></script>
 */
(function () {
  "use strict";
  var CRM = window.CRM;
  var K = CRM.lib("mock/catalogue"); // generic Currency/Period primitives only — not the Plan/Bundle model itself.
  var PM = (CRM.pm = {});

  /** Local store: get/set/subscribe, persisted in localStorage with sessionStorage sync so it survives across reloads and demo sessions. */
  function createStore(key, initial) {
    var state = initial;
    try {
      var raw = localStorage.getItem(key) || sessionStorage.getItem(key);
      if (raw) {
        state = JSON.parse(raw);
        // Ensure state is an array if initial is an array
        if (Array.isArray(initial) && Array.isArray(state)) {
          // Merge any initial seed items that might be missing from prior saved state
          var existingIds = {};
          state.forEach(function (x) { if (x && x.id) existingIds[x.id] = true; });
          initial.forEach(function (x) {
            if (x && x.id && !existingIds[x.id]) {
              state.push(x);
            } else if (x && x.id === "bo-6") {
              // Ensure bo-6 Enterprise Plan always has price removed and Contact Us enabled
              var target = state.filter(function (s) { return s.id === "bo-6"; })[0];
              if (target) { target.pricingOptions = []; target.isCustomContact = true; target.featureScope = "Custom enterprise requests & bespoke customer SLAs"; }
            }
            // Backfill trial-expiry/downgrade fields onto rows saved before this feature existed.
            if (x && x.id && x.hasOwnProperty("trialDurationDays")) {
              var existing = state.filter(function (s) { return s.id === x.id; })[0];
              if (existing && !existing.hasOwnProperty("trialDurationDays")) {
                existing.trialDurationDays = x.trialDurationDays;
                existing.downgradeToOfferId = x.downgradeToOfferId;
              }
            }
          });
        }
      } else {
        localStorage.setItem(key, JSON.stringify(initial));
      }
    } catch (e) {}
    var listeners = [];
    return {
      get: function () { return state; },
      set: function (next) {
        state = typeof next === "function" ? next(state) : next;
        try {
          localStorage.setItem(key, JSON.stringify(state));
          sessionStorage.setItem(key, JSON.stringify(state));
        } catch (e) {}
        listeners.slice().forEach(function (l) { l(); });
      },
      subscribe: function (l) { listeners.push(l); return function () { listeners = listeners.filter(function (x) { return x !== l; }); }; },
    };
  }

  /** "DD-MM-YYYY hh:mm AM" — same format used everywhere else in the app. */
  PM.formatNow = function (d) {
    d = d || new Date();
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var h = d.getHours(), h12 = h % 12 || 12;
    return pad(d.getDate()) + "-" + pad(d.getMonth() + 1) + "-" + d.getFullYear() + " " + pad(h12) + ":" + pad(d.getMinutes()) + " " + (h < 12 ? "AM" : "PM");
  };

  PM.TENANT_TYPES = ["MERCHANT", "Financial Service Provider", "Delivery Partner"];

  PM.SUBSCRIPTION_TYPES = ["DOWN_PAYMENT", "ONE_OFF", "PERIODIC", "PER_TRANSACTION", "PERIODIC_AND_PER_TRANSACTION", "PER_USER", "PER_USER_PER_TRANSACTION"];
  PM.SUBSCRIPTION_TYPE_LABEL = {
    DOWN_PAYMENT: "Down Payment",
    ONE_OFF: "One Off",
    PERIODIC: "Periodic",
    PER_TRANSACTION: "Per Transaction",
    PERIODIC_AND_PER_TRANSACTION: "Periodic and Per Transaction",
    PER_USER: "Per User",
    PER_USER_PER_TRANSACTION: "Per User Per Transaction",
  };
  /** Cosmetic-only mapping so the shared PricingMatrix (built for the 3-value Plan/Bundle billingModel) can
   *  still show a sensible unit-label suffix next to a 7-value subscriptionType. Doesn't affect stored data. */
  PM.subscriptionTypeToBillingModel = function (subscriptionType) {
    if (subscriptionType === "PER_USER" || subscriptionType === "PER_USER_PER_TRANSACTION") return "PER_USER";
    if (subscriptionType === "PER_TRANSACTION" || subscriptionType === "PERIODIC_AND_PER_TRANSACTION") return "PER_TRANSACTION";
    return "PERIODIC";
  };

  /* ------------------------------------------------------------------ * Service Types * ------------------------------------------------------------------ */
  // Reference data: legacy Settings > App Configuration > Service Keys — the fixed set of
  // product codes a Service Type's "Service Key" field picks from (a select, not free text).
  PM.SERVICE_KEYS = ["ucg", "com", "ims", "wfm"];
  PM.serviceTypesStore = createStore("crm-proto:pm-service-types", [
    { id: "svc-1", name: "UCG_SERVICE", description: "This is a service for Unified Collection Gateway.", key: "ucg", createdBy: "Admin Admin", createdTime: "24-09-2019 06:01 PM", updatedBy: "Adetola Rabiu", updatedTime: "18-02-2020 02:39 PM", status: "Active" },
    { id: "svc-2", name: "COM_SERVICE", description: "This is a service for Customer Order Management.", key: "com", createdBy: "Admin Admin", createdTime: "24-09-2019 05:59 PM", updatedBy: "Admin Admin", updatedTime: "18-10-2019 12:14 PM", status: "Active" },
    { id: "svc-3", name: "IMS_SERVICE", description: "This is a service for Inventory Management System.", key: "ims", createdBy: "Admin Admin", createdTime: "24-09-2019 05:54 PM", updatedBy: "Admin Admin", updatedTime: "24-09-2019 06:07 PM", status: "Active" },
    { id: "svc-4", name: "WFM_SERVICE", description: "This is a service for Workflow Management System.", key: "wfm", createdBy: "Admin Admin", createdTime: "24-09-2019 02:12 PM", updatedBy: "Adetola Rabiu", updatedTime: "30-11-2019 02:00 PM", status: "Active" },
  ]);
  PM.useServiceTypes = function () { return PM.serviceTypesStore.get(); };
  PM.serviceTypeById = function (id) { return PM.useServiceTypes().filter(function (s) { return s.id === id; })[0]; };
  PM.addServiceType = function (values) {
    var now = PM.formatNow();
    PM.serviceTypesStore.set(function (prev) { return [Object.assign({ id: "svc-" + Date.now() }, values, { createdBy: CRM.fmt.CURRENT_USER, createdTime: now, updatedBy: CRM.fmt.CURRENT_USER, updatedTime: now, status: "Active" })].concat(prev); });
  };
  PM.updateServiceType = function (id, patch) {
    PM.serviceTypesStore.set(function (prev) { return prev.map(function (s) { return s.id === id ? Object.assign({}, s, patch, { updatedBy: CRM.fmt.CURRENT_USER, updatedTime: PM.formatNow() }) : s; }); });
  };
  PM.removeServiceType = function (id) { PM.serviceTypesStore.set(function (prev) { return prev.filter(function (s) { return s.id !== id; }); }); };

  /* ------------------------------------------------------------------ * Product Types * ------------------------------------------------------------------ */
  PM.productTypesStore = createStore("crm-proto:pm-product-types", [
    { id: "pt-1", name: "software", description: "", createdBy: "Admin Admin", createdTime: "24-09-2019 01:48:45 PM", updatedBy: "Adetola Rabiu", updatedTime: "07-11-2019 02:28:13 PM", status: "Active" },
    { id: "pt-2", name: "hardware", description: "", createdBy: "Admin Admin", createdTime: "24-09-2019 01:49:10 PM", updatedBy: "", updatedTime: "", status: "Active" },
    { id: "pt-3", name: "service", description: "", createdBy: "Admin Admin", createdTime: "24-09-2019 01:49:30 PM", updatedBy: "", updatedTime: "", status: "Active" },
  ]);
  PM.useProductTypes = function () { return PM.productTypesStore.get(); };
  PM.addProductType = function (values) {
    var now = PM.formatNow();
    PM.productTypesStore.set(function (prev) { return [Object.assign({ id: "pt-" + Date.now() }, values, { createdBy: CRM.fmt.CURRENT_USER, createdTime: now, updatedBy: CRM.fmt.CURRENT_USER, updatedTime: now, status: "Active" })].concat(prev); });
  };
  PM.updateProductType = function (id, patch) {
    PM.productTypesStore.set(function (prev) { return prev.map(function (s) { return s.id === id ? Object.assign({}, s, patch, { updatedBy: CRM.fmt.CURRENT_USER, updatedTime: PM.formatNow() }) : s; }); });
  };
  PM.removeProductType = function (id) { PM.productTypesStore.set(function (prev) { return prev.filter(function (s) { return s.id !== id; }); }); };

  /* ------------------------------------------------------------------ * Products * ------------------------------------------------------------------ */
  PM.productsStore = createStore("crm-proto:pm-products", [
    { id: "p-1", code: "COM001", name: "Customer Order Management.", description: "The CICOD Customer Order Management (COM) is a flexible and fully integrated single system that manages all aspects of an omnichannel business.", productType: "software", serviceType: "COM_SERVICE", createdBy: "Admin Admin", createdTime: "24-09-2019 07:23:07 PM", updatedBy: "Adetola Rabiu", updatedTime: "30-11-2019 02:01:18 PM", status: "Active" },
    { id: "p-2", code: "UCG001", name: "Unified Collections Gateway", description: "The CICOD Unified Collection Gateway (UCG) provides a robust platform for collecting payments from multiple channels.", productType: "software", serviceType: "UCG_SERVICE", createdBy: "Admin Admin", createdTime: "24-09-2019 07:13:20 PM", updatedBy: "Admin Admin", updatedTime: "24-09-2019 07:23:54 PM", status: "Active" },
    { id: "p-3", code: "IMS001", name: "Inventory Management System", description: "The CICOD Inventory Management System (IMS) tracks stock across warehouses and channels in real time.", productType: "software", serviceType: "IMS_SERVICE", createdBy: "Admin Admin", createdTime: "24-09-2019 07:30:02 PM", updatedBy: "", updatedTime: "", status: "Active" },
    { id: "p-4", code: "WFM001", name: "Workflow Manager", description: "The CICOD Workflow Manager (WFM) automates approvals and task routing across departments.", productType: "software", serviceType: "WFM_SERVICE", createdBy: "Admin Admin", createdTime: "24-09-2019 07:33:41 PM", updatedBy: "", updatedTime: "", status: "Active" },
  ]);
  PM.useProducts = function () { return PM.productsStore.get(); };
  PM.productByCode = function (code) { return PM.useProducts().filter(function (p) { return p.code === code; })[0]; };
  PM.productByName = function (name) { return PM.useProducts().filter(function (p) { return p.name === name; })[0]; };
  PM.addProduct = function (values) {
    var now = PM.formatNow();
    PM.productsStore.set(function (prev) { return [Object.assign({ id: "p-" + Date.now() }, values, { createdBy: CRM.fmt.CURRENT_USER, createdTime: now, updatedBy: CRM.fmt.CURRENT_USER, updatedTime: now, status: "Active" })].concat(prev); });
  };
  PM.updateProduct = function (id, patch) {
    PM.productsStore.set(function (prev) { return prev.map(function (s) { return s.id === id ? Object.assign({}, s, patch, { updatedBy: CRM.fmt.CURRENT_USER, updatedTime: PM.formatNow() }) : s; }); });
  };
  PM.removeProduct = function (id) { PM.productsStore.set(function (prev) { return prev.filter(function (s) { return s.id !== id; }); }); };

  /* ------------------------------------------------------------------ * Product Captions * ------------------------------------------------------------------ */
  PM.productCaptionsStore = createStore("crm-proto:pm-product-captions", [
    { id: "pc-1", name: "Returns & Refunds", description: "Returns & Refunds", product: "Customer Order Management.", createdBy: "Adeola Adesina", createdTime: "02-02-2022 11:14:53 PM", updatedBy: "", updatedTime: "", status: "Active" },
    { id: "pc-2", name: "Dedicated Account Manager", description: "Access to an Account Manager dedicated to support your account", product: "Workflow Manager", createdBy: "Adeola Adesina", createdTime: "31-01-2022 06:42:53 PM", updatedBy: "", updatedTime: "", status: "Active" },
  ]);
  PM.useProductCaptions = function () { return PM.productCaptionsStore.get(); };
  PM.productCaptionsForProduct = function (productName) { return PM.useProductCaptions().filter(function (c) { return c.product === productName; }); };
  PM.addProductCaption = function (values) {
    PM.productCaptionsStore.set(function (prev) { return [Object.assign({ id: "pc-" + Date.now() }, values, { createdBy: CRM.fmt.CURRENT_USER, createdTime: PM.formatNow(), updatedBy: "", updatedTime: "", status: "Active" })].concat(prev); });
  };
  PM.updateProductCaption = function (id, patch) {
    PM.productCaptionsStore.set(function (prev) { return prev.map(function (s) { return s.id === id ? Object.assign({}, s, patch, { updatedBy: CRM.fmt.CURRENT_USER, updatedTime: PM.formatNow() }) : s; }); });
  };
  PM.removeProductCaption = function (id) { PM.productCaptionsStore.set(function (prev) { return prev.filter(function (s) { return s.id !== id; }); }); };

  /* ------------------------------------------------------------------ * Bundle Groups * ------------------------------------------------------------------ */
  PM.bundleGroupsStore = createStore("crm-proto:pm-bundle-groups", [
    { id: "bg-7", name: "CICOD Workspace Offers", key: "cicod_workspace_offers", description: "Unified Bundle Group for CICOD Workspace: Free, Teams, Business, and Enterprise plans with user license and storage limits.", createdBy: "Williams Tomita", createdTime: "07-09-2020 01:05:00 PM", updatedBy: "", updatedTime: "", status: "Active" },
    { id: "bg-1", name: "NIPOST", key: "nipost_bundles", description: "for NIPOST project", createdBy: "Adeola Adesina", createdTime: "06-03-2024 09:52:59 AM", updatedBy: "", updatedTime: "", status: "Active" },
    { id: "bg-2", name: "CICOD Enterprise", key: "cicod_enterprise", description: "This is a bundle group for CICOD Enterprise Product", createdBy: "Williams Tomita", createdTime: "07-09-2020 12:56:17 PM", updatedBy: "", updatedTime: "", status: "Active" },
    { id: "bg-3", name: "CICOD Supply Chain", key: "cicod_supply_chain", description: "Bundle group for CICOD Supply Chain products", createdBy: "Williams Tomita", createdTime: "07-09-2020 01:02:00 PM", updatedBy: "", updatedTime: "", status: "Active" },
    { id: "bg-4", name: "CICOD eCommerce", key: "cicod_ecommerce", description: "Bundle group for CICOD eCommerce products", createdBy: "Williams Tomita", createdTime: "07-09-2020 01:03:00 PM", updatedBy: "", updatedTime: "", status: "Active" },
    { id: "bg-5", name: "CICOD MAP", key: "cicod_map", description: "Bundle group for CICOD MAP products", createdBy: "Williams Tomita", createdTime: "07-09-2020 01:04:00 PM", updatedBy: "", updatedTime: "", status: "Active" },
    { id: "bg-6", name: "CICOD", key: "cicod", description: "General CICOD bundle group", createdBy: "Williams Tomita", createdTime: "07-09-2020 01:05:00 PM", updatedBy: "", updatedTime: "", status: "Active" },
  ]);
  PM.useBundleGroups = function () { return PM.bundleGroupsStore.get(); };
  PM.bundleGroupByName = function (name) { return PM.useBundleGroups().filter(function (g) { return g.name === name; })[0]; };
  PM.addBundleGroup = function (values) {
    PM.bundleGroupsStore.set(function (prev) { return [Object.assign({ id: "bg-" + Date.now() }, values, { createdBy: CRM.fmt.CURRENT_USER, createdTime: PM.formatNow(), updatedBy: "", updatedTime: "", status: "Active" })].concat(prev); });
  };
  PM.updateBundleGroup = function (id, patch) {
    PM.bundleGroupsStore.set(function (prev) { return prev.map(function (s) { return s.id === id ? Object.assign({}, s, patch, { updatedBy: CRM.fmt.CURRENT_USER, updatedTime: PM.formatNow() }) : s; }); });
  };
  PM.removeBundleGroup = function (id) { PM.bundleGroupsStore.set(function (prev) { return prev.filter(function (s) { return s.id !== id; }); }); };

  /* ------------------------------------------------------------------ * Service Features (generic per-product checklist, concept ported from
   * mock/catalogue's featuresStore but keyed by this module's own Product codes). * ------------------------------------------------------------------ */
  PM.serviceFeaturesStore = createStore("crm-proto:pm-service-features", [
    { id: "sf-1", productCode: "COM001", name: "Order tracking" },
    { id: "sf-2", productCode: "COM001", name: "Returns & refunds" },
    { id: "sf-3", productCode: "UCG001", name: "Multi-channel collections" },
    { id: "sf-4", productCode: "UCG001", name: "Settlement reporting" },
    { id: "sf-5", productCode: "IMS001", name: "Real-time stock sync" },
    { id: "sf-6", productCode: "WFM001", name: "Approval routing" },
  ]);
  PM.useServiceFeatures = function () { return PM.serviceFeaturesStore.get(); };
  PM.serviceFeaturesForProduct = function (productCode) { return PM.useServiceFeatures().filter(function (f) { return f.productCode === productCode; }); };
  PM.addServiceFeature = function (productCode, name) {
    var f = { id: "sf-" + Date.now(), productCode: productCode, name: name };
    PM.serviceFeaturesStore.set(function (prev) { return prev.concat([f]); });
    return f;
  };

  /* ------------------------------------------------------------------ * Single Offers (Product Offers) * ------------------------------------------------------------------ */
  PM.singleOffersStore = createStore("crm-proto:pm-single-offers", [
    { id: "so-1", offerCode: "UCG009", offerName: "Premium", product: "Unified Collections Gateway", tenantType: "MERCHANT", productCaptionIds: [], serviceFeatureIds: ["sf-3", "sf-4"], subscriptionType: "PER_USER", pricingOptions: [{ currency: "NGN", period: "MONTHLY", amount: 15000 }], isRecommended: true, hasTrial: true, priority: 1, createdBy: "Williams Tomita", createdTime: "08-09-2020 04:08:15 AM", updatedBy: "Isaac Adegunle", updatedTime: "24-08-2021 01:13:47 PM", webVisibility: true, status: "Active" },
    { id: "so-2", offerCode: "UCG008", offerName: "Standard", product: "Unified Collections Gateway", tenantType: "MERCHANT", productCaptionIds: [], serviceFeatureIds: ["sf-3"], subscriptionType: "PER_USER", pricingOptions: [{ currency: "NGN", period: "MONTHLY", amount: 8000 }], isRecommended: false, hasTrial: false, priority: 2, createdBy: "Williams Tomita", createdTime: "08-09-2020 04:03:37 AM", updatedBy: "Isaac Adegunle", updatedTime: "24-08-2021 01:15:53 PM", webVisibility: true, status: "Active" },
  ]);
  PM.useSingleOffers = function () { return PM.singleOffersStore.get(); };
  PM.singleOfferById = function (id) { return PM.useSingleOffers().filter(function (s) { return s.id === id; })[0]; };
  PM.singleOffersForProduct = function (productName) { return PM.useSingleOffers().filter(function (s) { return s.product === productName; }); };
  PM.addSingleOffer = function (values) {
    PM.singleOffersStore.set(function (prev) { return [Object.assign({ id: "so-" + Date.now() }, values, { createdBy: CRM.fmt.CURRENT_USER, createdTime: PM.formatNow(), updatedBy: "", updatedTime: "", status: "Active", webVisibility: true })].concat(prev); });
  };
  PM.updateSingleOffer = function (id, patch) {
    PM.singleOffersStore.set(function (prev) { return prev.map(function (s) { return s.id === id ? Object.assign({}, s, patch, { updatedBy: CRM.fmt.CURRENT_USER, updatedTime: PM.formatNow() }) : s; }); });
  };
  PM.removeSingleOffer = function (id) { PM.singleOffersStore.set(function (prev) { return prev.filter(function (s) { return s.id !== id; }); }); };

  /* ------------------------------------------------------------------ * Bundles (Bundle Offers) * ------------------------------------------------------------------ */
  PM.bundleOffersStore = createStore("crm-proto:pm-bundle-offers", [
    { id: "bo-3", bundleCode: "CWS-FREE", bundleName: "Free Plan", bundleGroup: "CICOD Workspace Offers", tenantType: "MERCHANT", productOfferSelections: [{ product: "Customer Order Management.", offerId: "so-2" }], subscriptionType: "PER_USER", pricingOptions: [{ currency: "NGN", period: "MONTHLY", amount: 0 }], userLicenseMin: 1, userLicenseMax: 1, storageGb: 5, hasTrial: false, trialDurationDays: 0, downgradeToOfferId: "", isRecommended: false, priority: 1, featureScope: "Standard features across board", createdBy: "Williams Tomita", createdTime: "08-09-2020 05:00:00 AM", webVisibility: true, status: "Active" },
    { id: "bo-4", bundleCode: "CWS-TEAMS", bundleName: "Teams Plan", bundleGroup: "CICOD Workspace Offers", tenantType: "MERCHANT", productOfferSelections: [{ product: "Customer Order Management.", offerId: "so-2" }], subscriptionType: "PER_USER", pricingOptions: [{ currency: "NGN", period: "MONTHLY", amount: 15000 }], userLicenseMin: 2, userLicenseMax: 10, storageGb: 50, hasTrial: true, trialDurationDays: 14, downgradeToOfferId: "bo-3", isRecommended: true, priority: 1, featureScope: "Standard features across board", createdBy: "Williams Tomita", createdTime: "08-09-2020 05:10:00 AM", webVisibility: true, status: "Active" },
    { id: "bo-5", bundleCode: "CWS-BIZ", bundleName: "Business Plan", bundleGroup: "CICOD Workspace Offers", tenantType: "MERCHANT", productOfferSelections: [{ product: "Customer Order Management.", offerId: "so-1" }], subscriptionType: "PER_USER", pricingOptions: [{ currency: "NGN", period: "MONTHLY", amount: 45000 }], userLicenseMin: 10, userLicenseMax: 50, storageGb: 250, hasTrial: true, trialDurationDays: 14, downgradeToOfferId: "bo-4", isRecommended: false, priority: 2, featureScope: "Standard features across board", createdBy: "Williams Tomita", createdTime: "08-09-2020 05:20:00 AM", webVisibility: true, status: "Active" },
    { id: "bo-6", bundleCode: "CWS-ENT", bundleName: "Enterprise Plan", bundleGroup: "CICOD Workspace Offers", tenantType: "MERCHANT", productOfferSelections: [{ product: "Customer Order Management.", offerId: "so-1" }, { product: "Unified Collections Gateway", offerId: "so-1" }], subscriptionType: "PER_USER", pricingOptions: [], userLicenseMin: 50, userLicenseMax: 500, storageGb: 1000, hasTrial: true, trialDurationDays: 30, downgradeToOfferId: "bo-5", isRecommended: false, priority: 3, isCustomContact: true, featureScope: "Custom enterprise requests & bespoke customer SLAs", createdBy: "Williams Tomita", createdTime: "08-09-2020 05:30:00 AM", webVisibility: true, status: "Active" },
    { id: "bo-1", bundleCode: "NIP001", bundleName: "Nipost Merchant", bundleGroup: "NIPOST", tenantType: "MERCHANT", productOfferSelections: [{ product: "Unified Collections Gateway", offerId: "so-2" }], subscriptionType: "PER_USER", pricingOptions: [{ currency: "NGN", period: "MONTHLY", amount: 8000 }], userLicenseMin: 1, userLicenseMax: 5, storageGb: 50, hasTrial: false, trialDurationDays: 0, downgradeToOfferId: "", isRecommended: false, priority: 1, featureScope: "Standard features across board", createdBy: "Adeola Adesina", createdTime: "06-03-2024 09:58:25 AM", webVisibility: false, status: "Active" },
    { id: "bo-2", bundleCode: "CICODENTERPRISE002", bundleName: "Elite Plus", bundleGroup: "CICOD Enterprise", tenantType: "MERCHANT", productOfferSelections: [{ product: "Unified Collections Gateway", offerId: "so-1" }], subscriptionType: "PER_USER", pricingOptions: [{ currency: "NGN", period: "MONTHLY", amount: 15000 }], userLicenseMin: 1, userLicenseMax: 25, storageGb: 200, hasTrial: true, trialDurationDays: 14, downgradeToOfferId: "", isRecommended: false, priority: 1, featureScope: "Standard features across board", createdBy: "Williams Tomita", createdTime: "08-09-2020 05:22:10 AM", webVisibility: true, status: "Active" },
  ]);
  PM.useBundleOffers = function () { return PM.bundleOffersStore.get(); };
  PM.bundleOfferById = function (id) { return PM.useBundleOffers().filter(function (b) { return b.id === id; })[0]; };
  PM.bundleOffersForGroup = function (groupName) {
    if (!groupName) return [];
    return PM.useBundleOffers().filter(function (b) {
      return (b.bundleGroup || "").trim().toLowerCase() === groupName.trim().toLowerCase();
    });
  };
  PM.addBundleOffer = function (values) {
    PM.bundleOffersStore.set(function (prev) { return [Object.assign({ id: "bo-" + Date.now() }, values, { createdBy: CRM.fmt.CURRENT_USER, createdTime: PM.formatNow(), updatedBy: "", updatedTime: "", status: "Active", webVisibility: true })].concat(prev); });
  };
  PM.updateBundleOffer = function (id, patch) {
    PM.bundleOffersStore.set(function (prev) { return prev.map(function (s) { return s.id === id ? Object.assign({}, s, patch, { updatedBy: CRM.fmt.CURRENT_USER, updatedTime: PM.formatNow() }) : s; }); });
  };
  PM.removeBundleOffer = function (id) { PM.bundleOffersStore.set(function (prev) { return prev.filter(function (s) { return s.id !== id; }); }); };

  /** Re-exported so editor pages don't each need their own `CRM.lib("mock/catalogue")` just for these primitives. */
  PM.CURRENCIES = K.CURRENCIES;
  PM.PERIODS = K.PERIODS;
  PM.PERIOD_LABEL = K.PERIOD_LABEL;
})();
