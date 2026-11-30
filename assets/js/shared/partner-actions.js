/*
 * Port of src/app/crm/growth/components/partnerActions.tsx (partnerMenu, PartnerDialogs) plus PARTNER_BADGE
 * from PartnersView.tsx — shared by the Partners list and the Partner page.
 * Load after core.js:  <script src="../assets/js/shared/partner-actions.js"></script>
 *
 *   CRM.partnerActions.menu(p, open)          -> RowActionsMenu actions; open(action) with "verify"|"reject"|"suspend"|"reactivate"
 *   CRM.partnerActions.dialog(p, action, onClose) -> opens the matching ConfirmDialog (verification and rejection always ask first)
 *   CRM.partnerActions.PARTNER_BADGE         -> partner status -> shared badge status
 */
(function () {
  "use strict";
  var CRM = window.CRM;
  var G = CRM.lib("mock/growth");
  var A = (CRM.partnerActions = {});

  /** Partner statuses on the shared badge colours. */
  A.PARTNER_BADGE = { Pending: "Pending", Verified: "Active", Suspended: "Suspended", Rejected: "Archived" };

  /** Menu items for a partner, depending on where it is in verification. */
  A.menu = function (p, open) {
    if (p.status === "Pending") return [
      { label: "Verify partner", icon: "BadgeCheck", onSelect: function () { open("verify"); } },
      { label: "Reject application", icon: "XCircle", danger: true, onSelect: function () { open("reject"); } },
    ];
    if (p.status === "Verified") return [{ label: "Suspend partner", icon: "Ban", danger: true, onSelect: function () { open("suspend"); } }];
    return [{ label: "Reactivate partner", icon: "RotateCcw", onSelect: function () { open("reactivate"); } }];
  };

  /** <PartnerDialogs partner action onClose>: one dialog per partner action. */
  A.dialog = function (p, action, onClose) {
    var done = function () { if (onClose) onClose(); };
    var docs = p.documents.length;
    if (action === "verify") {
      return CRM.ui.confirm({
        icon: "BadgeCheck",
        title: "Verify " + p.name + "?",
        description: "Verified partners can refer customers and earn commission.",
        impact: [docs + " document" + (docs === 1 ? "" : "s") + " on file" + (docs === 0 ? ": none uploaded yet, check identity another way" : ""), "Type: " + p.type],
        confirmLabel: "Verify partner",
      }).then(function (r) { if (r) { G.setPartnerStatus(p.id, "Verified"); done(); CRM.toast.success(p.name + " verified"); } else done(); });
    }
    if (action === "reject") {
      return CRM.ui.confirm({
        tone: "danger", icon: "XCircle",
        title: "Reject " + p.name + "?",
        description: "They are told by email and can apply again.",
        reasons: ["Documents unclear", "Identity not confirmed", "Duplicate application", "Not a fit", "Other"],
        confirmLabel: "Reject application",
      }).then(function (r) { if (r) { G.setPartnerStatus(p.id, "Rejected", r.reason); done(); CRM.toast.success(p.name + " rejected"); } else done(); });
    }
    if (action === "suspend") {
      var n = p.referred.length;
      return CRM.ui.confirm({
        tone: "danger", icon: "Ban",
        title: "Suspend " + p.name + "?",
        description: "They stop earning commission until reactivated. Customers they referred are not affected.",
        impact: [n + " referred customer" + (n === 1 ? "" : "s") + " stay as they are"],
        reasons: ["Policy breach", "Inactive", "Payment dispute", "Partner request", "Other"],
        confirmLabel: "Suspend partner",
      }).then(function (r) { if (r) { G.setPartnerStatus(p.id, "Suspended", r.reason); done(); CRM.toast.success(p.name + " suspended"); } else done(); });
    }
    if (action === "reactivate") {
      return CRM.ui.confirm({
        icon: "RotateCcw",
        title: "Reactivate " + p.name + "?",
        description: "They can refer customers and earn commission again.",
        confirmLabel: "Reactivate",
      }).then(function (r) { if (r) { G.setPartnerStatus(p.id, "Verified"); done(); CRM.toast.success(p.name + " reactivated"); } else done(); });
    }
    return Promise.resolve(null);
  };
})();
