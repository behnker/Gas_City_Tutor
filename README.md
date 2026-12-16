# Gas_City_Tutor (v3.2 — Steampunk-Glassmorphic Beginner & Operator Edition + 18-Pack Registry Showcase + $0 Video Studio + Cross-Provider Continuity)

- **Live Web App:** <https://gas-city-tutor.ralph-behnke91.workers.dev>
- **Live AI `/llms.txt`:** <https://gas-city-tutor.ralph-behnke91.workers.dev/llms.txt>
- **GitHub Repository & Gas City Pack (`v3.2.0`):** <https://github.com/behnker/Gas_City_Tutor>
- **Companion `$0` Token Router Pack:** <https://github.com/behnker/gc-free-router> (`gc import add https://github.com/behnker/gc-free-router --name freerouter`)

An interactive Steampunk-Glassmorphic web tutor (with **Daylight Paper** theme toggle, **Beginner Mode vs. Operator Mode** progressive disclosure, **47 clickable Plain-English Jargon Tooltips + Searchable A–Z Glossary**, **Visuals & Ecosystem Showcase** covering 27 evaluated community tools + all 18 Official `registry.gascity.com` packs, visual mental-model simulators, simulated `gc` terminal sandbox) and **importable Gas City PackV2 (`gc tutor`)** for mastering **Gas City (`gc`)** + **Antigravity (`agy`)** multi-agent orchestration.

Built specifically to welcome complete newcomers **without overwhelming jargon** while unlocking the full 10-workbench operator cockpit on demand — accessible as a hosted web app, an AI-readable `/llms.txt` reference, or an offline CLI pack inside any Gas City workspace.

---

## What's New in v3.2.0 (10 Interactive Workbenches)

- **Authentic Gas City Steampunk-Glassmorphic + Focused Burnished-Gold Design System (`--gc-*` tokens):** Deep midnight navy blueprint canvas (`#050912`), frosted `.glass-panel` surfaces (`blur(14px)`), restrained burnished brass-gold focal accents (`#d7b35d`), `Space Grotesk` / `Saira` / `IBM Plex Mono` typography, and 1-click **Steampunk Glass / Daylight Paper** theme toggle (`gascity:theme`).
- **Beginner Mode vs. Operator Mode Progressive Disclosure:** Newcomers start in a calm 5-chapter **Beginner Mode** focused on **Track 1: Foundations** (with an `"All 16 Lessons"` chip right beside it), while 1 click on **Operator Mode** unlocks all 10 tabs, header telemetry pills, 92 CLI cards, Mastery Quiz, and 21 Hands-On Lab steps.
- **47 Clickable Plain-English Jargon Tooltips & Searchable Glossary (`js/glossary.js`):** Click any gold-underlined word across lessons, ecosystem cards, case studies, or the field guide to open a frosted gold-trimmed popover with *What it is*, *Everyday analogy*, and *CLI example* — or open the header **Plain-English Glossary** anytime.
- **Brass-Conveyor Visual Strip, Character Cast, OS Setup Picker & 30-Second Micro-Practices:** Interactive 5-station conveyor (`You → Mayor → Polecat → Refinery → Dog`), expandable **Cast of Roles & Glassmorphic Lexicon** artwork, **Windows 10/11 (Ubuntu WSL2) vs. Mac vs. `$0` Browser Tour** setup picker, and an interactive **30-Second Inline Micro-Practice** at the bottom of every lesson.
- **New Workbench — Visuals & Ecosystem (`js/ecosystem.js` · `#ecosystem`):** Filterable visual showcase of all **27 evaluated resources** (`gc dashboard` & `/reef`, `beads-desk`, `b9s` + live `demo.b9s.osen.co` playground, `gc-free-router` v2.1, `telegram-pack`, `mardi-gras`, `beadstui`, `beads-turbo.el`, `t3bridge`, `ast-lens`, `model-advisor`, `provider-forge`, `blackrim-personas`, `cairn-pack` Obsidian memory, `gc-mattermost-pack`, `gc-debug`, `Sengi.run` private-CI footnote, `packer`/`a3e8122`, `wasteland`) **plus all 18 Official `registry.gascity.com` Packs** (`bmad`, `gstack`, `compound-engineering`, `superpowers`, `oversight-rig`, `pr-pipeline`, `runtime-cloudflare`, etc.)!

---

## Inside All 10 Interactive Workbenches

