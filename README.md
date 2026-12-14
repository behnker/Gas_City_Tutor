# Gas_City_Tutor

An interactive, self-contained web tutor and command playground for learning **Gas City (`gc`)** + **Antigravity (`agy`)** multi-agent workflows.

## Goals & Included Features
- **Interactive Concept Lessons (7 modules)** in a dark Gas City UI:
  1. **Cities & Architecture** (`city.toml`, Reconciler, Dolt `:3307`, `control-dispatcher`)
  2. **Rigs & Project Scoping** (per-rig bead stores, prefix routing, city vs. rig scopes)
  3. **Agents, Roles & Antigravity Model Tiers** (Mayor, Deacon, Boot, Witness, Polecat, Refinery, Dogs + **Carbon / Neon / Hydrogen** via `agy-gc`)
  4. **Beads, Wisps & Pool Hook Protocol** (`gc hook --claim --drain-ack --json`, heartbeat leases, ADR-0009 outcomes)
  5. **Formulas & Molecules** (`mol-do-work`, `mol-polecat-commit`, `mol-polecat-work` interactive comparator)
  6. **Convoys & Work Graphs** (interactive convoy progress simulator, `gc convoy status/check/stranded`)
  7. **Mail vs. Nudges** (litmus test + interactive Mail-or-Nudge rapid sorter)
- **Searchable `gc` CLI Cheat Sheet & Workflow Builder**:
  - 26 searchable, category-filterable `gc` commands with one-click **Copy** buttons.
  - Interactive workflow command builder for slinging formulas, convoys, pool worker lifecycle, mail vs. nudges, and `city.toml` provider snippets.
  - **WSL2 + `agy-gc` Carbon / Neon / Hydrogen** setup tips (`flock` workspace auto-trust, ext4 filesystem guidance).
- **6-Question Operational Scenario Quiz** with instant rationales and automatic progress & best-score persistence in `localStorage` (`gas_city_tutor_state_v1`).
- **Guided Hands-On Exercises** with copyable commands and `localStorage`-backed completion checkboxes.
- **Zero external dependencies**: runs completely offline from a single `index.html`.

## Run Locally

### Option 1: Python built-in HTTP server (recommended)
```bash
python3 -m http.server 8080
```
Then open <http://localhost:8080> in your browser (from WSL2, Windows browsers automatically forward `localhost:8080`).

### Option 2: Node `serve`
```bash
npx serve . -l 8080
```
Then open <http://localhost:8080>.

### Option 3: Open directly
Open `index.html` directly in any modern browser. (Note: `localStorage` persistence is most consistent when served over `http://localhost`.)

## Smoke Test

Run the included zero-dependency smoke test to verify local HTTP serving, HTML structure, JavaScript syntax, lesson/CLI/quiz coverage, search filtering, and `localStorage` state persistence:

```bash
bash smoke-test.sh
```

## Project Files
- `index.html` — Self-contained interactive Gas City Tutor web app (HTML + CSS + JS, zero external assets).
- `smoke-test.sh` — Automated HTTP + Node.js runtime verification script.
- `README.md` — Project overview, local run steps, and verification guide.
