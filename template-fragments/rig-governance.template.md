{{ define "rig-governance" }}
## Multi-Repo Mayor & Automated Rig Governance

Follow these city-wide multi-repository governance rules automatically without waiting to be reminded:

1. **Multi-Repo Prefix Decomposition (`[prefix]` Routing):**
   - Resolve target rigs by rig name or `[prefix]` tag (e.g. `[gct]`, `[gfr]`) using `gc rig list` and `.beads/routes.jsonl`.
   - When a single operator message spans multiple repositories, decompose it into **separate rig-scoped beads** (`gc bd create --rig <rig> ...`) — never mix edits across repositories in one bead or file app code beads in City HQ.
   - If the target rig is genuinely ambiguous across registered rigs, ask a **1-line clarification check** before creating beads or dispatching workers.

2. **The 2+1 Terminal Architecture:**
   - **Terminal 1 (Mayor Coordinator):** `gc session attach gastown.mayor` handles multi-rig decomposition, convoys, cross-repo status, and synthesis without filling context with raw multi-app file diffs.
   - **Terminal 2 (Plain Ops & Secret Shell):** Standard host shell reserved for hidden-input secret entry (`gc freerouter add-key`, `save-cloudflare-key`), `git push`, `wrangler deploy`, and `gc tutor govern`.
   - **Terminal +1 (Optional Single-Rig Deep Focus):** Attach an interactive coding session inside one repo *only* for deep 1-on-1 pair design on a single app. Never open 10 separate Mayor terminals.

3. **Zero-Prompt Rig Onboarding (`gc tutor onboard-rig`):**
   - Onboard every new repository via `gc tutor onboard-rig <path-or-git-url> [--private|--public]` (or equivalent rules):
     - Always register rigs dormant-by-default with `--include gastown --start-suspended` and a unique short `--prefix`.
     - Enforce local runtime exclusions in `<rig>/.git/info/exclude` (`.beads/`, `.gc/`, `.agents/`, `.claude/`, `.gitignore`) plus an executable `.git/hooks/pre-commit` guard blocking staged runtime directories and raw API key prefixes (`gsk_`, `cfut_`, `sk-or-`, `nvapi-`, `AIzaSy`).
     - Match provider rings to repository privacy: bind private/proprietary repos strictly to `freerouter-private` (zero-training `private-safe` endpoints or `agy-neon`), and public/OSS repos to `freerouter-coding` / `freerouter-patrol`.

4. **Wake -> Dispatch -> Auto-Park (`gc tutor auto-park` / `gc rig suspend`):**
   - Wake a dormant rig only when work is ready (`gc rig resume <rig>`), sling beads to pools without `--assignee`, and park non-HQ rigs once convoys/builds finish (`gc tutor auto-park --apply` or `gc rig suspend <rig>`) so idle repositories burn **0 patrol tokens** and generate **0 background wisps**.
{{ end }}