1. **Progressive Learning Path (4 Tracks · 16 Interactive Lessons)**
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
    - *15. $0 Code-as-Video, Music & Launch Studio* (Remotion 4 programmatic video, 5 theme templates + 4 production modes, Suno AI music prompts, human-gated `script-review.mjs` for ElevenLabs TTS, `-14 LUFS` EBU R128 mastering, `+faststart` MP4 atoms, and `wrangler pages deploy` to `free-tier-coding-showcase.pages.dev`)
    - *16. Terminal Recovery, Chat History & Cross-Provider Switching* (`gc session attach` live `tmux` recovery, `wake_mode = "fresh"` vs `"resume"`, reloading `/resume <id>` threads, per-CLI Transcript Silos across `agy`, `Claude Code`, `Codex`, `Pi` & `Kilo`, and zero-amnesia cross-provider switching via `gc handoff` + Dolt Beads + `gc prime`)

2. **Interactive "What Do You Want to Accomplish?" Playbook Wizard (7 Missions)**
   - Pick your mission (**Build an Application**, **Ship a Feature / Refactor**, **Run Deep Research / Audit**, **Automate Recurring & Event Tasks**, **Maximize Free Tokens with `gc-free-router`**, **Scale to Multiple GitHub Repos with Zero-Prompt Auto-Governance**, or **Launch a $0 Remotion Video & Music Showcase**) and customize rig setup, git remote mode, scale, and model tiers to generate a visual role/formula pipeline, copyable `gc` script (`gc tutor govern --enable`, `gc tutor onboard-rig`, `gc tutor auto-park --apply`, `gc freerouter`, `node scripts/script-review.mjs`, `bash scripts/publish-cloudflare-pages.sh`), and mission-specific pitfalls checklist.

3. **Real-World Case Studies & Results Showcase (8 Production Builds)**
   - Explore 8 concrete builds across **Applications**, **Features & Refactors**, **Deep Research**, **Task Automation**, the **Live Meta Build** of `Gas_City_Tutor` v2, the companion **`gc-free-router` Self-Healing 10-Vendor `$0` Token Waterfall Pack**, and the **Free-Tier Coding Showcase — 6 Broadcast 1080p Videos Built by $0 Polecats** — complete with city execution timelines, quantified outcome metrics, deliverable previews, and copyable `gc` orchestration recipes.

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
  - `#lesson=welcome`, `#lesson=beads`, `#track=applied`, `#track=all`
  - `#ecosystem` (or `#tab=ecosystem`), `#playbooks`, `#case-studies`, `#simulators`, `#terminal`, `#field-guide`
  - `#cli=registry` (or `#tab=cli`), `#quiz=5`, `#labs`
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
├── index.html               # App shell, Beginner/Operator switch, 10-tab nav, Glossary & Lightbox modals
├── llms.txt                 # AI/agent plain-text Zero-to-Mastery Gas City v3.1 reference
├── pack.toml                # Gas City PackV2 manifest v3.1.0 (exposes `gc tutor` + skills)
├── wrangler.toml            # Cloudflare Workers Static Assets staging config (includes `assets/`)
├── _headers                 # Cloudflare security & /llms.txt CORS headers
├── assets/                  # Clean MIT / first-party character, lexicon & community visual previews
├── .github/workflows/
│   └── ci-and-deploy.yml    # GitHub Actions smoke-test gate + GitHub/Cloudflare deploy (stages `assets/`)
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
│   └── styles.css           # Official Gas City Steampunk-Glassmorphic (`--gc-*`) + Daylight Paper CSS
├── js/
│   ├── utils.js             # Escaping, inline-code formatting, toast & delegated clipboard helper
│   ├── glossary.js          # 40 Plain-English Jargon Tooltips, HTML/DOM prose annotator & A–Z modal
│   ├── curriculum.js        # 4 progressive tracks, 15 lessons, OS Setup Picker & 15 30s Micro-Practices
│   ├── ecosystem.js         # Visuals & Ecosystem showcase (27 evaluated tools + 18 Registry packs)
│   ├── playbooks.js         # Interactive 6-mission "What do you want to accomplish?" Playbook Wizard
│   ├── case-studies.js      # 7 real-world Gas City Case Studies, Results Metrics & Showcases
│   ├── field-guide.js       # 22 DO vs. DON'T Best Practices & Anti-Patterns cards
│   ├── simulators.js        # 5 Visual Simulators (Lifecycle, DAG, Recommender, Build-to-Cleanup & 11-Vendor Waterfall)
│   ├── terminal-sandbox.js  # Stateful virtual Gas City + tutor/freerouter CLI parser, terminal UI & 5 missions
│   ├── reference-data.js    # 88 gc/registry/tutor/freerouter CLI cards, 11 workflow templates, 12 quiz Qs & 6 labs
│   └── app.js               # Main controller, Beginner/Operator mode, Brass-Conveyor, theme & #hash routing
├── smoke-test.sh            # HTTP + PackV2 + asset integrity + Node.js VM v3.1 verification suite
└── README.md                # Hosting, PackV2 (`gc tutor`), architecture & local run guide
```
