# Gas_City_Tutor (v2.2 — Lifecycle Hygiene & Free-Token Maximizer Edition)

- **Live Web App:** <https://gas-city-tutor.ralph-behnke91.workers.dev>
- **Live AI `/llms.txt`:** <https://gas-city-tutor.ralph-behnke91.workers.dev/llms.txt>
- **GitHub Repository & Gas City Pack:** <https://github.com/behnker/Gas_City_Tutor>

An interactive, zero-dependency web tutor, playbook generator, visual mental-model simulator, simulated `gc` terminal sandbox, and **importable Gas City PackV2 (`gc tutor`)** for mastering **Gas City (`gc`)** + **Antigravity (`agy`)** multi-agent orchestration.

Built specifically to take learners who **know nothing about Gas City** all the way to confidently orchestrating multi-agent builds for **full applications, new features, deep research, and recurring/event-driven task automation** — accessible as a hosted web app, an AI-readable `/llms.txt` reference, or an offline CLI pack inside any Gas City workspace.

---

## What's Inside (9 Interactive Workbenches)

1. **Progressive Learning Path (4 Tracks · 13 Interactive Lessons)**
   - **Track 1 — Foundations (Start from Zero):**
     - *01. Welcome to Gas City: The Steam Engine Mental Model* (Propulsion Principle, Capability Ledger, single chatbot vs. multi-agent city)
     - *02. Your First 15 Minutes: From `gc init` to First Shipped Task* (`gc start`, `gc doctor`, `gc rig add`, `gc rig resume`, `gc dashboard`)
     - *03. Agents, Roles & Antigravity Model Tiers* (Mayor, Deacon, Boot, Witness, Polecat, Refinery, Dogs + **Carbon / Neon / Hydrogen** via `agy-gc`)
   - **Track 2 — Core Primitives (How the Engine Runs):**
     - *04. Cities & Control/Data Plane Architecture* (`city.toml`, `pack.toml`, Reconciler `scale_check`, Dolt SQL `:3307`, `control-dispatcher`)
     - *05. Rigs, Two-Level Beads & Prefix Routing* (City HQ vs. Rig stores, `routes.jsonl`, `git -C <rig-root>` rule, dormant rig wake/sleep)
     - *06. Beads, `"X needs Y"` Dependencies & Pool Hook Protocol* (`gc bd dep add`, wisps, `gc hook --claim --drain-ack --json`, lease heartbeats, ADR-0009 outcomes)
   - **Track 3 — Applied Mastery (Apps, Features, Research & Automation):**
     - *07. Formulas & Molecules: Choosing How Work Executes* (`mol-do-work`, `mol-polecat-commit`, `mol-polecat-work`, `mol-scoped-work`, `mol-idea-to-plan`, `mol-polecat-report`, `mol-review-quorum`)
     - *08. Convoys, Work Graphs & Building Full Apps/Features* (`gc convoy`, parallel DAG dispatch, Refinery merge queue, `gc converge` iterative gates)
     - *09. Deep Research (`mol-polecat-report`) & Task Automation (`gc order`)* (Zero-branch investigation beads, `cron`/`cooldown`/`event` orders, `gc agent-script`, `gc analyze`, `gc costs`)
   - **Track 4 — Production Ops, Security & Hygiene:**
     - *10. Mail vs. Nudges & Inbox Zero Hygiene* (`gc session nudge` vs. `gc mail send`, restart litmus test, `Read → Process → Archive`)
     - *11. Prompt-Stream Security & WSL2 + `agy-gc` Mastery* (Authenticated control channels, Linux `ext4` placement, `flock` workspace auto-trust)
     - *12. Dolt `:3307` Care, Wisp Compaction & Post-Build Hygiene* (`issues` vs. `wisps`, 4-step hang diagnostics, `delete_after_close = "1h"`, `gc maintenance dolt-gc`)
     - *13. Free-Tier & Multi-Provider Token Economics (`Cloudflare` + `app.kilo.ai`)* (Cloudflare 10k free Neurons/day, AI Gateway caching/failover, `kilo` CLI `:free` models, and prompt-privacy guardrails)

2. **Interactive "What Do You Want to Accomplish?" Playbook Wizard (5 Missions)**
   - Pick your mission (**Build an Application**, **Ship a Feature / Refactor**, **Run Deep Research / Audit**, **Automate Recurring & Event Tasks**, or **Maximize Free Tokens with Cloudflare + `app.kilo.ai`**) and customize rig setup, git remote mode, scale, and model tiers to generate a visual role/formula pipeline, copyable `gc` script (with post-deploy `gc rig suspend` & wisp hygiene), and mission-specific pitfalls checklist.

3. **Real-World Case Studies & Results Showcase**
   - Explore 6 concrete builds across **Applications**, **Features & Refactors**, **Deep Research**, **Task Automation**, and the **Live Meta Build** of `Gas_City_Tutor` v2 itself — complete with city execution timelines, quantified outcome metrics, deliverable previews, and copyable `gc` orchestration recipes.

