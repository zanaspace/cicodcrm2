/*
 * Helpers shared by the Campaigns list and the Campaign editor (Sprint 6):
 * CAMPAIGN_BADGE from growth/components/CampaignsView.tsx, and useRecipients / previewFor / duplicate
 * from growth/components/CampaignEditor.tsx.
 * Load after core.js:  <script src="../assets/js/shared/campaign-shared.js"></script>
 */
(function () {
  "use strict";
  var CRM = window.CRM, fmt = CRM.fmt;
  var G = CRM.lib("mock/growth"), C = CRM.lib("mock/customers"), M = CRM.lib("mock/messaging");
  var S = (CRM.campaignShared = {});

  /** Campaign statuses mapped onto the shared badge colours. */
  S.CAMPAIGN_BADGE = { Draft: "Draft", Scheduled: "trial", Running: "Live", Completed: "Archived", Cancelled: "Suspended" };

  /** useRecipients(audience): the people an audience reaches today, from the live stores. */
  S.recipients = function (a) {
    return G.resolveAudience(a, G.leadsStore.get(), G.partnersStore.get(), C.customersStore.get());
  };

  /** previewFor(body, recipient): fill a template with the first recipient's details. */
  S.previewFor = function (body, r) {
    var c = r && r.customer;
    var sub = c ? C.subscriptionLabel(c.subscription) : undefined;
    return M.fillTemplate(body, {
      contactName: r ? r.contact.split(" ")[0] : undefined, company: r ? r.name : undefined,
      plan: sub ? sub.group + " " + sub.name : undefined, amount: c ? fmt.formatMoney(C.monthlyValue(c)) : undefined,
      dueDate: c ? fmt.formatDate(c.subscription.trialEndsAt != null ? c.subscription.trialEndsAt : c.subscription.renewsAt) : undefined, domain: c ? c.domain : undefined,
    });
  };

  /** "Duplicate as draft": copy, toast, open the copy. */
  S.duplicate = function (c) {
    var id = fmt.newId("cmp");
    G.upsertCampaign(Object.assign({}, c, { id: id, name: c.name + " (copy)", draft: true, cancelled: false, startAt: null, endAt: null, results: undefined, createdBy: fmt.CURRENT_USER, createdAt: fmt.daysFromToday(0) }));
    CRM.toast.success("Copied as a draft");
    CRM.go("/crm/growth/campaigns/" + id);
  };

  /** Stores a campaign screen depends on. */
  S.stores = function () {
    return [G.campaignsStore, M.templatesStore, G.leadsStore, G.partnersStore, G.stagesStore, C.customersStore];
  };
})();
