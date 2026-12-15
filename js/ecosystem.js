(function () {
  'use strict';

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.GCT = root.GCT || {};

  function getUtils() {
    return root.GCT.utils || {
      escapeHtml: function (s) {
        return String(s == null ? '' : s)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      },
      formatInlineCode: function (s) { return String(s == null ? '' : s); },
      renderCodeBlock: function (code) { return '<pre><code>' + code + '</code></pre>'; }
    };
  }

  function formatProse(text) {
    const u = getUtils();
    const html = u.formatInlineCode(text || '');
    const g = root.GCT && root.GCT.GLOSSARY;
    return g && typeof g.annotateProseHtml === 'function' ? g.annotateProseHtml(html) : html;
  }

  const CATEGORIES = [
    { id: 'all', label: 'All Categories (27 Resources + 18 Packs)' },
    { id: 'browser-mobile', label: '1. Browser & Mobile Visualizers' },
    { id: 'terminal-ide', label: '2. Terminal & IDE Control Surfaces' },
    { id: 'cost-quality-memory', label: '3. Cost Savers, Quality Gates & Memory' },
    { id: 'registry-federation', label: '4. Official Registry (18 Packs) & Federation' }
  ];

  const SKILL_LEVELS = ['All Levels', 'Beginner-Friendly', 'Intermediate', 'Advanced Operator'];

  // Clean first-party inline SVG cards for non-MIT tools (beadstui & beads-turbo.el) — zero third-party assets copied
  const CLEAN_SVG_BEADSTUI =
    '<svg viewBox="0 0 420 185" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="beadstui PageRank and 91.7% compact robot JSON architecture card">' +
      '<rect width="420" height="185" rx="6" fill="#07101c"/>' +
      '<rect x="10" y="10" width="400" height="165" rx="5" fill="#0d1726" stroke="#d7b35d" stroke-opacity="0.45"/>' +
      '<text x="24" y="36" fill="#f2d995" font-family="monospace" font-size="13" font-weight="700">beadstui (bt v0.1.2) · Read-Only Graph TUI</text>' +
      '<text x="24" y="56" fill="#a9ceff" font-family="monospace" font-size="11">PageRank · Critical Path · bt export pages HTML</text>' +
      '<rect x="24" y="72" width="176" height="44" rx="4" fill="#101e30" stroke="#6db58a" stroke-opacity="0.5"/>' +
      '<text x="34" y="91" fill="#6db58a" font-family="monospace" font-size="11" font-weight="700">-91.7% Robot JSON</text>' +
      '<text x="34" y="107" fill="#b1c0d1" font-family="monospace" font-size="10">29.2 KB -&gt; 2.4 KB compact</text>' +
      '<rect x="214" y="72" width="182" height="44" rx="4" fill="#1e1512" stroke="#e0735f" stroke-opacity="0.6"/>' +
      '<text x="224" y="91" fill="#ff8f5a" font-family="monospace" font-size="11" font-weight="700">License Rider Warning</text>' +
      '<text x="224" y="107" fill="#e8eef7" font-family="monospace" font-size="10">No OpenAI/Anthropic · -&gt; se</text>' +
      '<text x="24" y="145" fill="#9aabbf" font-family="monospace" font-size="10">Clean first-party GCT summary card (external link only)</text>' +
    '</svg>';

  const CLEAN_SVG_BEADS_TURBO_EL =
    '<svg viewBox="0 0 420 185" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="beads-turbo.el Emacs direct MySQL-wire Dolt integration card">' +
      '<rect width="420" height="185" rx="6" fill="#07101c"/>' +
      '<rect x="10" y="10" width="400" height="165" rx="5" fill="#0d1726" stroke="#9b8cf0" stroke-opacity="0.5"/>' +
      '<text x="24" y="36" fill="#b6aaf5" font-family="monospace" font-size="13" font-weight="700">beads-turbo.el · Emacs Dolt SQL Client</text>' +
      '<text x="24" y="56" fill="#a9ceff" font-family="monospace" font-size="11">M-x beads-org-list · vui.el · Pure-Elisp MySQL Wire</text>' +
      '<rect x="24" y="74" width="176" height="42" rx="4" fill="#101e30" stroke="#6db58a" stroke-opacity="0.5"/>' +
      '<text x="34" y="93" fill="#6db58a" font-family="monospace" font-size="11" font-weight="700">&gt;50x Faster Reads</text>' +
      '<text x="34" y="108" fill="#b1c0d1" font-family="monospace" font-size="10">Direct Dolt :3307 wire</text>' +
      '<rect x="214" y="74" width="182" height="42" rx="4" fill="#161d2b" stroke="#d7b35d" stroke-opacity="0.5"/>' +
      '<text x="224" y="93" fill="#f2d995" font-family="monospace" font-size="11" font-weight="700">GPL-3.0 External Plugin</text>' +
      '<text x="224" y="108" fill="#b1c0d1" font-family="monospace" font-size="10">Zero code vendored in GCT</text>' +
      '<text x="24" y="145" fill="#9aabbf" font-family="monospace" font-size="10">Orphan, duplicate, stale &amp; epic checks inside Emacs</text>' +
    '</svg>';

  /* ==========================================================================
   * 1. ALL EVALUATED COMMUNITY & FIRST-PARTY RESOURCES (COVERING ALL 27)
   * ========================================================================== */
  const RESOURCES = [
    /* --- Category 1: Browser & Mobile Visualizers --- */
    {
      id: 'gascity-dashboard-reef',
      resourceNums: '#3',
      category: 'browser-mobile',
      title: 'Built-In `gc dashboard` & `/reef` Living Aquarium',
      skill: 'Beginner-Friendly',
      license: 'MIT · First-Party (Built into gc 1.5.1)',
      licenseTone: 'tag-hydrogen',
      image: 'assets/community/reef-diorama.svg',
      altImage: 'assets/community/gc-dashboard.svg',
      altImageLabel: 'Switch to Reading Room (:8372/)',
      summary: 'Already built right into `gc`! Opens two calm browser views at `http://127.0.0.1:8372/`: **The Reading Room** (warm-paper editorial home for Agents, Beads, Runs, Mail & Dolt storage health) and **The Reef (`/reef`)** — a 2D aquarium where Rigs are seabed coral reefs, live worker sessions swim as fish (floating to the top waterline when awaiting a Human Gate), and Beads drift as priority-sized morsels.',
      highlight: 'Zero extra install & $0 LLM tokens — teaches Rigs, Sessions, and Beads visually in 5 seconds.',
      installCmd: 'gc dashboard --no-open   # Open http://127.0.0.1:8372/ and http://127.0.0.1:8372/reef',
      links: [
        { label: 'GitHub: gastownhall/gascity-dashboard', url: 'https://github.com/gastownhall/gascity-dashboard' }
      ]
    },
    {
      id: 'beads-desk',
      resourceNums: '#24',
      category: 'browser-mobile',
      title: '`beads-desk` — Browser Human-Gate & Graph Cockpit',
      skill: 'Beginner-Friendly',
      license: 'Clean MIT',
      licenseTone: 'tag-hydrogen',
      image: 'assets/community/beads-desk-needs-human.png',
      altImage: 'assets/community/beads-desk-graph.png',
      altImageLabel: 'Preview 5-Stage Epic Graph',
      summary: 'Purpose-built browser cockpit for the human half of human-agent teamwork (`beads#7667`). Gathers every agent question into a **Needs human** inbox (`Respond and close`), ranks bottlenecks by how many downstream Beads unlock, renders a 5-stage dependency graph, and previews inline Mermaid diagrams, screenshots, and syntax-highlighted Git diffs on Windows, macOS, and Linux.',
      highlight: 'Loopback-only (`127.0.0.1`), light + dark themes, Decision lineage, and Hygiene checks.',
      installCmd: 'npm install -g @seungyeop-lee/beads-desk && bd-desk start --open',
      links: [
        { label: 'GitHub: seungyeop-lee/beads-desk', url: 'https://github.com/seungyeop-lee/beads-desk' },
        { label: 'Community Docs PR #7667', url: 'https://github.com/gastownhall/beads/pull/7667' }
      ]
    },
    {
      id: 'b9s',
      resourceNums: '#26',
      category: 'browser-mobile',
      title: '`b9s` + `b9s web` — Desktop/Phone Web UI, TUI & Live Demo',
      skill: 'Beginner-Friendly',
      license: 'Clean MIT · Sigstore + SBOM',
      licenseTone: 'tag-hydrogen',
      image: 'assets/community/b9s-overview.svg',
      summary: 'Omni-device Beads viewer (`v1.3.0`, official Beads community docs `#6944`) presenting Epics → Features → Tasks as a foldable Tree, Epic-Swimlane Kanban Board, and Dependency Graph across Terminal, Desktop Browser, Tablet, and Phone (with touch swipe gestures + QR pairing). Natively supports Gas City `"dolt_mode": "proxied-server"` Rigs at 500ms hash polling.',
      highlight: 'Includes a zero-install live interactive browser playground so newcomers can click through Beads right now!',
      installCmd: 'b9s web   # Serves desktop & mobile web UI over local Gas City proxied-server Dolt',
      ctaLink: { label: 'Launch Zero-Install Live Playground (demo.b9s.osen.co) ↗', url: 'https://demo.b9s.osen.co/' },
      links: [
        { label: 'GitHub: vanderheijden86/b9s', url: 'https://github.com/vanderheijden86/b9s' },
        { label: 'Beads Docs PR #6944', url: 'https://github.com/gastownhall/beads/pull/6944' }
      ]
    },
    {
      id: 'gc-free-router-cockpit',
      resourceNums: 'Companion Pack',
      category: 'browser-mobile',
      title: '`gc-free-router` v2.1 — `:4010` Quota & Privacy Cockpit',
      skill: 'Beginner-Friendly',
      license: 'Clean MIT · Companion PackV2',
      licenseTone: 'tag-hydrogen',
      image: 'assets/community/gc-free-router-cockpit.jpg',
      summary: 'Our companion zero-dependency PackV2 waterfall router (`http://127.0.0.1:4010/v1`) unifying 11 `$0`/budgeted AI providers with live tabular quota gauges, explicit **Zero-Train** (`No (Private-Safe)`) data-training seals, Cloudflare\'s 9,500-Neuron pre-flight cap, `Critical τ=0` quality locks, and plain-English routing rationale strings.',
      highlight: 'Guarantees $0.00 spend by default while blocking data-training free tiers on private repos.',
      installCmd: 'gc import add https://github.com/behnker/gc-free-router --name freerouter\ngc freerouter serve --daemon && gc freerouter status',
      links: [
        { label: 'GitHub: behnker/gc-free-router', url: 'https://github.com/behnker/gc-free-router' }
      ]
    },
    {
      id: 'telegram-pack',
      resourceNums: '#25',
      category: 'browser-mobile',
      title: '`telegram-pack` — Talk to Your Mayor From Your Phone',
      skill: 'Intermediate',
      license: 'Clean MIT · PackV2',
      licenseTone: 'tag-hydrogen',
      image: 'assets/community/telegram-pack.svg',
      summary: 'Turns your Mayor into a private 1:1 Telegram contact (`v0.2.0`) with inline tap-to-approve buttons, `--silent` background progress, and local `$0` voice-note transcription via offline `whisper.cpp`. Marks forwarded Telegram messages as quoted text (Prompt Injection defense), stores tokens in `0600 ~/.config/<city>/telegram-bot-token`, and pairs with `telegram-quota` (`/quota`) & `telegram-secret-drop` LAN forms.',
      highlight: 'Approve Human Gates or dictate tasks by voice while walking the dog — zero cloud audio API cost.',
      installCmd: 'gc import add https://github.com/codejunkienick/telegram-pack --name telegram',
      links: [
        { label: 'GitHub: codejunkienick/telegram-pack', url: 'https://github.com/codejunkienick/telegram-pack' }
      ]
    },

    /* --- Category 2: Terminal & IDE Control Surfaces --- */
    {
      id: 'mardi-gras',
      resourceNums: '#19',
      category: 'terminal-ide',
      title: '`mardi-gras` (`mg` v0.36.0) — Live `:8372` Gas City Roster & Parade TUI',
      skill: 'Beginner-Friendly',
      license: '100% Clean MIT',
      licenseTone: 'tag-hydrogen',
      image: 'assets/community/mardi-gras-roster.png',
      altImage: 'assets/community/mardi-gras-light.png',
      altImageLabel: 'Preview Warm Light Theme (mg --theme light)',
      summary: 'Top-rated clean-MIT terminal companion! Speaks Gas City\'s `:8372` Supervisor HTTP API natively (`Ctrl+G` Orchestrator Panel) showing live Agents, Rigs, Convoys, Mail, Velocity, and Problems (`p`) — and lets you Sling Beads (`a`), pick Formulas (`s`), nudge (`n`), or create Convoys (`C`) interactively across four human-friendly lanes (`Rolling`, `Lined Up`, `Stalled`, `Past the Stand`) in dark or warm light themes.',
      highlight: 'Zero OpenAI/Anthropic license riders, zero idle LLM burn, and single binary on Linux/macOS/Windows.',
      installCmd: 'mg                 # Or warm paper palette: mg --theme light',
      links: [
        { label: 'GitHub: quietpublish/mardi-gras', url: 'https://github.com/quietpublish/mardi-gras' }
      ]
    },
    {
      id: 'beadstui',
      resourceNums: '#1',
      category: 'terminal-ide',
      title: '`beadstui` (`bt` v0.1.2) — PageRank Graph Insights & 91.7% Compact Robot JSON',
      skill: 'Intermediate',
      license: 'Non-Standard Rider (OpenAI/Anthropic Restriction)',
      licenseTone: 'tag-danger',
      inlineSvg: CLEAN_SVG_BEADSTUI,
      summary: 'Read-only graph analytics TUI offering 7 views (Kanban, Dependency Graph, PageRank/Critical-Path Insights, Parallel Tracks), static HTML export (`bt export pages`), and `bt robot triage --shape compact` (which compressed 84 Gas_City_Tutor Beads from 29.2 KB to 2.4 KB — **91.7% token savings**). **Important Caveats:** (1) Feature-frozen `v0.1.2` ahead of upcoming **`se`** cross-machine successor; (2) LICENSE includes an OpenAI/Anthropic restriction rider, so never vendor its code and treat strictly as an optional external viewer (or use 100% clean MIT `mardi-gras` / `b9s`).',
      highlight: 'Pure read/analytics layer (`bd` owns all writes) + event-driven `bt tail --bead <id>`.',
      installCmd: 'bt robot triage --shape compact   # Or static browser dashboard: bt export pages ./beads-site',
      links: [
        { label: 'GitHub: seanmartinsmith/beadstui', url: 'https://github.com/seanmartinsmith/beadstui' },
        { label: 'Robot/Agent Docs', url: 'https://github.com/seanmartinsmith/beadstui/blob/main/docs/agents.md' }
      ]
    },
    {
      id: 'beads-turbo-el',
      resourceNums: '#2',
      category: 'terminal-ide',
      title: '`beads-turbo.el` — Emacs Direct MySQL-Wire Client for Dolt Beads',
      skill: 'Advanced Operator',
      license: 'GPL-3.0 (External Emacs Plugin)',
      licenseTone: 'tag-amber',
      inlineSvg: CLEAN_SVG_BEADS_TURBO_EL,
      summary: 'Emacs client (`fork of ctietze/beads.el`) adding native Dolt SQL Server backend support via pure-Elisp MySQL wire protocol (`vendor/mysql.el`) — **>50x faster** than spawning `bd` subprocesses on reads. Brings `M-x beads-org-list`, `vui.el` tables, transient menus, and orphan/stale/duplicate/epic checks inside Emacs. Listed strictly as an external GPL-3.0 editor plugin with zero code overlap in Gas_City_Tutor.',
      highlight: 'Ideal for Emacs power operators migrating off pre-Dolt SQLite/JSONL workflows.',
      installCmd: ';; Emacs straight.el / use-package external plugin: github.com/gojun077/beads-turbo.el',
      links: [
        { label: 'GitHub: gojun077/beads-turbo.el', url: 'https://github.com/gojun077/beads-turbo.el' }
      ]
    },
    {
      id: 't3bridge-core',
      resourceNums: '#15',
      category: 'terminal-ide',
      title: 'Core `t3bridge` (`gascity#2377`) — Desktop GUI Session Provider',
      skill: 'Intermediate',
      license: 'MIT · First-Party (Compiled into gc 1.5.1)',
      licenseTone: 'tag-hydrogen',
      image: 'assets/community/wasteland-t3bridge.svg',
      summary: 'Merged into core Gas City (`internal/runtime/t3bridge`, PR `#2377`), `t3bridge` proves Gas City workers are not chained to `tmux` terminals alone: it dispatches and resumes structured agent sessions (`StartupEnvelope`: Assignment, Context, GC, Resume sections) directly inside desktop GUI coding environments such as **T3Code** with native thread reuse.',
      highlight: 'Already compiled inside `gc 1.5.1` — bridges CLI orchestration with desktop GUI threads.',
      installCmd: 'gc session list   # t3bridge runtime provider ships inside gc 1.5.1+',
      links: [
        { label: 'Core PR: gastownhall/gascity#2377', url: 'https://github.com/gastownhall/gascity/pull/2377' }
      ]
    },

    /* --- Category 3: Cost Savers, Quality Gates & Obsidian Memory --- */
    {
      id: 'ast-lens',
      resourceNums: '#16–#18',
      category: 'cost-quality-memory',
      title: '`ast-lens` + 31-Page AST Paper — 65–97% Prompt Compression',
      skill: 'Intermediate',
      license: 'Clean MIT · PackV2',
      licenseTone: 'tag-hydrogen',
      image: 'assets/community/ast-lens.svg',
      summary: 'Eliminates the **"Read Tax"** (agents burning ~27,000 input tokens reading a 2,700-line file when a 300-token structural AST outline with `L60–L78` anchors was all they needed). Achieves **65–97% input token savings** across Go, Python, JS/MJS, and TypeScript at ~39 ms latency, includes a third-party comment Prompt Injection sanitiser (`[sanitised]`), and compile-gated plan/execute refactoring. **Ubuntu 24.04 WSL Note:** install `python3-venv` before running `setup.sh` so its `tree-sitter` `.venv` builds cleanly.',
      highlight: 'Stacks multiplicatively with FreeRouter — shrinking prompts 10x stretches free TPM & 10k Neurons 10x further!',
      installCmd: 'sudo apt-get install -y python3-venv   # Required once on Ubuntu 24.04 WSL\ngc import add https://github.com/jsgerman-oss/ast-lens --name ast-lens',
      links: [
        { label: 'GitHub: jsgerman-oss/ast-lens', url: 'https://github.com/jsgerman-oss/ast-lens' },
        { label: '31-Page AST Research PDF', url: 'https://jsgerman-oss.github.io/research/publications/blackrim-ast/blackrim-ast.pdf' },
        { label: 'PR #56', url: 'https://github.com/gastownhall/gascity-packs/pull/56' }
      ]
    },
    {
      id: 'model-advisor',
      resourceNums: '#9–#11',
      category: 'cost-quality-memory',
      title: '`model-advisor` + 25-Page CC-TS Bayesian Paper — 79.8% Tier Savings & `Critical τ=0`',
      skill: 'Advanced Operator',
      license: 'Clean MIT · Pure Python Stdlib',
      licenseTone: 'tag-hydrogen',
      image: 'assets/community/model-advisor-ccts.svg',
      summary: 'Uses **Conservative Constrained Thompson Sampling (CC-TS)** over historical Bead outcomes and downstream DAG blast radius (`gc bd dep tree --json`) to cut model spend by **79.8%** vs. top-tier defaults while keeping quality within bootstrap error. Proves *"audit surface beats accuracy"*: every recommendation prints a plain-English `reasons` rationale string, and **Critical (`τ=0`)** tasks (security, ADRs, architecture) are mathematically locked against ever downgrading.',
      highlight: 'Zero-token closed-form math + `Critical / Strict / Moderate / Lenient` tolerance classes.',
      installCmd: 'gc import add https://github.com/jsgerman-oss/model-advisor --name advisor',
      links: [
        { label: 'GitHub: jsgerman-oss/model-advisor', url: 'https://github.com/jsgerman-oss/model-advisor' },
        { label: '25-Page CC-TS Research PDF', url: 'https://jsgerman-oss.github.io/research/publications/blackrim-model-advisor/blackrim-model-advisor.pdf' },
        { label: 'PR #58', url: 'https://github.com/gastownhall/gascity-packs/pull/58' }
      ]
    },
    {
      id: 'provider-forge',
      resourceNums: '#4–#5',
      category: 'cost-quality-memory',
      title: '`provider-forge` — Per-Step `gc.run_target` Formula Metadata',
      skill: 'Advanced Operator',
      license: 'Clean MIT · Pure Python Stdlib',
      licenseTone: 'tag-hydrogen',
      image: 'assets/community/provider-forge.svg',
      summary: 'Pure-stdlib PackV2 (`forge doctor`, `forge list`, `forge targets`, `forge roster`) demonstrating how Gas City stamps **`gc.run_target`**, **`gc.provider`**, and **`gc.model`** metadata directly onto individual Formula step Beads (as used in `mol-review-quorum`) so different steps of one workflow dispatch to different CLI providers. PR `#59` also surfaced maintainer `julianknutsen`\'s official owner-published `registry.gascity.com/publish` guidance.',
      highlight: 'Complements FreeRouter by routing multi-CLI steps across Claude, Codex, and Gemini pools.',
      installCmd: 'gc import add https://github.com/jsgerman-oss/provider-forge --name forge',
      links: [
        { label: 'GitHub: jsgerman-oss/provider-forge', url: 'https://github.com/jsgerman-oss/provider-forge' },
        { label: 'Registry Guidance PR #59', url: 'https://github.com/gastownhall/gascity-packs/pull/59' }
      ]
    },
    {
      id: 'blackrim-personas',
      resourceNums: '#6–#8',
      category: 'cost-quality-memory',
      title: '`blackrim-personas` — 10 Principal-Engineer Specialist Hats',
      skill: 'Beginner-Friendly',
      license: 'Clean MIT · Pure Python Stdlib',
      licenseTone: 'tag-hydrogen',
      image: 'assets/community/blackrim-personas.svg',
      summary: 'Instead of keeping 10 idle specialist agents running all day, a single Polecat deterministically equips one of **10 Principal-Engineer Specialist Hats** (`principal-security-engineer`, `principal-frontend-engineer`, `principal-backend-engineer`, `principal-test-engineer`, etc.) at `$0` keyword pickup (`equip → materialize → execute → dematerialize → warm → age out`) with explicit verification bars and a 30m warm cache.',
      highlight: 'Includes a polished live dark/light interactive web showcase to browse all 10 Specialist Hats!',
      installCmd: 'gc import add https://github.com/jsgerman-oss/blackrim-personas --name personas',
      ctaLink: { label: 'Explore Live 10-Hat Showcase (jsgerman-oss.github.io) ↗', url: 'https://jsgerman-oss.github.io/blackrim-personas/' },
      links: [
        { label: 'GitHub: jsgerman-oss/blackrim-personas', url: 'https://github.com/jsgerman-oss/blackrim-personas' },
        { label: 'PR #65', url: 'https://github.com/gastownhall/gascity-packs/pull/65' }
      ]
    },
    {
      id: 'cairn-pack',
      resourceNums: '#20',
      category: 'cost-quality-memory',
      title: '`cairn-pack` (`v0.2.0`) — Co-Editable Obsidian Vault Memory & Context Gauge',
      skill: 'Beginner-Friendly',
      license: 'Clean MIT · 56/56 Tests Passing',
      licenseTone: 'tag-hydrogen',
      image: 'assets/community/wldc4rd-suite.svg',
      summary: 'Hierarchical `Agent → City → Nation` persistent memory stored as plain Markdown inside an **Obsidian-compatible vault**! Non-technical learners can open their city\'s notes in Obsidian and edit plain `.md` files to steer agents, while token-budgeted recall prevents silent truncation and v0.2.0\'s `context-gauge` + falsifiable `echo-token` cures mid-session *"context anxiety"*.',
      highlight: 'Human-readable, co-owned Markdown memory — zero opaque vector-DB lock-in.',
      installCmd: 'gc import add https://github.com/Wldc4rd/cairn-pack --name cairn',
      links: [
        { label: 'GitHub: Wldc4rd/cairn-pack', url: 'https://github.com/Wldc4rd/cairn-pack' }
      ]
    },
    {
      id: 'gc-mattermost-and-debug',
      resourceNums: '#21 & #22',
      category: 'cost-quality-memory',
      title: '`gc-mattermost-pack` & `gc-debug` — Team Chat Security & Root-Cause Triage',
      skill: 'Advanced Operator',
      license: 'Clean MIT · Wldc4rd Operator Suite',
      licenseTone: 'tag-hydrogen',
      image: 'assets/community/wldc4rd-suite.svg',
      summary: 'Two battle-tested operator packs by Charlie Coutts (`Wldc4rd`): **`gc-mattermost-pack`** provides self-hosted Mattermost agent bots with default-OFF `--reviewed-by <mayor>` gating, `0600` off-vault bot tokens, untrusted-content Prompt Injection wrappers, and instant WebSocket `gc session nudge`; **`gc-debug`** teaches agents cross-layer root-cause diagnosis across `gc · bd · dolt · go-mysql-server · vitess` with capture-state-first discipline.',
      highlight: 'Passed 100% of `gc lint` and unit test checks (`25/25` Mattermost tests OK).',
      installCmd: 'gc import add https://github.com/Wldc4rd/gc-debug --name debug\n# Optional self-hosted Mattermost team chat: gc import add https://github.com/Wldc4rd/gc-mattermost-pack --name mattermost',
      links: [
        { label: 'GitHub: Wldc4rd/gc-mattermost-pack', url: 'https://github.com/Wldc4rd/gc-mattermost-pack' },
        { label: 'GitHub: Wldc4rd/gc-debug', url: 'https://github.com/Wldc4rd/gc-debug' }
      ]
    },
    {
      id: 'sengi-run-footnote',
      resourceNums: '#23',
      category: 'cost-quality-memory',
      title: '`Sengi.run` — Optional Private-Repo CI Runner Footnote',
      skill: 'Advanced Operator',
      license: 'Commercial CI Service (Optional Footnote)',
      licenseTone: 'tag-amber',
      image: 'assets/community/sengi-ci.svg',
      summary: 'Managed ephemeral Ubuntu 24.04 GitHub Actions runners (`runs-on: sengi-basic-2-ubuntu-2404`) that reduce **private-repository CI compute minutes** by 50–83% when high-velocity Polecat fleets open dozens of private PRs/day. **Crucial Distinction for Learners:** (1) Public GitHub repositories are **already `$0` unlimited** on standard GitHub Actions; (2) CI runners do **not** reduce LLM token spend; (3) **Split secret-bearing deploy jobs** (`CLOUDFLARE_API_TOKEN`, release signing) so production credentials stay strictly on trusted GitHub-hosted or self-owned runners.',
      highlight: 'Not needed for beginners or public repos — advanced private-team CI footnote only.',
      installCmd: '# Split CI matrix (third-party runner) from deploy job (ubuntu-latest with secrets)',
      links: [
        { label: 'Website: sengi.run', url: 'https://sengi.run' }
      ]
    },

    /* --- Category 4: Official Pack Registry (18 Packs) & Multi-City Federation --- */
    {
      id: 'official-pack-registry',
      resourceNums: '#27 (18 Official Packs)',
      category: 'registry-federation',
      title: 'Official Gas City Pack Registry (`registry.gascity.com` — All 18 Packs)',
      skill: 'Beginner-Friendly',
      license: 'Official SHA-256 + OIDC Pack Catalog',
      licenseTone: 'tag-amber',
      image: 'assets/community/gascity-registry-18-packs.svg',
      summary: 'The official catalog at `https://registry.gascity.com/` hosts **18 SHA-256-pinned packs** across Turn-Key **Build Factories** (`bmad`, `gstack`, `compound-engineering`, `superpowers`, `tommy-ca/pstack`, `wespd/cacc-twin-team`), **Multi-Rig Scale & PR Discipline** (`oversight-rig` per-rig `project-lead`, `pr-pipeline`, `cass`, `contributing-to-gascity`, `gastown`, `gascity`), and **Cloud/Chat Adapters** (`runtime-cloudflare`, `github`, `discord`, `slack-mini`, `slack-channel`, `slack-full`). Search from your terminal or publish your own `<owner>/<pack>` via GitHub App + OIDC!',
      highlight: 'Browse all 18 packs in the interactive Registry Explorer right below this grid!',
      installCmd: 'gc pack registry search ""\n# Publish tagged <owner>/<pack> releases via GitHub App + OIDC:\ngc pack registry publish',
      ctaLink: { label: 'Open Official Pack Registry (registry.gascity.com) ↗', url: 'https://registry.gascity.com/' },
      links: [
        { label: 'gastownhall/gascity-packs', url: 'https://github.com/gastownhall/gascity-packs' }
      ]
    },
    {
      id: 'packer-and-a3e8122',
      resourceNums: '#12 & #13',
      category: 'registry-federation',
      title: '`duncan4123/packer` & Core Commit `a3e8122` (`#3617` Shared-Pool Trigger Routing)',
      skill: 'Advanced Operator',
      license: 'Clean MIT · Core Feature in gc 1.5.1',
      licenseTone: 'tag-hydrogen',
      image: 'assets/community/packer-routing.svg',
      summary: 'Core Gas City commit `a3e8122` (`Route pack pool sessions from trigger beads #3617`, already compiled into `gc 1.5.1`) lets **one shared worker pool** dynamically bind its working directory via `gc.pack_workspace` and `GC_TRIGGER_BEAD_STORE_REF` instead of running N separate idle pools for N packs! Paired with `duncan4123/packer`\'s gold-standard **3-Stage Release Discipline**: (1) isolated workspace edit → (2) test live inside a running Gas City → (3) `gc lint <pack>` and merge to `main`.',
      highlight: 'Eliminates N× idle pool overhead when maintaining multi-pack repositories.',
      installCmd: 'gc lint .   # Always test packs live inside a running City before merging to main',
      links: [
        { label: 'GitHub: duncan4123/packer', url: 'https://github.com/duncan4123/gascity-packs/tree/main/packer' },
        { label: 'Core Commit a3e8122 (#3617)', url: 'https://github.com/gastownhall/gascity/commit/a3e81227a7f49ba775c653b330e884db8832925f' }
      ]
    },
    {
      id: 'wasteland-federation',
      resourceNums: '#14',
      category: 'registry-federation',
      title: '`gastownhall/wasteland` (`wl` v0.4.0) — Multi-City DoltHub Wanted Board & `:8999` Web UI',
      skill: 'Intermediate',
      license: 'MIT · First-Party gastownhall',
      licenseTone: 'tag-hydrogen',
      image: 'assets/community/wasteland-t3bridge.svg',
      summary: 'First-party multi-city federation protocol connecting independent Gas Cities through sovereign DoltHub SQL forks (`hop/wl-commons`). Features a shared **Wanted Board**, **Rig Registry**, **Leaderboard**, and RPG-style **Developer Character Sheets (`wl profile`)** with zero-token coordination (`wl claim`, `wl done --evidence <PR>`, GPG-verified `wl accept`) across CLI, TUI (`wl tui`), and local Browser UI (`wl serve` on `http://localhost:8999`).',
      highlight: 'Scale from one local laptop city to cross-team open-source bounties with verifiable stamps.',
      installCmd: 'wl browse   # Or launch local Federation Web UI on http://localhost:8999:\nwl serve',
      links: [
        { label: 'GitHub: gastownhall/wasteland', url: 'https://github.com/gastownhall/wasteland' }
      ]
    }
  ];

  /* ==========================================================================
   * 2. ALL 18 OFFICIAL REGISTRY.GASCITY.COM PACKS
   * ========================================================================== */
  const REGISTRY_PACKS = [
    {
      name: 'bmad',
      version: '0.1.1',
      group: 'Build Factories',
      tier: 'maintained',
      desc: 'BMAD Method factory: PRD → Architecture → Epics/Stories → Readiness Gate → 4-lane Adversarial Review.',
      cmd: 'gc import add https://github.com/gastownhall/gascity-packs.git//bmad',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/bmad'
    },
    {
      name: 'gstack',
      version: '0.1.1',
      group: 'Build Factories',
      tier: 'maintained',
      desc: 'Garry Tan\'s Founder Sprint factory: Office Hours → Autoplan → QA → Security → Release Readiness.',
      cmd: 'gc import add https://github.com/gastownhall/gascity-packs.git//gstack',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/gstack'
    },
    {
      name: 'compound-engineering',
      version: '0.1.1',
      group: 'Build Factories',
      tier: 'maintained',
      desc: 'Every Inc.\'s Compound Engineering factory with 17-persona parallel review fanout & learnings distillation.',
      cmd: 'gc import add https://github.com/gastownhall/gascity-packs.git//compound-engineering',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/compound-engineering'
    },
    {
      name: 'superpowers',
      version: '0.1.1',
      group: 'Build Factories',
      tier: 'maintained',
      desc: 'obra/superpowers strict spec-approval gates and per-task TDD-first build factory.',
      cmd: 'gc import add https://github.com/gastownhall/gascity-packs.git//superpowers',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/superpowers'
    },
    {
      name: 'tommy-ca/pstack',
      version: '0.1.0',
      group: 'Build Factories',
      tier: 'community',
      desc: 'Principle-driven change factory adding a 21-principle governance layer, evidence schemas & providerless roles.',
      cmd: 'gc pack registry show tommy-ca/pstack',
      url: 'https://github.com/tommy-ca/gascity-packs/tree/6e089ef4c28f8f885f95da38482d5cb95d319148/pstack'
    },
    {
      name: 'wespd/cacc-twin-team',
      version: '0.1.1',
      group: 'Build Factories',
      tier: 'community',
      desc: 'Dual-vendor twin team pairing a Claude planner Mayor with OpenAI GPT coding workers.',
      cmd: 'gc pack registry show cacc-twin-team',
      url: 'https://github.com/wespd/cacc-twin-team'
    },
    {
      name: 'oversight-rig',
      version: '0.1.0',
      group: 'Multi-Rig Scale & PRs',
      tier: 'maintained',
      desc: 'Adds one always-on rig-scoped `project-lead` per Rig to triage local work and escalate only cross-rig issues to Mayor.',
      cmd: 'gc import add https://github.com/gastownhall/gascity-packs.git//oversight-rig',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/oversight-rig'
    },
    {
      name: 'pr-pipeline',
      version: '0.1.0',
      group: 'Multi-Rig Scale & PRs',
      tier: 'maintained',
      desc: 'Author-side PR discipline formulas: `mol-pr-start`, `mol-pr-blast-radius`, `mol-pr-review`, and `mol-pr-ship`.',
      cmd: 'gc import add https://github.com/gastownhall/gascity-packs.git//pr-pipeline',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/pr-pipeline'
    },
    {
      name: 'cass',
      version: '0.1.1',
      group: 'Multi-Rig Scale & PRs',
      tier: 'maintained',
      desc: 'Coding Agent Session Search (`cass --json`) prompt fragments and cross-provider session history lookup.',
      cmd: 'gc import add https://github.com/gastownhall/gascity-packs.git//cass',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/cass'
    },
    {
      name: 'contributing-to-gascity',
      version: '0.5.0',
      group: 'Multi-Rig Scale & PRs',
      tier: 'maintained',
      desc: 'Self-audited external-contributor workflow for gastownhall/gascity with blast-radius mapping & stop-before-push gate.',
      cmd: 'gc import add https://github.com/gastownhall/gascity-packs.git//contributing-to-gascity',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/contributing-to-gascity'
    },
    {
      name: 'gastown',
      version: '0.1.13',
      group: 'Multi-Rig Scale & PRs',
      tier: 'maintained',
      desc: 'Default Gas Town multi-agent coding workflow pack (Mayor, Deacon, Boot, Witness, Polecat, Refinery, Dogs).',
      cmd: 'gc pack registry show gastown',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/gastown'
    },
    {
      name: 'gascity',
      version: '0.1.7',
      group: 'Multi-Rig Scale & PRs',
      tier: 'maintained',
      desc: 'Core Gas City base planning, `build-base` contract, and `build-basic` implementation workflow pack.',
      cmd: 'gc pack registry show gascity',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/gascity'
    },
    {
      name: 'runtime-cloudflare',
      version: '0.1.0',
      group: 'Cloud & Chat Adapters',
      tier: 'maintained',
      desc: 'Declares `[runtimes.cloudflare]` backed by `gc-runtime-cloudflare` RPP v0 to host cloud agent sessions.',
      cmd: 'gc import add https://github.com/gastownhall/gascity-packs.git//runtime-cloudflare',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/runtime-cloudflare'
    },
    {
      name: 'github',
      version: '0.1.0',
      group: 'Cloud & Chat Adapters',
      tier: 'maintained',
      desc: 'GitHub webhook intake services and event commands for Gas City.',
      cmd: 'gc import add https://github.com/gastownhall/gascity-packs.git//github',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/github'
    },
    {
      name: 'discord',
      version: '0.1.0',
      group: 'Cloud & Chat Adapters',
      tier: 'maintained',
      desc: 'Discord services, slash commands, and prompt fragments for Gas City chat bridges.',
      cmd: 'gc import add https://github.com/gastownhall/gascity-packs.git//discord',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/discord'
    },
    {
      name: 'slack-mini',
      version: '0.1.0',
      group: 'Cloud & Chat Adapters',
      tier: 'maintained',
      desc: 'Minimal Slack `@mention` bridge and outbound message notification pack.',
      cmd: 'gc import add https://github.com/gastownhall/gascity-packs.git//slack-mini',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/slack-mini'
    },
    {
      name: 'slack-channel',
      version: '0.1.0',
      group: 'Cloud & Chat Adapters',
      tier: 'maintained',
      desc: 'Shared Slack channel routing and persistent session identity pack.',
      cmd: 'gc import add https://github.com/gastownhall/gascity-packs.git//slack-channel',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/slack-channel'
    },
    {
      name: 'slack-full',
      version: '0.1.0',
      group: 'Cloud & Chat Adapters',
      tier: 'maintained',
      desc: 'Full-featured Slack workspace services, commands, and bidirectional adapter integration.',
      cmd: 'gc import add https://github.com/gastownhall/gascity-packs.git//slack-full',
      url: 'https://github.com/gastownhall/gascity-packs/tree/main/slack-full'
    }
  ];

  function skillTagClass(skill) {
    if (skill === 'Beginner-Friendly') return 'tag-hydrogen';
    if (skill === 'Intermediate') return 'tag-neon';
    return 'tag-carbon';
  }

  function mountEcosystem(container, appApi) {
    if (!container) return;
    const utils = (appApi && appApi.utils) || getUtils();
    const escapeHtml = utils.escapeHtml;

    const ecoState = {
      category: 'all',
      skill: 'All Levels',
      query: '',
      registryGroup: 'All 18 Packs',
      altToggled: {},
      showArtwork: false
    };

    function getFilteredResources() {
      const q = ecoState.query.trim().toLowerCase();
      return RESOURCES.filter(function (r) {
        if (ecoState.category !== 'all' && r.category !== ecoState.category) return false;
        if (ecoState.skill !== 'All Levels' && r.skill !== ecoState.skill) return false;
        if (!q) return true;
        const hay = (
          r.title + ' ' + r.summary + ' ' + r.highlight + ' ' + r.license + ' ' +
          r.installCmd + ' ' + r.resourceNums
        ).toLowerCase();
        return hay.includes(q);
      });
    }

    function getFilteredRegistryPacks() {
      const q = ecoState.query.trim().toLowerCase();
      return REGISTRY_PACKS.filter(function (p) {
        if (ecoState.registryGroup !== 'All 18 Packs' && p.group !== ecoState.registryGroup) return false;
        if (!q) return true;
        return (p.name + ' ' + p.group + ' ' + p.desc + ' ' + p.cmd).toLowerCase().includes(q);
      });
    }

    function render() {
      const filtered = getFilteredResources();
      const filteredPacks = getFilteredRegistryPacks();
      const showRegistrySection = ecoState.category === 'all' || ecoState.category === 'registry-federation';

      container.innerHTML =
        '<div class="card glass-panel" style="margin-bottom:18px;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px;">' +
            '<div>' +
              '<div class="lesson-kicker">Visuals, Dashboards &amp; Verified Ecosystem · 27 Resources + 18 Official Registry Packs</div>' +
              '<h2 style="margin:0 0 6px;font-size:1.34rem;">See Your Software Town in Action — Browser Dashboards, Phone Bridges &amp; 1-Command Build Factories</h2>' +
              '<p style="margin:0;color:var(--text-2);font-size:0.9rem;max-width:860px;">' +
                formatProse('You do NOT need to stare at a black terminal to enjoy Gas City. Start with built-in `/reef` and `beads-desk` in your browser, try the zero-install `b9s` live playground, stretch free tokens 10x with `ast-lens` + `FreeRouter`, or snap in an official Build Factory from `registry.gascity.com`. Click any visual preview to enlarge!') +
              '</p>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button class="btn btn-sm" id="eco-toggle-artwork" type="button">' +
                (ecoState.showArtwork ? 'Hide Character &amp; Icon Sheets' : 'View Character Cast &amp; Glass Lexicon') +
              '</button>' +
              '<a class="btn btn-primary btn-sm" href="https://demo.b9s.osen.co/" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">Try Live Beads Demo (0 Install) ↗</a>' +
            '</div>' +
          '</div>' +

          (ecoState.showArtwork
            ? (
              '<div class="visual-aid-grid" style="margin-bottom:16px;">' +
                '<figure class="visual-figure">' +
                  '<img src="assets/gas-city-characters.jpg" alt="Gas City Cast of Roles: Mayor, Polecat with Specialist Hats, Witness, Refinery, Deacon &amp; Dog, and Beads vs. Wisps" data-lightbox-src="assets/gas-city-characters.jpg" data-lightbox-caption="Cast of Roles — Mayor, Polecat (with Specialist Hats), Witness, Refinery, Deacon &amp; Dog, and Solid Beads vs. Steam Wisps" />' +
                  '<figcaption><strong>Cast of Roles Visual Guide:</strong> Click to zoom — Mayor, Polecat (with Specialist Hats), Witness, Refinery, Deacon &amp; Dog, and permanent Beads vs. temporary steam Wisps.</figcaption>' +
                '</figure>' +
                '<figure class="visual-figure">' +
                  '<img src="assets/gas-city-lexicon.jpg" alt="Steampunk Glassmorphic 8-Icon Lexicon" data-lightbox-src="assets/gas-city-lexicon.jpg" data-lightbox-caption="Official Steampunk-Glassmorphic 8-Icon Lexicon" />' +
                  '<figcaption><strong>Steampunk-Glassmorphic 8-Icon Lexicon:</strong> Click to zoom — chamfered smoked-glass tiles with glowing emerald Beads and focused brass-gold focal seals.</figcaption>' +
                '</figure>' +
              '</div>'
            )
            : '') +

          '<div class="search-row" style="margin-bottom:10px;">' +
            '<label class="sr-only" for="eco-search">Search ecosystem tools and packs</label>' +
            '<input class="input search-input" id="eco-search" type="search" value="' + escapeHtml(ecoState.query) + '" placeholder="Search 27 tools &amp; 18 official packs (reef, beads-desk, b9s, mardi-gras, obsidian, cairn, telegram, ast-lens, bmad, gstack, cloudflare, wasteland...)" />' +
            '<span class="metric-pill">' + filtered.length + ' tools · ' + filteredPacks.length + '/18 registry packs</span>' +
          '</div>' +

          '<div class="pill-group" role="group" aria-label="Ecosystem Categories" style="margin-bottom:8px;">' +
            CATEGORIES.map(function (c) {
              return '<button class="pill-btn ' + (ecoState.category === c.id ? 'active' : '') + '" data-eco-cat="' + escapeHtml(c.id) + '" type="button">' + escapeHtml(c.label) + '</button>';
            }).join('') +
          '</div>' +

          '<div class="pill-group" role="group" aria-label="Skill Level Filter" style="margin-bottom:0;">' +
            '<span style="font-family:var(--mono);font-size:0.73rem;color:var(--text-2);align-self:center;margin-right:4px;">SKILL LEVEL:</span>' +
            SKILL_LEVELS.map(function (lvl) {
              return '<button class="pill-btn ' + (ecoState.skill === lvl ? 'active' : '') + '" data-eco-skill="' + escapeHtml(lvl) + '" type="button">' + escapeHtml(lvl) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +

        (filtered.length === 0
          ? '<div class="callout callout-info">No community tools matched that filter — check the 18 Official Registry Packs below or click <strong>All Categories</strong>.</div>'
          : (
            '<div class="eco-grid">' +
              filtered.map(function (item) {
                const useAlt = Boolean(ecoState.altToggled[item.id] && item.altImage);
                const imgSrc = useAlt ? item.altImage : item.image;
                const previewHtml = item.inlineSvg
                  ? '<div class="eco-preview"><div class="eco-svg-badge">' + item.inlineSvg + '</div></div>'
                  : (
                    '<div class="eco-preview">' +
                      '<img src="' + escapeHtml(imgSrc) + '" alt="' + escapeHtml(item.title) + '" loading="lazy" data-lightbox-src="' + escapeHtml(imgSrc) + '" data-lightbox-caption="' + escapeHtml(item.title.replace(/`/g, '')) + '" />' +
                    '</div>'
                  );

                return (
                  '<article class="eco-card" data-eco-id="' + escapeHtml(item.id) + '">' +
                    previewHtml +
                    '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
                      '<span class="tag ' + skillTagClass(item.skill) + '">' + escapeHtml(item.skill) + '</span>' +
                      '<span class="tag ' + escapeHtml(item.licenseTone || 'tag-neon') + '">' + escapeHtml(item.license) + '</span>' +
                    '</div>' +
                    '<h3 style="margin:0;font-size:1.03rem;">' + utils.formatInlineCode(item.title) + '</h3>' +
                    '<p style="margin:0;font-size:0.84rem;color:var(--text-1);">' + formatProse(item.summary) + '</p>' +
                    '<div style="font-size:0.79rem;color:var(--amber);background:rgba(215,179,93,0.08);border-left:2px solid var(--gc-gold-400);padding:6px 9px;border-radius:4px;">' +
                      '<strong>Why we love it:</strong> ' + formatProse(item.highlight) +
                    '</div>' +
                    (item.altImage
                      ? (
                        '<div>' +
                          '<button class="btn btn-sm" data-eco-flip="' + escapeHtml(item.id) + '" type="button">' +
                            (useAlt ? 'Show Primary Preview' : escapeHtml(item.altImageLabel || 'Switch Visual View')) +
                          '</button>' +
                        '</div>'
                      )
                      : '') +
                    '<div style="margin-top:auto;">' +
                      '<div class="cmd-code-wrap">' +
                        '<pre style="padding:8px 10px;font-size:0.76rem;"><code>' + escapeHtml(item.installCmd) + '</code></pre>' +
                        '<button class="btn btn-sm copy-btn" data-copy-text="' + escapeHtml(item.installCmd) + '" type="button">Copy</button>' +
                      '</div>' +
                      '<div style="display:flex;flex-wrap:wrap;gap:7px;margin-top:9px;align-items:center;">' +
                        (item.ctaLink
                          ? '<a class="btn btn-primary btn-sm" href="' + escapeHtml(item.ctaLink.url) + '" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">' + escapeHtml(item.ctaLink.label) + '</a>'
                          : '') +
                        (item.links || []).map(function (lnk) {
                          return '<a class="btn btn-sm" href="' + escapeHtml(lnk.url) + '" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">' + escapeHtml(lnk.label) + ' ↗</a>';
                        }).join('') +
                      '</div>' +
                    '</div>' +
                  '</article>'
                );
              }).join('') +
            '</div>'
          )) +

        (showRegistrySection
          ? (
            '<div class="card glass-panel" style="margin-top:22px;">' +
              '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px;">' +
                '<div>' +
                  '<div class="lesson-kicker">Official Gas City Pack Registry · https://registry.gascity.com/</div>' +
                  '<h3 style="margin:0 0 4px;font-size:1.18rem;">All 18 Official &amp; Community Registry Packs (1-Command Imports)</h3>' +
                  '<p style="margin:0;font-size:0.86rem;color:var(--text-2);">' +
                    formatProse('Every pack in `registry.gascity.com` is version-pinned in `packs.lock` with SHA-256 integrity hashes. Community authors keep packs in their own GitHub repo (`[pack] name = "<owner>/<pack>"`) and publish tagged releases via the Registry GitHub App + OIDC (`gc pack registry publish`).') +
                  '</p>' +
                '</div>' +
                '<a class="btn btn-primary btn-sm" href="https://registry.gascity.com/" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">Browse registry.gascity.com ↗</a>' +
              '</div>' +

              '<div class="pill-group" role="group" aria-label="Registry Pack Groups">' +
                ['All 18 Packs', 'Build Factories', 'Multi-Rig Scale & PRs', 'Cloud & Chat Adapters'].map(function (grp) {
                  return '<button class="pill-btn ' + (ecoState.registryGroup === grp ? 'active' : '') + '" data-reg-grp="' + escapeHtml(grp) + '" type="button">' + escapeHtml(grp) + '</button>';
                }).join('') +
              '</div>' +

              '<div class="registry-pack-grid">' +
                filteredPacks.map(function (pk) {
                  return (
                    '<div class="mini-card" style="display:flex;flex-direction:column;gap:7px;">' +
                      '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                        '<strong style="font-family:var(--mono);font-size:0.86rem;color:var(--text-0);">' + escapeHtml(pk.name) + '</strong>' +
                        '<span class="tag ' + (pk.tier === 'maintained' ? 'tag-hydrogen' : 'tag-carbon') + '">' + escapeHtml(pk.tier) + ' · v' + escapeHtml(pk.version) + '</span>' +
                      '</div>' +
                      '<div style="font-size:0.72rem;font-family:var(--mono);color:var(--amber);">' + escapeHtml(pk.group) + '</div>' +
                      '<p style="margin:0;font-size:0.8rem;color:var(--text-2);">' + formatProse(pk.desc) + '</p>' +
                      '<div style="margin-top:auto;padding-top:4px;">' +
                        '<div class="cmd-code-wrap">' +
                          '<pre style="padding:6px 8px;font-size:0.72rem;"><code>' + escapeHtml(pk.cmd) + '</code></pre>' +
                          '<button class="btn btn-sm copy-btn" data-copy-text="' + escapeHtml(pk.cmd) + '" type="button">Copy</button>' +
                        '</div>' +
                        '<div style="margin-top:6px;">' +
                          '<a href="' + escapeHtml(pk.url) + '" target="_blank" rel="noopener noreferrer" style="font-size:0.76rem;">View Pack Source &amp; README ↗</a>' +
                        '</div>' +
                      '</div>' +
                    '</div>'
                  );
                }).join('') +
              '</div>' +
            '</div>'
          )
          : '');

      if (root.GCT && root.GCT.GLOSSARY && typeof root.GCT.GLOSSARY.enhanceContainer === 'function') {
        root.GCT.GLOSSARY.enhanceContainer(container);
      }

      const artBtn = container.querySelector('#eco-toggle-artwork');
      if (artBtn) {
        artBtn.addEventListener('click', function () {
          ecoState.showArtwork = !ecoState.showArtwork;
          render();
        });
      }

      const searchEl = container.querySelector('#eco-search');
      if (searchEl) {
        searchEl.addEventListener('input', function (e) {
          ecoState.query = e.target.value || '';
          const pos = searchEl.selectionStart;
          render();
          const nextSearch = container.querySelector('#eco-search');
          if (nextSearch && typeof nextSearch.focus === 'function') {
            nextSearch.focus();
            try { nextSearch.setSelectionRange(pos, pos); } catch (err) { /* ignore */ }
          }
        });
      }

      container.querySelectorAll('[data-eco-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          ecoState.category = btn.getAttribute('data-eco-cat');
          render();
        });
      });

      container.querySelectorAll('[data-eco-skill]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          ecoState.skill = btn.getAttribute('data-eco-skill');
          render();
        });
      });

      container.querySelectorAll('[data-eco-flip]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = btn.getAttribute('data-eco-flip');
          ecoState.altToggled[id] = !ecoState.altToggled[id];
          render();
        });
      });

      container.querySelectorAll('[data-reg-grp]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          ecoState.registryGroup = btn.getAttribute('data-reg-grp');
          render();
        });
      });
    }

    render();
  }

  root.GCT.ECOSYSTEM = {
    CATEGORIES: CATEGORIES,
    SKILL_LEVELS: SKILL_LEVELS,
    RESOURCES: RESOURCES,
    REGISTRY_PACKS: REGISTRY_PACKS,
    mountEcosystem: mountEcosystem
  };
})();