4. **5 Visual Mental-Model Simulators**
   - **Steam Engine Lifecycle Animator:** Step through Bead, Session, Worktree, and Ledger states across `mol-polecat-work`, `mol-do-work`, and `mol-polecat-report`.
   - **`"X needs Y"` Dependency DAG Builder:** Wire tasks visually, catch temporal-inversion mistakes, toggle completions, and watch `gc ready` vs. `gc bd blocked` update live.
   - **Formula & Antigravity Tier Recommender:** Interactive decision matrix matching task traits to the optimal `mol-*` / `gc converge` / `gc order` primitive and Carbon / Neon / Hydrogen tier.
   - **End-to-End "Initiate → Build → Deploy → Wisp/Dolt Cleanup" Visual Pipeline:** Interactive 7-stage visual flowchart & telemetry inspector from `gc rig resume` through parallel convoy execution, Cloudflare/PackV2 publishing, `gc rig suspend`, wisp compaction, and `gc maintenance dolt-gc`.
   - **Free-Token Waterfall & `city.toml` Optimizer (`Cloudflare` + `app.kilo.ai`):** Interactive calculator & `city.toml` / `kilo.json` generator combining Cloudflare Workers AI (10k free Neurons/day), Cloudflare AI Gateway caching, and `kilo` CLI `:free` models (`kilo/kilo-auto/free`, `kilo/z-ai/glm-5.3:free`, `kilo/nvidia/nemotron-3-ultra-550b-a55b:free`) with automatic Private-Repo prompt-privacy protection.

5. **Browser Terminal Sandbox (5 Guided Missions)**
   - Practice real `gc` commands (`gc doctor`, `gc rig list/add/resume/suspend`, `gc bd create/dep add/blocked/show`, `gc ready`, `gc sling --on ...`, `gc formula list/show`, `gc convoy create/status/stranded/check`, `gc order list`, `gc converge list`, `gc session list/nudge`, `gc mail inbox/read/archive`) against a stateful in-memory virtual Gas City — completely risk-free before touching a live workspace.

6. **Best Practices & Anti-Patterns Field Guide (19 `DO` vs. `DON'T` Cards)**
   - Searchable, category-filterable field guide contrasting right vs. wrong commands for pool dispatch, dependency direction, Refinery rules, worktree boundaries, prompt-stream security, Dolt hangs, wisp compaction, Dolt GC, free-tier privacy guardrails, and WSL2 `ext4`.

7. **75 Searchable `gc` & `kilo` CLI Reference Cards & 10-Pattern Workflow Builder**
   - One-click copyable CLI cards across every major `gc` namespace (including wisp compaction, Dolt GC, and `kilo` `:free` routing) plus a customizable 10-pattern snippet composer.

8. **12-Question Progressive Mastery Quiz**
   - Scenario questions spanning **Beginner → Builder → Operator** with instant rationales and automatic `localStorage` score persistence (`gas_city_tutor_state_v2`).

9. **6 Guided Live-City Hands-On Labs**
   - Step-by-step exercises with copyable commands and `localStorage` completion checkboxes for practicing in your real Gas City shell.

---

## Host as a Web Resource (Cloudflare Pages & GitHub Pages)

Because `Gas_City_Tutor` is pure static HTML/CSS/JS with **zero external CDNs and no build step**, it deploys straight from the repo root for **$0/month**.

### Option A: Cloudflare Pages (Recommended — Automatic Polecat Branch Previews)
Configured out of the box via [`wrangler.toml`](wrangler.toml) and [`_headers`](_headers) (including security headers and cross-origin `text/plain; charset=utf-8` CORS headers on `/llms.txt`):
1. Push this repo to GitHub and connect it in **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**:
   - **Production branch:** `main`
   - **Build command:** *(leave empty)*
   - **Build output directory:** `.`
2. Every push to `main` deploys to production, and every Polecat `mol-polecat-work` feature branch automatically receives its own **live preview URL** (`https://<branch>.gas-city-tutor.pages.dev`) before Refinery merges!
3. Or deploy directly from your terminal via Wrangler (Cloudflare Pages / Workers Static Assets, with [`.assetsignore`](.assetsignore) automatically excluding local `.beads/` and `.gc/` runtime files):
   ```bash
   npx wrangler deploy
   ```

### Option B: GitHub Pages (with Automated Smoke-Test Gate)
Included in [`.github/workflows/ci-and-deploy.yml`](.github/workflows/ci-and-deploy.yml):
1. Push to GitHub and set **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Every push/PR runs `bash smoke-test.sh` + hosting/PackV2 checks first, then publishes clean static assets to GitHub Pages.

---

## Install as a Gas City Pack (`pack.toml` / `gc tutor`)

`Gas_City_Tutor` is also a valid **PackV2** Gas City pack (`[pack] name = "tutor"`, validated by `gc lint`). Any `gc` user can import it directly into their city:

