# Gas_City_Tutor (v2.4 — Multi-Repo Auto-Governance & 11-Provider `gc-free-router` Edition)

- **Live Web App:** <https://gas-city-tutor.ralph-behnke91.workers.dev>
- **Live AI `/llms.txt`:** <https://gas-city-tutor.ralph-behnke91.workers.dev/llms.txt>
- **GitHub Repository & Gas City Pack:** <https://github.com/behnker/Gas_City_Tutor>
- **Companion `$0` Token Router Pack:** <https://github.com/behnker/gc-free-router> (`gc import add https://github.com/behnker/gc-free-router --name freerouter`)

An interactive, zero-dependency web tutor, playbook generator, visual mental-model simulator, simulated `gc` terminal sandbox, and **importable Gas City PackV2 (`gc tutor`)** for mastering **Gas City (`gc`)** + **Antigravity (`agy`)** multi-agent orchestration.

Built specifically to take learners who **know nothing about Gas City** all the way to confidently orchestrating multi-agent builds for **full applications, new features, deep research, and recurring/event-driven task automation** — accessible as a hosted web app, an AI-readable `/llms.txt` reference, or an offline CLI pack inside any Gas City workspace.

---

## What's Inside (9 Interactive Workbenches)

1. **Progressive Learning Path (4 Tracks · 14 Interactive Lessons)**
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
     - *13. 11-Provider Free-Token Waterfall (`gc-free-router` + Cloudflare AI Gateway)* (Standalone PackV2 proxy on `127.0.0.1:4010/v1`, all 11 `$0`/budgeted providers including OpenRouter `:free` + `gc freerouter set-budget`, explicit **"Trains on Your Data?"** badges, capability rings `gc-free-coding` / `gc-free-patrol` / `gc-free-private`, Cloudflare 1-token `gas-city-gw` 2-header `cf-aig-authorization` split, and 9,500-Neuron pre-flight cap)
     - *14. Multi-Repo Mayor & Automated Rig Governance* (2+1 Terminal Architecture, `[prefix]` prompt decomposition across `[gct]`/`[gfr]` without context bloat, 5-step governed rig lifecycle, and interactive `gc tutor govern` 4-point bundle configurator)

2. **Interactive "What Do You Want to Accomplish?" Playbook Wizard (6 Missions)**
   - Pick your mission (**Build an Application**, **Ship a Feature / Refactor**, **Run Deep Research / Audit**, **Automate Recurring & Event Tasks**, **Maximize Free Tokens with `gc-free-router`**, or **Scale to Multiple GitHub Repos with Zero-Prompt Auto-Governance**) and customize rig setup, git remote mode, scale, and model tiers to generate a visual role/formula pipeline, copyable `gc` script (`gc tutor govern --enable`, `gc tutor onboard-rig`, `gc tutor auto-park --apply`, `gc freerouter`), and mission-specific pitfalls checklist.

3. **Real-World Case Studies & Results Showcase (7 Production Builds)**
   - Explore 7 concrete builds across **Applications**, **Features & Refactors**, **Deep Research**, **Task Automation**, the **Live Meta Build** of `Gas_City_Tutor` v2, and the companion **`gc-free-router` Self-Healing 10-Vendor `$0` Token Waterfall Pack** — complete with city execution timelines, quantified outcome metrics, deliverable previews, and copyable `gc` orchestration recipes.

4. **5 Visual Mental-Model Simulators**
   - **Steam Engine Lifecycle Animator:** Step through Bead, Session, Worktree, and Ledger states across `mol-polecat-work`, `mol-do-work`, and `mol-polecat-report`.
   - **`"X needs Y"` Dependency DAG Builder:** Wire tasks visually, catch temporal-inversion mistakes, toggle completions, and watch `gc ready` vs. `gc bd blocked` update live.
   - **Formula & Antigravity Tier Recommender:** Interactive decision matrix matching task traits to the optimal `mol-*` / `gc converge` / `gc order` primitive and Carbon / Neon / Hydrogen tier.
   - **End-to-End "Initiate → Build → Deploy → Wisp/Dolt Cleanup" Visual Pipeline:** Interactive 7-stage visual flowchart & telemetry inspector from `gc rig resume` through parallel convoy execution, Cloudflare/PackV2 publishing, `gc rig suspend`, wisp compaction, and `gc maintenance dolt-gc`.
   - **11-Provider Free-Token Waterfall, Data-Training Matrix & `city.toml` Generator (`gc-free-router` v1.2):** Inspect explicit **Active Default Model(s)** and **"Trains on Your Data?"** badges (`No (Private-Safe)` vs `Yes — Free Tier Logs/Trains (OSS Only)`) across all 11 providers (including OpenRouter `:free` + `gc freerouter set-budget` daily USD cap), switch capability rings (`gc-free-coding`, `gc-free-patrol`, `gc-free-private`), toggle `Private Repo` vs `OSS Repo`, simulate `429 / 9,500-Neuron Cap` exhaustion, and copy ready-to-run `gc import add` + `city.toml` snippets.

5. **Browser Terminal Sandbox (5 Guided Missions + `gc tutor` & `gc freerouter` Emulator)**
   - Practice real `gc` commands (`gc doctor`, `gc rig list/add/resume/suspend`, `gc bd create/dep add/blocked/show`, `gc ready`, `gc sling --on ...`, `gc tutor govern --enable`, `gc tutor onboard-rig --private --dry-run`, `gc tutor auto-park --apply`, `gc freerouter status`, `gc freerouter set-budget 0`, `gc freerouter models --ring coding --privacy private`) against a stateful in-memory virtual Gas City.

