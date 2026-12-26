(() => {
"use strict";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => new Date().toLocaleString();
const enc = new TextEncoder();

function toast(msg) {
  const t = $("#toast");
  t.innerHTML = msg;
  t.classList.remove("hidden");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.add("hidden"), 2400);
}
function modal(title, body, actions = []) {
  const root = $("#modalRoot");
  root.innerHTML = `<div class="modal"><div class="modal-head"><h3>${title}</h3><button data-close>✕</button></div><div class="modal-body">${body}<div class="modal-actions">${actions.map((a, i) => `<button class="btn ${a.cls || "btn-ghost"}" data-act="${i}">${a.label}</button>`).join("")}</div></div></div>`;
  root.classList.remove("hidden");
  const close = () => root.classList.add("hidden");
  root.onclick = e => { if (e.target === root || e.target.closest("[data-close]")) close(); };
  $$("[data-act]", root).forEach(b => {
    b.onclick = () => { const a = actions[+b.dataset.act]; close(); if (a.fn) a.fn(); };
  });
  return close;
}
function promptModal(title, label, value, fn, placeholder = "") {
  modal(title, `<div class="field"><label>${esc(label)}</label><input id="pmInput" class="side-input" style="margin:0;width:100%" value="${esc(value || "")}" placeholder="${esc(placeholder)}"></div>`, [
    { label: "Cancel" },
    { label: "OK", cls: "btn-primary", fn: () => {} }
  ]);
  const root = $("#modalRoot");
  $$("[data-act]", root)[1].onclick = () => {
    const v = $("#pmInput", root).value.trim();
    root.classList.add("hidden");
    if (v) fn(v);
  };
  setTimeout(() => { const i = $("#pmInput", root); if (i) { i.focus(); i.select(); i.onkeydown = e => { if (e.key === "Enter") { root.classList.add("hidden"); if (i.value.trim()) fn(i.value.trim()); } }; } }, 30);
}

const TPL = {
  starter: {
    name: "my-app",
    files: {
      "index.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hello PinoyCode</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main class="card">
    <span class="badge">Built with PinoyCode</span>
    <h1>Hello, world! 👋</h1>
    <p>Ito ang iyong unang proyekto. I-edit ang code at pindutin ang Preview.</p>
    <button id="hi">Click me</button>
    <p id="out"></p>
  </main>
  <script src="app.js"></script>
</body>
</html>`,
      "styles.css": `:root { color-scheme: dark; }
body { margin: 0; min-height: 100vh; display: grid; place-items: center;
  background: linear-gradient(135deg, #1e1b4b, #0d1020); color: #e8ecff;
  font-family: system-ui, sans-serif; padding: 20px; }
.card { background: #171c34; border: 1px solid #2a3154; border-radius: 18px;
  padding: 32px; max-width: 420px; text-align: center; box-shadow: 0 20px 60px #0006; }
.badge { font-size: 11px; letter-spacing: 1px; text-transform: uppercase;
  background: rgba(246,185,59,.16); color: #f6b93b; padding: 6px 12px; border-radius: 99px; }
h1 { margin: 18px 0 8px; font-size: 28px; }
p { color: #98a2c8; line-height: 1.6; }
button { margin-top: 10px; padding: 11px 22px; border: 0; border-radius: 9px;
  background: linear-gradient(135deg, #ffd166, #f6b93b); color: #241803;
  font-weight: 700; font-size: 14px; cursor: pointer; }
#out { color: #4ade80; font-weight: 600; min-height: 20px; }`,
      "app.js": `const messages = [
  "Kaya mo mag-code kahit walang desktop ☁️",
  "Libre ang editor, bayad lang ang deploy ✨",
  "PinoyCode = iyong sariling coding studio 🇵🇭"
];
let i = 0;
document.getElementById("hi").addEventListener("click", () => {
  document.getElementById("out").textContent = messages[i++ % messages.length];
});
console.log("PinoyCode is ready!");`,
      "src/utils.js": `export function greet(name) {
  return \`Hi, \${name}! Welcome to PinoyCode.\`;
}`,
      "package.json": `{
  "name": "my-app",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start": "echo 'Open index.html in PinoyCode Preview'"
  }
}`,
      "README.md": `# my-app

Gawa sa **PinoyCode** — iyon bang coding studio na pwede sa phone at browser.

## Paano gamitin
1. I-edit ang \`index.html\`, \`styles.css\`, o \`app.js\`
2. Pindutin ang **Preview** para makita ang live result
3. Pindutin ang **Run** para makita ang console output
4. I-export bilang ZIP, o i-upgrade sa **Pro** para i-deploy sa cloud

Magandang pag-coding! ✨`
    },
    snapshot: null, history: []
  },
  blank: { name: "untitled", files: { "index.html": "<!DOCTYPE html>\n<html>\n<head><title>New project</title></head>\n<body>\n  <h1>Hello PinoyCode</h1>\n</body>\n</html>" }, snapshot: null, history: [] },
  python: { name: "python-lab", files: { "main.py": `def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a

for i in range(10):
    print(f"fib({i}) = {fib(i)}")
`, "README.md": "# Python lab\n\nGamitin ang editor para mag-sulat ng Python." }, snapshot: null, history: [] },
  php: { name: "php-lab", files: { "index.php": `<?php
$name = "PinoyCode";
echo "<h1>Hello, " . htmlspecialchars($name) . "!</h1>";
?>
`, "README.md": "# PHP lab" }, snapshot: null, history: [] },
  node: { name: "js-playground", files: { "app.js": `const items = ["HTML", "CSS", "JS", "PinoyCode"];
items.forEach((item, i) => console.log(\`\${i + 1}. \${item}\`));

function total(nums) {
  return nums.reduce((a, b) => a + b, 0);
}
console.log("Sum:", total([4, 8, 15, 16, 23, 42]));`, "package.json": `{\n  "name": "js-playground",\n  "version": "1.0.0"\n}` }, snapshot: null, history: [] }
};

const KEYWORDS = {
  js: new Set("const let var function return if else for while do switch case break continue class extends new this super import export default async await try catch finally throw typeof instanceof in of true false null undefined yield get set static delete void".split(" ")),
  py: new Set("def class return if elif else for while in not and or is None True False import from as with try except finally raise yield pass break continue global nonlocal lambda async await".split(" ")),
  php: new Set("function return if elseif else for foreach while do switch case break continue class extends new public private protected static echo print require include use namespace try catch finally throw true false null and or".split(" ")),
  sql: new Set("SELECT FROM WHERE INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE DROP ALTER JOIN LEFT RIGHT INNER ON GROUP BY ORDER LIMIT AS AND OR NOT NULL PRIMARY KEY".split(" "))
};

function tokRule(fam) {
  const S = (re, cls) => ({ re: new RegExp(re, "y"), cls });
  if (fam === "html") return [
    S("<!--[\\s\\S]*?-->", "t-com"),
    S("<\\/?[A-Za-z][\\w:-]*", "t-tag"),
    S("[A-Za-z_:][\\w:.-]*(?=\\s*=)", "t-attr"),
    S("\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])*'", "t-str"),
    S("\\d+(?:\\.\\d+)?", "t-num"),
    S("[\\s\\S]", "")
  ];
  if (fam === "css") return [
    S("\\/\\*[\\s\\S]*?\\*\\/", "t-com"),
    S("\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])*'", "t-str"),
    S("@[A-Za-z-]+", "t-kw"),
    S("[-#]?[A-Za-z_][\\w-]*(?=\\s*:)", "t-prop"),
    S("#[0-9a-fA-F]{3,8}\\b", "t-num"),
    S("\\d+(?:\\.\\d+)?(?:px|rem|em|%|vh|vw|s|ms|deg)?", "t-num"),
    S("[.#][A-Za-z_][\\w-]*", "t-fn"),
    S("[{}()\\[\\];:,>+~*]", "t-punc"),
    S("[\\s\\S]", "")
  ];
  if (fam === "md") return [
    S("#{1,6} [^\\n]*", "t-md"),
    S("```[\\s\\S]*?```", "t-str"),
    S("`[^`\\n]*`", "t-str"),
    S("\\*\\*[^*\\n]+\\*\\*", "t-fn"),
    S("\\[[^\\]]+\\]\\([^)]+\\)", "t-attr"),
    S("[\\s\\S]", "")
  ];
  if (fam === "json") return [
    S("\"(?:\\\\.|[^\"\\\\])*\"(?=\\s*:)", "t-var"),
    S("\"(?:\\\\.|[^\"\\\\])*\"", "t-str"),
    S("\\b(?:true|false|null)\\b", "t-kw"),
    S("-?\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?", "t-num"),
    S("[{}[\\]:,]", "t-punc"),
    S("[\\s\\S]", "")
  ];
  const cmt = fam === "py" ? ["#[^\\n]*"] : ["\\/\\/[^\\n]*", "\\/\\*[\\s\\S]*?\\*\\/"];
  return [
    ...cmt.map(c => S(c, "t-com")),
    S("\"\"\"[\\s\\S]*?\"\"\"|'''[\\s\\S]*?'''", "t-str"),
    S("\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])*'|`(?:\\\\.|[^`\\\\])*`", "t-str"),
    S("\\$\\{?[A-Za-z_][\\w]*\\}?", "t-var"),
    S("\\b\\d+(?:\\.\\d+)?\\b", "t-num"),
    S("[A-Za-z_$][\\w$]*", "t-ident"),
    S("[=+\\-*/%<>!&|^~?:]+", "t-op"),
    S("[{}()\\[\\].,;]", "t-punc"),
    S("[\\s\\S]", "")
  ];
}
const FAM = { html: "html", htm: "html", svg: "html", xml: "html", css: "css", scss: "css", md: "md", json: "json", js: "js", mjs: "js", jsx: "js", ts: "js", tsx: "js", py: "py", php: "php", sql: "sql" };
const LNAME = { js: "JavaScript", mjs: "JavaScript", jsx: "JavaScript", ts: "TypeScript", tsx: "TypeScript", html: "HTML", htm: "HTML", css: "CSS", scss: "SCSS", json: "JSON", md: "Markdown", py: "Python", php: "PHP", sql: "SQL", svg: "SVG", xml: "XML" };
const ICON = { html: "◈", css: "✿", js: "🟨", jsx: "🟨", ts: "🔷", tsx: "🔷", json: "{}", md: "▤", py: "🐍", php: "🐘", sql: "▦", svg: "◇", png: "🖼", jpg: "🖼", zip: "🗜" };
const extOf = p => (p.split(".").pop() || "").toLowerCase();
const famOf = p => FAM[extOf(p)] || "txt";

function highlight(code, path) {
  const fam = famOf(path);
  if (fam === "txt") return esc(code) + "\n";
  const lang = extOf(path);
  const rules = tokRule(fam);
  let out = "", pos = 0;
  const len = code.length;
  while (pos < len) {
    let matched = false;
    for (const r of rules) {
      r.re.lastIndex = pos;
      const m = r.re.exec(code);
      if (!m) continue;
      const txt = m[0];
      let cls = r.cls;
      if (cls === "t-ident") {
        const kws = KEYWORDS[fam];
        if (kws && kws.has(txt)) cls = "t-kw";
        else if (code[r.re.lastIndex] === "(") cls = "t-fn";
        else if (fam === "js" && /^[A-Z]/.test(txt)) cls = "t-type";
        else cls = "";
      }
      out += cls ? `<span class="${cls}">${esc(txt)}</span>` : esc(txt);
      pos = r.re.lastIndex;
      matched = true;
      break;
    }
    if (!matched) { out += esc(code[pos]); pos++; }
  }
  return out + "\n";
}

const USERS_KEY = "pinoycode_users";
const SESS_KEY = "pinoycode_session";
const wsKey = email => "pinoycode_ws_" + email;

function getUsers() { try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch { return []; } }
function saveUsers(u) { try { localStorage.setItem(USERS_KEY, JSON.stringify(u)); } catch {} }
function loadWS(email) {
  try {
    const w = JSON.parse(localStorage.getItem(wsKey(email)));
    if (w && Array.isArray(w.projects)) return w;
  } catch {}
  return freshWS();
}
function freshWS() {
  const p = JSON.parse(JSON.stringify(TPL.starter));
  p.id = uid();
  p.createdAt = now();
  p.snapshot = { ...p.files };
  return { projects: [p], activeProjectId: p.id, openTabs: ["index.html"], activeFile: "index.html", view: "explorer", theme: "midnight", fontSize: 13, wordWrap: false, enabledExt: [], deployments: [] };
}
function saveWS() { if (S.user) try { localStorage.setItem(wsKey(S.user.email), JSON.stringify(S.workspace)); } catch {} }
const S = { user: null, workspace: null, authMode: "login", view: "explorer", panel: "terminal", paletteIdx: 0, paletteItems: [], runId: 0, installEvt: null, gh: null };
const project = () => S.workspace.projects.find(p => p.id === S.workspace.activeProjectId) || S.workspace.projects[0];

const EXTENSIONS = [
  ["HTML5", "web", "libre"], ["CSS3 + Flex/Grid", "style", "libre"], ["JavaScript", "code", "libre"],
  ["TypeScript", "code", "libre"], ["JSON", "data", "libre"], ["Markdown", "docs", "libre"],
  ["Python", "code", "libre"], ["PHP", "code", "libre"], ["SQL", "data", "libre"], ["SVG", "design", "libre"],
  ["Node.js", "runtime", "libre"], ["Live Preview", "tool", "libre"], ["Terminal", "tool", "libre"],
  ["Tailwind CSS", "style", "libre"], ["Bootstrap", "style", "libre"], ["React Starter", "framework", "libre"],
  ["Vue Starter", "framework", "libre"], ["Git Basics", "tool", "libre"], ["Snippets", "tool", "libre"],
  ["Format Code", "tool", "libre"], ["Auto Save", "tool", "libre"], ["ZIP Export", "tool", "libre"],
  ["Local History", "tool", "libre"], ["Command Palette", "tool", "libre"], ["Theme Packs", "design", "libre"],
  ["REST Client", "tool", "libre"], ["Regex Tester", "tool", "libre"], ["Accessibility Check", "tool", "libre"],
  ["Cloud Deploy", "cloud", "pro"], ["Cloud Sync", "cloud", "pro"], ["Custom Domain", "cloud", "pro"],
  ["AI Code Assistant", "ai", "pro"], ["Team Spaces", "team", "pro"], ["CI/CD Pipelines", "cloud", "pro"],
  ["Premium Themes", "design", "pro"]
];

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  S.workspace.theme = t;
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.content = t === "daylight" ? "#eef1f8" : t === "sunset" ? "#1b1020" : "#0d1020";
  saveWS();
}
function applyFont() {
  const sz = S.workspace.fontSize + "px";
  $("#highlight").style.fontSize = sz;
  $("#textarea").style.fontSize = sz;
  $("#gutter").style.fontSize = sz;
  $("#highlight").style.whiteSpace = S.workspace.wordWrap ? "pre-wrap" : "pre";
  $("#textarea").style.whiteSpace = S.workspace.wordWrap ? "pre-wrap" : "pre";
}

function openIDE() {
  $("#auth").classList.add("hidden");
  $("#ide").classList.remove("hidden");
  S.workspace = loadWS(S.user.email);
  setTheme(S.workspace.theme || "midnight");
  applyFont();
  $("#userInitial").textContent = (S.user.name || S.user.email)[0];
  updatePlanUI();
  renderAll();
  bootTerminal();
  setTimeout(() => { if (S.workspace.activeFile) focusEditor(); }, 60);
}
function updatePlanUI() {
  const isPro = S.user.plan === "pro";
  const pill = $("#planPill");
  pill.textContent = isPro ? "PRO" : "FREE";
  pill.className = "plan-pill " + (isPro ? "pro" : "free");
  $("#sbPlan").textContent = isPro ? "PRO" : "FREE";
  $("#sbSync").textContent = isPro ? "◉ Cloud-ready" : "◉ Local";
}

function renderAll() {
  $("#projectName").textContent = project().name;
  renderTabs();
  renderBreadcrumb();
  renderEditor();
  renderSide();
  renderSCMBadge();
}
function renderSCMBadge() {
  const p = project();
  const snap = p.snapshot || {};
  const changed = [...new Set([...Object.keys(p.files), ...Object.keys(snap)])].filter(k => p.files[k] !== snap[k]).length;
  const b = $("#scmBadge");
  b.textContent = changed;
  b.classList.toggle("hidden", !changed);
}
function renderTabs() {
  const w = S.workspace, open = w.openTabs.filter(f => project().files[f] !== undefined);
  $("#tabs").innerHTML = open.map(f => `<div class="tab ${f === w.activeFile ? "active" : ""}" data-open="${esc(f)}"><span class="fi">${ICON[extOf(f)] || "▤"}</span><span class="tname">${esc(f.split("/").pop())}</span><span class="tclose" data-close="${esc(f)}">✕</span></div>`).join("");
  $$("[data-open]", $("#tabs")).forEach(el => el.onclick = e => {
    if (e.target.dataset.close !== undefined) return;
    openFile(el.dataset.open);
  });
  $$("[data-close]", $("#tabs")).forEach(el => el.onclick = e => { e.stopPropagation(); closeTab(el.dataset.close); });
}
function renderBreadcrumb() {
  const f = S.workspace.activeFile;
  $("#breadcrumb").innerHTML = f ? `<span>${esc(project().name)}</span>${f.split("/").map((part, i, a) => `<span>›</span>${i === a.length - 1 ? `<b>${esc(part)}</b>` : `<span>${esc(part)}</span>`}`).join("")}` : "";
}
function renderEditor() {
  const f = S.workspace.activeFile;
  const code = f ? (project().files[f] || "") : "";
  $("#editorEmpty").classList.toggle("hidden", !!f);
  $("#codeEditor").classList.toggle("hidden", !f);
  if (f) {
    const ta = $("#textarea");
    if (ta.value !== code) ta.value = code;
    updateHighlight();
    $("#sbLang").textContent = LNAME[extOf(f)] || "Plain Text";
  } else $("#sbLang").textContent = "Plain Text";
  renderTabs();
  renderBreadcrumb();
}
function updateHighlight() {
  const f = S.workspace.activeFile;
  if (!f) return;
  const code = $("#textarea").value;
  $("#highlight").innerHTML = highlight(code, f);
  const lines = code.split("\n").length;
  $("#gutter").textContent = Array.from({ length: lines }, (_, i) => i + 1).join("\n");
  syncScroll();
  updateCursor();
}
function syncScroll() {
  const ta = $("#textarea");
  $("#highlight").scrollTop = ta.scrollTop;
  $("#highlight").scrollLeft = ta.scrollLeft;
  $("#gutter").scrollTop = ta.scrollTop;
}
function updateCursor() {
  const ta = $("#textarea");
  const before = ta.value.slice(0, ta.selectionStart);
  const lines = before.split("\n");
  $("#sbCursor").textContent = `Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}`;
}
function focusEditor() { if (S.workspace.activeFile) $("#textarea").focus(); }
function openFile(f) {
  const w = S.workspace;
  if (!project().files[f]) return;
  w.activeFile = f;
  if (!w.openTabs.includes(f)) w.openTabs.push(f);
  saveWS();
  renderEditor();
  renderSide();
  focusEditor();
}
function closeTab(f) {
  const w = S.workspace;
  w.openTabs = w.openTabs.filter(x => x !== f);
  if (w.activeFile === f) w.activeFile = w.openTabs[w.openTabs.length - 1] || "";
  saveWS();
  renderEditor();
  renderSide();
}

function treeRows() {
  const files = project().files;
  const dirs = {};
  const allDirs = new Set();
  Object.keys(files).sort().forEach(p => {
    const segs = p.split("/");
    const name = segs.pop();
    const d = segs.join("/");
    (dirs[d] ||= []).push({ name, path: p, dir: false });
    for (let i = 1; i <= segs.length; i++) {
      const key = segs.slice(0, i).join("/");
      allDirs.add(key);
      dirs[key] ||= [];
    }
  });
  let html = "";
  const renderDir = (prefix, depth) => {
    const kids = dirs[prefix] || [];
    [...allDirs].filter(d => d.includes("/") ? d.split("/").slice(0, -1).join("/") === prefix : prefix === "").sort().forEach(d => {
      html += `<div class="tree-row tree-folder" style="padding-left:${12 + depth * 14}px" data-folder="${esc(d)}"><span class="fi">▾</span><span class="fname">${esc(d.split("/").pop())}</span></div>`;
      renderDir(d, depth + 1);
    });
    kids.forEach(k => {
      html += `<div class="tree-row ${S.workspace.activeFile === k.path ? "active" : ""}" style="padding-left:${12 + depth * 14}px" data-file="${esc(k.path)}"><span class="fi">${ICON[extOf(k.path)] || "▤"}</span><span class="fname">${esc(k.name)}</span><span class="fdel" data-del="${esc(k.path)}">✕</span></div>`;
    });
  };
  renderDir("", 0);
  return html;
}
function bindTree() {
  $$("[data-file]", $("#sideBody")).forEach(el => el.onclick = e => {
    if (e.target.dataset.del !== undefined) return;
    openFile(el.dataset.file);
    if (window.innerWidth <= 720) $("#sidebar").classList.remove("open");
  });
  $$("[data-del]", $("#sideBody")).forEach(el => el.onclick = e => {
    e.stopPropagation();
    const p = el.dataset.del;
    modal("Delete file", `Are you sure you want to delete <b>${esc(p)}</b>?`, [
      { label: "Cancel" }, { label: "Delete", fn: () => {
        delete project().files[p];
        S.workspace.openTabs = S.workspace.openTabs.filter(x => x !== p);
        if (S.workspace.activeFile === p) S.workspace.activeFile = S.workspace.openTabs[S.workspace.openTabs.length - 1] || "";
        saveWS(); renderAll(); toast("Deleted " + esc(p));
      } }
    ]);
  });
}

function renderSide() {
  const v = S.view;
  const titles = { explorer: "EXPLORER", search: "SEARCH", scm: "SOURCE CONTROL", run: "RUN & BUILD", extensions: "EXTENSIONS", settings: "SETTINGS" };
  $("#sideTitle").textContent = titles[v];
  const acts = $("#sideActions");
  const body = $("#sideBody");
  acts.innerHTML = ""; body.innerHTML = "";
  $$(".act").forEach(b => b.classList.toggle("active", b.dataset.view === v));

  if (v === "explorer") {
    acts.innerHTML = `<button data-a="newfile" title="New file">＋</button><button data-a="newproj" title="New project">▣</button>`;
    body.innerHTML = `<div class="side-section">${esc(project().name.toUpperCase())}</div>${treeRows()}<div class="side-section">PROJECTS</div>${S.workspace.projects.map(p => `<div class="side-card" style="margin:4px 10px;padding:8px 10px;cursor:pointer;${p.id === project().id ? "border-color:var(--gold)" : ""}" data-proj="${p.id}"><b>${esc(p.name)}</b><small style="color:var(--faint)">${Object.keys(p.files).length} files</small></div>`).join("")}`;
    bindTree();
    $$("[data-proj]", body).forEach(el => el.onclick = () => { S.workspace.activeProjectId = el.dataset.proj; S.workspace.openTabs = []; S.workspace.activeFile = ""; saveWS(); renderAll(); });
    $("[data-a=newfile]", acts).onclick = newFilePrompt;
    $("[data-a=newproj]", acts).onclick = newProjectModal;
  }
  else if (v === "search") {
    body.innerHTML = `<div class="search-box"><input id="searchInput" placeholder="Search in project…"></div><div id="searchResults"></div>`;
    const inp = $("#searchInput");
    const doSearch = () => {
      const q = inp.value.trim().toLowerCase();
      const res = $("#searchResults");
      if (!q) { res.innerHTML = `<div class="side-card"><p>Type to search across all files in <b>${esc(project().name)}</b>.</p></div>`; return; }
      let html = "", count = 0;
      Object.entries(project().files).forEach(([p, content]) => {
        content.split("\n").forEach((line, i) => {
          if (line.toLowerCase().includes(q) && count < 60) {
            count++;
            const at = Math.max(0, line.toLowerCase().indexOf(q) - 18);
            const snippet = esc(line.slice(at, at + 60));
            html += `<div class="search-res" data-jump="${esc(p)}"><b>${esc(p)}:${i + 1}</b><small>${snippet}</small></div>`;
          }
        });
      });
      res.innerHTML = html || `<div class="side-card"><p>No matches for "${esc(q)}".</p></div>`;
      $$("[data-jump]", res).forEach(el => el.onclick = () => openFile(el.dataset.jump));
    };
    inp.oninput = doSearch;
    doSearch();
    setTimeout(() => inp.focus(), 30);
  }
  else if (v === "scm") {
    const p = project(), snap = p.snapshot || {};
    const changed = [...new Set([...Object.keys(p.files), ...Object.keys(snap)])].filter(k => p.files[k] !== snap[k]);
    body.innerHTML = `<div class="side-card"><b>Local snapshots</b><p>Changes are saved on this device. Take a snapshot to mark a clean state.</p></div>
      <button class="btn btn-primary" id="snapBtn" style="width:calc(100% - 20px);margin:4px 10px 12px;font-size:12.5px;padding:9px">✓ Save snapshot</button>
      <div class="side-section">CHANGES (${changed.size})</div>
      ${[...changed].map(f => `<div class="tree-row" data-file="${esc(f)}"><span class="fi" style="color:var(--gold)">M</span><span class="fname">${esc(f)}</span></div>`).join("") || `<div class="side-card"><p>No changes since last snapshot.</p></div>`}
      <div class="side-section">HISTORY</div>
      ${(p.history || []).slice().reverse().slice(0, 8).map(h => `<div class="tree-row" style="cursor:default"><span class="fi" style="color:var(--green)">✓</span><span class="fname">${esc(h.msg)}</span></div>`).join("") || `<div class="side-card"><p>No snapshots yet.</p></div>`}`;
    bindTree();
    $("#snapBtn").onclick = () => {
      p.snapshot = { ...p.files };
      (p.history ||= []).push({ msg: "Snapshot at " + now(), at: Date.now() });
      saveWS(); renderSide(); renderSCMBadge(); toast("Snapshot saved ✓");
    };
  }
  else if (v === "run") {
    body.innerHTML = `<div class="side-section">RUN &amp; PREVIEW</div>
      <button class="side-btn" data-cmd="run">▶ Run JavaScript <small class="free">FREE</small></button>
      <button class="side-btn" data-cmd="preview">◈ Live HTML Preview <small class="free">FREE</small></button>
      <button class="side-btn" data-cmd="term">⌨ Open Terminal <small class="free">FREE</small></button>
      <button class="side-btn" data-cmd="export">🗜 Export as ZIP <small class="free">FREE</small></button>
      <div class="side-section">CLOUD (PRO)</div>
      <button class="side-btn" data-cmd="deploy">⬆ Build &amp; Deploy <small>PRO</small></button>
      <button class="side-btn" data-cmd="sync">☁ Cloud Sync <small>PRO</small></button>
      <button class="side-btn" data-cmd="domain">🌐 Custom Domain <small>PRO</small></button>
      <div class="side-card"><b>Real live deploy</b><p>I-publish ang iyong project sa GitHub Pages na may tunay na link na bubuksan sa Chrome. Ikonekta ang GitHub sa Settings. Pro lang ang pag-publish.</p></div>`;
    $$("[data-cmd]", body).forEach(b => b.onclick = () => commands[b.dataset.cmd] && commands[b.dataset.cmd]());
  }
  else if (v === "extensions") {
    body.innerHTML = `<div class="side-section">${EXTENSIONS.length} TOOLS &amp; LANGUAGE PACKS</div>` + EXTENSIONS.map(([name, cat, tier]) => {
      const pro = tier === "pro", enabled = S.workspace.enabledExt.includes(name);
      const color = { web: "#ff8a5b", style: "#a78bfa", code: "#f6b93b", data: "#5eead4", docs: "#6aa6ff", design: "#ff6b9d", runtime: "#4ade80", tool: "#7c6cf6", framework: "#38bdf8", cloud: "#f59e0b", ai: "#c084fc", team: "#4ade80" }[cat] || "#7c6cf6";
      return `<div class="ext-item"><div class="ext-ico" style="background:${color}22;color:${color}">${esc(name[0])}</div><div class="ext-meta"><b>${esc(name)}</b><small>${cat}</small></div><span class="ext-tag ${tier}">${tier.toUpperCase()}</span>${pro ? "" : `<div class="switch ${enabled ? "on" : ""}" data-ext="${esc(name)}"></div>`}</div>`;
    }).join("");
    $$("[data-ext]", body).forEach(el => el.onclick = () => {
      const n = el.dataset.ext;
      const arr = S.workspace.enabledExt;
      const i = arr.indexOf(n);
      if (i >= 0) arr.splice(i, 1); else arr.push(n);
      el.classList.toggle("on", arr.includes(n));
      saveWS();
    });
    $$(".ext-tag.pro", body).forEach(el => el.style.cursor = "pointer");
    $$(".ext-item", body).forEach(el => { if ($(".ext-tag.pro", el)) el.onclick = upgradeModal; });
  }
  else if (v === "settings") {
    body.innerHTML = `<div class="side-section">APPEARANCE</div>
      <div class="setting-row"><span>Theme</span><select id="setTheme"><option value="midnight">Midnight</option><option value="daylight">Daylight</option><option value="sunset">Sunset</option></select></div>
      <div class="setting-row"><span>Font size</span><input id="setFont" type="number" min="10" max="22" value="${S.workspace.fontSize}" style="width:64px"></div>
      <div class="setting-row"><span>Word wrap</span><div class="switch ${S.workspace.wordWrap ? "on" : ""}" id="setWrap"></div></div>
      <div class="side-section">ACCOUNT</div>
      <div class="side-card"><b>${esc(S.user.name)}</b><p>${esc(S.user.email)} · <span style="color:var(--gold);font-weight:700">${S.user.plan.toUpperCase()}</span></p></div>
      <button class="side-btn" data-s="plan">💎 Manage plan <small>PRO</small></button>
      <button class="side-btn" data-s="github">⌥ ${S.gh && S.gh.login ? "GitHub: @" + esc(S.gh.login) : "Connect GitHub"} <small class="free">DEPLOY</small></button>
      <button class="side-btn" data-s="install">📲 Install on Android <small class="free">PWA</small></button>
      <button class="side-btn" data-s="export">🗜 Export workspace ZIP <small class="free">FREE</small></button>
      <button class="side-btn" data-s="logout">↩ Sign out</button>`;
    $("#setTheme").value = S.workspace.theme;
    $("#setTheme").onchange = e => setTheme(e.target.value);
    $("#setFont").onchange = e => { S.workspace.fontSize = Math.max(10, Math.min(22, +e.target.value || 13)); applyFont(); saveWS(); };
    $("#setWrap").onclick = () => { S.workspace.wordWrap = !S.workspace.wordWrap; $("#setWrap").classList.toggle("on", S.workspace.wordWrap); applyFont(); saveWS(); };
    $$("[data-s]", body).forEach(b => b.onclick = () => {
      const k = b.dataset.s;
      if (k === "plan") upgradeModal();
      else if (k === "github") githubModal();
      else if (k === "install") installModal();
      else if (k === "export") commands.export();
      else if (k === "logout") doLogout();
    });
  }
  $("#sidebar").classList.add("open");
}

function newFilePrompt() {
  promptModal("New file", "File name (e.g. src/app.js)", "", name => {
    name = name.replace(/^\/+/, "");
    if (project().files[name]) return toast("File already exists");
    project().files[name] = "";
    saveWS(); openFile(name); renderSide(); renderSCMBadge(); toast("Created " + esc(name));
  }, "folder/file.js");
}
function newProjectModal() {
  const count = S.workspace.projects.length;
  modal("New project", `<p>Choose a starter. Free plan includes up to <b>5 projects</b>.</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">
      ${[["starter", "Web Starter", "HTML + CSS + JS"], ["blank", "Blank HTML", "Minimal"], ["node", "JS Playground", "Node-style"], ["python", "Python Lab", "main.py"], ["php", "PHP Lab", "index.php"]].map(([k, t, d]) => `<button class="side-btn" style="margin:0;flex-direction:column;align-items:flex-start;gap:2px" data-tpl="${k}"><b>${t}</b><small>${d}</small></button>`).join("")}
    </div>`, [{ label: "Cancel" }]);
  $$("[data-tpl]", $("#modalRoot")).forEach(b => b.onclick = () => {
    if (count >= 5 && S.user.plan !== "pro") { $("#modalRoot").classList.add("hidden"); return upgradeModal(); }
    const p = JSON.parse(JSON.stringify(TPL[b.dataset.tpl]));
    let n = p.name, i = 2;
    while (S.workspace.projects.some(x => x.name === n)) n = p.name + "-" + i++;
    p.name = n; p.id = uid(); p.createdAt = now(); p.snapshot = { ...p.files }; p.history = [];
    S.workspace.projects.push(p);
    S.workspace.activeProjectId = p.id;
    S.workspace.openTabs = Object.keys(p.files).slice(0, 1);
    S.workspace.activeFile = S.workspace.openTabs[0] || "";
    $("#modalRoot").classList.add("hidden");
    saveWS(); renderAll(); toast("Project " + esc(n) + " created ✓");
  });
}

function setPanel(name) {
  S.panel = name;
  $("#panel").classList.remove("collapsed");
  $$(".ptab").forEach(b => b.classList.toggle("active", b.dataset.panel === name));
  $$(".pane").forEach(p => p.classList.toggle("active", p.id === "pane-" + name));
  if (name === "preview") refreshPreview();
  if (name === "terminal") setTimeout(() => { const i = $("#termInput"); if (i) i.focus(); }, 30);
}

function termPrint(html, cls = "term-out") {
  const pane = $("#pane-terminal");
  let line = $("#termInputLine");
  if (line) line.remove();
  const div = document.createElement("div");
  div.className = "term-line " + cls;
  div.innerHTML = html;
  pane.appendChild(div);
  termPrompt();
  pane.scrollTop = pane.scrollHeight;
}
function termInputHTML() {
  return `<div class="term-prompt" id="termInputLine"><span class="prompt">${esc(project().name)} $</span><input id="termInput" autocomplete="off" spellcheck="false"></div>`;
}
function termPrompt() {
  const pane = $("#pane-terminal");
  if (!$("#termInputLine", pane)) pane.insertAdjacentHTML("beforeend", termInputHTML());
  const inp = $("#termInput");
  inp.onkeydown = e => {
    if (e.key === "Enter") {
      const cmd = inp.value;
      inp.value = "";
      termPrint(`<span class="prompt">${esc(project().name)} $</span> ${esc(cmd)}`, "term-in");
      runTerm(cmd);
    } else if (e.key === "ArrowUp") {
      inp.value = (runTerm.history || [])[runTerm.hi = Math.max(0, (runTerm.hi ?? runTerm.history.length) - 1)] || "";
    } else if (e.key === "ArrowDown") {
      inp.value = (runTerm.history || [])[runTerm.hi = Math.min(runTerm.history.length, (runTerm.hi ?? runTerm.history.length) + 1)] || "";
    }
  };
}
function bootTerminal() {
  const pane = $("#pane-terminal");
  pane.innerHTML = `<div class="term-line term-info">PinoyCode Terminal · ${esc(S.user.name)} · type "help" for commands</div>`;
  runTerm.history = runTerm.history || [];
  termPrompt();
}
function runTerm(raw) {
  if (!raw.trim()) return;
  (runTerm.history ||= []).push(raw.trim());
  runTerm.hi = runTerm.history.length;
  const parts = raw.trim().split(/\s+/), cmd = parts[0].toLowerCase(), arg = parts.slice(1).join(" "), files = project().files;
  if (cmd === "help") termPrint("Commands: help, ls, cat &lt;file&gt;, open &lt;file&gt;, new &lt;file&gt;, rm &lt;file&gt;, run [file], preview, deploy, export, theme &lt;name&gt;, plan, whoami, date, echo &lt;text&gt;, clear", "term-info");
  else if (cmd === "clear") { $("#pane-terminal").innerHTML = ""; termPrompt(); }
  else if (cmd === "ls") {
    const prefix = arg ? arg.replace(/\/$/, "") + "/" : "";
    const entries = new Set();
    Object.keys(files).forEach(f => { if (f.startsWith(prefix)) { const rest = f.slice(prefix.length); entries.add(rest.includes("/") ? rest.split("/")[0] + "/" : rest); } });
    termPrint([...entries].sort().join("   ") || "(empty)", "term-out");
  }
  else if (cmd === "cat" || cmd === "open") {
    if (files[arg]) { if (cmd === "open") openFile(arg); termPrint(esc(files[arg].slice(0, 2500)), "term-out"); }
    else termPrint("File not found: " + esc(arg), "term-err");
  }
  else if (cmd === "new") {
    if (!arg) return termPrint("Usage: new &lt;file.js&gt;", "term-err");
    files[arg] = ""; saveWS(); openFile(arg); renderSide(); termPrint("Created " + esc(arg), "term-ok");
  }
  else if (cmd === "rm") {
    if (files[arg]) { delete files[arg]; S.workspace.openTabs = S.workspace.openTabs.filter(x => x !== arg); if (S.workspace.activeFile === arg) S.workspace.activeFile = ""; saveWS(); renderAll(); termPrint("Removed " + esc(arg), "term-ok"); }
    else termPrint("File not found: " + esc(arg), "term-err");
  }
  else if (cmd === "run" || cmd === "node") { setPanel("output"); runCode(arg); }
  else if (cmd === "preview") { setPanel("preview"); }
  else if (cmd === "deploy") commands.deploy();
  else if (cmd === "export") commands.export();
  else if (cmd === "theme") { if (["midnight", "daylight", "sunset"].includes(arg)) { setTheme(arg); termPrint("Theme: " + arg, "term-ok"); } else termPrint("Themes: midnight, daylight, sunset", "term-info"); }
  else if (cmd === "plan") termPrint(`Plan: <b>${S.user.plan.toUpperCase()}</b> · ${S.user.email}`, "term-info");
  else if (cmd === "whoami") termPrint(esc(S.user.name) + " &lt;" + esc(S.user.email) + "&gt;", "term-info");
  else if (cmd === "date") termPrint(esc(now()), "term-info");
  else if (cmd === "echo") termPrint(esc(arg), "term-out");
  else termPrint("Command not found: " + esc(cmd) + " (type help)", "term-err");
}

function printOut(html, cls = "term-out") {
  const pane = $("#pane-output");
  const div = document.createElement("div");
  div.className = "term-line " + cls;
  div.innerHTML = html;
  pane.appendChild(div);
  pane.scrollTop = pane.scrollHeight;
}
function findRunFile(explicit) {
  const files = project().files;
  if (explicit && files[explicit]) return explicit;
  const active = S.workspace.activeFile;
  if (active && /\.(js|mjs|jsx|ts)$/.test(active) && files[active]) return active;
  return Object.keys(files).find(f => /\.(js|mjs)$/.test(f)) || "";
}
function runCode(explicit) {
  const f = findRunFile(explicit);
  setPanel("output");
  if (!f) { printOut("No JavaScript file found. Create a .js file and press Run.", "term-err"); return; }
  const code = project().files[f];
  const id = ++S.runId;
  $("#pane-output").innerHTML = "";
  printOut(`▶ Running <b>${esc(f)}</b> …`, "term-info");
  const safe = code.replace(/<\/script/gi, "<\\/script");
  const doc = `<!DOCTYPE html><html><body><script>
  const ID=${id};
  const send=(type,args)=>parent.postMessage({__pinoy:true,id:ID,type,args},"*");
  const fmt=v=>{try{return typeof v==="string"?v:JSON.stringify(v,null,2)}catch{return String(v)}};
  ["log","info","warn","error"].forEach(k=>{const o=console[k];console[k]=(...a)=>{send(k,a.map(fmt).join(" "));o.apply(console,a)}});
  window.onerror=(m,s,l)=>{send("error",m+" (line "+l+")");return true};
  (async()=>{ ${safe} })().catch(e=>send("error",(e&&e.stack)||String(e)));
  <\/script></body></html>`;
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-scripts");
  frame.style.display = "none";
  frame.srcdoc = doc;
  frame.onload = () => setTimeout(() => frame.remove(), 1500);
  document.body.appendChild(frame);
}
window.addEventListener("message", e => {
  const d = e.data;
  if (!d || d.__pinoy !== true || d.id !== S.runId) return;
  const cls = d.type === "error" ? "term-err" : d.type === "warn" ? "term-info" : "term-out";
  printOut(esc(d.args), cls);
  if (d.type === "error") printOut("✕ Finished with error", "term-err");
});

function refreshPreview() {
  const files = project().files;
  let html = files[S.workspace.activeFile] && extOf(S.workspace.activeFile) === "html" ? files[S.workspace.activeFile] : files["index.html"] || Object.entries(files).find(([k]) => extOf(k) === "html")?.[1];
  if (!html) { $("#previewFrame").srcdoc = "<body style='font-family:system-ui;padding:24px;color:#555'><h2>No HTML file</h2><p>Create an .html file to see a live preview.</p></body>"; return; }
  html = html.replace(/<link[^>]+href=["']([^"']+)["'][^>]*>/gi, (m, href) => {
    const key = href.replace(/^\.\//, "");
    return files[key] ? `<style>${files[key]}</style>` : m;
  }).replace(/<script[^>]+src=["']([^"']+)["'][^>]*><\/script>/gi, (m, src) => {
    const key = src.replace(/^\.\//, "");
    return files[key] ? `<script>${files[key].replace(/<\/script/gi, "<\\/script")}</script>` : m;
  });
  $("#previewFrame").srcdoc = html;
}

function crc32(bytes) {
  let c = -1;
  for (let i = 0; i < bytes.length; i++) {
    c ^= bytes[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1));
  }
  return (c ^ -1) >>> 0;
}
function makeZip(files) {
  const local = [], central = [];
  let offset = 0;
  for (const [name, text] of Object.entries(files)) {
    const nb = enc.encode(name), cb = enc.encode(text), crc = crc32(cb);
    const lh = new Uint8Array(30 + nb.length), lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0, true);
    lv.setUint16(8, 0, true); lv.setUint32(14, crc, true);
    lv.setUint32(18, cb.length, true); lv.setUint32(22, cb.length, true);
    lv.setUint16(26, nb.length, true);
    lh.set(nb, 30);
    local.push(lh, cb);
    const ch = new Uint8Array(46 + nb.length), cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
    cv.setUint32(16, crc, true); cv.setUint32(20, cb.length, true); cv.setUint32(24, cb.length, true);
    cv.setUint16(28, nb.length, true); cv.setUint32(42, offset, true);
    ch.set(nb, 46);
    central.push(ch);
    offset += lh.length + cb.length;
  }
  const cdSize = central.reduce((a, b) => a + b.length, 0);
  const eocd = new Uint8Array(22), ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, Object.keys(files).length, true); ev.setUint16(10, Object.keys(files).length, true);
  ev.setUint32(12, cdSize, true); ev.setUint32(16, offset, true);
  return new Blob([...local, ...central, eocd], { type: "application/zip" });
}
function download(blob, name) {
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

const GH_KEY = "pinoycode_github";
function loadGH() { try { return JSON.parse(localStorage.getItem(GH_KEY)) || { token: "", login: "" }; } catch { return { token: "", login: "" }; } }
function saveGH(g) { S.gh = g; try { localStorage.setItem(GH_KEY, JSON.stringify(g)); } catch {} }
const b64 = s => {
  const b = enc.encode(s); let x = "";
  for (let i = 0; i < b.length; i++) x += String.fromCharCode(b[i]);
  return btoa(x);
};
async function ghAPI(path, opts = {}) {
  const res = await fetch("https://api.github.com" + path, {
    ...opts,
    headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + S.gh.token, "X-GitHub-Api-Version": "2022-11-28", ...(opts.headers || {}) }
  });
  let data = null;
  try { data = await res.json(); } catch {}
  if (!res.ok) { const e = new Error((data && data.message) || ("GitHub error " + res.status)); e.status = res.status; throw e; }
  return data;
}
function githubModal(onConnected) {
  const g = S.gh || loadGH();
  modal("Connect GitHub for real deploy",
    `<p>Para maging <b>tunay na live link</b> na bubuksan sa Chrome, ikonekta ang GitHub account mo. Gagawa ang PinoyCode ng public repo at GitHub Pages site para sa bawat project.</p>
     <div class="field" style="margin-top:14px"><label>GitHub Personal Access Token (classic, scope: repo)</label>
       <input id="ghToken" type="password" value="${esc(g.token || "")}" placeholder="ghp_..." autocomplete="off"></div>
     <p style="font-size:11.5px;color:var(--faint)">Gawin sa GitHub → Settings → Developer settings → Personal access tokens → Generate new token (classic) → check <b>repo</b>. Naka-save lang ang token sa device mo, hindi ipinapadala sa ibang server.</p>`,
    [
      { label: "Cancel" },
      { label: "Connect & deploy", cls: "btn-primary", fn: () => {
        const token = $("#ghToken").value.trim();
        if (!token) return toast("Kailangan ang token");
        S.gh = { token, login: "" };
        ghAPI("/user").then(u => {
          saveGH({ token, login: u.login });
          toast("Connected as @" + u.login + " ✓");
          renderSide();
          if (onConnected) onConnected();
        }).catch(err => {
          S.gh = loadGH();
          toast("Token invalid: " + err.message);
        });
      } }
    ]
  );
}
async function deployProject() {
  if (S.user.plan !== "pro") return upgradeModal();
  if (!S.gh || !S.gh.token) return githubModal(() => deployProject());
  const p = project();
  const slug = p.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "pinoycode-app";
  const repo = slug;
  const owner = S.gh.login;
  setPanel("output");
  $("#pane-output").innerHTML = "";
  const log = (m, c) => printOut(m, c || "term-info");
  try {
    log(`⬆ Deploying <b>${esc(p.name)}</b> to <b>${esc(owner)}/${esc(repo)}</b>…`, "term-info");
    let exists = true;
    try { await ghAPI(`/repos/${owner}/${repo}`); } catch (e) { if (e.status === 404) exists = false; else throw e; }
    if (!exists) {
      log("Creating GitHub repository…");
      await ghAPI("/user/repos", { method: "POST", body: JSON.stringify({ name: repo, public: true, description: "Built with PinoyCode", auto_init: true }) });
    }
    let shas = {};
    try {
      const tree = await ghAPI(`/repos/${owner}/${repo}/git/trees/main?recursive=1`);
      (tree.tree || []).forEach(t => { if (t.type === "blob") shas[t.path] = t.sha; });
    } catch {}
    const entries = Object.entries(p.files);
    for (let i = 0; i < entries.length; i++) {
      const [path, content] = entries[i];
      const urlPath = path.split("/").map(encodeURIComponent).join("/");
      const body = { message: "Update " + path + " via PinoyCode", content: b64(content) };
      if (shas[path]) body.sha = shas[path];
      await ghAPI(`/repos/${owner}/${repo}/contents/${urlPath}`, { method: "PUT", body: JSON.stringify(body) });
      log(`✓ ${esc(path)}`);
    }
    log("Enabling GitHub Pages…");
    try { await ghAPI(`/repos/${owner}/${repo}/pages`, { method: "POST", body: JSON.stringify({ source: { branch: "main", path: "/" } }) }); }
    catch (e) { if (e.status !== 409 && e.status !== 422) throw e; }
    const live = `https://${owner.toLowerCase()}.github.io/${repo}/`;
    (S.workspace.deployments ||= []).unshift({ url: live, project: p.name, at: now() });
    saveWS();
    log(`🌐 Live at <b>${esc(live)}</b>`, "term-ok");
    log("Note: unang publish ay pwede umabot ng ~1 minuto bago mag-load.", "term-info");
    modal("Deployed! 🌐",
      `<p>Ang <b>${esc(p.name)}</b> ay naka-publish na sa totoong website:</p>
       <p style="font-family:var(--font-code);font-size:13px;word-break:break-all;background:var(--bg-2);padding:10px;border-radius:8px">${esc(live)}</p>
       <p style="font-size:12px;color:var(--faint)">Buksan ito sa Chrome o ibahagi ang link. Kung 404 pa, hintayin ang ~1 minuto para matapos ang GitHub Pages build.</p>`,
      [
        { label: "Copy link", fn: () => { try { navigator.clipboard.writeText(live); } catch {} toast("Link copied"); } },
        { label: "Open in Chrome ↗", cls: "btn-primary", fn: () => window.open(live, "_blank") }
      ]
    );
  } catch (err) {
    log("✕ Deploy failed: " + esc(err.message), "term-err");
    toast("Deploy failed: " + err.message);
  }
}

const commands = {
  run: () => runCode(),
  preview: () => setPanel("preview"),
  term: () => setPanel("terminal"),
  export: () => {
    const blob = makeZip(project().files);
    download(blob, project().name + ".zip");
    toast("ZIP downloaded ✓");
  },
  deploy: () => deployProject(),
  sync: () => {
    if (S.user.plan !== "pro") return upgradeModal();
    toast("Cloud sync ready (demo)");
  },
  domain: () => {
    if (S.user.plan !== "pro") return upgradeModal();
    promptModal("Custom domain", "Domain name", "", v => toast("Domain " + esc(v) + " requested (demo)"), "myapp.com");
  },
  upgrade: () => upgradeModal(),
  theme: () => setTheme({ midnight: "daylight", daylight: "sunset", sunset: "midnight" }[S.workspace.theme]),
  palette: () => openPalette(),
  newfile: () => newFilePrompt(),
  newproject: () => newProjectModal(),
  install: () => installModal()
};

function upgradeModal() {
  modal(`<span style="color:var(--gold)">✦</span> PinoyCode Pro`,
    `<div class="price">₱499<span style="font-size:14px;color:var(--muted);font-weight:500"> / month</span></div>
     <p>Tuloy-tuloy na mag-code nang libre. I-unlock ang cloud para i-publish ang iyong gawa.</p>
     <ul><li><b>Build &amp; Deploy</b> sa live link</li><li><b>Cloud Sync</b> across devices</li><li>Custom domain &amp; Team Spaces</li><li>AI Code Assistant &amp; CI/CD</li><li>Unlimited projects</li></ul>
     <p style="font-size:11.5px;color:var(--faint)">Demo build: walang totoong bayad. I-activate ang demo Pro para masubukan.</p>`,
    [
      { label: "Maybe later" },
      { label: "Activate demo Pro ✦", cls: "btn-primary", fn: () => {
        S.user.plan = "pro";
        const users = getUsers();
        const u = users.find(x => x.email === S.user.email);
        if (u) { u.plan = "pro"; saveUsers(users); }
        updatePlanUI(); renderSide(); toast("Welcome to PinoyCode Pro! ✦");
      } }
    ]
  );
}
function accountModal() {
  const deployments = (S.workspace.deployments || []).slice(0, 3);
  modal("Account & Plan",
    `<div class="side-card"><b>${esc(S.user.name)}</b><p>${esc(S.user.email)} · <span style="color:var(--gold);font-weight:700">${S.user.plan.toUpperCase()}</span></p></div>
     <p style="margin-top:12px">${S.user.plan === "pro" ? "Pro active: deploy, cloud sync, at lahat ng premium tools ay available." : "Free: buong editor, terminal, preview, at 30+ libreng tools. Upgrade para sa cloud deploy."}</p>
     ${deployments.length ? `<div class="side-section">RECENT DEPLOYS</div>${deployments.map(d => `<p style="margin:4px 0;font-size:12px">🌐 ${esc(d.url)} <small style="color:var(--faint)">· ${esc(d.at)}</small></p>`).join("")}` : ""}`,
    [
      { label: "Sign out", fn: doLogout },
      { label: S.user.plan === "pro" ? "Pro active ✓" : "Upgrade to Pro ✦", cls: "btn-primary", fn: () => S.user.plan === "pro" ? null : upgradeModal() }
    ]
  );
}
function installModal() {
  if (S.installEvt) {
    modal("Install PinoyCode", "<p>I-install ang PinoyCode sa iyong Android home screen para magmukhang tunay na app, offline-ready.</p>", [
      { label: "Cancel" },
      { label: "Install app", cls: "btn-primary", fn: () => {
        S.installEvt.prompt();
        S.installEvt.userChoice.then(() => { S.installEvt = null; });
      } }
    ]);
  } else {
    modal("Install PinoyCode sa Android",
      "<p>Buksan ang <b>Chrome</b> → tap ang <b>⋮ menu</b> → piliin ang <b>Add to Home screen</b> o <b>Install app</b>. Mula doon, bukas agad ang PinoyCode nang walang browser bar.</p><p style='font-size:12px;color:var(--faint)'>Para sa Play Store APK, pwede itong i-wrap gamit ang Capacitor / Trusted Web Activity.</p>",
      [{ label: "Got it", cls: "btn-primary" }]);
  }
}

const PALETTE_CMDS = [
  ["Run code", "▶", () => commands.run()],
  ["Live HTML preview", "◈", () => commands.preview()],
  ["Open terminal", "⌨", () => commands.term()],
  ["New file", "＋", () => commands.newfile()],
  ["New project", "▣", () => commands.newproject()],
  ["Deploy to cloud (Pro)", "⬆", () => commands.deploy()],
  ["Export project as ZIP", "🗜", () => commands.export()],
  ["Switch theme", "◐", () => commands.theme()],
  ["Upgrade to Pro", "✦", () => commands.upgrade()],
  ["Install on Android", "📲", () => commands.install()],
  ["Toggle sidebar", "☰", () => { if (window.innerWidth <= 720) $("#sidebar").classList.toggle("open"); else $("#sidebar").style.display = $("#sidebar").style.display === "none" ? "" : "none"; }],
  ["Sign out", "↩", () => doLogout()]
];
function openPalette() {
  const p = $("#palette");
  p.classList.remove("hidden");
  $("#paletteInput").value = "";
  renderPalette("");
  setTimeout(() => $("#paletteInput").focus(), 20);
}
function closePalette() { $("#palette").classList.add("hidden"); }
function renderPalette(q) {
  q = q.toLowerCase().trim();
  const files = Object.keys(project().files).filter(f => !q || f.toLowerCase().includes(q)).map(f => ({ label: f, hint: "file", icon: ICON[extOf(f)] || "▤", fn: () => openFile(f) }));
  const cmds = PALETTE_CMDS.filter(c => !q || c[0].toLowerCase().includes(q)).map(c => ({ label: c[0], hint: "command", icon: c[1], fn: c[2] }));
  S.paletteItems = [...cmds, ...files].slice(0, 20);
  S.paletteIdx = 0;
  drawPalette();
}
function drawPalette() {
  $("#paletteList").innerHTML = S.paletteItems.map((it, i) => `<div class="palette-item ${i === S.paletteIdx ? "sel" : ""}" data-pi="${i}"><span>${it.icon} ${esc(it.label)}</span><small>${it.hint}</small></div>`).join("") || `<div class="side-card"><p>No results.</p></div>`;
  $$("[data-pi]", $("#paletteList")).forEach(el => el.onclick = () => pickPalette(+el.dataset.pi));
}
function pickPalette(i) {
  const it = S.paletteItems[i];
  closePalette();
  if (it) it.fn();
}

function doLogout() {
  try { localStorage.removeItem(SESS_KEY); } catch {}
  S.user = null; S.workspace = null;
  $("#ide").classList.add("hidden");
  $("#auth").classList.remove("hidden");
  $("#authPass").value = "";
  toast("Signed out");
}
const encPass = s => { try { return btoa(s); } catch { return btoa(encodeURIComponent(s)); } };
function login(email, pass, name) {
  email = email.trim().toLowerCase();
  const users = getUsers();
  let u = users.find(x => x.email === email);
  if (S.authMode === "signup") {
    if (u) { $("#authError").textContent = "Email already registered. Please sign in."; $("#authError").classList.remove("hidden"); return; }
    u = { email, name: name || email.split("@")[0], pass: encPass(pass), plan: "free", createdAt: now() };
    users.push(u); saveUsers(users);
  } else {
    if (!u || u.pass !== encPass(pass)) { $("#authError").textContent = "Wrong email or password."; $("#authError").classList.remove("hidden"); return; }
  }
  S.user = u;
  try { localStorage.setItem(SESS_KEY, email); } catch {}
  $("#authError").classList.add("hidden");
  openIDE();
  toast(`Welcome, ${esc(u.name)}! ☁️`);
}
function demoLogin() {
  const users = getUsers();
  let u = users.find(x => x.email === "demo@pinoycode.app");
  if (!u) { u = { email: "demo@pinoycode.app", name: "Demo Coder", pass: encPass("demo1234"), plan: "free", createdAt: now() }; users.push(u); saveUsers(users); }
  S.user = u;
  try { localStorage.setItem(SESS_KEY, u.email); } catch {}
  openIDE();
  toast("Demo workspace ready ✨");
}

function bindGlobal() {
  $$(".auth-tab").forEach(b => b.onclick = () => {
    S.authMode = b.dataset.auth;
    $$(".auth-tab").forEach(x => x.classList.toggle("active", x === b));
    $("#nameField").classList.toggle("hidden", S.authMode !== "signup");
    $("#authSubmit").textContent = S.authMode === "signup" ? "Create account & start coding" : "Sign in to PinoyCode";
    $("#authError").classList.add("hidden");
  });
  $("#togglePass").onclick = () => {
    const i = $("#authPass");
    i.type = i.type === "password" ? "text" : "password";
    $("#togglePass").textContent = i.type === "password" ? "◉" : "○";
  };
  $("#authForm").onsubmit = e => {
    e.preventDefault();
    login($("#authEmail").value, $("#authPass").value, $("#authName").value);
  };
  $("#demoBtn").onclick = demoLogin;

  $$(".act").forEach(b => b.onclick = () => { S.view = b.dataset.view; renderSide(); });
  $("#menuBtn").onclick = () => $("#sidebar").classList.toggle("open");
  $("#projectPicker").onclick = () => {
    modal("Switch project", S.workspace.projects.map(p => `<button class="side-btn" style="width:100%" data-sw="${p.id}"><span>${esc(p.name)}</span><small>${p.id === project().id ? "ACTIVE" : Object.keys(p.files).length + " files"}</small></button>`).join("") + `<button class="side-btn" style="width:100%" data-sw="__new">＋ New project</button>`, [{ label: "Close" }]);
    $$("[data-sw]", $("#modalRoot")).forEach(b => b.onclick = () => {
      if (b.dataset.sw === "__new") { $("#modalRoot").classList.add("hidden"); newProjectModal(); return; }
      S.workspace.activeProjectId = b.dataset.sw;
      S.workspace.openTabs = []; S.workspace.activeFile = "";
      $("#modalRoot").classList.add("hidden");
      saveWS(); renderAll();
    });
  };
  $("#paletteBtn").onclick = openPalette;
  $("#paletteQuick").onclick = openPalette;
  $("#runBtn").onclick = () => commands.run();
  $("#previewBtn").onclick = () => commands.preview();
  $("#deployBtn").onclick = () => commands.deploy();
  $("#themeBtn").onclick = () => commands.theme();
  $("#accountBtn").onclick = accountModal;
  $("#newFileQuick").onclick = newFilePrompt;
  $("#openStarter").onclick = () => { const f = Object.keys(project().files)[0]; if (f) openFile(f); };

  $$(".ptab").forEach(b => b.onclick = () => setPanel(b.dataset.panel));
  $("#panelClear").onclick = () => {
    if (S.panel === "terminal") bootTerminal();
    else if (S.panel === "output") $("#pane-output").innerHTML = "";
    else refreshPreview();
  };
  $("#panelToggle").onclick = () => $("#panel").classList.toggle("collapsed");

  const ta = $("#textarea");
  ta.addEventListener("input", () => {
    const f = S.workspace.activeFile;
    if (!f) return;
    project().files[f] = ta.value;
    updateHighlight();
    renderSCMBadge();
    saveWS();
  });
  ta.addEventListener("scroll", syncScroll);
  ta.addEventListener("click", updateCursor);
  ta.addEventListener("keyup", updateCursor);
  ta.addEventListener("keydown", e => {
    if (e.key === "Tab") {
      e.preventDefault();
      const s = ta.selectionStart, en = ta.selectionEnd;
      ta.value = ta.value.slice(0, s) + "  " + ta.value.slice(en);
      ta.selectionStart = ta.selectionEnd = s + 2;
      ta.dispatchEvent(new Event("input"));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const s = ta.selectionStart, en = ta.selectionEnd;
      const lineStart = ta.value.lastIndexOf("\n", s - 1) + 1;
      const indent = (ta.value.slice(lineStart, s).match(/^[ \t]*/) || [""])[0];
      const trimmed = ta.value.slice(lineStart, s).trimEnd();
      const extra = /[{([]:$]\s*$/.test(trimmed) ? "  " : "";
      const ins = "\n" + indent + extra;
      ta.value = ta.value.slice(0, s) + ins + ta.value.slice(en);
      ta.selectionStart = ta.selectionEnd = s + ins.length;
      ta.dispatchEvent(new Event("input"));
    }
  });
  $("#gutter").addEventListener("scroll", () => { $("#textarea").scrollTop = $("#gutter").scrollTop; });

  $("#paletteInput").oninput = e => renderPalette(e.target.value);
  $("#paletteInput").onkeydown = e => {
    if (e.key === "ArrowDown") { e.preventDefault(); S.paletteIdx = Math.min(S.paletteItems.length - 1, S.paletteIdx + 1); drawPalette(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); S.paletteIdx = Math.max(0, S.paletteIdx - 1); drawPalette(); }
    else if (e.key === "Enter") { e.preventDefault(); pickPalette(S.paletteIdx); }
    else if (e.key === "Escape") closePalette();
  };
  $("#palette").onclick = e => { if (e.target.id === "palette") closePalette(); };

  document.addEventListener("keydown", e => {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === "k") { e.preventDefault(); openPalette(); }
    else if (mod && e.key.toLowerCase() === "p") { e.preventDefault(); openPalette(); }
    else if (mod && e.key === "Enter") { e.preventDefault(); commands.run(); }
    else if (mod && e.key.toLowerCase() === "b") { e.preventDefault(); if (window.innerWidth <= 720) $("#sidebar").classList.toggle("open"); else $("#sidebar").style.display = $("#sidebar").style.display === "none" ? "" : "none"; }
    else if (mod && e.key === "`") { e.preventDefault(); $("#panel").classList.toggle("collapsed"); }
    else if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); saveWS(); toast("Saved ✓"); }
    else if (e.key === "Escape") { closePalette(); $("#modalRoot").classList.add("hidden"); }
  });

  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); S.installEvt = e; });
}

function init() {
  S.gh = loadGH();
  bindGlobal();
  let sess = ""; try { sess = localStorage.getItem(SESS_KEY); } catch {}
  if (sess) {
    const u = getUsers().find(x => x.email === sess);
    if (u) { S.user = u; openIDE(); }
  }
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
init();
})();
