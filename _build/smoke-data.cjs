// Loads assets/js/data.js in Node and checks every module evaluates.
global.window = global; global.location = { pathname: "/", search: "" };
global.sessionStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };
require(require("path").resolve(__dirname, "../assets/js/data.js"));
const c = CRM.lib("mock/customers"); console.log("customers:", c.useCustomers().length);
const n = CRM.lib("nav"); console.log(n.NAV[0].groups[1].icon, "/", n.matchNav("/crm/customer-mgt/customers/23488").leaf.label);
for (const m of CRM.MODULES) CRM.lib(m);
console.log("all", CRM.MODULES.length, "modules load; cn:", CRM.cn("h-10 px-4", "h-8"));
