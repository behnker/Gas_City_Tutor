(function () {
  'use strict';

  window.GCT = window.GCT || {};

  function getUtils() {
    if (window.GCT && window.GCT.utils) {
      return window.GCT.utils;
    }
    function fallbackEscape(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
    return {
      escapeHtml: fallbackEscape,
      formatInlineCode: function (str) {
        return fallbackEscape(str).replace(/`([^`]+)`/g, '<code>$1</code>');
      }
    };
  }

  function sanitizeShellArg(value, fallback) {
    const clean = String(value == null ? '' : value)
      .replace(/[\r\n]+/g, ' ')
      .trim();
    return clean || fallback;
  }

  function sanitizeRigName(value) {
    const clean = String(value == null ? '' : value)
      .trim()
      .replace(/[^A-Za-z0-9._-]/g, '-');
    return clean || 'my-awesome-app';
  }

  function escapeDoubleQuotes(str) {
    return String(str).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  }

  const MISSIONS = [
    {
      id: 'build-app',
      num: '01',
      title: 'Build an Awesome Application from Scratch',
      shortTitle: 'Build an App',
      tagline: 'Raw idea -> PRD & design gate -> Dependency DAG -> Parallel convoy -> Verified merge',
      defaultGoal: 'Build a full-stack task tracker with REST API, auth, and smoke tests',
      tags: ['mol-idea-to-plan', 'gc bd dep', 'gc convoy', 'gc sling'],
      whyItWorks:
        'Separating discovery (`mol-idea-to-plan`), explicit dependency modeling (`X needs Y` via `gc bd dep add`), and parallel pool execution (`gc convoy` + `gc sling`) prevents agents from coding against ambiguous specs or racing unfinished prerequisites. Every bead carries durable state in Dolt, so crashes or restarts resume cleanly without losing architecture context.',
      bestPractices: [
        'Run `mol-idea-to-plan` first so Mayor coordinates parallel architecture/security review legs and pauses at a human approval gate before spawning code.',
        'Model prerequisites strictly as "X needs Y" (`gc bd dep add <phase2> <phase1>`) and verify readiness with `gc bd blocked` before slinging.',
        'Group all epic children into a single `gc convoy create` so progress, landing, and completion signals roll up automatically.',
        'Match the execution formula to your Git topology: `mol-polecat-work` + Refinery when pushing to GitHub/origin, or `mol-do-work` on `<rig>/agy-neon` for local-only repos without a remote.'
      ],
      pitfalls: [
        'Dispatching `mol-polecat-work` against a brand-new local repo with no `origin` remote — polecats will stall on `git push origin`.',
        'Passing `--assignee` when slinging to a pool (`<rig>/gastown.polecat` or `<rig>/agy-neon`) — this hides demand from `scale_check` so zero workers spawn.',
        'Inverting `gc bd dep add` order so foundation tasks wait on UI tasks instead of UI tasks waiting on foundation tasks.',
        'Skipping a final smoke-test verification bead at the tail of the DAG that depends on all parallel feature beads.'
      ]
    },
    {
      id: 'ship-feature',
      num: '02',
      title: 'Ship a Feature, Bugfix, or Refactor',
      shortTitle: 'Ship a Feature',
      tagline: 'Fix directly (<5m) vs dispatch liberally -> Right formula -> Quorum review & test-gate',
      defaultGoal: 'Add dark-mode toggle with keyboard shortcut and regression tests',
      tags: ['mol-do-work', 'mol-polecat-work', 'mol-review-quorum', 'gc converge'],
      whyItWorks:
        'Applying Mayor\'s "<5 minute direct fix vs dispatch liberally" heuristic keeps trivial edits instantaneous while offloading non-trivial changes to isolated worker pools with the exact formula matching your Git workflow. Adding `mol-review-quorum` and `gc converge create` turns subjective polish into a bounded, test-gated refinement loop.',
      bestPractices: [
        'Apply the Mayor rule: if a typo or 1-line fix takes <5 minutes, fix it directly; for any multi-file feature, bugfix, or refactor, file a rig bead and dispatch.',
        'Pick the right formula: `mol-do-work` (local repo direct commit), `mol-polecat-commit` (worktree direct push), `mol-polecat-work` (isolated feature branch -> Refinery merge), or `mol-scoped-work` (v2 graph-first worktree).',
        'Run `mol-review-quorum` on high-risk refactors to fan out parallel security, correctness, and maintainability review lanes before merging.',
        'Use `gc converge create` with an explicit test-gate command and `--max-iterations` cap for stubborn bugs or iterative perf tuning so loops never run unbounded.'
      ],
      pitfalls: [
        'Letting a `mol-polecat-work` worker close the work bead (`gc bd close`) before Refinery rebases, verifies, and merges the feature branch.',
        'Running an unbounded retry loop without `gc converge` iteration limits or a deterministic test gate.',
        'Filing project bug beads in the HQ city store instead of `--rig <rig>` where the codebase and worker pools live.',
        'Leaving dirty runtime metadata (`.beads/`, `.gc/`) staged alongside feature commits.'
      ]
    },
    {
      id: 'deep-research',
      num: '03',
      title: 'Run Deep Research, Codebase Audit, or Architecture Spike',
      shortTitle: 'Deep Research',
      tagline: 'Report-only polecats (zero branches/PRs) -> Parallel fan-out -> Carbon ADR synthesis -> Telemetry',
      defaultGoal: 'Audit authentication flows, database bottlenecks, and propose an ADR',
      tags: ['mol-polecat-report', 'Zero-Branch', 'Carbon Synthesis', 'gc analyze'],
      whyItWorks:
        '`mol-polecat-report` strips away branch creation, commits, and PR noise so parallel researchers write structured findings straight into bead notes. Fanning out focused investigation beads on Neon/Hydrogen and synthesizing them into a single ADR with Carbon (`agy`) maximizes breadth without paying flagship token costs on every grep.',
      bestPractices: [
        'Always use `mol-polecat-report` for read-only audits, spikes, and literature reviews — workers produce zero git branches, zero pushes, and zero PR clutter.',
        'Split broad audits into orthogonal investigation beads (e.g., Auth/Security, Data/Perf, API Surface) and fan them out in parallel across Neon or Hydrogen workers.',
        'Create a downstream synthesis bead (`gc bd dep add <adr-bead> <probe-bead>`) routed to Carbon (`agy`) to reconcile findings into an ADR or design doc.',
        'Inspect execution telemetry afterwards with `gc analyze`, `gc events`, and `gc costs` to measure token spend and wall-clock efficiency per lane.'
      ],
      pitfalls: [
        'Using `mol-polecat-work` for a research spike — creates throwaway branches and confuses Refinery with empty or doc-only merge requests.',
        'Running one monolithic audit prompt in a single context window instead of fanning out parallel probe beads (triggers context exhaustion mid-audit).',
        'Forgetting to attach the synthesis bead with `gc bd dep add` so Carbon starts writing the ADR before parallel probes finish.',
        'Ignoring `gc costs` and running every grep-heavy exploration lane on Carbon when Neon or Hydrogen yields the same facts faster.'
      ]
    },
    {
      id: 'automate-tasks',
      num: '04',
      title: 'Automate Recurring Chores & Event-Driven Pipelines',
      shortTitle: 'Automate Tasks',
      tagline: 'Cron/cooldown/event gc orders -> Deterministic agent-scripts -> Chat bindings -> Reusable packs',
      defaultGoal: 'Nightly dependency audit, bead.closed changelog sync, and Slack alert bridge',
      tags: ['gc order', 'gc agent-script', 'gc extmsg', 'pack.toml'],
      whyItWorks:
        'Gas City orders (`gc order`) turn cron schedules, cooldown windows, and lifecycle events (`bead.created`, `bead.updated`, `bead.closed`) into declarative automation. Pairing deterministic `gc agent-script` checks with `gc extmsg` chat bindings and `pack.toml` packaging lets teams share battle-tested ops pipelines without burning LLM tokens on trivial checks.',
      bestPractices: [
        'Start deterministic: use `gc agent-script` or exec-backed `gc order` gates for linting, health probes, and triage before invoking an LLM formula.',
        'Combine schedule triggers (`cron` / `cooldown`) with event triggers (`bead.created`, `bead.updated`, `bead.closed`) in `orders/<name>/order.toml` and verify via `gc order check`.',
        'Bind Slack/Discord/chat channels with `gc extmsg` so operators get push notifications and can route work without raw shell access.',
        'Package recurring team orders, formulas, and role defaults into a versioned `pack.toml`, validate with `gc lint`, and share across cities via `gc pack` / `gc import`.',
        'Use `gc rig suspend <rig>` during maintenance windows and `gc rig resume <rig>` to wake it — never `gc rig stop`.'
      ],
      pitfalls: [
        'Running `gc rig stop <rig>` to pause scheduled automation — the daemon reconciles desired state and restarts the rig immediately; use `gc rig suspend` instead.',
        'Writing an LLM prompt to run a simple shell check every 5 minutes instead of a zero-token `gc agent-script` or exec order.',
        'Deploying a custom `pack.toml` without running `gc lint` and `gc order check` first, causing silent trigger mismatches.',
        'Forgetting cooldown intervals on event-triggered orders (`bead.updated`), creating feedback loops when the order itself updates a bead.'
      ]
    },
    {
      id: 'free-token-stack',
      num: '05',
      title: 'Maximize Free Tokens (gc-free-router 10-Vendor Waterfall)',
      shortTitle: 'Free-Token Stack',
      tagline: 'gc import add gc-free-router -> save-cloudflare-key (gas-city-gw) -> gc freerouter add-key -> freerouter-coding / freerouter-patrol -> gc freerouter status',
      defaultGoal: 'Route Dogs, Patrols & Polecats onto the 10-provider $0 gc-free-router waterfall while reserving Carbon for Mayor & Refinery',
      tags: ['gc-free-router', '10 Free Providers', '9,500-Neuron Cap', 'gas-city-gw', 'freerouter-coding'],
      whyItWorks:
        'Importing the standalone `gc-free-router` PackV2 (`gc import add https://github.com/behnker/gc-free-router --name freerouter`) launches a zero-dependency local OpenAI-compatible waterfall proxy (`http://127.0.0.1:4010/v1`) spanning 10 `$0` LLM providers—with keyless OVHcloud EU active out-of-the-box, 1-hour edge caching via Cloudflare Authenticated AI Gateway (`gas-city-gw`), a hard local 9,500-Neuron/day cutoff against the Workers Paid billing trap, and smart capability rings (`gc-free-coding`, `gc-free-patrol`, `gc-free-private`) that preserve Carbon (`agy`) strictly for `gastown.mayor` and `gastown.refinery`.',
      bestPractices: [
        'Import `https://github.com/behnker/gc-free-router` (`--name freerouter`) and run `save-cloudflare-key` with 1 Custom API Token (`Workers Scripts: Edit`, `Workers AI: Edit`, `AI Gateway: Edit + Run`) to auto-provision `gas-city-gw` with `cf-aig-authorization` 2-header separation.',
        'Save upstream free API keys via hidden terminal input (`gc freerouter add-key groq`, `gemini`, `nvidia`, `kilo`, `zai`, `opencode`, `tokenrouter`, `blockrun`) into `0600 ~/.config/kilo/.env`, verify with `gc freerouter doctor --probe`, and start `gc freerouter serve --daemon`.',
        'Bind `bd.dog`, `gastown.dog`, and `gastown.witness` to `freerouter-patrol` (`gc-free-patrol`) and rig Polecats to `freerouter-coding` (`gc-free-coding`, or `freerouter-private` on confidential repos), keeping `gastown.mayor` and `gastown.refinery` pinned to Carbon (`agy`).',
        'Monitor live cooldowns, token counts, and the 9,500 / 10,000 Cloudflare Neuron watermark with `gc freerouter status`, and pair with `[beads.policies.order_tracking] delete_after_close = "1h"` + `gc rig suspend <rig>` when idle.'
      ],
      pitfalls: [
        'Assuming Cloudflare Workers Paid ($5/mo) hard-stops at 10,000 Neurons/day — it silently bills `$0.011/1k Neurons` past 10k unless `gc-free-router` enforces the 9,500-Neuron local watermark.',
        'Passing your Cloudflare AI Gateway token in `Authorization: Bearer` instead of `cf-aig-authorization: Bearer` — overwriting the upstream Groq/NVIDIA/Gemini API key causes 401 failures.',
        'Routing proprietary/private repositories onto `oss-only` free tiers (Google AI Studio unpaid, Z.AI, Kilo `:free`, OpenCode, TokenRouter, BlockRun) instead of `gc-free-private` (Cloudflare, Groq, NVIDIA, OVHcloud EU).',
        'Downgrading `gastown.mayor` or `gastown.refinery` to small patrol models — multi-rig planning and rebase conflict resolution belong on Carbon (`agy`).'
      ]
    },
    {
      id: 'multi-repo-governance',
      num: '06',
      title: 'Scale to Multiple GitHub Repos with Zero-Prompt Auto-Governance',
      shortTitle: 'Multi-Repo Governance',
      tagline: 'gc import add tutor -> gc tutor govern --enable -> gc tutor onboard-rig -> [prefix] Mayor -> gc tutor auto-park --apply',
      defaultGoal: 'Onboard multiple private & OSS GitHub repos under one Mayor with automatic git/secret guards and 0-idle-burn auto-parking',
      tags: ['gc tutor govern', 'gc tutor onboard-rig', 'gc tutor auto-park', '2+1 Terminals', '[prefix] Routing'],
      whyItWorks:
        'Importing `Gas_City_Tutor` v3.0 (`gc import add https://github.com/behnker/Gas_City_Tutor --name tutor`) and running `gc tutor govern --enable` encodes multi-repo hygiene straight into `city.toml`, `template-fragments/rig-governance.template.md`, and per-rig Git hooks. A single Carbon Mayor decomposes `[prefix]` prompts into isolated rig-scoped beads without cross-repo context bloat, `gc tutor onboard-rig` attaches repos `--start-suspended` with `.git/info/exclude` + pre-commit API-key guards + privacy-matched capability rings, and `gc tutor auto-park --apply` suspends idle rigs so dormant projects burn zero tokens.',
      bestPractices: [
        'Run `gc tutor govern --enable && gc reload --soft` once per city to install `rig-governance` in `[agent_defaults] append_fragments`, cap `order:*` wisp TTL at `1h`, enable `[maintenance.dolt]`, and backfill git/secret guards across all existing rigs.',
        'Operate from the 2+1 Terminal Pattern: 1 Mayor terminal (`gc session attach gastown.mayor`), 1 plain shell for hidden-input secret entry (`gc freerouter add-key`, `wrangler`, `git push`), and at most 1 optional single-repo deep-focus session.',
        'Onboard every new repo via `gc tutor onboard-rig <path-or-git-url> [--private|--public]` so `--start-suspended`, unique `--prefix`, `.git/info/exclude`, `.git/hooks/pre-commit` (`gsk_`, `cfut_`, `sk-or-`, `nvapi-`, `AIzaSy`), and `freerouter-private` vs `freerouter-coding` bindings happen automatically.',
        'Prefix multi-repo Mayor requests (`[gct] ...` / `[gfr] ...`) and run `gc tutor auto-park --apply` after convoys close so idle non-HQ rigs return to `SUSPENDED` at 0 patrol tokens.'
      ],
      pitfalls: [
        'Opening 10 separate Mayor terminals across 10 repos or forcing one chat session to edit 5 codebases inline instead of dispatching rig-scoped Polecats.',
        'Running bare `gc rig add` without `--start-suspended` or `.git/info/exclude`, unleashing immediate 30s patrol wisp churn and dirtying `git status` with `.beads/` and `.gc/`.',
        'Pasting raw API keys into agent chats or staging secrets without `.git/hooks/pre-commit` secret scanning.',
        'Leaving 10 inactive rigs unsuspended 24/7 instead of parking idle rigs with `gc tutor auto-park --apply`.'
      ]
    },
    {
      id: 'video-music-studio',
      num: '07',
      title: 'Build a $0 Remotion Video & Music Showcase',
      shortTitle: 'Video & Music Studio',
      tagline: 'Bootstrap Rig -> Human-Gated Script -> Render 1080p -> -14 LUFS Master -> <25 MiB Pages Deploy',
      defaultGoal: 'Build a broadcast 1080p video & music showcase from $0 FreeRouter Polecats and publish to Cloudflare Pages',
      tags: ['Remotion 4', 'FFmpeg', 'Suno Music', 'Auto-Ducking', 'LUFS', 'Faststart', 'Cloudflare Pages', 'Human-in-the-Loop'],
      whyItWorks:
        'Code-as-Video (Remotion 4) lets $0 Polecats author broadcast 1080p videos as React/JSX with no video timeline, a python3 -m zipfile-based headless Chrome fallback runs anywhere with no Chromium installed, and a human-in-the-loop script review gate keeps narration safe before ElevenLabs synthesis. The 5 brand theme templates plus Suno music prompts standardize voice-over and score across launch videos, while -14 LUFS + +faststart mastering and wrangler pages deploy put a <25 MiB showcase online for $0.',
      bestPractices: [
        'Run `node scripts/ensure-browser.mjs` on minimal Ubuntu/WSL hosts (it extracts a headless Chrome binary with `python3 -m zipfile` — no apt install, no GUI) before `npx remotion render`.',
        'Author narration in `plans/storyboards.json` and never call `node scripts/script-review.mjs approve` without a human review — the gate exists so agents cannot self-approve scripts.',
        'Pick one of 5 theme templates (`steampunk-glass`, `executive-minimal`, `neon-launch`, `aurora-zen`, `daylight-editorial`) and its paired Suno 48 kHz true-stereo styling prompt, then render with `@remotion/cli` using `--props=\'{"theme":"<id>"}\'`.',
        'Master at -14 LUFS EBU R128 loudness with +faststart, verify the <25 MiB Cloudflare Pages single-file limit, and publish with `wrangler pages deploy` to https://free-tier-coding-showcase.pages.dev.'
      ],
      pitfalls: [
        'Rendering on a host with no Chromium and no fallback path — `node scripts/ensure-browser.mjs` is the escape hatch, not an apt install.',
        'Auto-approving narration scripts (or skipping `script-review.mjs check`) before ElevenLabs synthesis.',
        'Skipping the -16.5 dB auto-ducking / -14 LUFS loudness normalization, so voiceover drowns out or the video stalls playback on browsers.',
        'Publishing a file over the 25 MiB Cloudflare Pages limit or forgetting +faststart, breaking instant browser playback.'
      ]
    }
  ];

  const MODEL_STRATEGIES = {
    'balanced-neon': {
      id: 'balanced-neon',
      label: 'Balanced Neon (`agy-neon` everywhere)',
      plannerAgent: 'agy-neon',
      plannerLabel: 'Neon (`agy-neon`)',
      plannerTone: 'neon',
      workerAgent: 'agy-neon',
      workerLabel: 'Neon (`agy-neon`)',
      workerTone: 'neon',
      fastAgent: 'agy-neon',
      fastLabel: 'Neon (`agy-neon`)',
      fastTone: 'neon',
      reviewAgent: 'agy-neon',
      reviewLabel: 'Neon (`agy-neon`)',
      reviewTone: 'neon'
    },
    'tiered-carbon-neon-hydrogen': {
      id: 'tiered-carbon-neon-hydrogen',
      label: 'Tiered Carbon / Neon / Hydrogen',
      plannerAgent: 'agy',
      plannerLabel: 'Carbon (`agy`)',
      plannerTone: 'carbon',
      workerAgent: 'agy-neon',
      workerLabel: 'Neon (`agy-neon`)',
      workerTone: 'neon',
      fastAgent: 'agy-hydrogen',
      fastLabel: 'Hydrogen (`agy-hydrogen`)',
      fastTone: 'hydrogen',
      reviewAgent: 'agy',
      reviewLabel: 'Carbon (`agy`)',
      reviewTone: 'carbon'
    },
    'free-waterfall-cf-kilo': {
      id: 'free-waterfall-cf-kilo',
      label: '10-Vendor $0 Waterfall (gc-free-router Coding/Patrol + Carbon Mayor)',
      plannerAgent: 'agy',
      plannerLabel: 'Carbon (`agy`)',
      plannerTone: 'carbon',
      workerAgent: 'freerouter-coding',
      workerLabel: 'FreeRouter Ring A (`freerouter-coding`)',
      workerTone: 'neon',
      fastAgent: 'freerouter-patrol',
      fastLabel: 'FreeRouter Ring B (`freerouter-patrol`)',
      fastTone: 'hydrogen',
      reviewAgent: 'agy',
      reviewLabel: 'Carbon (`agy`)',
      reviewTone: 'carbon'
    }
  };

  function getMissionById(id) {
    return MISSIONS.find(function (m) { return m.id === id; }) || MISSIONS[0];
  }

  function generatePlaybookPlan(rawOptions) {
    const input = typeof rawOptions === 'string' ? { missionId: rawOptions } : (rawOptions || {});
    const mission = getMissionById(input.missionId);
    const rigName = sanitizeRigName(input.rigName || 'my-awesome-app');
    const gitSetup = input.gitSetup === 'local-no-remote' ? 'local-no-remote' : 'github-with-refinery';
    const scaleMode =
      input.scaleMode === 'fast-solo' || input.scaleMode === 'converge-quorum'
        ? input.scaleMode
        : 'parallel-convoy';
    const modelStrategy =
      MODEL_STRATEGIES[input.modelStrategy]
        ? input.modelStrategy
        : 'tiered-carbon-neon-hydrogen';
    const goalSummary = sanitizeShellArg(input.goalSummary, mission.defaultGoal);
    const safeGoal = escapeDoubleQuotes(goalSummary);

    const tiers = MODEL_STRATEGIES[modelStrategy];
    const isLocalGit = gitSetup === 'local-no-remote';
    const execPool = isLocalGit ? rigName + '/' + tiers.workerAgent : rigName + '/gastown.polecat';
    const execFormula = isLocalGit ? 'mol-do-work' : 'mol-polecat-work';

    const options = {
      missionId: mission.id,
      rigName: rigName,
      gitSetup: gitSetup,
      scaleMode: scaleMode,
      modelStrategy: modelStrategy,
      goalSummary: goalSummary
    };

    let steps = [];
    let scriptLines = [];
    let recommendedFormula = execFormula;
    const extraPractices = [];
    const extraPitfalls = [];

    if (isLocalGit) {
      extraPractices.push(
        'Local-only repo mode selected: dispatch `' + rigName + '/' + tiers.workerAgent + '` with `--on mol-do-work` so workers commit cleanly to the local branch without attempting `git push origin`.'
      );
      extraPitfalls.push(
        'Do NOT switch to `mol-polecat-work` until `git remote add origin <url>` is configured — Refinery expects a remote branch.'
      );
    } else {
      extraPractices.push(
        'GitHub/Refinery mode selected: `mol-polecat-work` isolates each bead in a feature branch and hands off to Refinery for rebased, verified merges.'
      );
      extraPitfalls.push(
        'Ensure `gastown.refinery` is awake on `' + rigName + '` and Polecats reassign (never close) work beads after pushing their branch.'
      );
    }

    if (modelStrategy === 'free-waterfall-cf-kilo') {
      extraPractices.push(
        '10-Vendor FreeRouter Waterfall active: `freerouter-patrol` (`gc-free-patrol`, 1h `gas-city-gw` cache + 9,500-Neuron cap + Groq) powers Dogs and fast probes, `freerouter-coding` (`gc-free-coding` across 10 `$0` vendors) executes coding beads, and Carbon (`agy`) is reserved strictly for `gastown.mayor` & `gastown.refinery`.'
      );
    } else if (modelStrategy === 'tiered-carbon-neon-hydrogen') {
      extraPractices.push(
        '3-tier routing active: Carbon (`agy`) owns planning, review, and ADR synthesis; Neon (`agy-neon`) executes coding beads; Hydrogen (`agy-hydrogen`) handles fast probes and ops chores.'
      );
    } else {
      extraPractices.push(
        'Balanced Neon mode active: uniform `agy-neon` routing keeps configuration simple and cost-predictable across all stages.'
      );
    }

    if (mission.id === 'build-app') {
      recommendedFormula = 'mol-idea-to-plan + ' + execFormula;
      steps = [
        {
          num: '01',
          title: 'Idea -> PRD & Architecture Gate',
          role: 'Mayor + Human Gate',
          formula: 'mol-idea-to-plan',
          tier: tiers.plannerLabel,
          tierTone: tiers.plannerTone,
          desc: 'Turn the raw idea into a scoped PRD with parallel review/design legs and pause for human sign-off before coding starts.'
        },
        {
          num: '02',
          title: 'Epic & "X needs Y" Dependency DAG',
          role: 'Mayor / Operator',
          formula: 'gc bd create + dep add',
          tier: tiers.plannerLabel,
          tierTone: tiers.plannerTone,
          desc: 'Decompose into an epic and child beads; wire dependencies ("frontend needs scaffold") and verify readiness with `gc bd blocked`.'
        },
        {
          num: '03',
          title: scaleMode === 'fast-solo' ? 'Sequential Solo Execution' : 'Convoy Tracking & Parallel Fan-Out',
          role: scaleMode === 'fast-solo' ? 'Single Pool Worker' : 'Convoy + Worker Pool',
          formula: scaleMode === 'fast-solo' ? execFormula : 'gc convoy + ' + execFormula,
          tier: tiers.workerLabel,
          tierTone: tiers.workerTone,
          desc: scaleMode === 'fast-solo'
            ? 'Sling ready beads one by one to `' + execPool + '` without `--assignee` so pool scaling stays intact.'
            : 'Track all child beads in a single convoy (`gc convoy create`) and sling ready leaves in parallel to `' + execPool + '`.'
        },
        {
          num: '04',
          title: isLocalGit ? 'Local Commit & Verification' : 'Branch Review & Refinery Merge',
          role: isLocalGit ? 'Pool Worker + Witness' : 'Refinery + Witness',
          formula: scaleMode === 'converge-quorum' ? 'mol-review-quorum + ' + execFormula : (isLocalGit ? 'mol-do-work' : 'mol-polecat-work -> Refinery'),
          tier: scaleMode === 'converge-quorum' ? tiers.reviewLabel : tiers.workerLabel,
          tierTone: scaleMode === 'converge-quorum' ? tiers.reviewTone : tiers.workerTone,
          desc: isLocalGit
            ? 'Workers commit directly to the local repo, record `gc.work_commit`, and pass the tail smoke-verification bead.'
            : 'Polecats push isolated feature branches and hand off to Refinery for rebase, CI verification, and clean merge to `main`.'
        }
      ];
      if (scaleMode === 'converge-quorum') {
        steps.push({
          num: '05',
          title: 'Quorum Review & Converge Test-Gate',
          role: 'Review Quorum + Converge',
          formula: 'mol-review-quorum + gc converge',
          tier: tiers.reviewLabel,
          tierTone: tiers.reviewTone,
          desc: 'Run multi-lane AI review and a bounded test-gate convergence loop before closing the release convoy.'
        });
      }
      steps.push({
        num: String(steps.length + 1).padStart(2, '0'),
        title: 'Post-Deploy Cleanup & Wisp/Dolt Health',
        role: 'Operator / Dogs',
        formula: 'gc rig suspend + Wisp/Dolt GC',
        tier: 'Deterministic CLI',
        tierTone: 'amber',
        desc: 'Suspend idle rig with `gc rig suspend ' + rigName + '`, audit ephemeral wisps via `gc bd sql`, prune expired `order:*` tracking wisps, and run `gc maintenance dolt-gc`.'
      });

      scriptLines = [
        '# =====================================================================',
        '# Mission 01: Build an Awesome Application from Scratch',
        '# Rig: ' + rigName + ' | Git: ' + gitSetup + ' | Mode: ' + scaleMode + ' | Models: ' + modelStrategy,
        '# Goal: ' + goalSummary,
        '# =====================================================================',
        '',
        '# 1. Ensure rig is awake and healthy',
        'gc rig resume ' + rigName + ' && gc status',
        '',
        '# 2. Turn raw idea into a reviewed PRD + human approval gate',
        'IDEA_ID=$(gc bd create --rig ' + rigName + ' --type epic --title "' + safeGoal + '" --json | jq -r .id)',
        'gc sling ' + rigName + '/' + tiers.plannerAgent + ' "$IDEA_ID" --on mol-idea-to-plan',
        '',
        '# 3. Materialize Epic child tasks & wire "X needs Y" dependency DAG',
        'SCAFFOLD_ID=$(gc bd create --rig ' + rigName + ' --parent "$IDEA_ID" --title "Scaffold core architecture & config" --json | jq -r .id)',
        'BACKEND_ID=$(gc bd create --rig ' + rigName + ' --parent "$IDEA_ID" --title "Implement core domain logic & API" --json | jq -r .id)',
        'FRONTEND_ID=$(gc bd create --rig ' + rigName + ' --parent "$IDEA_ID" --title "Build interactive UI & client flows" --json | jq -r .id)',
        'SMOKE_ID=$(gc bd create --rig ' + rigName + ' --parent "$IDEA_ID" --title "Add end-to-end smoke verification & README" --json | jq -r .id)',
        '',
        '# Express dependencies as "X needs Y" (dependent first, prerequisite second)',
        'gc bd dep add "$BACKEND_ID" "$SCAFFOLD_ID"',
        'gc bd dep add "$FRONTEND_ID" "$SCAFFOLD_ID"',
        'gc bd dep add "$SMOKE_ID" "$BACKEND_ID"',
        'gc bd dep add "$SMOKE_ID" "$FRONTEND_ID"',
        '',
        '# Verify the DAG before dispatching (only SCAFFOLD_ID should be ready)',
        'gc bd blocked --rig ' + rigName,
        'gc bd ready --rig ' + rigName,
        '',
        '# 4. Track the entire build in a Convoy and dispatch to pool (NO --assignee!)',
        'CONVOY_ID=$(gc convoy create "' + rigName + ' v1 build" "$SCAFFOLD_ID" "$BACKEND_ID" "$FRONTEND_ID" "$SMOKE_ID" --json | jq -r .id)',
        'gc sling ' + execPool + ' "$SCAFFOLD_ID" --on ' + execFormula
      ];

      if (scaleMode !== 'fast-solo') {
        scriptLines.push(
          '',
          '# Once scaffold closes, fan out independent lanes in parallel:',
          'gc sling ' + execPool + ' "$BACKEND_ID" --on ' + execFormula,
          'gc sling ' + execPool + ' "$FRONTEND_ID" --on ' + execFormula
        );
      }

      if (scaleMode === 'converge-quorum') {
        scriptLines.push(
          '',
          '# 5. Multi-lane AI review quorum + bounded smoke-test convergence loop',
          'gc sling ' + rigName + '/' + tiers.reviewAgent + ' "$SMOKE_ID" --on mol-review-quorum',
          'gc converge create --rig ' + rigName + ' --bead "$SMOKE_ID" --max-iterations 4 --gate "./smoke-test.sh"'
        );
      } else {
        scriptLines.push(
          '',
          '# 5. Dispatch final smoke verification once parallel lanes land',
          'gc sling ' + execPool + ' "$SMOKE_ID" --on ' + execFormula
        );
      }

      scriptLines.push(
        '',
        '# Monitor convoy progress' + (isLocalGit ? ' and verify local commits' : ' as Refinery merges branches'),
        'gc convoy status "$CONVOY_ID"',
        'gc events --since 30m',
        '',
        '# 6. Post-Deploy Cleanup: suspend idle rig + Wisp/Dolt health check',
        'gc rig suspend ' + rigName + '   # Pause idle rig cleanly after deploy (never gc rig stop)',
        'gc bd sql "SELECT status, issue_type, count(*) FROM wisps GROUP BY status, issue_type"',
        'gc order sweep-tracking --confirm',
        'gc maintenance dolt-gc && gc maintenance status',
        'gc dolt status'
      );
    } else if (mission.id === 'ship-feature') {
      const featureFormula = isLocalGit
        ? 'mol-do-work'
        : (scaleMode === 'fast-solo' ? 'mol-polecat-commit' : (scaleMode === 'converge-quorum' ? 'mol-scoped-work' : 'mol-polecat-work'));
      recommendedFormula = featureFormula + (scaleMode === 'converge-quorum' ? ' + mol-review-quorum' : '');

      steps = [
        {
          num: '01',
          title: 'Mayor Triage (<5m Rule)',
          role: 'Mayor / Developer',
          formula: 'Direct Fix vs Dispatch',
          tier: tiers.plannerLabel,
          tierTone: tiers.plannerTone,
          desc: 'If the change takes <5 minutes with trivial blast radius, edit directly. Otherwise file a rig bead (`gc bd create --rig ' + rigName + '`) and dispatch.'
        },
        {
          num: '02',
          title: 'Select Execution Formula',
          role: 'Dispatcher',
          formula: featureFormula,
          tier: tiers.workerLabel,
          tierTone: tiers.workerTone,
          desc: isLocalGit
            ? 'Local repo without remote: route to `' + rigName + '/' + tiers.workerAgent + '` with `mol-do-work` for clean direct commits.'
            : 'Remote repo: choose `mol-polecat-work` (feature branch -> Refinery), `mol-polecat-commit` (worktree push), or `mol-scoped-work` (v2 graph-first worktree).'
        },
        {
          num: '03',
          title: scaleMode === 'converge-quorum' ? 'Multi-Lane AI Review Quorum' : 'Implement, Test & Verify',
          role: scaleMode === 'converge-quorum' ? 'Review Quorum' : 'Pool Worker',
          formula: scaleMode === 'converge-quorum' ? 'mol-review-quorum' : featureFormula,
          tier: scaleMode === 'converge-quorum' ? tiers.reviewLabel : tiers.workerLabel,
          tierTone: scaleMode === 'converge-quorum' ? tiers.reviewTone : tiers.workerTone,
          desc: scaleMode === 'converge-quorum'
            ? 'Fan out security, correctness, and edge-case review lanes via `mol-review-quorum` before merging.'
            : 'Worker claims via `gc hook --claim --drain-ack --json`, implements the task, runs tests, and records typed ADR-0009 outcome metadata.'
        },
        {
          num: '04',
          title: scaleMode === 'converge-quorum' ? 'Bounded Converge Test-Gate' : (isLocalGit ? 'Close Bead & Drain-Ack' : 'Refinery Rebase & Merge'),
          role: scaleMode === 'converge-quorum' ? 'Converge Controller' : (isLocalGit ? 'Pool Worker' : 'Refinery'),
          formula: scaleMode === 'converge-quorum' ? 'gc converge create' : (isLocalGit ? 'gc runtime drain-ack' : 'Refinery Merge Queue'),
          tier: tiers.fastLabel,
          tierTone: tiers.fastTone,
          desc: scaleMode === 'converge-quorum'
            ? 'Iterate automatically until the test-gate passes or `--max-iterations` hits its safety cap, preventing infinite retry loops.'
            : (isLocalGit
              ? 'Commit only task files, close bead with `gc.work_outcome=shipped`, and run `gc runtime drain-ack`.'
              : 'Polecat pushes branch and reassigns to Refinery; Refinery rebases, runs checks, merges to `main`, and closes the bead.')
        },
        {
          num: '05',
          title: 'Post-Deploy Cleanup & Wisp/Dolt Health',
          role: 'Operator / Dogs',
          formula: 'gc rig suspend + Wisp/Dolt GC',
          tier: 'Deterministic CLI',
          tierTone: 'amber',
          desc: 'Suspend idle rig (`gc rig suspend ' + rigName + '`), audit the Dolt `wisps` table, sweep expired `order:*` tracking wisps, and reclaim storage with `gc maintenance dolt-gc`.'
        }
      ];

      scriptLines = [
        '# =====================================================================',
        '# Mission 02: Ship a Feature, Bugfix, or Refactor',
        '# Rig: ' + rigName + ' | Git: ' + gitSetup + ' | Mode: ' + scaleMode + ' | Models: ' + modelStrategy,
        '# Goal: ' + goalSummary,
        '# =====================================================================',
        '',
        '# Mayor Rule: <5m trivial fix -> fix directly; >5m or multi-file -> dispatch liberally!',
        'FEAT_ID=$(gc bd create --rig ' + rigName + ' --type task --title "' + safeGoal + '" --json | jq -r .id)',
        '',
        '# Formula selection reference:',
        '#   mol-do-work        -> Local repo without origin (direct commit)',
        '#   mol-polecat-commit -> Worktree direct push (solo fast path)',
        '#   mol-polecat-work   -> Isolated feature branch -> Refinery merge (team default)',
        '#   mol-scoped-work    -> v2 graph-first worktree execution',
        '',
        '# Dispatch to worker pool (NEVER pass --assignee for pool routes)',
        'gc sling ' + execPool + ' "$FEAT_ID" --on ' + featureFormula
      ];

      if (scaleMode === 'parallel-convoy') {
        scriptLines.push(
          '',
          '# Optional companion test bead tracked together in a convoy:',
          'TEST_ID=$(gc bd create --rig ' + rigName + ' --title "Add regression tests for: ' + safeGoal + '" --json | jq -r .id)',
          'gc bd dep add "$TEST_ID" "$FEAT_ID"',
          'gc convoy create "Feature: ' + safeGoal + '" "$FEAT_ID" "$TEST_ID"',
          'gc bd blocked --rig ' + rigName
        );
      }

      if (scaleMode === 'converge-quorum') {
        scriptLines.push(
          '',
          '# Run multi-lane AI code review quorum before landing',
          'REVIEW_ID=$(gc bd create --rig ' + rigName + ' --title "Quorum review: ' + safeGoal + '" --json | jq -r .id)',
          'gc bd dep add "$REVIEW_ID" "$FEAT_ID"',
          'gc sling ' + rigName + '/' + tiers.reviewAgent + ' "$REVIEW_ID" --on mol-review-quorum',
          '',
          '# Bounded iterative refinement loop gated on automated tests',
          'gc converge create --rig ' + rigName + ' --bead "$FEAT_ID" --max-iterations 5 --gate "npm test || ./smoke-test.sh"',
          'gc converge status'
        );
      }

      scriptLines.push(
        '',
        '# Inspect bead outcome metadata & live stream',
        'gc bd show "$FEAT_ID"',
        'gc session list',
        '',
        '# Post-Deploy Cleanup: suspend idle rig + Wisp/Dolt health check',
        'gc rig suspend ' + rigName + '   # Pause idle rig cleanly after deploy (never gc rig stop)',
        'gc bd sql "SELECT status, issue_type, count(*) FROM wisps GROUP BY status, issue_type"',
        'gc order sweep-tracking --confirm',
        'gc maintenance dolt-gc && gc dolt status'
      );
    } else if (mission.id === 'deep-research') {
      recommendedFormula = 'mol-polecat-report';
      const probePool = rigName + '/' + (scaleMode === 'fast-solo' ? tiers.workerAgent : tiers.fastAgent);

      steps = [
        {
          num: '01',
          title: 'Scope Research Questions',
          role: 'Mayor / Lead',
          formula: 'gc bd create --rig ' + rigName,
          tier: tiers.plannerLabel,
          tierTone: tiers.plannerTone,
          desc: 'Split the audit or spike into orthogonal questions so each probe fits cleanly inside a single fresh context window.'
        },
        {
          num: '02',
          title: 'Zero-Branch Report Fan-Out',
          role: 'Research Polecats',
          formula: 'mol-polecat-report',
          tier: scaleMode === 'fast-solo' ? tiers.workerLabel : tiers.fastLabel,
          tierTone: scaleMode === 'fast-solo' ? tiers.workerTone : tiers.fastTone,
          desc: 'Sling parallel investigation beads with `mol-polecat-report` — findings go straight into bead notes with ZERO git branches, pushes, or PRs.'
        },
        {
          num: '03',
          title: 'Synthesize ADR / Design Doc',
          role: 'Architect (Carbon)',
          formula: 'gc bd dep add + Synthesis',
          tier: tiers.plannerLabel,
          tierTone: tiers.plannerTone,
          desc: 'Gate a synthesis bead on all probe beads (`X needs Y`) so Carbon (`agy`) reads every report note and writes a coherent ADR.'
        },
        {
          num: '04',
          title: 'Audit City Telemetry & Costs',
          role: 'Operator',
          formula: 'gc analyze / events / costs',
          tier: 'Deterministic CLI',
          tierTone: 'amber',
          desc: 'Inspect token spend, cycle time, and event timelines with `gc analyze`, `gc events`, and `gc costs`.'
        }
      ];

      scriptLines = [
        '# =====================================================================',
        '# Mission 03: Run Deep Research, Codebase Audit, or Architecture Spike',
        '# Rig: ' + rigName + ' | Git: ' + gitSetup + ' | Mode: ' + scaleMode + ' | Models: ' + modelStrategy,
        '# Goal: ' + goalSummary,
        '# =====================================================================',
        '',
        '# 1. Create parent research epic & orthogonal probe beads',
        'EPIC_ID=$(gc bd create --rig ' + rigName + ' --type epic --title "Research: ' + safeGoal + '" --json | jq -r .id)',
        'PROBE_ARCH=$(gc bd create --rig ' + rigName + ' --parent "$EPIC_ID" --title "Probe 1: Architecture & coupling map" --json | jq -r .id)',
        'PROBE_PERF=$(gc bd create --rig ' + rigName + ' --parent "$EPIC_ID" --title "Probe 2: Performance & bottlenecks" --json | jq -r .id)',
        'PROBE_SEC=$(gc bd create --rig ' + rigName + ' --parent "$EPIC_ID" --title "Probe 3: Security & failure modes" --json | jq -r .id)',
        'SYNTH_ID=$(gc bd create --rig ' + rigName + ' --parent "$EPIC_ID" --title "Synthesize findings into ADR: ' + safeGoal + '" --json | jq -r .id)',
        '',
        '# 2. Gate synthesis on all research probes ("SYNTH needs PROBE")',
        'gc bd dep add "$SYNTH_ID" "$PROBE_ARCH"',
        'gc bd dep add "$SYNTH_ID" "$PROBE_PERF"',
        'gc bd dep add "$SYNTH_ID" "$PROBE_SEC"',
        'gc convoy create "Research Spike: ' + safeGoal + '" "$PROBE_ARCH" "$PROBE_PERF" "$PROBE_SEC" "$SYNTH_ID"',
        '',
        '# 3. Fan out report-only polecats (ZERO git branches, ZERO pushes, ZERO PRs!)',
        'gc sling ' + probePool + ' "$PROBE_ARCH" --on mol-polecat-report',
        'gc sling ' + probePool + ' "$PROBE_PERF" --on mol-polecat-report',
        'gc sling ' + probePool + ' "$PROBE_SEC" --on mol-polecat-report',
        '',
        '# 4. Once probes close, synthesize findings into an ADR with ' + tiers.plannerAgent,
        'gc sling ' + rigName + '/' + tiers.plannerAgent + ' "$SYNTH_ID" --on ' + (scaleMode === 'converge-quorum' ? 'mol-review-quorum' : 'mol-polecat-report'),
        '',
        '# 5. Read structured findings & inspect city telemetry',
        'gc bd show "$SYNTH_ID"',
        'gc analyze --rig ' + rigName,
        'gc events --since 1h',
        'gc costs --since 24h'
      ];
    } else if (mission.id === 'automate-tasks') {
      // automate-tasks
      recommendedFormula = 'gc order + gc agent-script + pack.toml';
      steps = [
        {
          num: '01',
          title: 'Define Cron, Cooldown & Event Orders',
          role: 'Order Dispatcher',
          formula: 'gc order (order.toml)',
          tier: 'Deterministic',
          tierTone: 'amber',
          desc: 'Trigger exec scripts or formula dispatches on cron schedules, cooldown intervals, or bead events (`bead.created`, `bead.updated`, `bead.closed`).'
        },
        {
          num: '02',
          title: 'Author Deterministic Agent-Scripts',
          role: 'Dogs / Exec Hooks',
          formula: 'gc agent-script',
          tier: tiers.fastLabel,
          tierTone: tiers.fastTone,
          desc: 'Run deterministic shell/verification scripts first so LLMs only wake up when judgment or code changes are actually required.'
        },
        {
          num: '03',
          title: 'Bind External Chat Channels',
          role: 'Chat Bridge',
          formula: 'gc extmsg',
          tier: tiers.workerLabel,
          tierTone: tiers.workerTone,
          desc: 'Connect Slack/Discord/chat rooms via `gc extmsg` to surface alerts, approve human gates, and dispatch work remotely.'
        },
        {
          num: '04',
          title: 'Package Team Conventions in pack.toml',
          role: 'Platform / Pack Author',
          formula: 'gc pack / import / lint',
          tier: tiers.plannerLabel,
          tierTone: tiers.plannerTone,
          desc: 'Bundle orders, formulas, and pool templates into `pack.toml`, verify with `gc lint`, and manage rig sleep via `gc rig suspend` / `resume`.'
        }
      ];

      scriptLines = [
        '# =====================================================================',
        '# Mission 04: Automate Recurring Chores & Event-Driven Pipelines',
        '# Rig: ' + rigName + ' | Git: ' + gitSetup + ' | Mode: ' + scaleMode + ' | Models: ' + modelStrategy,
        '# Goal: ' + goalSummary,
        '# =====================================================================',
        '',
        '# 1. Inspect existing orders & scaffold a cron + event-driven order.toml',
        'gc order list',
        'cat <<\'EOF\' > orders/chore-pipeline/order.toml',
        '[order]',
        'name = "chore-pipeline"',
        'description = "' + safeGoal + '"',
        'rig = "' + rigName + '"',
        '# Choose schedule (cron), cooldown ("30m"), or event trigger:',
        'trigger = "event"',
        'on = ["bead.created", "bead.updated", "bead.closed"]',
        'cooldown = "15m"',
        'formula = "' + execFormula + '"',
        'target = "' + rigName + '/' + tiers.fastAgent + '"',
        'EOF',
        '',
        '# Validate & dry-run the order definition',
        'gc order check',
        'gc order run chore-pipeline',
        '',
        '# 2. Pair with deterministic gc agent-script (zero-token pre-checks)',
        'gc agent-script list',
        'gc agent-script run health-gate --rig ' + rigName,
        '',
        '# 3. Bind external chat notifications/commands via gc extmsg',
        'gc extmsg status',
        'gc extmsg bind --rig ' + rigName + ' --channel ops-alerts',
        '',
        '# 4. Package reusable conventions into pack.toml & lint before sharing',
        'gc pack init --name ' + rigName + '-ops',
        'gc lint',
        'gc import --list',
        '',
        '# 5. Clean rig sleep/wake lifecycle (ALWAYS suspend/resume, NEVER rig stop)',
        'gc rig suspend ' + rigName + '   # Pause automation cleanly for maintenance',
        'gc rig resume ' + rigName + '    # Wake rig & resume order reconciliation'
      ];
    } else if (mission.id === 'free-token-stack') {
      recommendedFormula = 'freerouter-coding + freerouter-patrol + Carbon Mayor';
      steps = [
        {
          num: '01',
          title: 'Import gc-free-router PackV2',
          role: 'Pack Installer',
          formula: 'gc import add --name freerouter',
          tier: 'Keyless OVH EU Ready',
          tierTone: 'neon',
          desc: 'Import `https://github.com/behnker/gc-free-router` (`schema = 2`). Anonymous keyless OVHcloud EU fallback works immediately with zero signup.'
        },
        {
          num: '02',
          title: 'Provision Cloudflare gas-city-gw (1 Token)',
          role: 'Edge Cache & Cap',
          formula: 'save-cloudflare-key',
          tier: '9,500 / 10k Neurons',
          tierTone: 'hydrogen',
          desc: 'One Custom API Token (3 permissions) provisions Authenticated AI Gateway `gas-city-gw` (1h cache, `cf-aig-authorization` split, 9,500-Neuron hard cutoff).'
        },
        {
          num: '03',
          title: 'Add 10-Vendor Keys & Start :4010/v1 Proxy',
          role: 'Secret Store & Daemon',
          formula: 'gc freerouter add-key + serve',
          tier: '0600 ~/.config/kilo/.env',
          tierTone: 'amber',
          desc: 'Save free keys (`groq`, `gemini`, `nvidia`, `kilo`, `zai`, `opencode`, `tokenrouter`, `blockrun`), run `gc freerouter doctor --probe`, and start `gc freerouter serve --daemon`.'
        },
        {
          num: '04',
          title: 'Bind freerouter-coding & freerouter-patrol in city.toml',
          role: 'Capability Rings',
          formula: '[[patches.agent]] + gc reload',
          tier: 'Carbon (`agy`) + $0 Rings',
          tierTone: 'carbon',
          desc: 'Route Dogs & Witness to `freerouter-patrol`, `' + rigName + '` Polecats to `freerouter-coding` (or `freerouter-private`), and pin Mayor & Refinery to Carbon (`agy`).'
        },
        {
          num: '05',
          title: 'Live Watermark Dashboard & Wisp Hygiene',
          role: 'Operator / Dogs',
          formula: 'gc freerouter status + dolt-gc',
          tier: 'Guaranteed $0.00',
          tierTone: 'hydrogen',
          desc: 'Inspect all 10 providers, 429 cooldowns, and the 9,500-Neuron watermark via `gc freerouter status`, suspend idle rigs (`gc rig suspend ' + rigName + '`), and prune wisps.'
        }
      ];

      scriptLines = [
        '# =====================================================================',
        '# Mission 05: 10-Vendor $0 Token Waterfall (gc-free-router PackV2)',
        '# Rig: ' + rigName + ' | Git: ' + gitSetup + ' | Mode: ' + scaleMode + ' | Models: ' + modelStrategy,
        '# Goal: ' + goalSummary,
        '# =====================================================================',
        '',
        '# 1. Import standalone gc-free-router PackV2 (OVHcloud EU keyless "" active immediately!)',
        'gc import add https://github.com/behnker/gc-free-router --name freerouter',
        '',
        '# 2. Provision Cloudflare Authenticated AI Gateway (gas-city-gw · 1h edge cache)',
        '#    1 Custom API Token w/ 3 permissions: Workers Scripts: Edit, Workers AI: Edit, AI Gateway: Edit + Run',
        '#    Separates cf-aig-authorization (Gateway) from Authorization (Upstream) + enforces 9,500-Neuron cap',
        'save-cloudflare-key',
        '',
        '# 3. Save free-tier provider keys into 0600 ~/.config/kilo/.env (hidden terminal input)',
        'gc freerouter add-key groq',
        'gc freerouter add-key gemini',
        'gc freerouter add-key nvidia',
        'gc freerouter add-key kilo',
        '# Optional extra $0 waterfall depth: zai (concurrency=1), opencode, tokenrouter, blockrun (x402=OFF)',
        '',
        '# 4. Verify $0-only policy guardrails, list allowlisted models & start :4010/v1 proxy daemon',
        'gc freerouter doctor --probe',
        'gc freerouter models --ring coding',
        'gc freerouter test',
        'gc freerouter serve --daemon',
        '',
        '# 5. Wire ~/.config/kilo/kilo.json -> local gc-free-router OpenAI-compatible proxy',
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
        '# 6. Add freerouter-coding & freerouter-patrol providers + role patches into ~/gas-city/city.toml',
        'cat <<\'EOF\' >> ~/gas-city/city.toml',
        '',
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
        '[providers.freerouter-private]',
        'display_name = "gc-free-router Private-Safe Ring (CF / Groq / NVIDIA / OVH EU)"',
        'command = "kilo"',
        'args = ["run", "--auto", "-m", "freerouter/gc-free-private"]',
        'prompt_mode = "arg"',
        'process_names = ["kilo"]',
        '',
        '[[patches.agent]]',
        'name = "gastown.mayor"',
        'provider = "agy"                  # Carbon reserved for orchestration & mol-idea-to-plan',
        '',
        '[[patches.agent]]',
        'dir = "' + rigName + '"',
        'name = "gastown.refinery"',
        'provider = "agy"                  # Carbon reserved for rebase & merge conflict resolution',
        '',
        '[[patches.agent]]',
        'name = "bd.dog"',
        'provider = "freerouter-patrol"    # Ring B: gas-city-gw 1h cache + 9,500-Neuron cap + Groq',
        '',
        '[[patches.agent]]',
        'name = "gastown.dog"',
        'provider = "freerouter-patrol"    # Ring B: $0 city hygiene sweeps',
        '',
        '[[patches.agent]]',
        'dir = "' + rigName + '"',
        'name = "gastown.witness"',
        'provider = "freerouter-patrol"    # Ring B: $0 30s lease patrols',
        '',
        '[[patches.agent]]',
        'dir = "' + rigName + '"',
        'name = "gastown.polecat"',
        'provider = "freerouter-coding"    # Swap to "freerouter-private" for proprietary code!',
        'EOF',
        '',
        '# Hot-reload city config & inspect live 10-provider waterfall + 9,500-Neuron watermark',
        'gc reload --soft && gc config show',
        'gc freerouter status',
        'gc costs',
        '',
        '# 7. Post-Deploy Cleanup: suspend idle rig + Wisp/Dolt compaction',
        'gc rig suspend ' + rigName + '   # Suspend idle rig cleanly when batch work completes',
        'gc bd sql "SELECT status, issue_type, count(*) FROM wisps GROUP BY status, issue_type"',
        'gc order sweep-tracking --confirm',
        'gc maintenance dolt-gc && gc maintenance status'
      ];
    } else if (mission.id === 'multi-repo-governance') {
      recommendedFormula = 'gc tutor govern + onboard-rig + ' + execFormula + ' + auto-park';
      const privacyFlag = modelStrategy === 'free-waterfall-cf-kilo' ? '--public' : '--private';
      const ringChoice = privacyFlag === '--private' ? 'freerouter-private' : 'freerouter-coding';

      steps = [
        {
          num: '01',
          title: 'Import tutor PackV2 & Enable 4-Point Governance',
          role: 'City Governance',
          formula: 'gc tutor govern --enable',
          tier: 'Zero-Prompt Policy',
          tierTone: 'hydrogen',
          desc: 'Installs `template-fragments/rig-governance.template.md` (`append_fragments`), `delete_after_close = "1h"`, `[maintenance.dolt]`, and backfills git/secret guards on all existing rigs.'
        },
        {
          num: '02',
          title: 'Governed Rig Onboarding (--start-suspended)',
          role: 'Pack Command',
          formula: 'gc tutor onboard-rig',
          tier: privacyFlag === '--private' ? 'freerouter-private' : 'freerouter-coding',
          tierTone: privacyFlag === '--private' ? 'amber' : 'neon',
          desc: 'Clones/inits `~/projects/' + rigName + '`, derives a unique `--prefix`, writes `.git/info/exclude` + executable `pre-commit` API-key guard, and binds `' + ringChoice + '`.'
        },
        {
          num: '03',
          title: '2+1 Terminals & [prefix] Mayor Decomposition',
          role: 'gastown.mayor (Carbon)',
          formula: '[prefix] -> gc bd create --rig',
          tier: tiers.plannerLabel,
          tierTone: tiers.plannerTone,
          desc: 'Send multi-repo goals from 1 Mayor terminal using `[prefix]` tags; Mayor splits requests into isolated rig-scoped beads and asks a 1-line check if ambiguous.'
        },
        {
          num: '04',
          title: 'Wake -> Parallel Convoy Dispatch -> Verify',
          role: isLocalGit ? 'Provider Pool' : 'Polecat + Refinery',
          formula: execFormula,
          tier: tiers.workerLabel,
          tierTone: tiers.workerTone,
          desc: 'Wake `' + rigName + '` (`gc rig resume ' + rigName + '`), sling work to `' + execPool + '` without `--assignee`, and land verified commits.'
        },
        {
          num: '05',
          title: 'Zero-Idle-Burn Auto-Park & Doctor Audit',
          role: 'Auto-Park & Doctor',
          formula: 'gc tutor auto-park --apply',
          tier: '0 Idle Tokens',
          tierTone: 'hydrogen',
          desc: 'Inspect with `gc tutor auto-park` and suspend every non-HQ rig with `0` `in_progress` and `0` `ready` beads via `gc tutor auto-park --apply` + `gc doctor`.'
        }
      ];

      scriptLines = [
        '# =====================================================================',
        '# Mission 06: Scale to Multiple GitHub Repos with Zero-Prompt Auto-Governance',
        '# Rig: ' + rigName + ' | Git: ' + gitSetup + ' | Mode: ' + scaleMode + ' | Models: ' + modelStrategy,
        '# Goal: ' + goalSummary,
        '# =====================================================================',
        '',
        '# 1. Import Gas_City_Tutor v3.0 PackV2 & apply the 4-Point City Auto-Governance Tune-Up',
        'gc import add https://github.com/behnker/Gas_City_Tutor --name tutor',
        'gc tutor govern --dry-run',
        'gc tutor govern --enable && gc reload --soft',
        '',
        '# 2. Onboard target repo (--start-suspended + unique --prefix + .git/info/exclude + pre-commit guard)',
        'gc tutor onboard-rig ~/projects/' + rigName + ' --name ' + rigName + ' ' + privacyFlag + ' --dry-run',
        'gc tutor onboard-rig ~/projects/' + rigName + ' --name ' + rigName + ' ' + privacyFlag,
        '',
        '# 3. Wake target rig & dispatch rig-scoped bead (2+1 Terminal Pattern via Mayor or CLI)',
        'gc rig resume ' + rigName,
        'TASK_ID=$(gc bd create --rig ' + rigName + ' --type task --priority 1 --title "' + safeGoal + '" --json | jq -r .id)',
        'gc sling ' + execPool + ' "$TASK_ID" --on ' + execFormula,
        'gc rig status ' + rigName,
        '',
        '# 4. Once convoys/beads complete, auto-park all idle non-HQ rigs (0 patrol token burn!)',
        'gc tutor auto-park --dry-run',
        'gc tutor auto-park --apply',
        'gc tutor govern --status && gc doctor'
      ];
    } else if (mission.id === 'video-music-studio') {
      recommendedFormula = 'remotion + ffmpeg + wrangler pages deploy';
      const themeDefault = 'neon-launch';
      const themeJson = '{"theme":"' + themeDefault + '"}';

      steps = [
        {
          num: '01',
          title: 'Bootstrap Rig (Node 22+ + FFmpeg + Remotion 4)',
          role: 'Rig Bootstrapper',
          formula: 'node scripts/ensure-browser.mjs + npm install',
          tier: tiers.fastLabel,
          tierTone: tiers.fastTone,
          desc: 'Install Node 22+ and FFmpeg, then `npm install -D remotion @remotion/cli @remotion/media-utils`. On minimal Ubuntu/WSL hosts, `node scripts/ensure-browser.mjs` extracts a headless Chrome binary with `python3 -m zipfile` — no apt install, no GUI.'
        },
        {
          num: '02',
          title: 'Human-Gated Script Review',
          role: 'Human Gate + ElevenLabs',
          formula: 'node scripts/script-review.mjs',
          tier: tiers.plannerLabel,
          tierTone: tiers.plannerTone,
          desc: 'Author narration in `plans/storyboards.json`; `node scripts/script-review.mjs check` surfaces issues and a human must `approve` before ElevenLabs TTS synthesis. Agents never self-approve.'
        },
        {
          num: '03',
          title: 'Render 1080p (5 Themes × 4 Modes)',
          role: 'Remotion 4 Renderer',
          formula: '@remotion/cli render',
          tier: tiers.workerLabel,
          tierTone: tiers.workerTone,
          desc: 'Pick one theme template (`steampunk-glass`, `executive-minimal`, `neon-launch`, `aurora-zen`, `daylight-editorial`) and its paired Suno 48 kHz true-stereo styling prompt. Render modes: product/executive briefings (client briefing style), marketing launch films, animated/real-life character music videos (124 BPM frame-anchored choreography), relaxing beat-reactive abstract visualizers with Dial-Up / Dial-Down sliders. Apply -16.5 dB auto-ducking under voiceover, swelling drops.'
        },
        {
          num: '04',
          title: 'Master (-14 LUFS + +faststart)',
          role: 'Audio/Video Master',
          formula: 'ffmpeg loudnorm + faststart',
          tier: tiers.fastLabel,
          tierTone: tiers.fastTone,
          desc: 'Normalize to -14 LUFS EBU R128 loudness with TP=-1.5 and LRA=11, then add +faststart for instant browser playback. Verify the output stays under the 25 MiB Cloudflare Pages single-file limit.'
        },
        {
          num: '05',
          title: 'Deploy to Cloudflare Pages (<25 MiB)',
          role: 'Publishing',
          formula: 'bash scripts/publish-cloudflare-pages.sh + wrangler pages deploy',
          tier: 'Deterministic CLI',
          tierTone: 'amber',
          desc: 'Package and deploy with `wrangler pages deploy` to https://free-tier-coding-showcase.pages.dev — $0 on Cloudflare Pages. Temporarily suspend the rig (`gc rig suspend ' + rigName + '`) afterward and run `gc maintenance dolt-gc`.'
        }
      ];

      scriptLines = [
        '# =====================================================================',
        '# Mission 07: Build a $0 Remotion Video & Music Showcase',
        '# Rig: ' + rigName + ' | Goal: ' + goalSummary,
        '# Models: ' + modelStrategy + ' | 5 Themes · 4 Modes · -14 LUFS + faststart · <25 MiB Pages',
        '# =====================================================================',
        '',
        '# 1. Bootstrap rig: Node 22+ + FFmpeg + Remotion 4',
        'node -v   # requires v22+',
        'ffmpeg -version | head -1',
        'npm install -D remotion @remotion/cli @remotion/media-utils',
        'node scripts/ensure-browser.mjs   # python3 -m zipfile headless Chrome fallback',
        '',
        '# 2. Author & gate the narration script (human approves before TTS)',
        'node scripts/script-review.mjs check',
        'node scripts/script-review.mjs approve plans/storyboards.json   # never auto-approved',
        '',
        '# 3. Render (pick a theme + Suno prompt, e.g. neon-launch)',
        'npx remotion render src/index.tsx out/neon-launch.mp4 --props=\'{"theme":"' + themeDefault + '"}\'',
        '',
        '# 4. Master (-14 LUFS EBU R128 + +faststart) + verify <25 MiB',
        'ffmpeg -i out/neon-launch.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v copy mastered.mp4',
        'ffmpeg -i mastered.mp4 -movflags +faststart mastered-faststart.mp4',
        'ls -lh mastered-faststart.mp4   # must stay under 25 MiB',
        '',
        '# 5. Publish under the 25 MiB Cloudflare Pages limit',
        'bash scripts/publish-cloudflare-pages.sh   # -> https://free-tier-coding-showcase.pages.dev',
        'gc rig suspend ' + rigName + '   # Pause rig after publishing (never gc rig stop)',
        'gc maintenance dolt-gc && gc maintenance status'
      ];
    }

    return {
      mission: mission,
      options: options,
      summary:
        mission.title + ' on rig `' + rigName + '` using `' + recommendedFormula + '` (' +
        (isLocalGit ? 'Local repo, no remote' : 'GitHub + Refinery') + ', ' +
        scaleMode + ', ' + tiers.label + ').',
      recommendedFormula: recommendedFormula,
      steps: steps,
      script: scriptLines.join('\n'),
      bestPractices: mission.bestPractices.concat(extraPractices),
      whyItWorks: mission.whyItWorks,
      pitfalls: mission.pitfalls.concat(extraPitfalls)
    };
  }

  function mountPlaybookWizard(containerEl, appApi) {
    if (!containerEl) return;
    const utils = getUtils();
    const escapeHtml = utils.escapeHtml;
    const formatInlineCode = utils.formatInlineCode;

    const wizardState = {
      missionId: 'build-app',
      rigName: 'my-awesome-app',
      gitSetup: 'github-with-refinery',
      scaleMode: 'parallel-convoy',
      modelStrategy: 'tiered-carbon-neon-hydrogen',
      goalSummary: MISSIONS[0].defaultGoal,
      goalEdited: false
    };

    function renderMissionCards() {
      const wrap = document.getElementById('pb-mission-grid');
      if (!wrap) return;
      wrap.innerHTML = MISSIONS.map(function (m) {
        const isSel = wizardState.missionId === m.id;
        return (
          '<button class="mini-card clickable ' + (isSel ? 'selected' : '') + '" data-mission-id="' + escapeHtml(m.id) + '" type="button" style="text-align:left;color:var(--text-0);width:100%;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">' +
              '<span class="lesson-kicker" style="margin:0;">Mission ' + escapeHtml(m.num) + '</span>' +
              '<span class="tag ' + (isSel ? 'tag-neon' : 'tag-carbon') + '">' + (isSel ? 'Selected' : 'Choose') + '</span>' +
            '</div>' +
            '<h4 style="margin:0 0 6px;font-size:0.96rem;">' + escapeHtml(m.title) + '</h4>' +
            '<p style="margin:0 0 10px;">' + escapeHtml(m.tagline) + '</p>' +
            '<div class="tag-row">' +
              m.tags.map(function (t) { return '<span class="tag">' + escapeHtml(t) + '</span>'; }).join('') +
            '</div>' +
          '</button>'
        );
      }).join('');

      wrap.querySelectorAll('[data-mission-id]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const nextId = btn.getAttribute('data-mission-id');
          if (!nextId) return;
          wizardState.missionId = nextId;
          if (!wizardState.goalEdited) {
            const m = getMissionById(nextId);
            wizardState.goalSummary = m.defaultGoal;
            const goalInput = document.getElementById('pb-goal-summary');
            if (goalInput) goalInput.value = m.defaultGoal;
          }
          renderMissionCards();
          renderPlanOutput();
        });
      });
    }

    function renderPlanOutput() {
      const out = document.getElementById('pb-plan-output');
      if (!out) return;
      const plan = generatePlaybookPlan(wizardState);
      const safeScript = escapeHtml(plan.script);

      const pipelineHtml = plan.steps.map(function (step) {
        const tierClass =
          step.tierTone === 'carbon' ? 'tag-carbon'
            : (step.tierTone === 'hydrogen' ? 'tag-hydrogen'
              : (step.tierTone === 'amber' ? 'tag-amber' : 'tag-neon'));
        return (
          '<div class="pipeline-step">' +
            '<div class="step-num">STEP ' + escapeHtml(step.num) + '</div>' +
            '<h4>' + escapeHtml(step.title) + '</h4>' +
            '<div class="tag-row" style="margin:6px 0 8px;">' +
              '<span class="tag tag-neon">' + escapeHtml(step.role) + '</span>' +
              '<span class="tag tag-amber">' + escapeHtml(step.formula) + '</span>' +
              '<span class="tag ' + tierClass + '">' + formatInlineCode(step.tier) + '</span>' +
            '</div>' +
            '<p>' + formatInlineCode(step.desc) + '</p>' +
          '</div>'
        );
      }).join('');

      out.innerHTML =
        '<div class="card" style="margin-bottom:16px;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px;">' +
            '<div>' +
              '<div class="lesson-kicker">1. Visual Step-by-Step Architecture Pipeline</div>' +
              '<h3 style="margin:0;font-size:1.15rem;">' + escapeHtml(plan.mission.title) + '</h3>' +
            '</div>' +
            '<div class="tag-row" style="margin:0;">' +
              '<span class="tag tag-neon">Rig: ' + escapeHtml(plan.options.rigName) + '</span>' +
              '<span class="tag tag-amber">Formula: ' + escapeHtml(plan.recommendedFormula) + '</span>' +
              '<span class="tag tag-carbon">' + escapeHtml(plan.options.scaleMode) + '</span>' +
            '</div>' +
          '</div>' +
          '<p style="margin:0 0 12px;font-size:0.88rem;color:var(--text-1);">' + formatInlineCode(plan.summary) + '</p>' +
          '<div class="pipeline-flow">' + pipelineHtml + '</div>' +
        '</div>' +

        '<div class="card" style="margin-bottom:16px;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">' +
            '<div>' +
              '<div class="lesson-kicker">2. Tailored Ready-to-Run Annotated Script</div>' +
              '<h3 style="margin:0;font-size:1.08rem;">Copy &amp; Execute <code>gc</code> Pipeline for <code>' + escapeHtml(plan.options.rigName) + '</code></h3>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button class="btn btn-primary btn-sm copy-btn" id="pb-copy-script" data-copy-text="' + safeScript + '" type="button">Copy Full Script</button>' +
              '<button class="btn btn-sm" id="pb-try-terminal" type="button">Try in Terminal Sandbox</button>' +
            '</div>' +
          '</div>' +
          '<pre><code id="pb-script-code">' + safeScript + '</code></pre>' +
        '</div>' +

        '<div class="card">' +
          '<div class="lesson-kicker">3. Mission-Specific Best Practices, Why It Works &amp; Common Pitfalls</div>' +
          '<h3 style="margin:0 0 12px;font-size:1.08rem;">Production Playbook Guardrails</h3>' +
          '<div class="why-box"><strong>Why This Works:</strong> ' + formatInlineCode(plan.whyItWorks) + '</div>' +
          '<div class="grid-2">' +
            '<div class="callout callout-success" style="margin:0;">' +
              '<strong>✓ Best Practices for This Mission</strong>' +
              '<ul class="takeaways-list" style="margin:8px 0 0;">' +
                plan.bestPractices.map(function (b) { return '<li>' + formatInlineCode(b) + '</li>'; }).join('') +
              '</ul>' +
            '</div>' +
            '<div class="callout callout-warn" style="margin:0;">' +
              '<strong><svg class="gc-icon gc-icon--sm" aria-hidden="true"><use href="gcds/icons.svg#gc-warning"></use></svg> Common Pitfalls to Avoid</strong>' +
              '<ul class="takeaways-list" style="margin:8px 0 0;">' +
                plan.pitfalls.map(function (p) { return '<li>' + formatInlineCode(p) + '</li>'; }).join('') +
              '</ul>' +
            '</div>' +
          '</div>' +
        '</div>';

      const tryBtn = document.getElementById('pb-try-terminal');
      if (tryBtn && appApi && typeof appApi.navigateToTab === 'function') {
        tryBtn.addEventListener('click', function () {
          appApi.navigateToTab('terminal');
        });
      }
    }

    containerEl.innerHTML =
      '<div class="card" style="margin-bottom:18px;">' +
        '<div class="lesson-kicker">Interactive Playbook Wizard</div>' +
        '<h2 style="margin:0 0 6px;font-size:1.3rem;">What Do You Want to Accomplish in Gas City?</h2>' +
        '<p style="margin:0 0 14px;color:var(--text-2);font-size:0.9rem;">Pick a real-world mission below, tune your rig topology, scale mode, and model strategy, and generate a visual architecture pipeline plus a ready-to-run annotated <code>gc</code> command script.</p>' +
        '<div class="grid-2" id="pb-mission-grid"></div>' +
        '<div class="builder-controls" style="margin-top:16px;">' +
          '<div class="field">' +
            '<label for="pb-rig-name">Rig Name</label>' +
            '<input class="input" id="pb-rig-name" type="text" value="' + escapeHtml(wizardState.rigName) + '" placeholder="my-awesome-app" />' +
          '</div>' +
          '<div class="field">' +
            '<label for="pb-git-setup">Git Setup</label>' +
            '<select class="select" id="pb-git-setup">' +
              '<option value="github-with-refinery" selected>GitHub / Remote + Refinery (mol-polecat-work)</option>' +
              '<option value="local-no-remote">Local Repo — No Remote (mol-do-work)</option>' +
            '</select>' +
          '</div>' +
          '<div class="field">' +
            '<label for="pb-scale-mode">Scale / Quality Mode</label>' +
            '<select class="select" id="pb-scale-mode">' +
              '<option value="fast-solo">Fast Solo (Single Worker)</option>' +
              '<option value="parallel-convoy" selected>Parallel Convoy (DAG Fan-Out)</option>' +
              '<option value="converge-quorum">Converge + Review Quorum (Test-Gated)</option>' +
            '</select>' +
          '</div>' +
          '<div class="field">' +
            '<label for="pb-model-strategy">Model Strategy</label>' +
            '<select class="select" id="pb-model-strategy">' +
              '<option value="tiered-carbon-neon-hydrogen" selected>Tiered Carbon / Neon / Hydrogen</option>' +
              '<option value="balanced-neon">Balanced Neon (agy-neon Everywhere)</option>' +
              '<option value="free-waterfall-cf-kilo">10-Vendor $0 Waterfall (gc-free-router Coding/Patrol + Carbon Mayor)</option>' +
            '</select>' +
          '</div>' +
          '<div class="field" style="grid-column:1 / -1;">' +
            '<label for="pb-goal-summary">Goal Summary</label>' +
            '<input class="input" id="pb-goal-summary" type="text" value="' + escapeHtml(wizardState.goalSummary) + '" placeholder="Describe what you want to build, ship, audit, or automate..." />' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="pb-plan-output"></div>';

    const rigInput = document.getElementById('pb-rig-name');
    const gitSelect = document.getElementById('pb-git-setup');
    const scaleSelect = document.getElementById('pb-scale-mode');
    const modelSelect = document.getElementById('pb-model-strategy');
    const goalInput = document.getElementById('pb-goal-summary');

    if (rigInput) {
      rigInput.addEventListener('input', function (e) {
        wizardState.rigName = e.target.value;
        renderPlanOutput();
      });
    }
    if (gitSelect) {
      gitSelect.addEventListener('change', function (e) {
        wizardState.gitSetup = e.target.value;
        renderPlanOutput();
      });
    }
    if (scaleSelect) {
      scaleSelect.addEventListener('change', function (e) {
        wizardState.scaleMode = e.target.value;
        renderPlanOutput();
      });
    }
    if (modelSelect) {
      modelSelect.addEventListener('change', function (e) {
        wizardState.modelStrategy = e.target.value;
        renderPlanOutput();
      });
    }
    if (goalInput) {
      goalInput.addEventListener('input', function (e) {
        wizardState.goalSummary = e.target.value;
        wizardState.goalEdited = e.target.value.trim().length > 0;
        renderPlanOutput();
      });
    }

    renderMissionCards();
    renderPlanOutput();
  }

  window.GCT.PLAYBOOKS = {
    MISSIONS: MISSIONS,
    MODEL_STRATEGIES: MODEL_STRATEGIES,
    generatePlaybookPlan: generatePlaybookPlan,
    mountPlaybookWizard: mountPlaybookWizard
  };
})();
