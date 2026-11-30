// Builds index.html from PRD/index.html (the sprint roadmap) and links every sprint to its HTML screens.
// Usage: node _build/patch-roadmap.cjs   — re-run whenever PRD/index.html changes.
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
let s = fs.readFileSync(path.resolve(root, "../PRD/index.html"), "utf8");
const swap = (from, to) => {
  if (!s.includes(from)) throw new Error("anchor not found: " + from.slice(0, 80));
  s = s.replace(from, to);
};

swap("</head>", `  <script src="assets/js/screens.js"></script>
  <style>
    .screen-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 14px; }
    .screen-card { border: 1px solid var(--line); border-radius: 12px; padding: 16px 18px; background: var(--surface-2); display: flex; flex-direction: column; gap: 8px; text-decoration: none; color: inherit; transition: border-color .15s, box-shadow .15s; }
    .screen-card:hover { border-color: var(--primary); box-shadow: 0 4px 16px rgba(242,169,59,0.12); }
    .screen-card .screen-title { font: 700 0.95rem var(--display); color: var(--fg); display: flex; justify-content: space-between; gap: 8px; }
    .screen-card .screen-open { color: var(--primary); font: 700 0.8rem var(--body); white-space: nowrap; }
    .screen-card .screen-desc { font-size: 0.82rem; color: var(--muted); }
    .screen-card .screen-route { font: 500 0.75rem var(--mono); color: var(--fg); }
    .screen-card .screen-src { font: 400 0.7rem var(--mono); color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  </style>
</head>`);

swap(`<a href="http://localhost:3000/crm/roadmap" class="btn btn-primary">Open in Live App (/crm/roadmap)</a>`,
  `<a href="sprint-1-app-shell/dashboard.html" class="btn btn-primary">Open the CRM (HTML build)</a>
      <a href="sprint-0-design-system/ui-kit.html" class="btn btn-outline">UI Kit</a>
      <a href="sprint-8-launch/screen-inventory.html" class="btn btn-outline">Screen inventory</a>`);

swap(`      <span style="font-size:0.75rem; color:var(--muted)">Zero 3-tier deep navigation</span>
    </div>
  </div>`, `      <span style="font-size:0.75rem; color:var(--muted)">Zero 3-tier deep navigation</span>
    </div>
    <div class="stat-card">
      <span class="stat-lbl">Built Screens</span>
      <span class="stat-num"><script>document.write((window.CRM_SCREENS || []).length)</script> Pages</span>
      <span style="font-size:0.75rem; color:var(--muted)">Static HTML + CSS, grouped by sprint</span>
    </div>
  </div>`);

swap(`<button class="tab-btn" onclick="switchTab('prd', this)">📄 Full PRD Specification</button>`,
  `<button class="tab-btn" onclick="switchTab('prd', this)">📄 Full PRD Specification</button>
        <button class="tab-btn" onclick="switchTab('screens', this)">🖥 Built Screens</button>`);

swap(`  } else if (hash === 'deliverables') {`, `  } else if (hash === 'screens') {
    switchTab('screens');
  } else if (hash === 'deliverables') {`);

swap(`function renderTabContent() {
  const s = SPRINT_DATA[selectedIndex];
  const content = document.getElementById('phaseContent');
`, `function renderTabContent() {
  const s = SPRINT_DATA[selectedIndex];
  const content = document.getElementById('phaseContent');
  if (currentTab === 'screens') { renderScreensTab(s, content); return; }
`);

swap("</body>", `<script>
/* Built Screens tab: the static HTML pages that implement this sprint (from assets/js/screens.js). */
function renderScreensTab(s, content) {
  const list = (window.CRM_SCREENS || []).filter(x => x.sprint === s.num);
  const esc = (v) => String(v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  content.innerHTML = \`
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
      <div>
        <h3 style="font:800 1.15rem var(--display); color:var(--fg); margin:0;">Screens delivered in Sprint \${s.num}</h3>
        <p style="color:var(--muted); font-size:0.85rem;">\${list.length} static HTML page\${list.length === 1 ? "" : "s"} converted from the Next.js app — same design, data and interactions.</p>
      </div>
      <a class="btn btn-outline" href="sprint-8-launch/screen-inventory.html?sprint=\${s.num}">Open in screen inventory →</a>
    </div>
    \${list.length ? \`<div class="screen-grid">\${list.map(x => \`
      <a class="screen-card" href="\${esc(x.file + (x.open ? "?" + x.open : ""))}">
        <span class="screen-title">\${esc(x.title)}<span class="screen-open">Open →</span></span>
        <span class="screen-desc">\${esc(x.desc)}</span>
        <span class="screen-route">\${esc(x.route)}</span>
        \${x.source.map(f => \`<span class="screen-src" title="\${esc(f)}">\${esc(f)}</span>\`).join("")}
      </a>\`).join("")}</div>\` : '<p style="color:var(--muted)">No screens for this sprint.</p>'}
  \`;
}
</script>
</body>`);

fs.writeFileSync(path.join(root, "index.html"), s);
console.log("index.html written");
