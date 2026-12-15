# Gas_City_Tutor (v2.3 — 10-Provider Free-Token Waterfall & `gc-free-router` Edition)

- **Live Web App:** <https://gas-city-tutor.ralph-behnke91.workers.dev>
- **Live AI `/llms.txt`:** <https://gas-city-tutor.ralph-behnke91.workers.dev/llms.txt>
- **GitHub Repository & Gas City Pack:** <https://github.com/behnker/Gas_City_Tutor>
- **Companion `$0` Token Router Pack:** <https://github.com/behnker/gc-free-router> (`gc import add https://github.com/behnker/gc-free-router --name freerouter`)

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
     - *13. 10-Provider Free-Token Waterfall (`gc-free-router` + Cloudflare AI Gateway)* (Standalone PackV2 proxy on `127.0.0.1:4010/v1`, all 10 `$0` providers, capability rings `gc-free-coding` / `gc-free-patrol` / `gc-free-private`, Cloudflare 1-token `gas-city-gw` 2-header `cf-aig-authorization` split, and 9,500-Neuron pre-flight cap against the Workers Paid billing trap)

2. **Interactive "What Do You Want to Accomplish?" Playbook Wizard (5 Missions)**
   - Pick your mission (**Build an Application**, **Ship a Feature / Refactor**, **Run Deep Research / Audit**, **Automate Recurring & Event Tasks**, or **Maximize Free Tokens with `gc-free-router` 10-Vendor Waterfall**) and customize rig setup, git remote mode, scale, and model tiers to generate a visual role/formula pipeline, copyable `gc` script (`gc import add https://github.com/behnker/gc-free-router --name freerouter`, `save-cloudflare-key`, `gc freerouter add-key`, `freerouter-coding` / `freerouter-patrol`, `gc freerouter status`, and post-deploy `gc rig suspend` + wisp hygiene), and mission-specific pitfalls checklist.

3. **Real-World Case Studies & Results Showcase (7 Production Builds)**
   - Explore 7 concrete builds across **Applications**, **Features & Refactors**, **Deep Research**, **Task Automation**, the **Live Meta Build** of `Gas_City_Tutor` v2, and the companion **`gc-free-router` Self-Healing 10-Vendor `$0` Token Waterfall Pack** — complete with city execution timelines, quantified outcome metrics, deliverable previews, and copyable `gc` orchestration recipes.

4. **5 Visual Mental-Model Simulators**
   - **Steam Engine Lifecycle Animator:** Step through Bead, Session, Worktree, and Ledger states across `mol-polecat-work`, `mol-do-work`, and `mol-polecat-report`.
   - **`"X needs Y"` Dependency DAG Builder:** Wire tasks visually, catch temporal-inversion mistakes, toggle completions, and watch `gc ready` vs. `gc bd blocked` update live.
   - **Formula & Antigravity Tier Recommender:** Interactive decision matrix matching task traits to the optimal `mol-*` / `gc converge` / `gc order` primitive and Carbon / Neon / Hydrogen tier.
   - **End-to-End "Initiate → Build → Deploy → Wisp/Dolt Cleanup" Visual Pipeline:** Interactive 7-stage visual flowchart & telemetry inspector from `gc rig resume` through parallel convoy execution, Cloudflare/PackV2 publishing, `gc rig suspend`, wisp compaction, and `gc maintenance dolt-gc`.
   - **10-Provider Free-Token Waterfall, `429` Failover & `city.toml` Generator (`gc-free-router`):** Toggle configured keys across all 10 `$0` vendors (Cloudflare Workers AI, Groq, Google AI Studio, NVIDIA NIM, Z.AI, Kilo `:free`, OpenCode, TokenRouter, BlockRun, and keyless OVHcloud EU active by default), switch capability rings (`gc-free-coding`, `gc-free-patrol`, `gc-free-private`), toggle `Private Repo` vs `OSS Repo` and `Cloudflare AI Gateway (gas-city-gw)`, simulate `429 / 9,500-Neuron Cap` exhaustion for instant sub-40ms failover at `$0.00` guaranteed spend, and copy ready-to-run `gc import add` + `city.toml` snippets.

5. **Browser Terminal Sandbox (5 Guided Missions + `gc freerouter` Emulator)**
   - Practice real `gc` commands (`gc doctor`, `gc rig list/add/resume/suspend`, `gc bd create/dep add/blocked/show`, `gc ready`, `gc sling --on ...`, `gc formula list/show`, `gc convoy create/status/stranded/check`, `gc order list`, `gc converge list`, `gc session list/nudge`, `gc mail inbox/read/archive`, `gc freerouter status`, `gc freerouter models --ring coding --privacy private`, `gc freerouter doctor --probe`) against a stateful in-memory virtual Gas City — completely risk-free before touching a live workspace.

6. **Best Practices & Anti-Patterns Field Guide (20 `DO` vs. `DON'T` Cards)**
   - Searchable, category-filterable field guide contrasting right vs. wrong commands for pool dispatch, dependency direction, Refinery rules, worktree boundaries, prompt-stream security, Dolt hangs, wisp compaction, Dolt GC, 10-vendor privacy rings (`gc-free-private`), Cloudflare's 9,500-Neuron watermark & `cf-aig-authorization` header split, and WSL2 `ext4`.

7. **81 Searchable `gc`, `freerouter` & `kilo` CLI Reference Cards & 10-Pattern Workflow Builder**
   - One-click copyable CLI cards across every major `gc` namespace (including `gc freerouter status/doctor/models/add-key/serve/test`, wisp compaction, Dolt GC, and `kilo` `:free` routing) plus a customizable 10-pattern snippet composer.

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
# Import Gas_City_Tutor into any Gas City from GitHub
gc import add https://github.com/behnker/Gas_City_Tutor --name tutor

# Optional companion PackV2: 10-provider $0 token waterfall proxy (:4010/v1)
gc import add https://github.com/behnker/gc-free-router --name freerouter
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

Run the automated zero-dependency verification suite (HTTP 200 check for all modular assets, `node --check` syntax validation, zero-CDN check, VM DOM boot test across all 4 tracks/13 lessons, widgets, Playbook Wizard, 7 Case Studies, 20 Field Guide rules, 5 Simulators including the 10-provider `gc-free-router` failover waterfall, Virtual Terminal command engine, 81 CLI commands, 12-question quiz, 6 labs, and `localStorage` reload hydration):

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
│   ├── curriculum.js        # 4 progressive tracks, 13 Zero-to-Mastery lessons & 13 widgets
│   ├── playbooks.js         # Interactive 5-mission "What do you want to accomplish?" Playbook Wizard
│   ├── case-studies.js      # 7 real-world Gas City Case Studies, Results Metrics & Showcases
│   ├── field-guide.js       # 20 DO vs. DON'T Best Practices & Anti-Patterns cards
│   ├── simulators.js        # 5 Visual Simulators (Lifecycle, DAG, Recommender, Build-to-Cleanup & 10-Vendor Waterfall)
│   ├── terminal-sandbox.js  # Stateful virtual Gas City + freerouter CLI parser, terminal UI & 5 missions
│   ├── reference-data.js    # 81 gc/freerouter CLI cards, 10 workflow templates, 12 quiz Qs & 6 live labs
│   └── app.js               # Main state controller, #hash deep-linking & localStorage v2
├── smoke-test.sh            # HTTP + PackV2 + Node.js VM runtime verification suite
└── README.md                # Hosting, PackV2 (`gc tutor`), architecture & local run guide
```
