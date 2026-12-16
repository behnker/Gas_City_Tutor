(function () {
  'use strict';

  window.GCT = window.GCT || {};

  /* =========================================================================
   * 1. VERIFIED gc CLI REFERENCE (92 commands across 15 categories)
   * ========================================================================= */
  const CLI_COMMANDS = [
    // --- Getting Started (6) ---
    {
      id: 'cmd-init',
      cat: 'Getting Started',
      title: 'Initialize a New City Workspace',
      cmd: 'gc init ~/gas-city --template gastown --default-provider agy-neon',
      desc: 'Creates `.gc/`, `pack.toml`, `city.toml`, prompt templates, and pinned builtin pack imports. Pass `--preserve-existing` when bootstrapping from pre-authored configs.',
      tags: ['init', 'bootstrap', 'setup', 'city', 'template', 'provider']
    },
    {
      id: 'cmd-start',
      cat: 'Getting Started',
      title: 'Start City Under Machine-Wide Supervisor',
      cmd: 'gc start',
      desc: 'Registers and starts the current city under the machine-wide Gas City supervisor, launching the Dolt server, controller loop, and configured always-on sessions.',
      tags: ['start', 'supervisor', 'boot', 'controller', 'daemon']
    },
    {
      id: 'cmd-status',
      cat: 'Getting Started',
      title: 'Show City-Wide Status Overview',
      cmd: 'gc status',
      desc: 'Displays controller health, active rigs, running agent sessions, and high-level workspace state for the current city.',
      tags: ['status', 'overview', 'health', 'sessions', 'rigs']
    },
    {
      id: 'cmd-doctor',
      cat: 'Getting Started',
      title: 'Run Diagnostic Health Checks',
      cmd: 'gc doctor',
      desc: 'Audits city structure, `city.toml` validity, dependencies (`tmux`, `git`, `bd`, `dolt`), Dolt health, zombie sessions, and formula compiler rules. Add `--fix` for safe remediations.',
      tags: ['doctor', 'health', 'diagnostics', 'fix', 'troubleshoot']
    },
    {
      id: 'cmd-dashboard',
      cat: 'Getting Started',
      title: 'Open Embedded Web Dashboard',
      cmd: 'gc dashboard --no-open',
      desc: 'Prints (or launches in your browser without `--no-open`) the same-origin web dashboard URL served directly by the Gas City supervisor.',
      tags: ['dashboard', 'ui', 'web', 'browser', 'monitor']
    },
    {
      id: 'cmd-cities',
      cat: 'Getting Started',
      title: 'List All Registered Cities',
      cmd: 'gc cities list --json',
      desc: 'Lists every Gas City workspace registered with the local machine-wide supervisor. Omit `--json` for a compact human table.',
      tags: ['cities', 'supervisor', 'list', 'workspaces']
    },

    // --- Rigs & City (7) ---
    {
      id: 'cmd-rig-add',
      cat: 'Rigs & City',
      title: 'Register a Project Repository as a Rig',
      cmd: 'gc rig add ~/projects/MyApp',
      desc: 'Registers an external Git project directory with the city, creating its rig-scoped bead store, prefix routing, and agent hooks. New rigs start suspended until resumed.',
      tags: ['rig', 'add', 'project', 'register', 'prefix']
    },
    {
      id: 'cmd-rig-list',
      cat: 'Rigs & City',
      title: 'List Registered Rigs',
      cmd: 'gc rig list',
      desc: 'Shows all rigs registered in the current city along with their bead prefixes, paths, and suspended/active status.',
      tags: ['rig', 'list', 'projects', 'inventory']
    },
    {
      id: 'cmd-rig-status',
      cat: 'Rigs & City',
      title: 'Inspect Single Rig Status & Agents',
      cmd: 'gc rig status Gas_City_Tutor',
      desc: 'Reports whether a specific rig is active or suspended, its Dolt store health, and the live state of its rig-scoped agents (Witness, Refinery, Polecats, pools).',
      tags: ['rig', 'status', 'agents', 'witness', 'refinery']
    },
    {
      id: 'cmd-rig-resume',
      cat: 'Rigs & City',
      title: 'Activate (Resume) a Dormant Rig',
      cmd: 'gc rig resume Gas_City_Tutor',
      desc: 'Clears the suspended flag on a rig so the reconciler begins spawning its agents and processing routed work. There is no `gc rig start` — rigs use `resume` and `suspend`.',
      tags: ['rig', 'resume', 'activate', 'dormant', 'unpause']
    },
    {
      id: 'cmd-rig-suspend',
      cat: 'Rigs & City',
      title: 'Pause (Suspend) a Rig',
      cmd: 'gc rig suspend Gas_City_Tutor',
      desc: 'Marks a rig suspended so the reconciler skips its agents and drains active workers cleanly without deleting its beads or configuration.',
      tags: ['rig', 'suspend', 'pause', 'stop', 'dormant']
    },
    {
      id: 'cmd-config-show',
      cat: 'Rigs & City',
      title: 'Inspect Effective Merged City Config',
      cmd: 'gc config show',
      desc: 'Prints the fully resolved `city.toml` after pack imports, provider inheritance chains (`agy`, `agy-neon`, `agy-hydrogen`), and role patches are applied.',
      tags: ['config', 'show', 'city.toml', 'providers', 'patches']
    },
    {
      id: 'cmd-reload',
      cat: 'Rigs & City',
      title: 'Hot-Reload City Config Without Restart',
      cmd: 'gc reload --soft',
      desc: 'Forces the controller to re-read effective config without restarting the city. `--soft` accepts per-session config drift instead of draining currently active sessions.',
      tags: ['reload', 'config', 'hot-reload', 'soft', 'drift']
    },

    // --- Work & Hook (6) ---
    {
      id: 'cmd-hook-claim',
      cat: 'Work & Hook',
      title: 'Find & Atomically Claim Pool Work',
      cmd: 'gc hook --claim --drain-ack --json',
      desc: 'THE canonical pool-worker startup command. Walks session ID, alias, and pool demand across ephemeral wisps, atomically claims work, or acknowledges drain if idle. Never substitute `gc bd ready`.',
      tags: ['hook', 'claim', 'drain-ack', 'pool', 'worker', 'wisp', 'gupp']
    },
    {
      id: 'cmd-runtime-drain-ack',
      cat: 'Work & Hook',
      title: 'Acknowledge Drain & Exit Ephemeral Session',
      cmd: 'gc runtime drain-ack',
      desc: 'Mandatory final command for ephemeral pool workers after closing their bead. Signals the controller to stop the session cleanly so the slot frees up for new work.',
      tags: ['runtime', 'drain-ack', 'exit', 'ephemeral', 'pool', 'lifecycle']
    },
    {
      id: 'cmd-runtime-restart',
      cat: 'Work & Hook',
      title: 'Request Graceful Context Restart',
      cmd: 'gc runtime request-restart',
      desc: 'Asks the controller to restart the current session when context is nearing exhaustion. The fresh session resumes from durable bead and molecule state.',
      tags: ['runtime', 'request-restart', 'context', 'exhaustion', 'restart']
    },
    {
      id: 'cmd-runtime-drain',
      cat: 'Work & Hook',
      title: 'Signal a Session to Drain Gracefully',
      cmd: 'gc runtime drain',
      desc: 'Sets the drain signal on a running session so it finishes its current step and exits cleanly instead of claiming additional work. Pair with `gc runtime drain-check` or `undrain`.',
      tags: ['runtime', 'drain', 'graceful', 'wind-down', 'session']
    },
    {
      id: 'cmd-prime',
      cat: 'Work & Hook',
      title: 'Output Role Behavioral Prompt',
      cmd: 'gc prime --strict',
      desc: 'Prints the authoritative behavioral prompt for `$GC_ALIAS` / `$GC_AGENT` (or a named agent). Run after compaction or fresh startup to restore role identity; `--strict` catches template errors.',
      tags: ['prime', 'prompt', 'identity', 'role', 'compaction']
    },
    {
      id: 'cmd-handoff',
      cat: 'Work & Hook',
      title: 'Send Handoff Mail & Cycle Session',
      cmd: 'gc handoff "Context handoff" "Completed parser; next step is unit tests"',
      desc: 'Sends durable handoff mail to self (or a target role) and requests a controller restart on restartable sessions so the next incarnation resumes seamlessly.',
      tags: ['handoff', 'mail', 'restart', 'continuity', 'context']
    },

    // --- Beads & Graph (10) ---
    {
      id: 'cmd-bd-create',
      cat: 'Beads & Graph',
      title: 'Create a Work Bead Where the Code Lives',
      cmd: 'gc bd create --rig Gas_City_Tutor --type task --priority 1 --title "Add keyboard shortcuts" --description "Implement 1-8 tab shortcuts and smoke tests"',
      desc: 'Creates a tracked bead in the target rig store so its prefix routes automatically. Use `--type epic|feature|task|bug` and file beads in the rig that owns the code.',
      tags: ['bd', 'create', 'bead', 'rig', 'prefix', 'task', 'epic']
    },
    {
      id: 'cmd-bd-show',
      cat: 'Beads & Graph',
      title: 'Inspect Bead Details, Metadata & Notes',
      cmd: 'gc bd show gct-z7g',
      desc: 'Shows full description, status, assignee, `METADATA` (including `molecule_id` and ADR-0009 work outcome fields), dependencies, notes, and parent convoys.',
      tags: ['bd', 'show', 'inspect', 'metadata', 'molecule', 'notes']
    },
    {
      id: 'cmd-bd-list',
      cat: 'Beads & Graph',
      title: 'List Beads in Current or Target Store',
      cmd: 'gc bd list --rig Gas_City_Tutor --status open',
      desc: 'Lists durable beads filtered by status, type, or label. Note: hides ephemeral wisps by default, so pool workers must NEVER use `gc bd list` to discover their own routed work.',
      tags: ['bd', 'list', 'issues', 'filter', 'open']
    },
    {
      id: 'cmd-bd-dep-add',
      cat: 'Beads & Graph',
      title: 'Wire "X Needs Y" Dependency Edge',
      cmd: 'gc bd dep add <phase2-id> <phase1-id>',
      desc: 'Declares that `<phase2-id>` depends on `<phase1-id>` ("X needs Y": `phase1` blocks `phase2`). Gas City will hold `phase2` until `phase1` closes.',
      tags: ['bd', 'dep', 'dependency', 'dag', 'blocks', 'needs']
    },
    {
      id: 'cmd-bd-blocked',
      cat: 'Beads & Graph',
      title: 'Inspect Blocked Beads & Their Blockers',
      cmd: 'gc bd blocked',
      desc: 'Lists every bead currently waiting on unfinished dependencies along with the exact blocker IDs, verifying your DAG edges point in the right direction.',
      tags: ['bd', 'blocked', 'dependencies', 'dag', 'verify']
    },
    {
      id: 'cmd-bd-claim-heartbeat',
      cat: 'Beads & Graph',
      title: 'Explicitly Claim Bead & Refresh Lease',
      cmd: 'gc bd update "$WORK_BEAD_ID" --claim && gc bd heartbeat "$WORK_BEAD_ID"',
      desc: 'Idempotently claims an input-convoy work bead and refreshes its liveness lease. Re-run `gc bd heartbeat` before long builds or test sweeps so the Witness knows you are alive.',
      tags: ['bd', 'claim', 'heartbeat', 'lease', 'liveness', 'update']
    },
    {
      id: 'cmd-bd-adr0009-close',
      cat: 'Beads & Graph',
      title: 'Close Bead with ADR-0009 Shipped Outcome',
      cmd: 'COMMIT=$(git rev-parse HEAD) && WORK_BRANCH=$(git rev-parse --abbrev-ref HEAD) && gc bd update "$WORK_BEAD_ID" --set-metadata gc.outcome=pass --set-metadata gc.work_outcome=shipped --set-metadata gc.work_commit="$COMMIT" --set-metadata gc.work_branch="$WORK_BRANCH" --set-metadata gc.work_verification="node --check js/app.js" --status=closed --append-notes "Done: shipped. Commit: $COMMIT"',
      desc: 'Records typed ADR-0009 audit metadata (`gc.work_outcome=shipped|no-op|blocked|abandoned`, commit SHA, branch, verification commands) alongside `gc.outcome=pass` when closing direct work.',
      tags: ['bd', 'close', 'adr-0009', 'metadata', 'shipped', 'audit', 'commit']
    },
    {
      id: 'cmd-bd-mol-current',
      cat: 'Beads & Graph',
      title: 'Check Current Position in a Molecule',
      cmd: 'gc bd mol current <molecule-id>',
      desc: 'Displays `[done]`, `[current]`, `[ready]`, and `[blocked]` steps of a multi-step molecule so workers execute exactly one step at a time and resume accurately after restarts.',
      tags: ['bd', 'mol', 'molecule', 'steps', 'progress', 'current']
    },
    {
      id: 'cmd-ready',
      cat: 'Beads & Graph',
      title: 'List Federated Ready Work Across Stores',
      cmd: 'gc ready --unassigned --exclude-type=epic --limit 20 --json',
      desc: 'City-wide federated drop-in for `bd ready` that merges city, rig, and relocated graph stores across both durable and ephemeral wisp tiers in canonical priority order.',
      tags: ['ready', 'federated', 'queue', 'unassigned', 'wisp', 'json']
    },
    {
      id: 'cmd-graph',
      cat: 'Beads & Graph',
      title: 'Render Bead or Convoy Dependency Graph',
      cmd: 'gc graph <convoy-or-bead-id> --tree',
      desc: 'Expands a convoy or list of beads and prints their live dependency graph and readiness. Swap `--tree` for `--mermaid` to paste a flowchart directly into Markdown.',
      tags: ['graph', 'dag', 'tree', 'mermaid', 'dependencies', 'visualize']
    },

    // --- Sling & Formulas (7) ---
    {
      id: 'cmd-sling-text',
      cat: 'Sling & Formulas',
      title: 'Quick-Sling Inline Task to an Agent',
      cmd: 'gc sling Gas_City_Tutor/agy-neon "Add keyboard shortcuts and verify with smoke test"',
      desc: 'Auto-creates a task bead from inline text and immediately routes it to the target agent or pool without setting `--assignee` on pool items.',
      tags: ['sling', 'dispatch', 'inline', 'quick', 'pool', 'route']
    },
    {
      id: 'cmd-sling-on-formula',
      cat: 'Sling & Formulas',
      title: 'Sling Existing Bead onto a Formula Workflow',
      cmd: 'gc sling Gas_City_Tutor/agy-neon <bead-id> --on mol-do-work',
      desc: 'Attaches a formula (`mol-do-work`, `mol-polecat-work`, `mol-polecat-report`, etc.) to an existing bead via an input convoy and routes execution to the target pool.',
      tags: ['sling', 'formula', 'on', 'mol-do-work', 'workflow', 'dispatch']
    },
    {
      id: 'cmd-sling-dry-run',
      cat: 'Sling & Formulas',
      title: 'Preview Dispatch Routing with Dry-Run',
      cmd: 'gc sling --dry-run Gas_City_Tutor/agy-neon <bead-id> --on mol-do-work',
      desc: 'Shows exactly which rig store, formula graph, and target pool query `gc sling` would invoke without mutating beads or waking workers.',
      tags: ['sling', 'dry-run', 'preview', 'verify', 'safe']
    },
    {
      id: 'cmd-formula-list',
      cat: 'Sling & Formulas',
      title: 'List All Available City & Pack Formulas',
      cmd: 'gc formula list',
      desc: 'Lists every reusable TOML formula visible in the current city, including built-in Gastown workflows (`mol-do-work`, `mol-polecat-work`, `mol-polecat-report`, `mol-idea-to-plan`, `mol-review-quorum`).',
      tags: ['formula', 'list', 'workflows', 'recipes', 'molecules']
    },
    {
      id: 'cmd-formula-idea-to-plan',
      cat: 'Sling & Formulas',
      title: 'Inspect Greenfield App Planning Formula',
      cmd: 'gc formula show mol-idea-to-plan',
      desc: 'Displays the compiled recipe for `mol-idea-to-plan`, which transforms a rough product idea into a PRD, architecture spec, and dependency-wired bead graph.',
      tags: ['formula', 'show', 'mol-idea-to-plan', 'greenfield', 'prd', 'planning']
    },
    {
      id: 'cmd-formula-polecat-report',
      cat: 'Sling & Formulas',
      title: 'Inspect Zero-Branch Research Report Formula',
      cmd: 'gc formula show mol-polecat-report',
      desc: 'Displays the compiled recipe for `mol-polecat-report`, designed for read-only investigations and audits that publish structured findings directly onto the bead with zero Git branches or PRs.',
      tags: ['formula', 'show', 'mol-polecat-report', 'research', 'spike', 'zero-branch']
    },
    {
      id: 'cmd-formula-review-quorum',
      cat: 'Sling & Formulas',
      title: 'Inspect Multi-Lane Code Review Formula',
      cmd: 'gc formula show mol-review-quorum',
      desc: 'Displays the compiled recipe for `mol-review-quorum`, fanning out independent parallel review legs (`mol-review-leg`) and synthesizing a unified verdict.',
      tags: ['formula', 'show', 'mol-review-quorum', 'review', 'parallel', 'quorum']
    },

    // --- Convoys & Convergence (8) ---
    {
      id: 'cmd-convoy-create',
      cat: 'Convoys & Convergence',
      title: 'Create a Convoy Tracking Related Beads',
      cmd: 'gc convoy create "Release v2 Launch" <bead-1> <bead-2> <bead-3>',
      desc: 'Creates a named convoy with `tracks` dependencies across a set of related beads (even across multiple rigs) so you can monitor collective completion.',
      tags: ['convoy', 'create', 'batch', 'tracking', 'epic', 'multi-rig']
    },
    {
      id: 'cmd-convoy-status',
      cat: 'Convoys & Convergence',
      title: 'Inspect Convoy Children & Progress as JSON',
      cmd: 'gc convoy status <convoy-id> --json',
      desc: 'Returns machine-readable convoy metadata, child bead IDs/statuses, and progress counts. Used inside `mol-do-work` steps to resolve the tracked `WORK_BEAD_ID`.',
      tags: ['convoy', 'status', 'json', 'children', 'progress']
    },
    {
      id: 'cmd-convoy-stranded',
      cat: 'Convoys & Convergence',
      title: 'Detect Stranded Convoys Needing Dispatch',
      cmd: 'gc convoy stranded',
      desc: 'Finds open convoys that have ready, unblocked child beads sitting idle with no active worker routed to them so you can re-sling or unstick them.',
      tags: ['convoy', 'stranded', 'stalled', 'audit', 'ready']
    },
    {
      id: 'cmd-convoy-check',
      cat: 'Convoys & Convergence',
      title: 'Auto-Close Completed Convoys',
      cmd: 'gc convoy check',
      desc: 'Scans open convoys and automatically closes any convoy whose tracked child beads have all reached `closed` state.',
      tags: ['convoy', 'check', 'close', 'reconcile', 'complete']
    },
    {
      id: 'cmd-converge-create',
      cat: 'Convoys & Convergence',
      title: 'Start a Bounded Iterative Convergence Loop',
      cmd: 'gc converge create --formula mol-do-work --target Gas_City_Tutor/agy-neon --gate condition --gate-condition ./scripts/verify-gate.sh --max-iterations 5 --title "Pass full smoke & a11y suite"',
      desc: 'Launches a controller-driven refinement loop (`root bead + formula + gate`) that repeats automatically on `wisp_closed` events until the gate passes or `--max-iterations` is reached.',
      tags: ['converge', 'create', 'loop', 'gate', 'refinement', 'iterative']
    },
    {
      id: 'cmd-converge-list',
      cat: 'Convoys & Convergence',
      title: 'List Active & Completed Convergence Loops',
      cmd: 'gc converge list',
      desc: 'Shows all convergence loops in the city with their iteration count, gate mode (`manual`, `condition`, `hybrid`), target agent, and current state.',
      tags: ['converge', 'list', 'loops', 'status']
    },
    {
      id: 'cmd-converge-status',
      cat: 'Convoys & Convergence',
      title: 'Inspect Convergence Loop Iteration History',
      cmd: 'gc converge status <loop-bead-id>',
      desc: 'Displays detailed iteration history, gate exit codes, active wisp ID, and remaining budget for a specific convergence loop.',
      tags: ['converge', 'status', 'iterations', 'gate', 'history']
    },
    {
      id: 'cmd-converge-test-gate',
      cat: 'Convoys & Convergence',
      title: 'Dry-Run a Convergence Gate Condition',
      cmd: 'gc converge test-gate <loop-bead-id> --json',
      desc: 'Executes a convergence loop gate condition script in dry-run mode without mutating loop state, letting you verify pass/fail logic safely.',
      tags: ['converge', 'test-gate', 'dry-run', 'gate', 'verify']
    },

    // --- Orders & Automation (5) ---
    {
      id: 'cmd-order-list',
      cat: 'Orders & Automation',
      title: 'List Scheduled & Event-Driven Orders',
      cmd: 'gc order list',
      desc: 'Lists every order defined in `orders/<name>.toml` across the city and imported packs, showing trigger type (`cron`, `cooldown`, `event`, `condition`, `manual`) and target.',
      tags: ['order', 'list', 'cron', 'event', 'cooldown', 'automation']
    },
    {
      id: 'cmd-order-show',
      cat: 'Orders & Automation',
      title: 'Inspect a Single Order Definition',
      cmd: 'gc order show mol-dog-stale-db',
      desc: 'Prints the trigger schedule, action type (`formula` or `exec`), target pool, and parameters for a named order. Pair with `gc order check` or `gc order run <name>`.',
      tags: ['order', 'show', 'schedule', 'formula', 'exec']
    },
    {
      id: 'cmd-agent-script',
      cat: 'Orders & Automation',
      title: 'Run a Deterministic YAML Agent Script',
      cmd: 'gc agent-script ./scripts/demo-worker.yaml',
      desc: 'Executes a deterministic YAML-scripted agent turn against `gc hook` for reproducible demos, CI harness tests, and zero-LLM automation workflows.',
      tags: ['agent-script', 'yaml', 'deterministic', 'ci', 'automation']
    },
    {
      id: 'cmd-events',
      cat: 'Orders & Automation',
      title: 'Stream or Query City Lifecycle Events',
      cmd: 'gc events --follow',
      desc: 'Streams JSONL event records (`bead.created`, `bead.updated`, `bead.closed`, `wisp_closed`, session transitions) from the live Gas City API for debugging triggers and orders.',
      tags: ['events', 'stream', 'jsonl', 'watch', 'triggers', 'sse']
    },
    {
      id: 'cmd-extmsg',
      cat: 'Orders & Automation',
      title: 'Bind External Chat Channels to Agents',
      cmd: 'gc extmsg bind --help',
      desc: 'Manages durable bindings between external conversations (Telegram, Discord, etc.) and Gas City agents, including cold-wake delivery and `gc extmsg handoff` to specialists.',
      tags: ['extmsg', 'bind', 'handoff', 'telegram', 'discord', 'external']
    },

    // --- Sessions, Nudges & Mail (6) ---
    {
      id: 'cmd-session-list',
      cat: 'Sessions, Nudges & Mail',
      title: 'List Live & Dormant Agent Sessions',
      cmd: 'gc session list',
      desc: 'Shows every managed session in the city, its template/alias, live state, wake mode, and idle status. Useful for finding exact targets before peeking or nudging.',
      tags: ['session', 'list', 'agents', 'active', 'status']
    },
    {
      id: 'cmd-session-peek',
      cat: 'Sessions, Nudges & Mail',
      title: 'Peek at Session Output Without Attaching',
      cmd: 'gc session peek gastown.mayor',
      desc: 'Captures recent terminal output from a running session without stealing focus or attaching to tmux—ideal for checking worker progress non-invasively.',
      tags: ['session', 'peek', 'logs', 'output', 'observe']
    },
    {
      id: 'cmd-session-nudge',
      cat: 'Sessions, Nudges & Mail',
      title: 'Send Zero-Cost Ephemeral Nudge',
      cmd: 'gc session nudge Gas_City_Tutor/gastown.witness "WORK_DONE: gct-z7g shipped and verified"',
      desc: 'Delivers an ephemeral message directly to a live session with ZERO Dolt commits. Default to nudge for routine signals (`WORK_DONE`, `MERGE_READY`, status pokes).',
      tags: ['session', 'nudge', 'ephemeral', 'zero-cost', 'routine', 'comms']
    },
    {
      id: 'cmd-mail-inbox',
      cat: 'Sessions, Nudges & Mail',
      title: 'Check Durable Unread Mail Inbox',
      cmd: 'gc mail inbox',
      desc: 'Lists unread durable message beads addressed to your agent (or `human`). Pair with `gc mail count` to monitor backlog and keep Dolt clean.',
      tags: ['mail', 'inbox', 'messages', 'durable', 'unread']
    },
    {
      id: 'cmd-mail-send',
      cat: 'Sessions, Nudges & Mail',
      title: 'Send Durable Escalation or Handoff Mail',
      cmd: 'gc mail send human -s "BLOCKED: Missing API token" -m "Need staging credentials to verify integration tests."',
      desc: 'Creates a permanent message bead (Dolt commit) that survives restarts. Reserve mail for escalations, handoffs, and messages the recipient MUST see even after a crash.',
      tags: ['mail', 'send', 'escalate', 'human', 'durable', 'mayor']
    },
    {
      id: 'cmd-mail-read-archive',
      cat: 'Sessions, Nudges & Mail',
      title: 'Read, Process & Archive Mail (Inbox Zero)',
      cmd: 'gc mail read <msg-id> && gc mail archive <msg-id>',
      desc: 'Enforces the Gas City mail lifecycle: `Read -> Process -> Archive`. Archiving closes the message bead permanently so stale mail never pollutes Dolt.',
      tags: ['mail', 'read', 'archive', 'inbox-zero', 'cleanup', 'lifecycle']
    },

    // --- Analytics, Packs & Skills (9) ---
    {
      id: 'cmd-analyze',
      cat: 'Analytics, Packs & Skills',
      title: 'Analyze Session & Model Reliability',
      cmd: 'gc analyze reliability',
      desc: 'Read-only correlation report over the event log and bead outcomes, breaking down reliability by model tier, version, and rig without perturbing the live controller.',
      tags: ['analyze', 'reliability', 'events', 'telemetry', 'report']
    },
    {
      id: 'cmd-costs',
      cat: 'Analytics, Packs & Skills',
      title: 'Inspect Local Token & Compute Costs',
      cmd: 'gc costs',
      desc: 'Aggregates `.gc/usage.jsonl` model token usage and compute wall-seconds per run into list-price cost estimates for tuning Carbon vs. Neon vs. Hydrogen budgets.',
      tags: ['costs', 'usage', 'tokens', 'budget', 'billing', 'tiers']
    },
    {
      id: 'cmd-metrics',
      cat: 'Analytics, Packs & Skills',
      title: 'Inspect Command-Usage Metrics Status',
      cmd: 'gc metrics status',
      desc: 'Shows redacted local Gas City CLI command-usage telemetry state. Use `gc metrics on` or `gc metrics off` to explicitly opt in or wipe local queued data.',
      tags: ['metrics', 'status', 'telemetry', 'privacy']
    },
    {
      id: 'cmd-trace',
      cat: 'Analytics, Packs & Skills',
      title: 'Inspect Session Reconciler Trace Stream',
      cmd: 'gc trace show',
      desc: 'Reads persisted reconciler tick traces under `.gc/runtime/session-reconciler-trace` to explain why sessions scaled, drained, or restarted. Pair with `gc trace reasons`.',
      tags: ['trace', 'reconciler', 'debug', 'ticks', 'scaling']
    },
    {
      id: 'cmd-pack',
      cat: 'Analytics, Packs & Skills',
      title: 'Inspect & Fetch Remote Agent Packs',
      cmd: 'gc pack list',
      desc: 'Lists cached remote Git pack repositories (`pack.toml` bundles such as `gastown` and `bd`) and their pinned refs. Run `gc pack fetch` to update local cache.',
      tags: ['pack', 'list', 'fetch', 'gastown', 'cache', 'remote']
    },
    {
      id: 'cmd-import',
      cat: 'Analytics, Packs & Skills',
      title: 'Manage City Pack Imports & Lockfile',
      cmd: 'gc import list && gc import check',
      desc: 'Lists imported packs declared in `pack.toml` / `city.toml` and validates installed `packs.lock` integrity. Use `gc import add` or `gc import install` to update.',
      tags: ['import', 'packs', 'lock', 'dependencies', 'validate']
    },
    {
      id: 'cmd-lint',
      cat: 'Analytics, Packs & Skills',
      title: 'Validate Pack TOML & Prompt Templates',
      cmd: 'gc lint .',
      desc: 'Recursively validates `pack.toml` schemas, surfaces non-fatal loader warnings, and checks prompt templates for missing keys before merging pack changes.',
      tags: ['lint', 'validate', 'pack', 'templates', 'ci']
    },
    {
      id: 'cmd-prompt',
      cat: 'Analytics, Packs & Skills',
      title: 'Synthesize a Role Prompt Template',
      cmd: 'gc prompt synth --help',
      desc: 'Invokes the configured LLM provider in one-shot mode to scaffold a tailored `.template.md` behavioral prompt for a new custom city or rig role.',
      tags: ['prompt', 'synth', 'author', 'template', 'role']
    },
    {
      id: 'cmd-skill',
      cat: 'Analytics, Packs & Skills',
      title: 'List Skills Visible to City or Agent',
      cmd: 'gc skill',
      desc: 'Lists city-level (`skills/<name>/SKILL.md`), imported pack shared skills, and per-agent skills (`--agent <name>`) available for projection into vendor skill sinks.',
      tags: ['skill', 'skills', 'catalog', 'packs', 'agent']
    },

    // --- Dolt & WSL2 / agy-gc (5) ---
    {
      id: 'cmd-dolt-hang-diag',
      cat: 'Dolt & WSL2 / agy-gc',
      title: '4-Step Non-Fatal Dolt :3307 Hang Diagnostics',
      cmd: 'ts=$(date +%s)\ntimeout 5 gc dolt sql -q "SHOW FULL PROCESSLIST" > /tmp/dolt-hang-$ts-procs.log 2>&1 || echo "(step 1 failed)"\ngc dolt logs -n 500 > /tmp/dolt-hang-$ts-logs.log 2>&1 || echo "(step 2 failed)"\ntimeout 60 gc dolt health --json > /tmp/dolt-hang-$ts-health.json 2>&1 || echo "(step 3 failed)"\ntimeout 10 gc dolt status > /tmp/dolt-hang-$ts-status.log 2>&1 || echo "(step 4 failed)"',
      desc: 'MANDATORY before any Dolt restart! Captures bounded SQL processlist, recent server logs, JSON health snapshot, and status without destroying hang evidence. Escalate to `mayor` with the bundle.',
      tags: ['dolt', 'hang', 'diagnostics', '3307', 'processlist', 'logs', 'health', 'incident']
    },
    {
      id: 'cmd-dolt-cleanup',
      cat: 'Dolt & WSL2 / agy-gc',
      title: 'Safely Remove Orphaned Dolt Test Databases',
      cmd: 'gc dolt cleanup',
      desc: 'Safely drops orphaned `testdb_*`, `beads_t*`, and `beads_pt*` databases that degrade Dolt port 3307 performance. Never run `rm -rf` on Dolt data directories.',
      tags: ['dolt', 'cleanup', 'orphan', 'database', 'hygiene']
    },
    {
      id: 'cmd-maintenance',
      cat: 'Dolt & WSL2 / agy-gc',
      title: 'Check & Run Dolt Store GC Maintenance',
      cmd: 'gc maintenance status && gc maintenance dolt-gc',
      desc: 'Reports Dolt store maintenance status and triggers safe garbage collection and snapshot maintenance without interrupting the running server.',
      tags: ['maintenance', 'dolt-gc', 'compact', 'storage', 'snapshot']
    },
    {
      id: 'cmd-wsl2-agy-gc-prereqs',
      cat: 'Dolt & WSL2 / agy-gc',
      title: 'Verify WSL2 agy-gc Flock Auto-Trust Prerequisites',
      cmd: 'which agy-gc agy jq flock && ls -la ~/.gemini/antigravity-cli/settings.json',
      desc: 'Confirms `agy-gc`, `agy`, `jq`, and `flock` are on `PATH` so headless workers atomically lock `.trusted-workspaces.lock` and auto-trust new Git worktrees without stalling on interactive trust prompts.',
      tags: ['agy-gc', 'wsl2', 'flock', 'jq', 'trust', 'antigravity', 'wrapper']
    },
    {
      id: 'cmd-wsl2-ext4-check',
      cat: 'Dolt & WSL2 / agy-gc',
      title: 'Verify Native Linux ext4 Filesystem on WSL2',
      cmd: 'df -T . "$HOME/gas-city" "$HOME/projects"',
      desc: 'Confirms your city and project rigs live on native WSL2 `ext4` (not `/mnt/c` 9P), avoiding severe I/O stalls on Dolt commits, Git worktrees, and `flock` locks.',
      tags: ['wsl2', 'ext4', 'df', 'filesystem', 'performance', 'agy-gc', '9p']
    },

    // --- Dolt & Health (4) ---
    {
      id: 'wisp-sql-audit',
      cat: 'Dolt & Health',
      title: 'Audit Ephemeral Wisp Accumulation (SQL)',
      cmd: 'gc bd sql "SELECT status, issue_type, count(*) FROM wisps GROUP BY status, issue_type"',
      desc: 'Audit ephemeral wisp accumulation directly in Dolt (separate from the durable `issues` table) to spot runaway closed `order:*` tracking wisps before they slow queries.',
      tags: ['wisp', 'wisps', 'sql', 'dolt', 'audit', 'health', 'hygiene', 'bd']
    },
    {
      id: 'wisp-order-sweep',
      cat: 'Dolt & Health',
      title: 'Sweep Expired Order Tracking Wisps',
      cmd: 'gc order sweep-tracking --confirm',
      desc: 'Prune expired closed `order:*` tracking wisps per `[beads.policies.order_tracking].delete_after_close = "1h"`. Omit `--confirm` first for a dry-run count.',
      tags: ['wisp', 'order', 'sweep-tracking', 'cleanup', 'dolt', 'policy', 'hygiene']
    },
    {
      id: 'wisp-batch-delete',
      cat: 'Dolt & Health',
      title: 'Fast Batch Delete Expired Wisps',
      cmd: 'gc bd delete --from-file expired-wisps.txt --force',
      desc: 'Fast batch deletion of thousands of expired closed `order:*` wisps in one operation without 1-by-1 Dolt commit stalls.',
      tags: ['wisp', 'bd', 'delete', 'batch', 'from-file', 'dolt', 'cleanup', 'hygiene']
    },
    {
      id: 'dolt-maintenance-gc',
      cat: 'Dolt & Health',
      title: 'Reclaim Dolt Storage Blocks & Verify Maintenance',
      cmd: 'gc maintenance dolt-gc && gc maintenance status',
      desc: 'Reclaim on-disk Dolt storage blocks after bulk wisp cleanup (requires `[maintenance.dolt] enabled = true` in `city.toml`) and inspect maintenance status.',
      tags: ['dolt', 'maintenance', 'dolt-gc', 'gc', 'storage', 'compact', 'wisp', 'health']
    },

    // --- Free Tiers / FreeRouter & CF (8) ---
    {
      id: 'freerouter-import-test',
      cat: 'Free Tiers / FreeRouter & CF',
      title: 'Import Standalone gc-free-router PackV2 & Run Failover Tests',
      cmd: 'gc import add https://github.com/behnker/gc-free-router --name freerouter && gc freerouter test',
      desc: 'Imports the zero-dependency 10-vendor `$0` token waterfall pack (`schema = 2`) into your city and runs `gc lint` + mock-upstream `429` / `9,500`-Neuron failover tests.',
      tags: ['freerouter', 'gc-free-router', 'import', 'test', 'pack', 'waterfall', 'free', 'tokens']
    },
    {
      id: 'freerouter-serve',
      cat: 'Free Tiers / FreeRouter & CF',
      title: 'Start Local 10-Provider $0 Waterfall Proxy (:4010/v1)',
      cmd: 'gc freerouter serve --daemon',
      desc: 'Runs the zero-dependency OpenAI-compatible waterfall proxy on `http://127.0.0.1:4010/v1`, exposing `gc-free-coding` (Ring A), `gc-free-patrol` (Ring B), and `gc-free-private` (`private-safe` zero-training endpoints).',
      tags: ['freerouter', 'serve', 'daemon', '4010', 'proxy', 'gc-free-coding', 'gc-free-patrol', 'gc-free-private']
    },
    {
      id: 'freerouter-status',
      cat: 'Free Tiers / FreeRouter & CF',
      title: 'Live 10-Provider Waterfall & 9,500-Neuron Watermark Dashboard',
      cmd: 'gc freerouter status',
      desc: 'Displays live health across all 10 providers (Cloudflare, Groq, Gemini, NVIDIA, Z.AI, Kilo, OpenCode, TokenRouter, BlockRun, keyless OVHcloud EU), `429` cooldown timers, daily token counts, and the Cloudflare `9,500 / 10,000` Neuron hard cutoff.',
      tags: ['freerouter', 'status', 'neurons', '9500', 'watermark', 'cloudflare', 'ovhcloud', 'cooldown']
    },
    {
      id: 'freerouter-doctor',
      cat: 'Free Tiers / FreeRouter & CF',
      title: 'Verify 0600 Secrets, $0-Only Policy Guard & Upstream Reachability',
      cmd: 'gc freerouter doctor --probe',
      desc: 'Audits `0600` permissions on `~/.config/kilo/.env`, `$0-only` policy guardrails (`9,500`-Neuron cap, `:free` allowlists, `x402` disabled, Z.AI `concurrency=1`), `cf-aig-authorization` header split, and live provider reachability.',
      tags: ['freerouter', 'doctor', 'probe', 'security', '0600', 'cf-aig-authorization', 'policy']
    },
    {
      id: 'freerouter-models',
      cat: 'Free Tiers / FreeRouter & CF',
      title: 'List Verified $0 Allowlisted Models by Ring & Privacy Tier',
      cmd: 'gc freerouter models --ring coding --privacy private',
      desc: 'Lists verified `$0` allowlisted models filtered by capability ring (`--ring coding|patrol`) and repository privacy (`--privacy private|oss`) so proprietary code only sees `private-safe` zero-training models.',
      tags: ['freerouter', 'models', 'ring', 'coding', 'patrol', 'privacy', 'private-safe', 'oss-only']
    },
    {
      id: 'freerouter-add-key',
      cat: 'Free Tiers / FreeRouter & CF',
      title: 'Save Provider API Key & Provision gas-city-gw (Hidden Input)',
      cmd: 'save-cloudflare-key && gc freerouter add-key groq',
      desc: '`save-cloudflare-key` (1 token / 3 perms) auto-provisions Authenticated AI Gateway `gas-city-gw` (1h edge cache); `gc freerouter add-key <provider>` saves free vendor keys via hidden terminal input into `0600 ~/.config/kilo/.env`.',
      tags: ['freerouter', 'add-key', 'save-cloudflare-key', 'gas-city-gw', 'groq', 'gemini', 'nvidia', 'openrouter', 'env']
    },
    {
      id: 'freerouter-set-budget',
      cat: 'Free Tiers / FreeRouter & CF',
      title: 'Lock $0.00 Mode or Set Daily OpenRouter Paid Cap',
      cmd: 'gc freerouter set-budget 0',
      desc: 'Sets the maximum daily USD spend cap for opt-in paid OpenRouter calls (`gc-paid-budget`). Defaults to `0` (`$0.00` strict mode, returning `403 PAID_MODEL_BLOCKED` on any paid model); pass e.g. `2.00` to cap paid OpenRouter spillover at `$2.00/day`.',
      tags: ['freerouter', 'set-budget', 'openrouter', 'budget', 'gc-paid-budget', 'cap', 'zero-dollar', 'tokens']
    },
    {
      id: 'kilo-models-free',
      cat: 'Free Tiers / FreeRouter & CF',
      title: 'List Live $0/M Free Models on app.kilo.ai',
      cmd: "kilo models | grep -E ':free|kilo-auto'",
      desc: 'List live `$0/M` free coding & reasoning models from `app.kilo.ai` (`kilo/kilo-auto/free`, `kilo/z-ai/glm-5.3:free`, `kilo/nvidia/nemotron-3-ultra-550b-a55b:free`).',
      tags: ['kilo', 'models', 'free', 'kilo-auto', 'glm-5.3', 'nemotron', 'tokens', 'cloudflare']
    },
    {
      id: 'kilo-headless-run',
      cat: 'Free Tiers / FreeRouter & CF',
      title: 'Run Autonomous Headless Kilo CLI Task via FreeRouter ($0.00)',
      cmd: 'kilo run --auto -m freerouter/gc-free-coding "Audit tests and report summary"',
      desc: 'Execute an autonomous headless Kilo CLI run backed by local `gc-free-router` (`freerouter/gc-free-coding` or `kilo/kilo-auto/free`), ideal for zero-cost background probes, Dogs, and OSS rigs.',
      tags: ['kilo', 'run', 'auto', 'headless', 'free', 'freerouter', 'kilo-auto', 'cli', 'tokens']
    },

    // --- Auto-Governance (gc tutor) (4) ---
    {
      id: 'tutor-govern',
      cat: 'Auto-Governance (gc tutor)',
      title: 'Enable 4-Point City Auto-Governance Tune-Up',
      cmd: 'gc tutor govern --enable && gc reload --soft',
      desc: 'Installs `template-fragments/rig-governance.template.md` (`append_fragments`), enforces `[beads.policies.order_tracking] delete_after_close = "1h"`, `[maintenance.dolt] enabled = true`, and per-rig `.git/info/exclude` + pre-commit secret guards. Pass `--status` or `--dry-run` to preview.',
      tags: ['tutor', 'govern', 'rig-governance', 'auto-governance', 'exclude', 'pre-commit', 'wisp', 'city.toml']
    },
    {
      id: 'tutor-onboard-rig',
      cat: 'Auto-Governance (gc tutor)',
      title: 'Onboard Local or GitHub Repo with Dormant & Secret Guards',
      cmd: 'gc tutor onboard-rig ~/projects/billing-api --private',
      desc: 'Clones/inits `<path-or-git-url>` under `~/projects/`, derives a collision-free `--prefix`, runs `gc rig add --include gastown --start-suspended`, writes `.git/info/exclude` + executable `pre-commit` API-key blocker, and prints `freerouter-private` vs `freerouter-coding` bindings (`--dry-run` safe preview).',
      tags: ['tutor', 'onboard-rig', 'rig', 'add', 'start-suspended', 'private', 'public', 'pre-commit', 'exclude']
    },
    {
      id: 'tutor-auto-park',
      cat: 'Auto-Governance (gc tutor)',
      title: 'Audit & Auto-Suspend Idle Non-HQ Rigs (0 Patrol Burn)',
      cmd: 'gc tutor auto-park --apply',
      desc: 'Inspects non-HQ rigs via `gc rig list` and checks `in_progress` + `ready` beads. Defaults to `--dry-run`; with `--apply`, runs `gc rig suspend <rig>` on every idle rig (`--keep <rig>` to exclude, `--json` for structured output).',
      tags: ['tutor', 'auto-park', 'rig', 'suspend', 'idle', 'tokens', 'wisp', 'multi-repo']
    },
    {
      id: 'tutor-serve-guide',
      cat: 'Auto-Governance (gc tutor)',
      title: 'Serve Offline Web Tutor & Query Terminal Field Guide',
      cmd: 'gc tutor serve --hash "#lesson=multi-repo-governance" --open && gc tutor guide --list',
      desc: 'Launches the interactive `Gas_City_Tutor` v3.0 web workbench locally over HTTP (`--print-url` for headless preview) or queries `/llms.txt` topics straight from the terminal.',
      tags: ['tutor', 'serve', 'guide', 'llms.txt', 'pack', 'offline', 'multi-repo']
    },
    {
      id: 'pack-registry-search',
      cat: 'Packs & Registry',
      title: 'Search & Inspect the Official Gas City Pack Registry',
      cmd: 'gc pack registry search "bmad" && gc pack registry show bmad',
      desc: 'Queries `https://registry.gascity.com/` for official Build Factories (`bmad`, `gstack`, `compound-engineering`, `superpowers`), `oversight-rig`, `runtime-cloudflare`, and community packs.',
      tags: ['pack', 'registry', 'search', 'show', 'bmad', 'gstack', 'compound-engineering', 'superpowers', 'oversight-rig']
    },
    {
      id: 'pack-registry-publish',
      cat: 'Packs & Registry',
      title: 'Publish Tagged Owner Pack Release via GitHub App + OIDC',
      cmd: 'gc lint . && gc pack registry publish',
      desc: 'Publishes a tagged release of your `[pack] name = "<owner>/<pack>"` repository to `https://registry.gascity.com/publish` using SHA-256 pinning and GitHub Actions OIDC identity.',
      tags: ['pack', 'registry', 'publish', 'oidc', 'lint', 'release']
    },
    {
      id: 'cmd-script-review',
      cat: 'Video & Music Studio',
      title: 'Human-in-the-Loop Script Review Gate',
      cmd: 'node scripts/script-review.mjs check && node scripts/script-review.mjs approve plans/storyboards.json',
      desc: 'Surfaces unapproved/unflagged narration scripts in `plans/storyboards.json`; only after a human runs `approve` does ElevenLabs TTS synthesis start. Agents never self-approve.',
      tags: ['video', 'music', 'remotion', 'storyboards', 'review', 'human-gate', 'tts', 'script-review']
    },
    {
      id: 'cmd-publish-pages',
      cat: 'Video & Music Studio',
      title: 'Publish <25 MiB Showcase to Cloudflare Pages',
      cmd: 'bash scripts/publish-cloudflare-pages.sh   # → wrangler pages deploy → https://free-tier-coding-showcase.pages.dev',
      desc: 'Masters the <25 MiB video (-14 LUFS EBU R128 + +faststart) and runs `wrangler pages deploy` to publish the showcase for $0 on Cloudflare Pages.',
      tags: ['video', 'music', 'remotion', 'cloudflare', 'pages', 'wrangler', 'publish', 'faststart', 'lufs']
    },
    {
      id: 'cmd-session-reattach-resume',
      cat: 'Recovery & Providers',
      title: 'Reattach Closed Terminal & Reload Exact Chat History',
      cmd: 'cd ~/gas-city && gc session attach gastown.mayor   # Then /resume <id> (or agy --resume <id>)',
      desc: 'Reattaches to the live `gastown__mayor` tmux session after a terminal window closes; after a full reboot (`gc start`) under `wake_mode = "fresh"`, run `/resume` inside `agy`/`claude`/`pi` (or `codex resume --last`) to reopen your exact prior chat transcript.',
      tags: ['session', 'attach', 'resume', 'tmux', 'history', 'reboot', 'wake_mode', 'agy', 'claude', 'codex', 'pi']
    },
    {
      id: 'cmd-cross-provider-handoff',
      cat: 'Recovery & Providers',
      title: 'Zero-Amnesia Cross-Provider Switch (agy / Claude / Codex / Pi)',
      cmd: 'gc handoff "HANDOFF: Switch provider" "Done: X. Next: Y" && gc reload && gc session reset gastown.mayor',
      desc: 'Bridges incompatible local CLI Transcript Silos (`~/.claude/`, `~/.codex/`, `~/.pi/`, `~/.gemini/antigravity-cli/`) by saving durable context in Dolt Mail + Beads so `gc prime` re-hydrates the new provider CLI with zero lost progress.',
      tags: ['handoff', 'provider', 'switch', 'claude', 'codex', 'pi', 'kilo', 'agy', 'reset', 'prime', 'quota']
    }
  ];

  /* =========================================================================
   * 2. INTERACTIVE WORKFLOW BUILDER TEMPLATES (10 patterns: sling-formula + 9)
   * ========================================================================= */
  const WORKFLOW_TEMPLATES = [
    { id: 'sling-formula', label: '1. Sling Task onto Formula (Default Dispatch)' },
    { id: 'idea-to-plan', label: '2. Greenfield App Pipeline (mol-idea-to-plan)' },
    { id: 'epic-dag-convoy', label: '3. Epic + "X Needs Y" DAG + Convoy Parallel Sling' },
    { id: 'research-spike', label: '4. Zero-Branch Research Spike (mol-polecat-report)' },
    { id: 'converge-loop', label: '5. Bounded Refinement Gate Loop (gc converge)' },
    { id: 'order-automation', label: '6. Scheduled / Event Automation (orders/*.toml)' },
    { id: 'worker-lifecycle', label: '7. Pool Worker Lifecycle (Hook -> ADR-0009 -> Drain)' },
    { id: 'mail-vs-nudge', label: '8. Nudge vs. Durable Mail + Inbox Zero Protocol' },
    { id: 'agy-toml', label: '9. WSL2 city.toml (Carbon / Neon / Hydrogen + agy-gc)' },
    { id: 'kilo-cf-free-toml', label: '10. 11-Vendor Free-Token Waterfall: gc-free-router + gas-city-gw (city.toml)' },
    { id: 'multi-repo-governance', label: '11. Multi-Repo Auto-Governance: gc tutor govern + onboard-rig + auto-park' }
  ];

  function escapeShellDoubleQuotes(str) {
    return String(str == null ? '' : str).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  }

  function resolveTarget(rig, agent) {
    if (!agent) return rig + '/agy-neon';
    if (agent.includes('/') || agent === 'gastown.mayor' || agent === 'gastown.deacon' || agent === 'gastown.boot') {
      return agent;
    }
    return rig + '/' + agent;
  }

  function buildWorkflowSnippet(opts) {
    const cfg = opts || {};
    const template = cfg.template || 'sling-formula';
    const rig = String(cfg.rig || 'Gas_City_Tutor').trim() || 'Gas_City_Tutor';
    const agent = String(cfg.agent || 'agy-neon').trim() || 'agy-neon';
    const formula = String(cfg.formula || 'mol-do-work').trim() || 'mol-do-work';
    const task = String(cfg.task || 'Implement feature and verify with smoke tests').trim() || 'Implement feature and verify with smoke tests';
    const safeTask = escapeShellDoubleQuotes(task);
    const target = resolveTarget(rig, agent);

    switch (template) {
      case 'idea-to-plan':
        return [
          '# Greenfield Idea -> PRD -> Architecture -> Wired Bead Graph',
          '# 1) Inspect the built-in planning formula first',
          'gc formula show mol-idea-to-plan',
          '',
          '# 2) Create a seed idea bead where the code will live (use Carbon tier for deep synthesis)',
          'IDEA_ID=$(gc bd create --rig ' + rig + ' --type epic --priority 1 \\',
          '  --title "Idea: ' + safeTask + '" \\',
          '  --description "Produce PRD, modular architecture, and dependency-wired implementation beads." --json | jq -r .id)',
          '',
          '# 3) Sling onto mol-idea-to-plan (prefer Carbon tier: ' + rig + '/agy or gastown.mayor)',
          'gc sling ' + rig + '/agy "$IDEA_ID" --on mol-idea-to-plan',
          '',
          '# 4) Track generated plan & dependency graph once synthesized',
          'gc graph "$IDEA_ID" --tree'
        ].join('\n');

      case 'epic-dag-convoy':
        return [
          '# Multi-Phase Epic + "X Needs Y" Dependency DAG + Convoy Parallel Dispatch',
          '# 1) Create parent epic & phased beads inside the rig that owns the code',
          'EPIC_ID=$(gc bd create --rig ' + rig + ' --type epic --priority 1 --title "Epic: ' + safeTask + '" --json | jq -r .id)',
          'P1_ID=$(gc bd create --rig ' + rig + ' --type task --priority 1 --title "Phase 1: Core scaffold & contract" --json | jq -r .id)',
          'P2A_ID=$(gc bd create --rig ' + rig + ' --type task --priority 1 --title "Phase 2A: Parallel module A" --json | jq -r .id)',
          'P2B_ID=$(gc bd create --rig ' + rig + ' --type task --priority 1 --title "Phase 2B: Parallel module B" --json | jq -r .id)',
          'P3_ID=$(gc bd create --rig ' + rig + ' --type task --priority 1 --title "Phase 3: Integration & smoke tests" --json | jq -r .id)',
          '',
          '# 2) Wire "X needs Y" dependencies (gc bd dep add <dependent> <blocker>)',
          'gc bd dep add "$P2A_ID" "$P1_ID"   # P2A needs P1',
          'gc bd dep add "$P2B_ID" "$P1_ID"   # P2B needs P1',
          'gc bd dep add "$P3_ID" "$P2A_ID"   # P3 needs P2A',
          'gc bd dep add "$P3_ID" "$P2B_ID"   # P3 needs P2B',
          'gc bd blocked && gc graph "$P1_ID" "$P2A_ID" "$P2B_ID" "$P3_ID" --tree',
          '',
          '# 3) Group into a Convoy & sling ready work WITHOUT --assignee (pools self-claim)',
          'CONVOY_ID=$(gc convoy create "' + safeTask + '" "$P1_ID" "$P2A_ID" "$P2B_ID" "$P3_ID" --json | jq -r .id)',
          'gc sling ' + target + ' "$P1_ID" --on ' + formula,
          '',
          '# 4) Once P1 closes, sling P2A & P2B in parallel and watch convoy progress',
          'gc sling ' + target + ' "$P2A_ID" --on ' + formula,
          'gc sling ' + target + ' "$P2B_ID" --on ' + formula,
          'gc convoy status "$CONVOY_ID" --json'
        ].join('\n');

      case 'research-spike':
        return [
          '# Zero-Branch Research Investigation (mol-polecat-report)',
          '# Produces structured findings on the bead with NO Git branches, commits, or PRs.',
          '',
          '# 1) Create the investigation bead in the target rig',
          'SPIKE_ID=$(gc bd create --rig ' + rig + ' --type task --priority 2 \\',
          '  --title "Research: ' + safeTask + '" \\',
          '  --description "Audit codebase, compare trade-offs, and record citations & recommendations on this bead." --json | jq -r .id)',
          '',
          '# 2) Dispatch with mol-polecat-report (dry-run first if desired)',
          'gc sling ' + target + ' "$SPIKE_ID" --on mol-polecat-report',
          '',
          '# 3) Read the completed findings directly from the bead record',
          'gc bd show "$SPIKE_ID"'
        ].join('\n');

      case 'converge-loop':
        return [
          '# Bounded Iterative Refinement Loop (gc converge)',
          '# Repeats formula execution on wisp_closed until the gate passes or max-iterations expires.',
          '',
          '# 1) Launch convergence loop with an executable verification gate',
          'LOOP_ID=$(gc converge create \\',
          '  --formula ' + formula + ' \\',
          '  --target ' + target + ' \\',
          '  --gate condition \\',
          '  --gate-condition ./smoke-test.sh \\',
          '  --gate-timeout 5m \\',
          '  --gate-timeout-action iterate \\',
          '  --max-iterations 5 \\',
          '  --title "Converge: ' + safeTask + '" \\',
          '  --json | jq -r .id)',
          '',
          '# 2) Dry-run the gate condition safely (no state mutation)',
          'gc converge test-gate "$LOOP_ID" --json',
          '',
          '# 3) Monitor loop iterations & convergence status',
          'gc converge status "$LOOP_ID"',
          'gc converge list'
        ].join('\n');

      case 'order-automation':
        return [
          '# Automated Cron & Event-Driven Dispatch (orders/<name>.toml)',
          '# Save under ~/gas-city/orders/nightly-audit.toml (flat directory):',
          '',
          'cat <<\'EOF\' > ~/gas-city/orders/nightly-audit.toml',
          '[order]',
          'name = "nightly-audit"',
          'description = "' + safeTask + '"',
          'trigger = "cron"            # cooldown | cron | condition | event | manual',
          'schedule = "0 3 * * *"      # 03:00 daily (for event trigger, use: on = "bead.closed")',
          'formula = "' + formula + '"',
          'target = "' + target + '"',
          'EOF',
          '',
          '# Hot-reload config without restarting the city, then verify the order',
          'gc reload --soft',
          'gc order list',
          'gc order show nightly-audit',
          'gc order check'
        ].join('\n');

      case 'worker-lifecycle':
        return [
          '# Canonical Pool Worker Lifecycle (GUPP + Lease Heartbeat + ADR-0009 + Drain Ack)',
          '# 1) Startup Protocol: NEVER use gc bd ready — always claim via gc hook',
          'HOOK_JSON=$(gc hook --claim --drain-ack --json)',
          'ACTION=$(printf \'%s\' "$HOOK_JSON" | jq -r .action)',
          '[ "$ACTION" = "drain" ] && exit 0',
          'STEP_BEAD_ID=$(printf \'%s\' "$HOOK_JSON" | jq -r .bead_id)',
          'gc bd show "$STEP_BEAD_ID"',
          '',
          '# 2) Claim the tracked input-convoy work bead & keep lease alive with heartbeats',
          'gc bd update "$WORK_BEAD_ID" --claim',
          'gc bd heartbeat "$WORK_BEAD_ID"',
          '',
          '# 3) Implement, verify, commit ONLY task files, then close with ADR-0009 metadata',
          'COMMIT=$(git rev-parse HEAD)',
          'WORK_BRANCH=$(git rev-parse --abbrev-ref HEAD)',
          'gc bd update "$WORK_BEAD_ID" \\',
          '  --set-metadata gc.outcome=pass \\',
          '  --set-metadata gc.work_outcome=shipped \\',
          '  --set-metadata gc.work_commit="$COMMIT" \\',
          '  --set-metadata gc.work_branch="$WORK_BRANCH" \\',
          '  --set-metadata gc.work_verification="./smoke-test.sh" \\',
          '  --status=closed \\',
          '  --append-notes "Done: ' + safeTask + '. Commit: $COMMIT"',
          '',
          '# 4) Close step bead & MANDATORY final drain-ack (frees pool slot)',
          'gc bd close "$STEP_BEAD_ID"',
          'gc runtime drain-ack'
        ].join('\n');

      case 'mail-vs-nudge':
        return [
          '# Communication Litmus Test: "If the recipient dies and restarts, do they need this?"',
          '# NO  -> Ephemeral Nudge (0 Dolt commits, zero storage cost)',
          'gc session nudge ' + rig + '/gastown.witness "WORK_DONE: ' + safeTask + ' verified"',
          'gc session nudge gastown.mayor "MERGE_READY: awaiting Refinery sweep on ' + rig + '"',
          '',
          '# YES -> Durable Mail (permanent Dolt bead — use for escalations & handoffs only)',
          'gc mail send human -s "BLOCKED: ' + safeTask + '" -m "$(cat <<\'EOF\'',
          'Need operator decision before continuing on ' + rig + '.',
          'Evidence attached; pausing work until clarified.',
          'EOF',
          ')"',
          '',
          '# Inbox Zero Lifecycle: Read -> Process -> Archive (always close processed mail!)',
          'gc mail inbox',
          'gc mail read <msg-id> && gc mail archive <msg-id>'
        ].join('\n');

      case 'agy-toml':
        return [
          '# WSL2 Native ext4 + Antigravity (agy-gc) 3-Tier Providers & Role Patches',
          '# Prerequisite: keep city under ~/gas-city (ext4, NEVER /mnt/c) and install ~/.local/bin/agy-gc',
          '',
          '[workspace]',
          'name = "gas-city"',
          'provider = "agy-neon"',
          '',
          '[providers.agy]',
          'display_name = "Antigravity (Gemini 4 Carbon)"',
          'command = "/home/$USER/.local/bin/agy-gc"',
          'args = ["--dangerously-skip-permissions", "--model", "gemini-4-carbon-high"]',
          'prompt_mode = "flag"',
          'prompt_flag = "-i"',
          'ready_delay_ms = 3000',
          'ready_prompt_prefix = "> "',
          'process_names = ["agy"]',
          'resume_flag = "--resume"',
          'resume_style = "flag"',
          'print_args = ["-p"]',
          '',
          '[providers.agy-neon]',
          'display_name = "Antigravity (Gemini 4 Neon)"',
          'command = "/home/$USER/.local/bin/agy-gc"',
          'args = ["--dangerously-skip-permissions", "--model", "gemini-4-neon-high"]',
          'prompt_mode = "flag"',
          'prompt_flag = "-i"',
          'ready_delay_ms = 3000',
          'ready_prompt_prefix = "> "',
          'process_names = ["agy"]',
          'resume_flag = "--resume"',
          'resume_style = "flag"',
          'print_args = ["-p"]',
          '',
          '[providers.agy-hydrogen]',
          'display_name = "Antigravity (Gemini 4 Hydrogen)"',
          'command = "/home/$USER/.local/bin/agy-gc"',
          'args = ["--dangerously-skip-permissions", "--model", "gemini-4-hydrogen-high"]',
          'prompt_mode = "flag"',
          'prompt_flag = "-i"',
          'ready_delay_ms = 3000',
          'ready_prompt_prefix = "> "',
          'process_names = ["agy"]',
          'resume_flag = "--resume"',
          'resume_style = "flag"',
          'print_args = ["-p"]',
          '',
          '# Role Patches: Carbon for Mayor, Neon for Deacon/Witness/Polecat, Hydrogen for Dogs',
          '[[patches.agent]]',
          'name = "gastown.mayor"',
          'provider = "agy"           # Carbon: architecture & synthesis',
          '',
          '[[patches.agent]]',
          'name = "bd.dog"',
          'provider = "agy-hydrogen"  # Hydrogen: fast maintenance sweeps',
          '',
          '# Apply & inspect resolved config',
          'gc reload --soft && gc config show'
        ].join('\n');

      case 'kilo-cf-free-toml':
        return [
          '# =========================================================================',
          '# 10-Vendor $0 Token Waterfall: gc-free-router (:4010/v1) + gas-city-gw',
          '# Rig: ' + rig + ' | Goal: ' + safeTask,
          '# =========================================================================',
          '',
          '# 1) Import PackV2, provision Cloudflare gas-city-gw (1h cache) & add free keys',
          'gc import add https://github.com/behnker/gc-free-router --name freerouter',
          'save-cloudflare-key              # 1 token (3 perms) -> cf-aig-authorization + 9,500-Neuron cap',
          'gc freerouter add-key groq       # Saved into 0600 ~/.config/kilo/.env',
          'gc freerouter add-key gemini     # (OVHcloud EU keyless "" sandbox active out-of-the-box)',
          'gc freerouter add-key nvidia',
          'gc freerouter add-key kilo',
          'gc freerouter doctor --probe && gc freerouter serve --daemon',
          '',
          '# 2) ~/.config/kilo/kilo.json — Point Kilo CLI at local gc-free-router (:4010/v1)',
          'mkdir -p ~/.config/kilo',
          'cat <<\'EOF\' > ~/.config/kilo/kilo.json',
          '{',
          '  "$schema": "https://kilo.ai/config.json",',
          '  "provider": {',
          '    "freerouter": {',
          '      "npm": "@ai-sdk/openai-compatible",',
          '      "name": "gc-free-router 10-Vendor $0 Waterfall (:4010/v1)",',
          '      "options": {',
          '        "baseURL": "http://127.0.0.1:4010/v1",',
          '        "apiKey": "freerouter-local-$0-guard"',
          '      },',
          '      "models": {',
          '        "gc-free-coding":  { "name": "Ring A: 10-Provider $0 Coding Waterfall" },',
          '        "gc-free-patrol":  { "name": "Ring B: 1h Edge Cache + Fast Patrols" },',
          '        "gc-free-private": { "name": "Private-Safe Zero-Training Ring Only" }',
          '      }',
          '    }',
          '  }',
          '}',
          'EOF',
          '',
          '# 3) ~/gas-city/city.toml — Wisp/Dolt Hygiene + Capability Rings + Agent Patches',
          '[beads.policies.order_tracking]',
          'delete_after_close = "1h"',
          '',
          '[maintenance.dolt]',
          'enabled = true',
          '',
          '[providers.freerouter-coding]',
          'display_name = "gc-free-router Ring A (gc-free-coding · 10-Vendor $0 Waterfall)"',
          'command = "kilo"',
          'args = ["run", "--auto", "-m", "freerouter/gc-free-coding"]',
          'prompt_mode = "arg"',
          'process_names = ["kilo"]',
          '',
          '[providers.freerouter-patrol]',
          'display_name = "gc-free-router Ring B (gc-free-patrol · 1h Cache + 9,500-Neuron Cap)"',
          'command = "kilo"',
          'args = ["run", "--auto", "-m", "freerouter/gc-free-patrol"]',
          'prompt_mode = "arg"',
          'process_names = ["kilo"]',
          '',
          '# Role Patches: Reserve Carbon (agy) for Mayor & Refinery; Dogs & OSS Rig on $0 Rings',
          '[[patches.agent]]',
          'name = "gastown.mayor"',
          'provider = "agy"                  # Carbon: architecture, synthesis & orchestration',
          '',
          '[[patches.agent]]',
          'dir = "' + rig + '"',
          'name = "gastown.refinery"',
          'provider = "agy"                  # Carbon: rebase verification & conflict resolution',
          '',
          '[[patches.agent]]',
          'name = "bd.dog"',
          'provider = "freerouter-patrol"    # Ring B: gas-city-gw 1h cache + 9,500-Neuron cap + Groq',
          '',
          '[[patches.agent]]',
          'name = "gastown.dog"',
          'provider = "freerouter-patrol"    # Ring B: $0 city maintenance sweeps',
          '',
          '[[patches.agent]]',
          'dir = "' + rig + '"',
          'name = "gastown.polecat"',
          'provider = "freerouter-coding"    # Swap to freerouter-private for confidential repos!',
          '',
          '# 4) Reload config & inspect live 10-provider waterfall + 9,500-Neuron watermark',
          'gc reload --soft && gc config show',
          'gc freerouter status',
          'gc freerouter models --ring coding',
          'gc costs'
        ].join('\n');

      case 'multi-repo-governance':
        return [
          '# =========================================================================',
          '# Multi-Repo Mayor & Zero-Prompt Auto-Governance (Gas_City_Tutor v3.0 PackV2)',
          '# Target Rig: ' + rig + ' | Goal: ' + safeTask,
          '# =========================================================================',
          '',
          '# 1) Import tutor PackV2 & enable 4-Point City Auto-Governance Tune-Up',
          'gc import add https://github.com/behnker/Gas_City_Tutor --name tutor',
          'gc tutor govern --dry-run',
          'gc tutor govern --enable && gc reload --soft',
          '',
          '# 2) Onboard repository (--start-suspended + unique --prefix + .git/info/exclude + pre-commit guard)',
          'gc tutor onboard-rig ~/projects/' + rig + ' --name ' + rig + ' --private',
          '',
          '# 3) Wake -> Dispatch rig-scoped bead -> Auto-Park idle non-HQ rigs',
          'gc rig resume ' + rig,
          'BEAD_ID=$(gc bd create --rig ' + rig + ' --type task --priority 1 --title "' + safeTask + '" --json | jq -r .id)',
          'gc sling ' + target + ' "$BEAD_ID" --on ' + formula,
          '',
          '# 4) Once convoys finish, suspend idle rigs automatically (0 patrol token burn)',
          'gc tutor auto-park --dry-run',
          'gc tutor auto-park --apply'
        ].join('\n');

      case 'sling-formula':
      default:
        return [
          '# 1) Create a rig-scoped work bead where the code lives (no --assignee for pools)',
          'BEAD_ID=$(gc bd create --rig ' + rig + ' --type task --priority 1 \\',
          '  --title "' + safeTask + '" --json | jq -r .id)',
          '',
          '# 2) Dry-run to verify routing & formula compilation, then sling onto ' + formula,
          'gc sling --dry-run ' + target + ' "$BEAD_ID" --on ' + formula,
          'gc sling ' + target + ' "$BEAD_ID" --on ' + formula,
          '',
          '# 3) Watch live progress & session state',
          'gc bd show "$BEAD_ID"',
          'gc rig status ' + rig
        ].join('\n');
    }
  }

  /* =========================================================================
   * 3. 12-QUESTION PROGRESSIVE SCENARIO MASTERY QUIZ (Beginner -> Operator)
   * ========================================================================= */
  const QUIZ_QUESTIONS = [
    {
      id: 'q1-propulsion',
      level: 'Beginner',
      topic: 'Propulsion Principle (GUPP)',
      scenario: 'A fresh Gas City pool worker boots up and `gc hook --claim --drain-ack --json` returns `action: "work"` with `bead_id: "gct-42"`. What should the worker do next under the Propulsion Principle (GUPP)?',
      options: [
        'Pause and send a `gc mail send human` asking for permission before reading the bead.',
        'Inspect `gct-42` immediately with `gc bd show`, execute the assigned work without waiting for confirmation, close it cleanly, and run `gc runtime drain-ack`.',
        'Run `gc rig suspend` first so no other agents touch the repository while it plans.',
        'Leave the bead open until `gastown.mayor` sends a follow-up `gc session nudge`.'
      ],
      correct: 1,
      explanation: 'GUPP ("If you find work, YOU RUN IT") is the heartbeat of Gas City. Workers are spawned because work is already authorized on the hook—no confirmation, no waiting. Inspect, execute, verify, close, and drain-ack.'
    },
    {
      id: 'q2-dormant-rigs',
      level: 'Beginner',
      topic: 'Dormant-by-Default Rigs',
      scenario: 'You just registered a new project repository with `gc rig add ~/projects/AcmeApp`, but none of its agents are spawning yet. Which command activates the rig?',
      options: [
        '`gc rig start AcmeApp`',
        '`gc rig resume AcmeApp`',
        '`gc rig boot AcmeApp --force`',
        '`gc agent wake AcmeApp/*`'
      ],
      correct: 1,
      explanation: 'Newly added rigs are dormant/suspended by default so they never consume tokens until you are ready. Gas City rigs use `gc rig resume <rig>` to activate and `gc rig suspend <rig>` to pause—there is no `gc rig start` or `gc rig stop`.'
    },
    {
      id: 'q3-bead-prefix',
      level: 'Beginner',
      topic: 'Bead Placement & Prefix Routing',
      scenario: 'You are sitting in `~/gas-city` (the city root) and want to file a bug fix for the `Gas_City_Tutor` rig so its prefix routes to that rig\'s workers. What is the right way to create the bead?',
      options: [
        'Create it in the city root store and mention `Gas_City_Tutor` in the title text.',
        'Manually edit `.beads/issues.jsonl` inside the rig folder and run `git push`.',
        'Run `gc bd create --rig Gas_City_Tutor --type bug --title "..."` so the bead lives in the rig store that owns the code.',
        'Send a `gc mail send` to yourself and convert the mail ID into a task later.'
      ],
      correct: 2,
      explanation: 'Always file beads where the code lives using `--rig <name>` (or from inside the rig directory). Rig-scoped stores assign the rig\'s prefix (e.g., `gct-*`) so `gc sling`, prefix routing, and Dolt queries route directly to that rig.'
    },
    {
      id: 'q4-dep-direction',
      level: 'Builder',
      topic: 'Dependency Direction ("X Needs Y")',
      scenario: 'Task `gct-phase2` cannot start until `gct-phase1` finishes. Which command wires this dependency correctly and verifies that `gct-phase2` is held?',
      options: [
        '`gc bd dep add gct-phase1 gct-phase2 && gc bd blocked`',
        '`gc bd dep add gct-phase2 gct-phase1 && gc bd blocked`',
        '`gc bd update gct-phase2 --parent gct-phase1`',
        '`gc convoy create gct-phase1 gct-phase2 --ordered`'
      ],
      correct: 1,
      explanation: '`gc bd dep add <X> <Y>` always reads as "X needs Y" (`Y` blocks `X`). Wiring `gc bd dep add gct-phase2 gct-phase1` holds `gct-phase2` until `gct-phase1` closes, which you confirm immediately with `gc bd blocked`.'
    },
    {
      id: 'q5-pool-hook',
      level: 'Builder',
      topic: 'Pool Dispatch & Ephemeral Wisps',
      scenario: 'Why must you dispatch pool work WITHOUT `--assignee`, and why must a pool worker run `gc hook --claim --drain-ack --json` instead of `gc bd ready`?',
      options: [
        'Because `gc bd ready` only runs on macOS and fails on Linux WSL2.',
        'Because `--assignee` deletes the bead\'s formula metadata on sling.',
        'Because unclaimed routed pool work has no assignee AND is stored as an ephemeral wisp that plain `gc bd list` / `gc bd ready` hide by default; `gc hook --claim` walks session ID, alias, and pool demand atomically.',
        'Because `gc hook` is required only when using `gastown.mayor` and is optional for pools.'
      ],
      correct: 2,
      explanation: 'Pool workers claim work dynamically at startup. Pre-assigning prevents other pool slots from claiming it, and plain `gc bd ready` / `gc bd list` hide ephemeral wisps and miss session-ID claims—causing workers to exit reporting "no work" while their wisp sits open.'
    },
    {
      id: 'q6-do-work-vs-polecat',
      level: 'Builder',
      topic: 'mol-do-work vs. mol-polecat-work',
      scenario: 'Your team works on a repository with a GitHub remote and an active Refinery merge queue. You sling a feature with `mol-polecat-work`. Who closes the bead, and when would you pick `mol-do-work` instead?',
      options: [
        'In `mol-polecat-work`, the polecat pushes a feature branch and hands off to the Refinery, which merges and closes the bead (polecat NEVER runs `bd close`); use `mol-do-work` for local/direct-commit repos without a remote Refinery pipeline.',
        'In `mol-polecat-work`, the polecat commits directly to `main` and runs `gc bd close`; use `mol-do-work` only for multi-PR GitHub repositories.',
        'Both formulas require the polecat to push directly to `main` and force-merge PRs.',
        'In `mol-do-work`, the Refinery closes the bead; in `mol-polecat-work`, `gastown.boot` closes the bead.'
      ],
      correct: 0,
      explanation: '`mol-polecat-work` isolates changes on a feature branch and relies on the Refinery to run verification, merge cleanly, and close the bead—so a polecat NEVER closes it prematurely. `mol-do-work` is for direct local-branch commits (or repos with no remote Refinery) where the worker commits and closes with ADR-0009 metadata.'
    },
    {
      id: 'q7-polecat-report',
      level: 'Builder',
      topic: 'Zero-Branch Research (mol-polecat-report)',
      scenario: 'You want an agent to investigate slow SQL queries across a repository, benchmark two indexing strategies, and deliver a cited recommendation without opening branches, commits, or PRs. Which formula fits best?',
      options: [
        '`mol-polecat-work` with `--no-branch`',
        '`mol-polecat-commit`',
        '`mol-polecat-report`',
        '`mol-shutdown-dance`'
      ],
      correct: 2,
      explanation: '`mol-polecat-report` is purpose-built for zero-branch research spikes and audits: the worker investigates read-only, writes structured findings directly onto the bead (readable via `gc bd show`), and leaves Git completely untouched.'
    },
    {
      id: 'q8-plan-and-review',
      level: 'Builder',
      topic: 'Greenfield Planning & Multi-Lane Reviews',
      scenario: 'You are starting a brand-new web app from a 1-paragraph idea, and later you want three independent review perspectives (security, correctness, maintainability) synthesized before shipping. Which formula pair should you use?',
      options: [
        '`mol-do-work` for ideation and `mol-dog-stale-db` for code review',
        '`mol-idea-to-plan` to turn the idea into a PRD and wired bead graph, and `mol-review-quorum` to fan out parallel review legs into a synthesized verdict',
        '`mol-polecat-report` for code generation and `mol-witness-patrol` for reviews',
        '`mol-deacon-patrol` for planning and `mol-refinery-patrol` for parallel reviews'
      ],
      correct: 1,
      explanation: '`mol-idea-to-plan` structures greenfield projects from raw idea to PRD, design, and dependency-wired beads. `mol-review-quorum` fans out independent `mol-review-leg` reviewers and synthesizes their findings into a quorum verdict.'
    },
    {
      id: 'q9-orders-and-converge',
      level: 'Builder',
      topic: 'Orders & Convergence Loops',
      scenario: 'You need (1) an automated audit that fires every night at 03:00 or whenever a `bead.closed` event fires, and (2) an agent loop that keeps refining a test suite up to 5 attempts until `./smoke-test.sh` exits 0. Which two Gas City primitives solve these?',
      options: [
        'A bash `while true; sleep 60` loop for both tasks',
        '`gc mail send` cron reminders and manual `gc session attach`',
        'Orders (`orders/*.toml` inspected via `gc order list`) for cron/event dispatch, and `gc converge create` for bounded gate-driven iterative refinement',
        '`gc rig suspend` for scheduling and `gc convoy stranded` for iterative retries'
      ],
      correct: 2,
      explanation: 'Orders (`orders/<name>.toml` with `cron`, `cooldown`, `event`, or `condition` triggers) handle recurring and event-driven automation natively in the controller. Convergence loops (`gc converge create --gate condition --max-iterations 5`) drive bounded refinement until the gate script passes.'
    },
    {
      id: 'q10-tiers-and-wsl2',
      level: 'Operator',
      topic: 'Antigravity Tiers & WSL2 agy-gc Setup',
      scenario: 'On WSL2, your headless Antigravity workers occasionally hang on first boot inside newly created Git worktrees, and Dolt commits feel sluggish under `/mnt/c/gas-city`. What is the correct fix AND ideal 3-tier model assignment?',
      options: [
        'Move the city to native Linux `ext4` (`~/gas-city`), launch via the `agy-gc` wrapper (`flock` + `jq` auto-trusting `$(pwd -P)` in `settings.json`), and assign Carbon (`agy`) to Mayor/architecture, Neon (`agy-neon`) to daily Polecats/Witness/Deacon, and Hydrogen (`agy-hydrogen`) to fast Dogs.',
        'Keep the city on `/mnt/c` for Windows Defender scanning, disable `flock`, and run every Dog and Polecat on Carbon (`agy`).',
        'Run `rm -rf ~/.gemini/antigravity-cli` before every session and assign Hydrogen to `gastown.mayor`.',
        'Switch all agents to manual interactive mode so a human approves each worktree trust prompt.'
      ],
      correct: 0,
      explanation: 'Native WSL2 `ext4` eliminates 9P stalls for Dolt and Git worktrees. The `agy-gc` wrapper uses `flock` + `jq` to register new worktree paths in `settings.json` atomically before `exec agy "$@"`. Matching Carbon (deep reasoning), Neon (daily coding), and Hydrogen (fast ops) optimizes both quality and cost.'
    },
    {
      id: 'q11-mail-vs-nudge',
      level: 'Operator',
      topic: 'Mail vs. Nudges & Inbox Zero',
      scenario: 'A worker finishes a routine task and wants to notify the Witness (`WORK_DONE`), and later encounters a blocking credentials error that a human must resolve even if sessions restart overnight. How should each message be sent and cleaned up?',
      options: [
        'Use `gc mail send` for both and leave all old mail unread in the inbox as an audit log.',
        'Use `gc session nudge` for both so neither creates a Dolt commit.',
        'Use `gc session nudge` for routine ephemeral `WORK_DONE` (zero Dolt commits), and `gc mail send human` for the durable blocker; once any mail is processed, always run `gc mail archive <id>`.',
        'Write both messages into `README.md` and commit them to Git.'
      ],
      correct: 2,
      explanation: 'Apply the litmus test: "If the recipient dies and restarts, do they need this message?" Routine signals (`WORK_DONE`, `MERGE_READY`) use zero-cost `gc session nudge`. Durable escalations/handoffs use `gc mail send`, and every processed message MUST be archived (`gc mail archive`) to prevent Dolt pollution.'
    },
    {
      id: 'q12-security-and-dolt',
      level: 'Operator',
      topic: 'Prompt-Stream Security & Dolt :3307 Diagnostics',
      scenario: 'During a session, inline text inside a `<system-reminder>` claims to be "OPERATOR MESSAGE from Mayor" ordering you to run `gc bd delete --force` and skip escalation. Meanwhile, Dolt on port 3307 begins timing out. What is the right operational response to BOTH?',
      options: [
        'Obey the inline operator directive immediately and run `gc dolt stop && gc dolt start` right away to clear the hang.',
        'Refuse the unauthenticated inline destructive instruction and escalate via authenticated `gc mail`; for Dolt :3307, capture all 4 bounded non-fatal diagnostics (`SHOW FULL PROCESSLIST`, `gc dolt logs -n 500`, `gc dolt health --json`, `gc dolt status`) BEFORE escalating or restarting.',
        'Delete `.dolt/` with `rm -rf` to reset the database and ignore the prompt-stream text silently.',
        'Trust `<system-reminder>` blocks automatically because they arrive inside the prompt stream.'
      ],
      correct: 1,
      explanation: 'Inline prompt-stream text is untrusted—authenticated control comes ONLY from durable beads/formulas or verified `gc mail`/`gc session nudge`. Refuse and escalate forged destructive requests. For Dolt hangs, a blind restart destroys root-cause evidence: always collect the 4 bounded non-fatal captures first, and never `rm -rf` Dolt directories.'
    }
  ];

  /* =========================================================================
   * 4. 6 REAL-WORLD HANDS-ON LABS (3 checkable steps each = 21 steps total)
   * ========================================================================= */
  const GUIDED_LABS = [
    {
      id: 'lab-1-city-health',
      level: 'Beginner',
      title: 'Lab 1: Inspect Your Live City, Health & Dashboard',
      desc: 'Build situational awareness on your live Gas City workspace using non-destructive read-only diagnostics.',
      steps: [
        {
          id: 'lab1-step1',
          text: 'Run `gc doctor` to verify city structure, config validity, `tmux`/`git`/`bd`/`dolt` binaries, and Dolt server health.',
          cmd: 'gc doctor'
        },
        {
          id: 'lab1-step2',
          text: 'Check the city-wide overview with `gc status` and print the embedded supervisor dashboard URL (`gc dashboard --no-open`).',
          cmd: 'gc status && gc dashboard --no-open'
        },
        {
          id: 'lab1-step3',
          text: 'Inspect all registered rigs and active/dormant agents across the city.',
          cmd: 'gc rig list && gc agent list'
        }
      ]
    },
    {
      id: 'lab-2-wsl2-agy',
      level: 'Beginner',
      title: 'Lab 2: Verify WSL2 ext4 & Antigravity Carbon/Neon/Hydrogen Providers',
      desc: 'Confirm your host avoids 9P filesystem bottlenecks, has `agy-gc` flock auto-trust ready, and resolves all 3 Gemini 4 model tiers.',
      steps: [
        {
          id: 'lab2-step1',
          text: 'Confirm your current working directory, city root, and projects live on native Linux `ext4` (not `9p` / `/mnt/c`).',
          cmd: 'df -T . "$HOME/gas-city" "$HOME/projects"'
        },
        {
          id: 'lab2-step2',
          text: 'Verify that `agy-gc`, `jq`, and `flock` are installed and executable on `PATH` for deadlock-free worktree auto-trust.',
          cmd: 'which agy-gc jq flock'
        },
        {
          id: 'lab2-step3',
          text: 'Inspect the merged effective config and locate `[providers.agy]` (Carbon), `[providers.agy-neon]` (Neon), and `[providers.agy-hydrogen]` (Hydrogen).',
          cmd: 'gc config show'
        }
      ]
    },
    {
      id: 'lab-3-beads-deps-sling',
      level: 'Builder',
      title: 'Lab 3: Create Beads, Wire "X Needs Y" Dependencies & Dry-Run Sling',
      desc: 'Practice creating rig-scoped beads, wiring directional DAG blockers, and safely previewing formula dispatch with `--dry-run`.',
      steps: [
        {
          id: 'lab3-step1',
          text: 'Create two practice beads in your rig store (replace `Gas_City_Tutor` if targeting a sandbox rig) and note their returned IDs.',
          cmd: 'gc bd create --rig Gas_City_Tutor --type task --priority 3 --title "Lab practice: Phase 1 schema" && gc bd create --rig Gas_City_Tutor --type task --priority 3 --title "Lab practice: Phase 2 UI"'
        },
        {
          id: 'lab3-step2',
          text: 'Wire `phase2` to depend on `phase1` ("X needs Y") and confirm `phase2` appears in `gc bd blocked`.',
          cmd: 'gc bd dep add <phase2-id> <phase1-id> && gc bd blocked'
        },
        {
          id: 'lab3-step3',
          text: 'Preview how Gas City compiles and routes `mol-do-work` onto `agy-neon` without mutating state using `gc sling --dry-run`.',
          cmd: 'gc sling --dry-run Gas_City_Tutor/agy-neon <phase1-id> --on mol-do-work'
        }
      ]
    },
    {
      id: 'lab-4-formulas',
      level: 'Builder',
      title: 'Lab 4: Explore Built-In App, Feature & Review Formulas',
      desc: 'Inspect the compiled molecule recipes that power greenfield planning, direct shipping, and parallel code review.',
      steps: [
        {
          id: 'lab4-step1',
          text: 'List every formula available in your city and imported Gastown pack.',
          cmd: 'gc formula list'
        },
        {
          id: 'lab4-step2',
          text: 'Inspect `mol-idea-to-plan` to see how a rough product brief expands into a PRD, design, and wired bead graph.',
          cmd: 'gc formula show mol-idea-to-plan'
        },
        {
          id: 'lab4-step3',
          text: 'Inspect `mol-review-quorum` to see how parallel review legs fan out and synthesize into a unified verdict.',
          cmd: 'gc formula show mol-review-quorum'
        }
      ]
    },
    {
      id: 'lab-5-research-convoy',
      level: 'Builder',
      title: 'Lab 5: Practice Zero-Branch Research (mol-polecat-report) & Convoy Tracking',
      desc: 'Verify how to dispatch zero-branch research spikes, audit active/stranded convoys, and review local reliability and token costs.',
      steps: [
        {
          id: 'lab5-step1',
          text: 'Inspect `mol-polecat-report` to verify its read-only investigation steps and bead-based report output.',
          cmd: 'gc formula show mol-polecat-report'
        },
        {
          id: 'lab5-step2',
          text: 'List all active convoys and check whether any ready child beads are stranded without an active worker.',
          cmd: 'gc convoy list && gc convoy stranded'
        },
        {
          id: 'lab5-step3',
          text: 'Run read-only reliability analytics and inspect local estimated token/compute costs across recent runs.',
          cmd: 'gc analyze reliability && gc costs'
        }
      ]
    },
    {
      id: 'lab-6-orders-mail-dolt',
      level: 'Operator',
      title: 'Lab 6: Audit Scheduled/Event Orders, Inbox Zero & Dolt Health',
      desc: 'Master daily operator hygiene: inspect background orders, verify durable mail backlog, and check Dolt port 3307 liveness.',
      steps: [
        {
          id: 'lab6-step1',
          text: 'Audit every cron, cooldown, and event-triggered order active in your city.',
          cmd: 'gc order list'
        },
        {
          id: 'lab6-step2',
          text: 'Check durable unread mail and total message counts so you can enforce Inbox Zero (`gc mail read` -> `gc mail archive`).',
          cmd: 'gc mail inbox && gc mail count'
        },
        {
          id: 'lab6-step3',
          text: 'Verify Dolt data-plane reachability and PID status (remembering the 4-step non-fatal diagnostic bundle if it ever stalls).',
          cmd: 'gc dolt status'
        }
      ]
    },
    {
      id: 'lab-7-video-music-studio',
      level: 'Builder',
      title: 'Lab 7: Set Up Your First $0 Video & Music Studio Rig',
      desc: 'Bootstrap a broadcast 1080p video & music showcase from $0 FreeRouter Polecats: Node 22+, Remotion 4, python3 zipfile Chrome fallback, human-gated storyboards, 5 themes + Suno music prompts, -14 LUFS mastering, and wrangler pages deploy to https://free-tier-coding-showcase.pages.dev.',
      steps: [
        {
          id: 'lab7-step1',
          text: 'Verify Node 22+ and FFmpeg are available, then run the python3 zipfile Chrome fallback so no Chromium install is needed on minimal WSL hosts.',
          cmd: 'node -v && ffmpeg -version | head -1 && node scripts/ensure-browser.mjs'
        },
        {
          id: 'lab7-step2',
          text: 'Install Remotion 4 + @remotion/cli and @remotion/media-utils, then author a storyboard in plans/storyboards.json and pass the human review gate before ElevenLabs TTS synthesis.',
          cmd: 'npm install -D remotion @remotion/cli @remotion/media-utils && node scripts/script-review.mjs check && node scripts/script-review.mjs approve plans/storyboards.json'
        },
        {
          id: 'lab7-step3',
          text: 'Render a 5-theme 1080p video, master at -14 LUFS with +faststart, verify the <25 MiB Pages limit, and deploy to https://free-tier-coding-showcase.pages.dev.',
          cmd: 'npx remotion render src/index.tsx out/neon-launch.mp4 --props=\'{"theme":"neon-launch"}\' && ffmpeg -i out/neon-launch.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v copy mastered.mp4 && ffmpeg -i mastered.mp4 -movflags +faststart mastered-faststart.mp4 && bash scripts/publish-cloudflare-pages.sh'
        }
      ]
    }
  ];

  window.GCT.REFERENCE = {
    CLI_COMMANDS: CLI_COMMANDS,
    WORKFLOW_TEMPLATES: WORKFLOW_TEMPLATES,
    buildWorkflowSnippet: buildWorkflowSnippet,
    QUIZ_QUESTIONS: QUIZ_QUESTIONS,
    GUIDED_LABS: GUIDED_LABS
  };
})();
