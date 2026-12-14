# Gas_City_Tutor (v2 — Zero-to-Mastery Edition)

An interactive, zero-dependency web tutor, playbook generator, visual mental-model simulator, and simulated `gc` terminal sandbox for mastering **Gas City (`gc`)** + **Antigravity (`agy`)** multi-agent orchestration.

Built specifically to take learners who **know nothing about Gas City** all the way to confidently orchestrating multi-agent builds for **full applications, new features, deep research, and recurring/event-driven task automation**.

---

## What's Inside (9 Interactive Workbenches)

1. **Progressive Learning Path (4 Tracks · 12 Interactive Lessons)**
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
     - *12. Dolt `:3307` Care, Diagnostics & Troubleshooting* (4-step bounded non-fatal hang diagnostics before restart, `gc dolt cleanup`, `gc handoff`)

2. **Interactive "What Do You Want to Accomplish?" Playbook Wizard**
   - Pick your mission (**Build an Application**, **Ship a Feature / Refactor**, **Run Deep Research / Audit**, or **Automate Recurring & Event Tasks**) and customize rig setup, git remote mode, scale, and model tiers to generate a visual role/formula pipeline, copyable `gc` script, and mission-specific pitfalls checklist.

3. **Real-World Case Studies & Results Showcase**
   - Explore 6 concrete builds across **Applications**, **Features & Refactors**, **Deep Research**, **Task Automation**, and the **Live Meta Build** of `Gas_City_Tutor` v2 itself — complete with city execution timelines, quantified outcome metrics, deliverable previews, and copyable `gc` orchestration recipes.

4. **3 Visual Mental-Model Simulators**
   - **Steam Engine Lifecycle Animator:** Step through Bead, Session, Worktree, and Ledger states across `mol-polecat-work`, `mol-do-work`, and `mol-polecat-report`.
   - **`"X needs Y"` Dependency DAG Builder:** Wire tasks visually, catch temporal-inversion mistakes, toggle completions, and watch `gc ready` vs. `gc bd blocked` update live.
   - **Formula & Antigravity Tier Recommender:** Interactive decision matrix matching task traits to the optimal `mol-*` / `gc converge` / `gc order` primitive and Carbon / Neon / Hydrogen tier.

5. **Browser Terminal Sandbox (5 Guided Missions)**
   - Practice real `gc` commands (`gc doctor`, `gc rig list/add/resume/suspend`, `gc bd create/dep add/blocked/show`, `gc ready`, `gc sling --on ...`, `gc formula list/show`, `gc convoy create/status/stranded/check`, `gc order list`, `gc converge list`, `gc session list/nudge`, `gc mail inbox/read/archive`) against a stateful in-memory virtual Gas City — completely risk-free before touching a live workspace.

6. **Best Practices & Anti-Patterns Field Guide (`DO` vs. `DON'T`)**
   - Searchable, category-filterable field guide contrasting right vs. wrong commands for pool dispatch, dependency direction, Refinery rules, worktree boundaries, prompt-stream security, Dolt hangs, and WSL2 `ext4`.

7. **69 Searchable `gc` CLI Reference Cards & 9-Pattern Workflow Builder**
   - One-click copyable CLI cards across every major `gc` namespace plus a customizable 9-pattern snippet composer.

8. **12-Question Progressive Mastery Quiz**
   - Scenario questions spanning **Beginner → Builder → Operator** with instant rationales and automatic `localStorage` score persistence (`gas_city_tutor_state_v2`).

9. **6 Guided Live-City Hands-On Labs**
   - Step-by-step exercises with copyable commands and `localStorage` completion checkboxes for practicing in your real Gas City shell.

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
├── index.html               # App shell, 8-workbench navigation, hero & script loader
├── css/
│   └── styles.css           # Dark Gas City design system (Carbon / Neon / Hydrogen palette)
├── js/
│   ├── utils.js             # Escaping, inline-code formatting, toast & delegated clipboard helper
│   ├── curriculum.js        # 4 progressive tracks, 12 Zero-to-Mastery lessons & 12 widgets
│   ├── playbooks.js         # Interactive "What do you want to accomplish?" Playbook Wizard
│   ├── case-studies.js      # 6 real-world Gas City Case Studies, Results Metrics & Showcases
│   ├── field-guide.js       # DO vs. DON'T Best Practices & Anti-Patterns Field Guide
│   ├── simulators.js        # Steam Engine Animator, "X needs Y" DAG Builder & Tier Recommender
│   ├── terminal-sandbox.js  # Stateful virtual Gas City CLI parser, terminal UI & 5 missions
│   ├── reference-data.js    # 69 gc CLI cards, 9 workflow templates, 12 quiz Qs & 6 live labs
│   └── app.js               # Main state controller, localStorage v2 persistence & test handle
├── smoke-test.sh            # HTTP + Node.js VM runtime verification suite
└── README.md                # Documentation, learning overview & run instructions
```