6. **Best Practices & Anti-Patterns Field Guide (22 `DO` vs. `DON'T` Cards)**
   - Searchable, category-filterable field guide contrasting right vs. wrong commands for pool dispatch, dependency direction, Refinery rules, worktree boundaries, prompt-stream security, Dolt hangs, wisp compaction, Dolt GC, privacy rings (`gc-free-private`), Cloudflare's 9,500-Neuron watermark & `cf-aig-authorization` header split, **Multi-Repo Mayor Prefix Decomposition & 2+1 Terminals**, **Zero-Prompt Auto-Governance (`gc tutor govern` & `onboard-rig`)**, and WSL2 `ext4`.

7. **86 Searchable `gc`, `tutor` & `freerouter` CLI Reference Cards & 11-Pattern Workflow Builder**
   - One-click copyable CLI cards across every major `gc` namespace (including `gc tutor govern`, `gc tutor onboard-rig`, `gc tutor auto-park`, `gc freerouter set-budget`, wisp compaction, Dolt GC, and `kilo` `:free` routing) plus a customizable 11-pattern snippet composer.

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

Once imported, users and agents immediately get **PackV2 Auto-Governance + Tutor commands**:
- **`gc tutor govern [--status | --enable | --dry-run]`** — Audits or applies the **4-Point City Auto-Governance Tune-Up** (`template-fragments/rig-governance.template.md` + `append_fragments`, `[beads.policies.order_tracking] delete_after_close = "1h"`, `[maintenance.dolt] enabled = true`, and `.git/info/exclude` + executable `pre-commit` runtime/API-key guards across every registered rig).
- **`gc tutor onboard-rig <path-or-git-url> [--name NAME] [--prefix PREFIX] [--private|--public] [--dry-run]`** — Clones/inits repos under `~/projects/`, auto-derives a unique `--prefix`, registers `--include gastown --start-suspended`, configures `.git/info/exclude` + `pre-commit` secret protection (`gsk_`, `cfut_`, `sk-or-`, `nvapi-`, `AIzaSy`), and prints privacy-matched `freerouter-private` vs `freerouter-coding` bindings.
- **`gc tutor auto-park [--apply | --dry-run] [--keep RIG] [--json]`** — Audits unsuspended non-HQ rigs and with `--apply` suspends idle rigs (`0` `in_progress` & `0` `ready` beads) for **0 idle token burn**.
- **`gc tutor serve [--port 8080] [--open] [--hash playbooks]`** — Serves the offline interactive web tutor right from the cached pack directory.
- **`gc tutor guide [topic]` / `gc tutor guide --list`** — Searches or prints sections from `/llms.txt` (`governance`, `formulas`, `playbooks`, `do-dont`, `tiers`, `cli`) directly in the terminal.
- **`gc tutor test`** — Runs `gc lint` and `smoke-test.sh` to verify pack health.
- **PackV2 Doctor Check (`doctor/rig-governance/run.sh`)** — Plugs directly into `gc doctor` to verify pack command scripts, wisp retention, and rig git exclusions.
- **Shared Agent Skills (`tutor.best-practices` & `tutor.rig-governance`)** — Exposes [`skills/best-practices/SKILL.md`](skills/best-practices/SKILL.md) and [`skills/rig-governance/SKILL.md`](skills/rig-governance/SKILL.md) to city agents (`gc skill`).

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
│   ├── test/                # `gc tutor test` (runs gc lint + smoke-test.sh)
│   ├── govern/              # `gc tutor govern` (4-point City Auto-Governance Tune-Up)
│   ├── onboard-rig/         # `gc tutor onboard-rig` (--start-suspended + git/secret guards)
│   └── auto-park/           # `gc tutor auto-park` (safe idle-rig detector & suspender)
├── doctor/rig-governance/
│   └── run.sh               # PackV2 `gc doctor` check for scripts, wisp TTL & rig git guards
├── template-fragments/
│   └── rig-governance.template.md # `{{ define "rig-governance" }}` Go template fragment
├── skills/
│   ├── best-practices/      # `tutor.best-practices` operational skill
│   └── rig-governance/      # `tutor.rig-governance` multi-repo Mayor & governance skill
├── css/
│   └── styles.css           # Dark Gas City design system (Carbon / Neon / Hydrogen palette)
├── js/
│   ├── utils.js             # Escaping, inline-code formatting, toast & delegated clipboard helper
│   ├── curriculum.js        # 4 progressive tracks, 14 Zero-to-Mastery lessons & 14 widgets
│   ├── playbooks.js         # Interactive 6-mission "What do you want to accomplish?" Playbook Wizard
│   ├── case-studies.js      # 7 real-world Gas City Case Studies, Results Metrics & Showcases
│   ├── field-guide.js       # 22 DO vs. DON'T Best Practices & Anti-Patterns cards
│   ├── simulators.js        # 5 Visual Simulators (Lifecycle, DAG, Recommender, Build-to-Cleanup & 11-Vendor Waterfall)
│   ├── terminal-sandbox.js  # Stateful virtual Gas City + tutor/freerouter CLI parser, terminal UI & 5 missions
│   ├── reference-data.js    # 86 gc/tutor/freerouter CLI cards, 11 workflow templates, 12 quiz Qs & 6 live labs
│   └── app.js               # Main state controller, #hash deep-linking & localStorage v2
├── smoke-test.sh            # HTTP + PackV2 + Node.js VM runtime verification suite
└── README.md                # Hosting, PackV2 (`gc tutor`), architecture & local run guide
```