```bash
# Import into any Gas City from GitHub
gc import add https://github.com/behnker/Gas_City_Tutor --name tutor
```

Once imported, users and agents get:
- **`gc tutor serve [--port 8080] [--open] [--hash playbooks]`** — Serves the offline interactive web tutor right from the cached pack directory and optionally opens a browser to any deep-linked section.
- **`gc tutor guide [topic]` / `gc tutor guide --list`** — Searches or prints sections from `/llms.txt` (`formulas`, `playbooks`, `do-dont`, `tiers`, `cli`) directly in the terminal.
- **`gc tutor test`** — Runs `gc lint` and `smoke-test.sh` to verify pack health.
- **Shared Agent Skill (`tutor.best-practices`)** — Automatically exposes [`skills/best-practices/SKILL.md`](skills/best-practices/SKILL.md) to city agents (`gc skill list`).

---

## Shareable Deep-Links & `/llms.txt`

- **Direct URL `#hash` Deep-Links** (or click **Share Link** in the top bar):
  - `#lesson=welcome`, `#lesson=beads`, `#track=applied`
  - `#playbooks`, `#case-studies`, `#simulators`, `#terminal`, `#field-guide`
  - `#cli=converge`, `#quiz=5`, `#labs`
- **AI & Agent Reference (`/llms.txt`)**: Served at `/llms.txt` so Mayors, Polecats, and external LLM assistants can fetch the complete Gas City operational contract in one HTTP request.

---

## Run Locally

Zero external dependencies — runs completely offline with any static HTTP server (or directly in a browser).

### Option 1: Python built-in HTTP server (recommended)
```bash
python3 -m http.server 8080
```
Open <http://localhost:8080> in your browser (WSL2 automatically forwards `localhost:8080` to Windows browsers).

### Option 2: Node `serve`
```bash
npx serve . -l 8080
```
Open <http://localhost:8080>.

### Option 3: Open directly
Open `index.html` directly in any modern browser (`classic <script>` architecture works without ES-module `file://` CORS errors; `http://localhost` is recommended for consistent `localStorage` persistence).

---

## Smoke Test

Run the automated zero-dependency verification suite (HTTP 200 check for all modular assets, `node --check` syntax validation, zero-CDN check, VM DOM boot test across all 4 tracks/12 lessons, widgets, Playbook Wizard, Case Studies Showcase, Field Guide, 3 Simulators, Virtual Terminal command engine, 69 CLI commands, 12-question quiz, 6 labs, and `localStorage` reload hydration):

```bash
bash smoke-test.sh
```

---

## Modular Architecture

```text
Gas_City_Tutor/
├── index.html               # App shell, 9-workbench navigation, Share Link & script loader
├── llms.txt                 # AI/agent plain-text Zero-to-Mastery Gas City reference
├── pack.toml                # Gas City PackV2 manifest (exposes `gc tutor` + skill)
├── wrangler.toml            # Cloudflare Pages zero-build deployment config
├── _headers                 # Cloudflare Pages security & /llms.txt CORS headers
├── .github/workflows/
│   └── ci-and-deploy.yml    # GitHub Actions smoke-test gate + GitHub/Cloudflare Pages deploy
├── commands/
│   ├── serve/               # `gc tutor serve` (local HTTP server + deep-link launcher)
│   ├── guide/               # `gc tutor guide` (terminal topic lookup over llms.txt)
│   └── test/                # `gc tutor test` (runs gc lint + smoke-test.sh)
├── skills/best-practices/
│   └── SKILL.md             # `tutor.best-practices` shared operational skill for city agents
├── css/
│   └── styles.css           # Dark Gas City design system (Carbon / Neon / Hydrogen palette)
├── js/
│   ├── utils.js             # Escaping, inline-code formatting, toast & delegated clipboard helper
│   ├── curriculum.js        # 4 progressive tracks, 12 Zero-to-Mastery lessons & 12 widgets
│   ├── playbooks.js         # Interactive "What do you want to accomplish?" Playbook Wizard
│   ├── case-studies.js      # 6 real-world Gas City Case Studies, Results Metrics & Showcases
│   ├── field-guide.js       # 16 DO vs. DON'T Best Practices & Anti-Patterns cards
│   ├── simulators.js        # Steam Engine Animator, "X needs Y" DAG Builder & Tier Recommender
│   ├── terminal-sandbox.js  # Stateful virtual Gas City CLI parser, terminal UI & 5 missions
│   ├── reference-data.js    # 69 gc CLI cards, 9 workflow templates, 12 quiz Qs & 6 live labs
│   └── app.js               # Main state controller, #hash deep-linking & localStorage v2
├── smoke-test.sh            # HTTP + PackV2 + Node.js VM runtime verification suite
└── README.md                # Hosting, PackV2 (`gc tutor`), architecture & local run guide
```
