---
name: rig-governance
description: Multi-Repo Mayor orchestration and Zero-Prompt Automated Rig Governance for Gas City — covering the 2+1 Terminal Pattern, [prefix] multi-repo prompt decomposition, gc tutor onboard-rig (--start-suspended + .git/info/exclude + pre-commit API-key guard + privacy-matched capability rings), gc tutor auto-park (0-idle-token sleep), and gc tutor govern --enable.
---

# Multi-Repo Mayor & Automated Rig Governance (`tutor.rig-governance`)

Use this skill whenever orchestrating work across **2 or more Git repositories** in a single Gas City workspace, onboarding new repositories, binding `gc-free-router` privacy rings, or configuring zero-prompt city hygiene.

---

## 1. The 2+1 Terminal Architecture

Never open 10 separate Mayor terminals or try to hand-edit 5 repositories inline inside a single bloated chat window. Run the **2+1 Terminal Pattern**:

1. **Terminal 1 — City Mayor (`gc session attach gastown.mayor`):**
   - Your persistent multi-repo control tower (`Carbon` / `agy`).
   - Decomposes cross-repo requests by `[prefix]`, wires `"X needs Y"` DAGs and convoys, dispatches ephemeral Polecats, reviews `mol-polecat-report` notes, and keeps Inbox Zero.
2. **Terminal 2 — Plain Host Shell (Secrets & Ops):**
   - Never paste raw API keys (`gsk_`, `cfut_`, `sk-or-`, `nvapi-`, `AIzaSy`) into an LLM chat transcript!
   - Use a plain shell for hidden-input secret onboarding (`gc freerouter add-key <provider>`, `save-cloudflare-key`), `gc tutor govern --enable`, `wrangler deploy`, and `git push`.
3. **Terminal +1 — Optional Single-Repo Deep-Focus Session:**
   - Spin up an interactive per-repo session *only* when doing intensive 1-on-1 pair design inside a single codebase. Close it as soon as the design crystallizes into beads.

---

## 2. Multi-Repo Prefix Decomposition (`[gct]`, `[gfr]`)

Gas City maps every registered rig to a short bead prefix in `.beads/routes.jsonl` (`gc rig list`):

- **Prefix Tagging in One Mayor Conversation:**
  ```text
  [gct] Add Lesson 14 Multi-Repo Governance tab
  [gfr] Set daily paid OpenRouter cap to $0.00 and probe health
  ```
- **Mayor Decomposition Contract:**
  1. Resolve `[gct]` -> `--rig Gas_City_Tutor` and `[gfr]` -> `--rig gc-free-router` via `gc rig list` / `.beads/routes.jsonl`.
  2. File **separate rig-scoped beads** (`gc bd create --rig <rig> ...`) so each task lives where its code and worker pools live.
  3. Wake dormant target rigs (`gc rig resume <rig>`), sling work to pools without `--assignee`, and track cross-rig initiatives in an HQ convoy (`gc convoy create`).
  4. **Ambiguity Guard:** If a user prompt omits `[prefix]` / rig name and could apply to multiple rigs, ask a **1-line check** (*"Target `Gas_City_Tutor` (`[gct]`) or `gc-free-router` (`[gfr]`)?"*) before filing beads.

---

## 3. Zero-Prompt Rig Onboarding (`gc tutor onboard-rig`)

Never run bare `gc rig add` and rely on human memory for git exclusions, secret hooks, or privacy rings. Use `gc tutor onboard-rig`:

```bash
# Preview safely first (--dry-run mutates nothing):
gc tutor onboard-rig https://github.com/acme/payments-api.git --private --dry-run

# Onboard a private or public repo under ~/projects/<name>:
gc tutor onboard-rig ~/projects/payments-api --private
gc tutor onboard-rig https://github.com/behnker/oss-widget.git --public
```

What `gc tutor onboard-rig` automates in one step:
1. **Clone or Init:** Clones Git URLs into `${PROJECTS_DIR:-~/projects}/<name>` or runs `git init -b main` on local paths.
2. **Collision-Free Prefix:** Auto-derives a unique short `--prefix` verified against `city.toml` and `.beads/routes.jsonl`.
3. **Dormant-by-Default Registration:** Executes `gc rig add <path> --name <name> --prefix <prefix> --include gastown --start-suspended` so attaching 15 repos burns **0 tokens** until resumed.
4. **Runtime Git Exclusion (`.git/info/exclude`):** Idempotently excludes `.beads/`, `.gc/`, `.agents/`, `.claude/`, and `.gitignore` locally without dirtying tracked project `.gitignore` files.
5. **Pre-Commit Runtime & API-Key Guard (`.git/hooks/pre-commit`):** Blocks commits that accidentally stage `.beads/`, `.gc/`, `.agents/`, `.claude/` or raw API keys (`gsk_`, `cfut_`, `sk-or-`, `nvapi-`, `AIzaSy`).
6. **Privacy-Matched Capability Rings:** Detects repo privacy (`--private`, `--public`, or `gh repo view --json isPrivate`) and outputs `[[patches.agent]]` bindings (`freerouter-private` zero-training ring for private repos; `freerouter-coding` + `freerouter-patrol` for public OSS repos).

---

## 4. Wake -> Dispatch -> Auto-Park (`gc tutor auto-park`)

Active rigs run 30-second Witness patrols (~3,000+ wisps/day across a multi-repo city). Enforce a strict **0-idle-burn** lifecycle:

```bash
# 1. Inspect idle unsuspended non-HQ rigs safely (default --dry-run):
gc tutor auto-park

# 2. Suspend every non-HQ rig with 0 in_progress and 0 ready beads:
gc tutor auto-park --apply

# 3. Keep a sandbox rig awake while parking all other idle rigs:
gc tutor auto-park --apply --keep hello-world --json
```

---

## 5. 4-Point City Auto-Governance Tune-Up (`gc tutor govern`)

Encode governance into `city.toml`, prompt fragments, and git hooks once so agents follow every rule with **zero repeated human prompting**:

```bash
gc tutor govern --status    # Read-only 4-point audit (default)
gc tutor govern --dry-run   # Validate tomllib city.toml transform without writing
gc tutor govern --enable    # Apply all 4 governance controls idempotently
gc reload --soft            # Hot-apply the rig-governance prompt fragment
```

The 4 controls enforced by `gc tutor govern --enable`:
1. Installs `$CITY_DIR/template-fragments/rig-governance.template.md` (`{{ define "rig-governance" }}`) and adds `"rig-governance"` to `[agent_defaults] append_fragments` in `city.toml`.
2. Sets `[beads.policies.order_tracking] delete_after_close = "1h"` in `city.toml` (prevents 10,000+ closed `order:*` wisp stalls).
3. Sets `[maintenance.dolt] enabled = true` in `city.toml`.
4. Backfills `.git/info/exclude` (`.beads/`, `.gc/`, `.agents/`, `.claude/`) and executable `.git/hooks/pre-commit` secret/runtime protection across every registered rig in the city.
