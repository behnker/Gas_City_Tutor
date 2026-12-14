(function () {
  'use strict';

  window.GCT = window.GCT || {};

  function getUtils() {
    return window.GCT.utils || {
      escapeHtml: function (s) {
        return String(s == null ? '' : s)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      },
      formatInlineCode: function (s) { return String(s == null ? '' : s); },
      copyText: function () {},
      showToast: function () {}
    };
  }

  /* =========================================================================
   * 1. STEAM ENGINE LIFECYCLE DATA (3 Modes x 6 Lifecycle Stages)
   * ========================================================================= */
  const LIFECYCLE_MODES = {
    production: {
      id: 'production',
      label: 'Production App/Feature (mol-polecat-work + Refinery)',
      shortLabel: 'Production (mol-polecat-work)',
      formula: 'mol-polecat-work',
      tier: 'Neon / Carbon',
      tagClass: 'tag-neon',
      summary: 'Full isolation: ephemeral Polecat works in a dedicated git worktree + feature branch, then hands off to Witness & Refinery for serialized rebase, verification, and clean merge to main.',
      stages: [
        {
          num: 1,
          shortTitle: 'Human Goal',
          title: '1. Human Goal & Intent Framing',
          summary: 'You express a concrete outcome ("Add OAuthPKCE login and session refresh to wyvern-app") or file an epic bead. Nothing runs in mystery background loops — durable Dolt state starts here.',
          beadMeta: 'id: (drafting intent)\ntype: feature · priority: P1\nstore: rig:wyvern-app (Dolt SQL :3307)\nstatus:about-to-file',
          sessions: 'gastown.mayor     [awake · Carbon]\ngastown.deacon    [patrol · Neon]\nwyvern-app/polecat [0 active · pool idle]',
          gitState: 'repo: ~/projects/wyvern-app\nbranch: main (clean @ 84c19a2)\nworktrees: none active',
          gcCmd: 'gc status\ngc bd create "Add OAuth PKCE login flow" --rig wyvern-app -t feature -p 1'
        },
        {
          num: 2,
          shortTitle: 'Mayor & gc sling',
          title: '2. Mayor Decomposition & gc sling',
          summary: 'Mayor decomposes work (or you dispatch directly) with gc sling onto the polecat pool using --on mol-polecat-work. Gas City compiles the formula molecule, creates an input convoy, and sets gc.routed_to.',
          beadMeta: 'id: wyv-41a (OPEN · P1)\ngc.routed_to: wyvern-app/gastown.polecat\ninput_convoy: wyv-cv9 -> tracks wyv-41a\nmolecule_root: wyv-m82 (mol-polecat-work)',
          sessions: 'gastown.mayor     [dispatched wyv-41a]\nwyvern-app/witness [watching pool demand]\nwyvern-app/polecat [demand=1 · pending spawn]',
          gitState: 'repo: ~/projects/wyvern-app\nbranch: main (untouched)\nrefinery queue: 0 pending branches',
          gcCmd: 'gc sling wyvern-app/gastown.polecat wyv-41a --on mol-polecat-work'
        },
        {
          num: 3,
          shortTitle: 'Reconciler Spawn',
          title: '3. Reconciler scale_check & Session Spawn',
          summary: 'The controller reconciler runs scale_check, detects 1 unclaimed routed wisp for wyvern-app/gastown.polecat, prepares an isolated git worktree, trusts it via agy-gc flock wrapper, and launches a headless worker.',
          beadMeta: 'step_bead: wyv-s19 (OPEN · ready)\ngc.step_ref: mol-polecat-work.implement\ngc.routed_to: wyvern-app/gastown.polecat\nassignee: (unclaimed — waking wisp)',
          sessions: 'polecat-gc-wisp-9k4p [spawning via agy-gc]\n  provider: agy-neon (Gemini 4 Neon)\n  cwd: .gc/worktrees/wyvern-app/polecat-9k4p',
          gitState: 'worktree created: .gc/worktrees/wyvern-app/polecat-9k4p\nbranch: polecat/wyv-41a-oauth-pkce (from main)\nmain working tree: clean & untouched',
          gcCmd: 'gc worktree list\ngc session list --rig wyvern-app'
        },
        {
          num: 4,
          shortTitle: 'gc hook & Execute',
          title: '4. Worker gc hook --claim & Execution',
          summary: 'On startup, the Polecat follows GUPP: runs gc hook --claim --drain-ack --json, claims wyv-s19 & wyv-41a, heartbeats its lease, implements OAuth PKCE in its isolated branch, runs tests, and pushes the branch.',
          beadMeta: 'id: wyv-41a (IN_PROGRESS · P1)\nassignee: gc-wisp-9k4p\nlease: active (heartbeat 12s ago)\nstep: mol-polecat-work.implement [current]',
          sessions: 'polecat-gc-wisp-9k4p [WORKING · Neon]\nwyvern-app/witness   [lease healthy ✓]\nwyvern-app/refinery  [idle · awaiting MR]',
          gitState: 'branch: polecat/wyv-41a-oauth-pkce\ncommits: +1 (feat(auth): add PKCE verifier & refresh)\ntests: npm test (42/42 passing)',
          gcCmd: 'gc hook --claim --drain-ack --json\ngc bd update wyv-41a --claim && gc bd heartbeat wyv-41a'
        },
        {
          num: 5,
          shortTitle: 'Witness & Refinery',
          title: '5. Witness Patrol & Refinery Merge Gate',
          summary: 'Worker signals MERGE_READY via ephemeral nudge. Refinery rebases polecat/wyv-41a-oauth-pkce onto latest main, re-runs full verification gates cleanly without conflicts, and fast-forwards main.',
          beadMeta: 'id: wyv-41a (VERIFYING -> MERGED)\ngc.work_branch: polecat/wyv-41a-oauth-pkce\nrefinery.gate: test + lint PASS\ngc.outcome: pass',
          sessions: 'wyvern-app/refinery  [MERGING wyv-41a -> main]\nwyvern-app/witness   [patrol OK · 0 stuck]\npolecat-gc-wisp-9k4p [completing drain step]',
          gitState: 'refinery worktree: rebased onto main @ 84c19a2\nverification: CI smoke suite PASS\nmain fast-forwarded -> e71b04d',
          gcCmd: 'gc session nudge wyvern-app/gastown.refinery "MERGE_READY wyv-41a"\ngc convoy status wyv-cv9'
        },
        {
          num: 6,
          shortTitle: 'Ledger & drain-ack',
          title: '6. Permanent Capability Ledger & drain-ack',
          summary: 'Target bead wyv-41a closes with ADR-0009 typed metadata (gc.work_outcome=shipped, gc.work_commit=e71b04d). The ephemeral Polecat runs gc runtime drain-ack and exits cleanly — zero zombie processes!',
          beadMeta: 'id: wyv-41a (CLOSED ✓)\ngc.work_outcome: shipped\ngc.work_commit: e71b04d · gc.work_branch: main\nconvoy wyv-cv9: 1/1 complete (auto-closed)',
          sessions: 'polecat-gc-wisp-9k4p [DRAINED & EXITED]\nwyvern-app/refinery  [idle · queue=0]\ngastown.mayor        [ready for next goal]',
          gitState: 'branch: main @ e71b04d (clean)\nfeature worktree: pruned cleanly\nDolt commit: durable audit trail recorded',
          gcCmd: 'gc bd update wyv-41a --set-metadata gc.outcome=pass --set-metadata gc.work_outcome=shipped --set-metadata gc.work_commit=e71b04d --status=closed\ngc runtime drain-ack'
        }
      ]
    },

    prototype: {
      id: 'prototype',
      label: 'Fast Prototype (mol-do-work)',
      shortLabel: 'Fast Prototype (mol-do-work)',
      formula: 'mol-do-work',
      tier: 'Neon',
      tagClass: 'tag-hydrogen',
      summary: 'Lowest ceremony: pool worker executes directly in the rig working tree, runs local verification, commits straight to the current branch, records ADR-0009 commit metadata, and drains.',
      stages: [
        {
          num: 1,
          shortTitle: 'Human Goal',
          title: '1. Human Goal & Rapid Task Creation',
          summary: 'For rapid greenfield iteration or scoped file updates where a merge queue is overkill, you formulate a crisp task with clear file boundaries and verification commands.',
          beadMeta: 'id: (inline or new task bead)\ntype: task · priority: P1\nstore: rig:Gas_City_Tutor\nmode: direct working-tree execution',
          sessions: 'Gas_City_Tutor/agy-neon [pool min=0 max=4]\nGas_City_Tutor/witness  [awake · monitoring]',
          gitState: 'repo: ~/projects/Gas_City_Tutor\nbranch: main (clean @ 6003a3d)\nmode: shared working copy (file-scoped)',
          gcCmd: 'gc bd create "Add keyboard shortcut cheat-sheet modal" --rig Gas_City_Tutor -t task -p 1'
        },
        {
          num: 2,
          shortTitle: 'Mayor & gc sling',
          title: '2. Dispatch with gc sling --on mol-do-work',
          summary: 'You (or Mayor) sling the bead directly onto Gas_City_Tutor/agy-neon with --on mol-do-work. Gas City wraps the bead in an input convoy and compiles the 2-step mol-do-work workflow (do-work -> drain).',
          beadMeta: 'id: gct-88p (OPEN · P1)\ninput_convoy: gct-c12 -> tracks gct-88p\nworkflow_root: gct-w04 (mol-do-work)\nstep_1: gct-s01 (mol-do-work.do-work)',
          sessions: 'Gas_City_Tutor/agy-neon [demand=1 · waking]\ngastown.mayor           [tracking convoy]',
          gitState: 'repo: ~/projects/Gas_City_Tutor\nbranch: main @ 6003a3d\nworktrees: none needed (direct repo mode)',
          gcCmd: 'gc sling Gas_City_Tutor/agy-neon gct-88p --on mol-do-work'
        },
        {
          num: 3,
          shortTitle: 'Reconciler Spawn',
          title: '3. Reconciler scale_check & Worker Wakeup',
          summary: 'The reconciler sees ready step gct-s01 routed to Gas_City_Tutor/agy-neon, runs agy-gc to ensure ~/projects/Gas_City_Tutor is pre-trusted in settings.json, and spawns an ephemeral pool session.',
          beadMeta: 'step_bead: gct-s01 (OPEN · claimable)\ngc.routed_to: Gas_City_Tutor/agy-neon\nblocks: gct-s02 (Close drain step)',
          sessions: 'agy-neon-gc-wisp-3m7x [spawning in rig dir]\n  provider: agy-neon (Gemini 4 Neon)\n  cwd: /home/ralph/projects/Gas_City_Tutor',
          gitState: 'cwd: ~/projects/Gas_City_Tutor\nbranch: main @ 6003a3d\nstatus: clean',
          gcCmd: 'gc session list\ngc convoy status gct-c12 --json'
        },
        {
          num: 4,
          shortTitle: 'gc hook & Execute',
          title: '4. Worker gc hook --claim, Code & Local Check',
          summary: 'Worker claims gct-s01 via gc hook, derives gct-88p from the input convoy, claims and heartbeats gct-88p, edits the target files, runs node --check / smoke tests, and commits directly.',
          beadMeta: 'id: gct-88p (IN_PROGRESS · P1)\nassignee: gc-wisp-3m7x\nlease: expires in 4m (heartbeat active)\nstep: mol-do-work.do-work',
          sessions: 'agy-neon-gc-wisp-3m7x [WORKING · editing & testing]\nGas_City_Tutor/witness [lease healthy ✓]',
          gitState: 'branch: main\nstaged: js/shortcuts.js\ncommit: 92af11c "feat(shortcuts): add ? modal"',
          gcCmd: 'gc hook --claim --drain-ack --json\nnode --check js/shortcuts.js && git add js/shortcuts.js && git commit -m "feat(shortcuts): add modal"'
        },
        {
          num: 5,
          shortTitle: 'Verify & Close Step',
          title: '5. Local Verification Gate & Typed Outcome',
          summary: 'No separate Refinery hop is needed in mol-do-work: the worker verifies git status --short (leaving runtime metadata untouched) and records gc.work_outcome=shipped + SHA on gct-88p.',
          beadMeta: 'id: gct-88p (CLOSING)\ngc.outcome: pass\ngc.work_outcome: shipped\ngc.work_commit: 92af11c · gc.work_branch: main',
          sessions: 'agy-neon-gc-wisp-3m7x [closing gct-88p & gct-s01]\nGas_City_Tutor/witness [verifying clean close]',
          gitState: 'branch: main @ 92af11c\nworking tree: product files clean\nverification: node --check PASS',
          gcCmd: 'gc bd update gct-88p --set-metadata gc.outcome=pass --set-metadata gc.work_outcome=shipped --set-metadata gc.work_commit=92af11c --set-metadata gc.work_branch=main --status=closed'
        },
        {
          num: 6,
          shortTitle: 'Ledger & drain-ack',
          title: '6. Step Close, Audit Trail & Mandatory drain-ack',
          summary: 'Worker closes gct-s01 (unlocking drain step gct-s02), claims/closes drain if routed, and runs mandatory gc runtime drain-ack as its final action so the pool slot frees immediately.',
          beadMeta: 'gct-88p: CLOSED (shipped @ 92af11c)\ngct-w04: mol-do-work COMPLETE\nmetrics: visible in gc events & gc analyze',
          sessions: 'agy-neon-gc-wisp-3m7x [DRAINED & EXITED]\nGas_City_Tutor/agy-neon [0 active · ready]',
          gitState: 'branch: main @ 92af11c (shipped!)\nhistory: 1 atomic commit linked to gct-88p',
          gcCmd: 'gc bd close gct-s01\ngc runtime drain-ack'
        }
      ]
    },

    research: {
      id: 'research',
      label: 'Zero-Branch Research (mol-polecat-report)',
      shortLabel: 'Zero-Branch Research (mol-polecat-report)',
      formula: 'mol-polecat-report',
      tier: 'Carbon',
      tagClass: 'tag-carbon',
      summary: 'Read-only investigation & synthesis: worker investigates codebases, benchmarks, or architecture questions and writes structured findings directly into durable bead notes/artifacts — ZERO git branches or repo pollution.',
      stages: [
        {
          num: 1,
          shortTitle: 'Human Question',
          title: '1. Framing a Research / Audit Question',
          summary: 'You want an architectural audit, root-cause investigation, or comparison matrix without creating throwaway git commits or branches in your repository.',
          beadMeta: 'id: (research bead)\ntype: task · priority: P2\ngoal: structured findings + recommendations\nrepo mutation: NONE (read-only audit)',
          sessions: 'Gas_City_Tutor/agy [Carbon deep-reasoning pool]\ngastown.mayor      [awake · Carbon]',
          gitState: 'repo: ~/projects/Gas_City_Tutor\nbranch: main (read-only inspection)\nbranches created: 0',
          gcCmd: 'gc bd create "Audit Dolt query latency & index coverage across 5k beads" --rig Gas_City_Tutor -t task -p 2'
        },
        {
          num: 2,
          shortTitle: 'Sling Report Formula',
          title: '2. Dispatch with --on mol-polecat-report',
          summary: 'Sling the research bead to the Carbon pool (agy) using --on mol-polecat-report. The formula explicitly instructs the worker NOT to create branches or modify tracked source files.',
          beadMeta: 'id: gct-r45 (OPEN · P2)\ngc.routed_to: Gas_City_Tutor/agy\nformula: mol-polecat-report\nexpected_artifact: structured bead report notes',
          sessions: 'Gas_City_Tutor/agy [demand=1 · Carbon pool]\ngastown.mayor      [awaiting report findings]',
          gitState: 'repo: ~/projects/Gas_City_Tutor\nbranch: main (0 branches created)\nworktrees: 0 created',
          gcCmd: 'gc sling Gas_City_Tutor/agy "Audit Dolt query latency & index coverage" --on mol-polecat-report'
        },
        {
          num: 3,
          shortTitle: 'Carbon Worker Spawn',
          title: '3. Reconciler Spawns Deep-Reasoning Carbon Wisp',
          summary: 'Reconciler detects pool demand on Gas_City_Tutor/agy and launches an ephemeral Gemini 4 Carbon worker ideal for multi-file synthesis, trace analysis, and trade-off evaluation.',
          beadMeta: 'step_bead: gct-rs1 (mol-polecat-report.investigate)\nroot_bead: gct-rm9\ntarget_bead: gct-r45',
          sessions: 'agy-gc-wisp-5d1q [spawning · Gemini 4 Carbon]\n  role: ephemeral research pool worker',
          gitState: 'branch: main (clean)\ngit status: clean (no checkout -b)',
          gcCmd: 'gc session list\ngc session peek agy-gc-wisp-5d1q'
        },
        {
          num: 4,
          shortTitle: 'Read-Only Synthesis',
          title: '4. Claim, Gather Evidence & Synthesize Report',
          summary: 'Worker claims gct-rs1 via gc hook, claims & heartbeats gct-r45, runs read-only diagnostics (gc analyze, gc dolt health, codebase reads), and compiles structured markdown findings.',
          beadMeta: 'id: gct-r45 (IN_PROGRESS · P2)\nassignee: gc-wisp-5d1q\nlease: active (heartbeat refreshed)\nfindings: 3 bottlenecks + 2 index recommendations',
          sessions: 'agy-gc-wisp-5d1q       [INVESTIGATING · Carbon]\nGas_City_Tutor/witness [lease healthy ✓]',
          gitState: 'git diff: EMPTY (0 files modified)\nuntracked repo files: 0\nbranches created: 0',
          gcCmd: 'gc hook --claim --drain-ack --json\ngc analyze && gc dolt health --json'
        },
        {
          num: 5,
          shortTitle: 'Verify Zero-Diff',
          title: '5. Verify Clean Working Tree & Attach Findings',
          summary: 'Before closing, the worker verifies git status --short shows zero accidental repo edits and attaches the executive summary, evidence table, and recommended follow-up beads directly to gct-r45 notes.',
          beadMeta: 'id: gct-r45 (REPORT ATTACHED)\ngc.outcome: pass\ngc.work_outcome: no-op (zero-branch report)\nnotes: "## Findings\\n1. Add composite idx..."',
          sessions: 'agy-gc-wisp-5d1q [recording durable report]\ngastown.mayor    [can read via gc bd show gct-r45]',
          gitState: 'git status --short -> clean!\n0 commits · 0 branches · 0 merge conflicts',
          gcCmd: 'gc bd update gct-r45 --set-metadata gc.outcome=pass --append-notes "Report: 1) Composite index cuts p99 from 410ms to 14ms..." --status=closed'
        },
        {
          num: 6,
          shortTitle: 'Ledger & drain-ack',
          title: '6. Durable Knowledge in Dolt & Clean drain-ack',
          summary: 'Anyone (human or Mayor) can now read the permanent report via gc bd show gct-r45 and turn recommendations into implementation beads. Worker executes gc runtime drain-ack and vanishes cleanly.',
          beadMeta: 'id: gct-r45 (CLOSED ✓ · permanent knowledge bead)\nqueryable via: gc bd show gct-r45\nfollow-up: ready for mol-idea-to-plan or mol-do-work',
          sessions: 'agy-gc-wisp-5d1q   [DRAINED & EXITED]\nGas_City_Tutor/agy [idle · 0 cost while asleep]',
          gitState: 'repo: 100% untouched (zero branch clutter)\nknowledge: versioned in Dolt bead store',
          gcCmd: 'gc bd show gct-r45\ngc runtime drain-ack'
        }
      ]
    }
  };

  /* =========================================================================
   * 2. DEPENDENCY GRAPH ("X needs Y") PURE ENGINE & PRESETS
   * ========================================================================= */
  const DAG_PRESETS = {
    'fullstack-app': {
      id: 'fullstack-app',
      label: 'Full-Stack App (4-Task Diamond)',
      convoyName: 'Full-Stack App Release',
      nodes: [
        { id: 'app-101', title: 'Database Schema', status: 'open' },
        { id: 'app-102', title: 'Auth & REST API', status: 'open' },
        { id: 'app-103', title: 'Frontend UI', status: 'open' },
        { id: 'app-104', title: 'E2E Smoke Suite', status: 'open' }
      ],
      edges: [
        { dependent: 'app-102', prerequisite: 'app-101' },
        { dependent: 'app-103', prerequisite: 'app-101' },
        { dependent: 'app-104', prerequisite: 'app-102' },
        { dependent: 'app-104', prerequisite: 'app-103' }
      ]
    },
    'parallel-research': {
      id: 'parallel-research',
      label: 'Parallel Research + Synthesis',
      convoyName: 'Architecture Synthesis Q4',
      nodes: [
        { id: 'res-201', title: 'Benchmark Dolt SQL Latency', status: 'open' },
        { id: 'res-202', title: 'Audit Worktree agy-gc Hooks', status: 'open' },
        { id: 'res-203', title: 'Evaluate Carbon/Neon/H Costs', status: 'open' },
        { id: 'res-204', title: 'Synthesize Production ADR', status: 'open' }
      ],
      edges: [
        { dependent: 'res-204', prerequisite: 'res-201' },
        { dependent: 'res-204', prerequisite: 'res-202' },
        { dependent: 'res-204', prerequisite: 'res-203' }
      ]
    }
  };

  function extractEdgePair(edge) {
    if (!edge) return null;
    if (Array.isArray(edge) && edge.length >= 2) {
      return { dependent: String(edge[0]), prerequisite: String(edge[1]) };
    }
    const dep = edge.dependent || edge.child || edge.issue || edge.from || edge.source;
    const pre = edge.prerequisite || edge.blocker || edge.dependsOn || edge.needs || edge.parent || edge.to || edge.target;
    if (!dep || !pre) return null;
    return { dependent: String(dep), prerequisite: String(pre) };
  }

  function isNodeClosed(node) {
    if (!node) return false;
    if (node.closed === true) return true;
    const st = String(node.status || 'open').trim().toLowerCase();
    return st === 'closed' || st === 'done' || st === 'complete' || st === 'completed';
  }

  /**
   * Pure DAG readiness calculator following Gas City's `gc bd dep add <dependent> <prerequisite>`
   * ("X needs Y" -> X is blocked until Y is closed).
   */
  function computeDagState(nodesInput, edgesInput) {
    const rawNodes = Array.isArray(nodesInput) ? nodesInput : [];
    const rawEdges = Array.isArray(edgesInput) ? edgesInput : [];

    const normalizedNodes = rawNodes.map(function (n) {
      if (typeof n === 'string') {
        return { id: n, title: n, status: 'open' };
      }
      const closed = isNodeClosed(n);
      return {
        id: String(n.id),
        title: String(n.title || n.label || n.name || n.id),
        status: closed ? 'closed' : 'open'
      };
    });

    const nodeMap = {};
    normalizedNodes.forEach(function (n) {
      nodeMap[n.id] = n;
    });

    // Map dependentId -> Set of prerequisiteIds
    const prereqsById = {};
    const dependentsById = {};
    normalizedNodes.forEach(function (n) {
      prereqsById[n.id] = [];
      dependentsById[n.id] = [];
    });

    function addDep(depId, preId) {
      if (!nodeMap[depId] || !nodeMap[preId]) return;
      if (!prereqsById[depId].includes(preId)) {
        prereqsById[depId].push(preId);
      }
      if (!dependentsById[preId].includes(depId)) {
        dependentsById[preId].push(depId);
      }
    }

    // Support inline dependsOn/needs arrays on nodes as well as explicit edges array
    rawNodes.forEach(function (n) {
      if (n && typeof n === 'object') {
        const inline = n.dependsOn || n.needs || n.blockers || n.prerequisites;
        if (Array.isArray(inline)) {
          inline.forEach(function (preId) {
            addDep(String(n.id), String(preId));
          });
        }
      }
    });

    rawEdges.forEach(function (e) {
      const pair = extractEdgePair(e);
      if (pair) addDep(pair.dependent, pair.prerequisite);
    });

    // Detect cycles via 3-color DFS (0=unvisited, 1=visiting, 2=visited)
    const color = {};
    const cycleSet = {};
    let hasCycle = false;

    function dfs(id, stack) {
      color[id] = 1;
      stack.push(id);
      const prereqs = prereqsById[id] || [];
      for (let i = 0; i < prereqs.length; i++) {
        const next = prereqs[i];
        if (!color[next]) {
          dfs(next, stack);
        } else if (color[next] === 1) {
          hasCycle = true;
          const idx = stack.indexOf(next);
          for (let j = idx >= 0 ? idx : 0; j < stack.length; j++) {
            cycleSet[stack[j]] = true;
          }
        }
      }
      stack.pop();
      color[id] = 2;
    }

    normalizedNodes.forEach(function (n) {
      if (!color[n.id]) dfs(n.id, []);
    });

    const ready = [];
    const blocked = [];
    const closed = [];
    const openBlockersById = {};

    normalizedNodes.forEach(function (n) {
      const allPrereqs = prereqsById[n.id] || [];
      const openBlockers = allPrereqs.filter(function (pid) {
        return nodeMap[pid] && nodeMap[pid].status !== 'closed';
      });
      openBlockersById[n.id] = openBlockers;

      const enriched = {
        id: n.id,
        title: n.title,
        status: n.status,
        prerequisites: allPrereqs.slice(),
        dependents: (dependentsById[n.id] || []).slice(),
        openBlockers: openBlockers.slice(),
        inCycle: Boolean(cycleSet[n.id])
      };

      if (n.status === 'closed') {
        closed.push(enriched);
      } else if (openBlockers.length === 0 && !cycleSet[n.id]) {
        ready.push(enriched);
      } else {
        blocked.push(enriched);
      }
    });

    return {
      ready: ready,
      blocked: blocked,
      closed: closed,
      readyIds: ready.map(function (n) { return n.id; }),
      blockedIds: blocked.map(function (n) { return n.id; }),
      closedIds: closed.map(function (n) { return n.id; }),
      openBlockersById: openBlockersById,
      hasCycle: hasCycle,
      cycleIds: Object.keys(cycleSet)
    };
  }

  function wouldCreatePath(fromId, targetId, edges) {
    if (fromId === targetId) return true;
    const adj = {};
    edges.forEach(function (e) {
      const pair = extractEdgePair(e);
      if (!pair) return;
      if (!adj[pair.dependent]) adj[pair.dependent] = [];
      adj[pair.dependent].push(pair.prerequisite);
    });
    const visited = {};
    const queue = [fromId];
    while (queue.length > 0) {
      const curr = queue.shift();
      if (curr === targetId) return true;
      if (visited[curr]) continue;
      visited[curr] = true;
      (adj[curr] || []).forEach(function (nxt) {
        if (!visited[nxt]) queue.push(nxt);
      });
    }
    return false;
  }

  function parseTrailingNumber(idStr) {
    const m = String(idStr || '').match(/(\d+)$/);
    return m ? Number(m[1]) : null;
  }

  /* =========================================================================
   * 3. FORMULA & ANTIGRAVITY MODEL TIER RECOMMENDER ENGINE
   * ========================================================================= */
  function recommendFormulaAndTier(criteriaInput) {
    const c = criteriaInput || {};
    const objective = String(c.objective || c.taskObjective || 'feature-code');
    const workflow = String(c.workflow || c.repoWorkflow || 'branch-refinery');
    const explicitDepth = c.depth || c.reasoningDepth || '';
    const depth = String(explicitDepth || (
      objective === 'scheduled-order' ? 'routine-ops' :
      (objective === 'greenfield-plan' ? 'deep-architecture' : 'standard-build')
    ));

    let formula = 'mol-polecat-work';
    let formulaTitle = 'mol-polecat-work (Worktree Feature Branch → Refinery Merge)';
    let formulaWhy = '';

    if (objective === 'greenfield-plan') {
      formula = 'mol-idea-to-plan';
      formulaTitle = 'mol-idea-to-plan (Idea → PRD → Spec Review → Bead DAG)';
      formulaWhy = 'Transforms an open-ended idea into a reviewed specification and dependency-wired bead graph (`gc bd dep add`) before spawning coding workers.';
    } else if (objective === 'research-report') {
      formula = 'mol-polecat-report';
      formulaTitle = 'mol-polecat-report (Zero-Branch Read-Only Investigation)';
      formulaWhy = 'Executes deep codebase/system analysis and records durable structured findings on the bead without creating git branches or dirtying the working tree.';
    } else if (objective === 'multi-review') {
      formula = 'mol-review-quorum';
      formulaTitle = 'mol-review-quorum (Multi-Lane Parallel Review Quorum)';
      formulaWhy = 'Fans out independent review lanes (correctness, security, architecture/UX) and synthesizes findings into a quorum verdict before merge.';
    } else if (objective === 'iterative-gate') {
      formula = 'gc converge';
      formulaTitle = 'gc converge (Bounded Iterative Refinement Loop)';
      formulaWhy = 'Repeats a formula (`' + (workflow === 'local-direct' ? 'mol-do-work' : 'mol-polecat-work') + '`) automatically on each `wisp_closed` event until an executable `--gate-condition` script passes or `--max-iterations` is hit.';
    } else if (objective === 'scheduled-order') {
      formula = 'gc order';
      formulaTitle = 'gc order (Standing Scheduled / Event-Driven Automation)';
      formulaWhy = 'Declares an autonomous `orders/<name>.toml` rule evaluated on controller ticks (cooldown, cron, or condition) to dispatch maintenance or hygiene workflows unattended.';
    } else {
      // feature-code
      if (workflow === 'local-direct') {
        formula = 'mol-do-work';
        formulaTitle = 'mol-do-work (Direct Working-Tree Execution & Commit)';
        formulaWhy = 'Fastest inner loop: claims work, implements and verifies in-place, commits directly to the active branch, and records ADR-0009 commit metadata.';
      } else if (workflow === 'worktree-push') {
        formula = 'mol-polecat-commit';
        formulaTitle = 'mol-polecat-commit (Isolated Worktree → Direct Push)';
        formulaWhy = 'Gives each parallel Polecat its own collision-free git worktree while pushing verified commits directly without waiting on a separate Refinery merge queue.';
      } else {
        formula = 'mol-polecat-work';
        formulaTitle = 'mol-polecat-work (Isolated Worktree → Feature Branch → Refinery)';
        formulaWhy = 'Gold-standard multi-agent safety: isolates every worker in a dedicated git worktree + branch and serializes rebasing & test verification through Refinery.';
      }
    }

    // Antigravity Model Tier selection (Carbon / Neon / Hydrogen)
    let tier = 'Neon';
    let agent = 'agy-neon';
    let model = 'Gemini 4 Neon';
    let tierTagClass = 'tag-neon';
    let tierWhy = '';

    if (depth === 'deep-architecture' || (objective === 'greenfield-plan' && depth !== 'routine-ops')) {
      tier = 'Carbon';
      agent = 'agy';
      model = 'Gemini 4 Carbon (High)';
      tierTagClass = 'tag-carbon';
      tierWhy = 'Carbon excels at multi-module architecture, spec decomposition, subtle concurrency reasoning, and cross-cutting review synthesis.';
    } else if (depth === 'routine-ops') {
      tier = 'Hydrogen';
      agent = 'agy-hydrogen';
      model = 'Gemini 4 Hydrogen';
      tierTagClass = 'tag-hydrogen';
      tierWhy = 'Hydrogen delivers ultra-fast, low-cost execution for deterministic patrols, Dolt cleanup Dogs, health checks, and mechanical hygiene tasks.';
    } else {
      tier = 'Neon';
      agent = 'agy-neon';
      model = 'Gemini 4 Neon';
      tierTagClass = 'tag-neon';
      tierWhy = 'Neon is the balanced daily workhorse for feature implementation, unit tests, Witness/Deacon patrols, and parallel Polecat builds.';
    }

    const rationale = formulaWhy + ' Paired with Antigravity ' + tier + ' (`' + agent + '`): ' + tierWhy;

    // Build copyable gc command + city.toml / orders snippet
    let gcSnippet = '';
    let cityToml = '';

    if (formula === 'gc converge') {
      const innerFormula = workflow === 'local-direct' ? 'mol-do-work' : 'mol-polecat-work';
      gcSnippet =
        '# Run bounded iterative refinement until gate script exits 0\n' +
        'gc converge create \\\n' +
        '  --title "Converge feature & pass smoke suite" \\\n' +
        '  --target my-rig/' + agent + ' \\\n' +
        '  --formula ' + innerFormula + ' \\\n' +
        '  --gate condition \\\n' +
        '  --gate-condition ./scripts/verify-gate.sh \\\n' +
        '  --max-iterations 4';
    } else if (formula === 'gc order') {
      gcSnippet =
        '# Inspect & test standing order dispatch\n' +
        'gc order list\n' +
        'gc order check\n' +
        'gc order run nightly-hygiene';
    } else {
      gcSnippet =
        '# Create & dispatch work onto the ' + tier + ' pool with ' + formula + '\n' +
        'BEAD=$(gc bd create "Deliver target objective" --rig my-rig -t task -p 1 --json | jq -r .id)\n' +
        'gc sling my-rig/' + agent + ' "$BEAD" --on ' + formula + '\n' +
        'gc session list --rig my-rig';
    }

    if (formula === 'gc order') {
      cityToml =
        '# orders/nightly-hygiene.toml\n' +
        '[order]\n' +
        'description = "Automated health & stale-db sweep"\n' +
        'trigger = "cooldown"\n' +
        'interval = "30m"\n' +
        'pool = "my-rig/' + agent + '"\n' +
        'formula = "mol-dog-stale-db"\n\n' +
        '# city.toml pool binding (uses agy-gc flock wrapper)\n' +
        '[[agent]]\n' +
        'name = "' + agent + '"\n' +
        'dir = "my-rig"\n' +
        'provider = "' + agent + '"\n' +
        'min_active_sessions = 0\n' +
        'max_active_sessions = 2';
    } else {
      cityToml =
        '# city.toml — ' + tier + ' pool using agy-gc trust wrapper\n' +
        '[providers.' + agent + ']\n' +
        'command = "agy-gc"\n' +
        'args = ["--model", "' + (tier === 'Carbon' ? 'gemini-4-carbon' : (tier === 'Hydrogen' ? 'gemini-4-hydrogen' : 'gemini-4-neon')) + '"]\n\n' +
        '[[agent]]\n' +
        'name = "' + agent + '"\n' +
        'dir = "my-rig"\n' +
        'provider = "' + agent + '"\n' +
        'min_active_sessions = 0\n' +
        'max_active_sessions = ' + (tier === 'Carbon' ? '2' : (tier === 'Hydrogen' ? '6' : '4'));
    }

    const snippet = gcSnippet + '\n\n' + cityToml;

    return {
      objective: objective,
      workflow: workflow,
      depth: depth,
      formula: formula,
      primitive: formula,
      formulaTitle: formulaTitle,
      tier: tier,
      tierTagClass: tierTagClass,
      agent: agent,
      model: model,
      rationale: rationale,
      gcSnippet: gcSnippet,
      cityToml: cityToml,
      snippet: snippet
    };
  }

  /* =========================================================================
   * 4. INTERACTIVE WORKBENCH UI MOUNT (`mountSimulators`)
   * ========================================================================= */
  function clonePreset(presetId) {
    const p = DAG_PRESETS[presetId] || DAG_PRESETS['fullstack-app'];
    return {
      convoyName: p.convoyName,
      nodes: p.nodes.map(function (n) { return { id: n.id, title: n.title, status: n.status }; }),
      edges: p.edges.map(function (e) { return { dependent: e.dependent, prerequisite: e.prerequisite }; })
    };
  }

  function buildDagScript(nodes, edges, convoyName) {
    const lines = [
      '# 1. Create beads in your rig store (Dolt-backed)',
    ];
    nodes.forEach(function (n) {
      lines.push('gc bd create "' + n.title.replace(/"/g, '\\"') + '" -t task -p 1   # -> ' + n.id);
    });
    lines.push('');
    lines.push('# 2. Wire dependencies: gc bd dep add <dependent> <prerequisite> ("X needs Y")');
    if (edges.length === 0) {
      lines.push('# (No dependencies wired — all open beads are immediately Ready!)');
    } else {
      edges.forEach(function (e) {
        lines.push('gc bd dep add ' + e.dependent + ' ' + e.prerequisite + '   # ' + e.dependent + ' needs ' + e.prerequisite);
      });
    }
    lines.push('');
    lines.push('# 3. Group into a Convoy & verify Ready vs Blocked queues');
    const ids = nodes.map(function (n) { return n.id; }).join(' ');
    lines.push('gc convoy create "' + (convoyName || 'Feature Delivery Graph').replace(/"/g, '\\"') + '" ' + ids);
    lines.push('gc ready        # Lists unblocked tasks claimable right now');
    lines.push('gc bd blocked   # Lists tasks waiting on open prerequisites');
    lines.push('gc graph        # Prints full ASCII dependency DAG');
    return lines.join('\n');
  }

  function mountSimulators(container, appApi) {
    if (!container) return;
    const utils = (appApi && appApi.utils) || getUtils();
    const escapeHtml = utils.escapeHtml;
    const formatInlineCode = utils.formatInlineCode;
    const showToast = utils.showToast || function () {};

    const initialPreset = clonePreset('fullstack-app');

    const simState = {
      activeSubTab: 'lifecycle', // 'lifecycle' | 'dag' | 'recommender'
      // Sim 1: Steam Engine Lifecycle
      lifecycleMode: 'production',
      lifecycleStageIdx: 0,
      // Sim 2: DAG Builder
      presetId: 'fullstack-app',
      convoyName: initialPreset.convoyName,
      dagNodes: initialPreset.nodes,
      dagEdges: initialPreset.edges,
      dagTrapAlert: null,
      nextCustomSeq: 105,
      selectedDep: 'app-104',
      selectedPre: 'app-101',
      // Sim 3: Formula & Tier Recommender
      criteria: {
        objective: 'feature-code',
        workflow: 'branch-refinery',
        depth: 'standard-build'
      }
    };

    function render() {
      container.innerHTML =
        '<div class="card" style="margin-bottom:18px;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px;">' +
            '<div>' +
              '<div class="lesson-kicker">Interactive Mental-Model Workbench</div>' +
              '<h2 style="margin:0 0 4px;font-size:1.3rem;">See How Gas City Thinks Under the Hood</h2>' +
              '<p style="margin:0;color:var(--text-2);font-size:0.89rem;">Step through the 6-stage Steam Engine execution loop, wire live <code>"X needs Y"</code> bead graphs, and match tasks to the ideal Formula &amp; Antigravity Model Tier.</p>' +
            '</div>' +
            '<button class="btn btn-sm" id="sim-jump-terminal" type="button">Try Commands in Terminal Sandbox →</button>' +
          '</div>' +
          '<div class="pill-group" role="tablist" aria-label="Visual Simulators" style="margin-bottom:0;">' +
            '<button class="pill-btn ' + (simState.activeSubTab === 'lifecycle' ? 'active' : '') + '" data-sim-subtab="lifecycle" role="tab" aria-selected="' + (simState.activeSubTab === 'lifecycle') + '" type="button">1. Steam Engine Lifecycle Animator</button>' +
            '<button class="pill-btn ' + (simState.activeSubTab === 'dag' ? 'active' : '') + '" data-sim-subtab="dag" role="tab" aria-selected="' + (simState.activeSubTab === 'dag') + '" type="button">2. Dependency Graph ("X needs Y") Builder</button>' +
            '<button class="pill-btn ' + (simState.activeSubTab === 'recommender' ? 'active' : '') + '" data-sim-subtab="recommender" role="tab" aria-selected="' + (simState.activeSubTab === 'recommender') + '" type="button">3. Formula &amp; Antigravity Tier Recommender</button>' +
          '</div>' +
        '</div>' +
        '<div id="sim-active-body"></div>';

      const jumpBtn = container.querySelector('#sim-jump-terminal');
      if (jumpBtn && appApi && typeof appApi.navigateToTab === 'function') {
        jumpBtn.addEventListener('click', function () {
          appApi.navigateToTab('terminal');
        });
      }

      container.querySelectorAll('[data-sim-subtab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          simState.activeSubTab = btn.getAttribute('data-sim-subtab');
          render();
        });
      });

      const body = container.querySelector('#sim-active-body');
      if (simState.activeSubTab === 'lifecycle') {
        renderLifecycleSimulator(body);
      } else if (simState.activeSubTab === 'dag') {
        renderDagSimulator(body);
      } else {
        renderRecommenderSimulator(body);
      }
    }

    /* ---------------- SIMULATOR 1: STEAM ENGINE LIFECYCLE ---------------- */
    function renderLifecycleSimulator(host) {
      const modeObj = LIFECYCLE_MODES[simState.lifecycleMode] || LIFECYCLE_MODES.production;
      const stages = modeObj.stages;
      const idx = Math.max(0, Math.min(stages.length - 1, simState.lifecycleStageIdx));
      simState.lifecycleStageIdx = idx;
      const st = stages[idx];

      host.innerHTML =
        '<div class="card">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">' +
            '<div>' +
              '<div class="lesson-kicker">Simulator 1 of 3 · Execution Architecture</div>' +
              '<h3 style="margin:0;font-size:1.16rem;">Steam Engine Lifecycle Animator</h3>' +
            '</div>' +
            '<span class="tag ' + escapeHtml(modeObj.tagClass) + '">Formula: ' + escapeHtml(modeObj.formula) + ' · ' + escapeHtml(modeObj.tier) + '</span>' +
          '</div>' +

          '<div style="margin-bottom:14px;">' +
            '<div style="font-size:0.75rem;font-family:var(--mono);color:var(--text-2);text-transform:uppercase;margin-bottom:6px;">Select Workflow Mode</div>' +
            '<div class="pill-group" style="margin-bottom:8px;">' +
              Object.keys(LIFECYCLE_MODES).map(function (key) {
                const m = LIFECYCLE_MODES[key];
                return (
                  '<button class="pill-btn ' + (simState.lifecycleMode === key ? 'active' : '') + '" data-lc-mode="' + escapeHtml(key) + '" type="button">' +
                    escapeHtml(m.label) +
                  '</button>'
                );
              }).join('') +
            '</div>' +
            '<div class="why-box" style="margin-bottom:0;"><strong>Mode Contract:</strong> ' + escapeHtml(modeObj.summary) + '</div>' +
          '</div>' +

          '<div class="interactive-box" style="margin:14px 0;">' +
            '<div class="interactive-title">' +
              '<span>Lifecycle Pipeline · Stage ' + (idx + 1) + ' of ' + stages.length + '</span>' +
              '<div style="display:flex;gap:6px;">' +
                '<button class="btn btn-sm" id="lc-prev-btn" type="button" ' + (idx === 0 ? 'disabled' : '') + '>← Prev Stage</button>' +
                '<button class="btn btn-primary btn-sm" id="lc-next-btn" type="button" ' + (idx === stages.length - 1 ? 'disabled' : '') + '>Next Stage →</button>' +
              '</div>' +
            '</div>' +

            '<div class="pipeline-flow" style="grid-template-columns:repeat(auto-fit,minmax(165px,1fr));margin-bottom:14px;">' +
              stages.map(function (stageItem, sIdx) {
                const isCurr = sIdx === idx;
                const isPast = sIdx < idx;
                const topColor = isCurr ? 'var(--neon)' : (isPast ? 'var(--hydrogen)' : 'var(--border-strong)');
                const bg = isCurr ? 'rgba(34, 211, 238, 0.10)' : 'var(--bg-1)';
                return (
                  '<button class="pipeline-step" data-lc-stage="' + sIdx + '" type="button" style="text-align:left;cursor:pointer;color:var(--text-0);border-top-color:' + topColor + ';background:' + bg + ';">' +
                    '<div class="step-num" style="color:' + (isCurr ? 'var(--neon)' : (isPast ? 'var(--hydrogen)' : 'var(--text-2)')) + ';">' +
                      (isPast ? '✓ ' : (isCurr ? '▶ ' : '')) + 'STAGE 0' + stageItem.num +
                    '</div>' +
                    '<h4 style="margin:0;font-size:0.84rem;">' + escapeHtml(stageItem.shortTitle) + '</h4>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +

            '<div class="callout callout-info" style="margin:0 0 14px;">' +
              '<strong>' + escapeHtml(st.title) + ':</strong> ' + escapeHtml(st.summary) +
            '</div>' +

            '<div class="grid-2">' +
              '<div class="mini-card">' +
                '<h4><span>Bead Metadata (Dolt)</span><span class="tag tag-neon">STATE</span></h4>' +
                '<pre style="margin-top:8px;font-size:0.79rem;"><code>' + escapeHtml(st.beadMeta) + '</code></pre>' +
              '</div>' +
              '<div class="mini-card">' +
                '<h4><span>Active Sessions</span><span class="tag tag-carbon">RUNTIME</span></h4>' +
                '<pre style="margin-top:8px;font-size:0.79rem;"><code>' + escapeHtml(st.sessions) + '</code></pre>' +
              '</div>' +
              '<div class="mini-card">' +
                '<h4><span>Git / Worktree State</span><span class="tag tag-hydrogen">REPO</span></h4>' +
                '<pre style="margin-top:8px;font-size:0.79rem;"><code>' + escapeHtml(st.gitState) + '</code></pre>' +
              '</div>' +
              '<div class="mini-card">' +
                '<h4><span>Exact <code>gc</code> Command Executed</span><span class="tag tag-amber">CLI</span></h4>' +
                '<div class="cmd-code-wrap" style="margin-top:8px;">' +
                  '<pre style="font-size:0.79rem;"><code>' + escapeHtml(st.gcCmd) + '</code></pre>' +
                  '<button class="btn btn-sm copy-btn" data-copy-text="' + escapeHtml(st.gcCmd) + '" type="button">Copy</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      host.querySelectorAll('[data-lc-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          simState.lifecycleMode = btn.getAttribute('data-lc-mode');
          renderLifecycleSimulator(host);
        });
      });

      host.querySelectorAll('[data-lc-stage]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          simState.lifecycleStageIdx = Number(btn.getAttribute('data-lc-stage'));
          renderLifecycleSimulator(host);
        });
      });

      const prevBtn = host.querySelector('#lc-prev-btn');
      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          if (simState.lifecycleStageIdx > 0) {
            simState.lifecycleStageIdx -= 1;
            renderLifecycleSimulator(host);
          }
        });
      }

      const nextBtn = host.querySelector('#lc-next-btn');
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          if (simState.lifecycleStageIdx < stages.length - 1) {
            simState.lifecycleStageIdx += 1;
            renderLifecycleSimulator(host);
          }
        });
      }
    }

    /* ---------------- SIMULATOR 2: DEPENDENCY GRAPH BUILDER ---------------- */
    function renderDagSimulator(host) {
      const dag = computeDagState(simState.dagNodes, simState.dagEdges);
      const readyMap = {};
      dag.ready.forEach(function (n) { readyMap[n.id] = n; });
      const blockedMap = {};
      dag.blocked.forEach(function (n) { blockedMap[n.id] = n; });
      const closedMap = {};
      dag.closed.forEach(function (n) { closedMap[n.id] = n; });

      if (!simState.dagNodes.some(function (n) { return n.id === simState.selectedDep; }) && simState.dagNodes.length > 0) {
        simState.selectedDep = simState.dagNodes[simState.dagNodes.length - 1].id;
      }
      if (!simState.dagNodes.some(function (n) { return n.id === simState.selectedPre; }) && simState.dagNodes.length > 0) {
        simState.selectedPre = simState.dagNodes[0].id;
      }

      const scriptText = buildDagScript(simState.dagNodes, simState.dagEdges, simState.convoyName);

      host.innerHTML =
        '<div class="card">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">' +
            '<div>' +
              '<div class="lesson-kicker">Simulator 2 of 3 · Bead DAG &amp; Parallelism</div>' +
              '<h3 style="margin:0;font-size:1.16rem;">Dependency Graph (<code>"X needs Y"</code>) Interactive Builder</h3>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              Object.keys(DAG_PRESETS).map(function (pid) {
                const p = DAG_PRESETS[pid];
                return (
                  '<button class="btn btn-sm ' + (simState.presetId === pid ? 'btn-primary' : '') + '" data-dag-preset="' + escapeHtml(pid) + '" type="button">' +
                    'Preset: ' + escapeHtml(p.label) +
                  '</button>'
                );
              }).join('') +
              '<button class="btn btn-sm" id="dag-reopen-all" type="button">Reopen All</button>' +
              '<button class="btn btn-carbon btn-sm" id="dag-test-trap-btn" type="button">⚡ Test Temporal Trap</button>' +
            '</div>' +
          '</div>' +

          '<div class="why-box">' +
            '<strong>The Golden Rule of Dependencies:</strong> <code>gc bd dep add &lt;dependent&gt; &lt;prerequisite&gt;</code> means <strong>"Task X <em>needs</em> Task Y"</strong>. ' +
            'Click any task card below to toggle <code>OPEN</code> ↔ <code>CLOSED</code> and watch <code>gc ready</code> unlock downstream tasks automatically!' +
          '</div>' +

          (simState.dagTrapAlert ? (
            '<div class="callout callout-' + escapeHtml(simState.dagTrapAlert.level || 'warn') + '" id="dag-trap-banner">' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">' +
                '<div>' +
                  '<strong>⚠️ Temporal Trap Detected — ' + escapeHtml(simState.dagTrapAlert.title) + '</strong>' +
                  '<div style="margin-top:4px;">' + formatInlineCode(simState.dagTrapAlert.message) + '</div>' +
                '</div>' +
                '<div style="display:flex;gap:6px;flex-shrink:0;">' +
                  (simState.dagTrapAlert.swapDep && simState.dagTrapAlert.swapPre ? (
                    '<button class="btn btn-success btn-sm" id="dag-fix-swap-btn" type="button">Wire Correct Order (' +
                      escapeHtml(simState.dagTrapAlert.swapDep) + ' needs ' + escapeHtml(simState.dagTrapAlert.swapPre) +
                    ')</button>'
                  ) : '') +
                  '<button class="btn btn-sm" id="dag-dismiss-trap-btn" type="button">Dismiss</button>' +
                '</div>' +
              '</div>' +
            '</div>'
          ) : '') +

          '<div class="grid-2" style="margin-bottom:14px;">' +
            '<div class="interactive-box" style="margin:0;">' +
              '<div class="interactive-title"><span>Add Custom Task Bead</span></div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
                '<input class="input" id="dag-new-id" type="text" placeholder="app-' + simState.nextCustomSeq + '" style="width:110px;" aria-label="New task ID" />' +
                '<input class="input" id="dag-new-title" type="text" placeholder="e.g. Rate Limiter Middleware" style="flex:1;min-width:170px;" aria-label="New task title" />' +
                '<button class="btn btn-primary btn-sm" id="dag-add-node-btn" type="button">+ Add Task</button>' +
              '</div>' +
            '</div>' +

            '<div class="interactive-box" style="margin:0;">' +
              '<div class="interactive-title"><span>Wire "Task X needs Task Y"</span></div>' +
              '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
                '<select class="select" id="dag-dep-select" aria-label="Dependent task X" style="flex:1;min-width:130px;">' +
                  simState.dagNodes.map(function (n) {
                    return '<option value="' + escapeHtml(n.id) + '" ' + (n.id === simState.selectedDep ? 'selected' : '') + '>' + escapeHtml(n.id + ': ' + n.title) + '</option>';
                  }).join('') +
                '</select>' +
                '<span style="font-family:var(--mono);font-size:0.78rem;color:var(--amber);font-weight:700;">NEEDS</span>' +
                '<select class="select" id="dag-pre-select" aria-label="Prerequisite task Y" style="flex:1;min-width:130px;">' +
                  simState.dagNodes.map(function (n) {
                    return '<option value="' + escapeHtml(n.id) + '" ' + (n.id === simState.selectedPre ? 'selected' : '') + '>' + escapeHtml(n.id + ': ' + n.title) + '</option>';
                  }).join('') +
                '</select>' +
                '<button class="btn btn-primary btn-sm" id="dag-add-edge-btn" type="button">Wire Edge</button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div style="margin-bottom:16px;">' +
            '<div style="font-size:0.75rem;font-family:var(--mono);color:var(--text-2);text-transform:uppercase;margin-bottom:8px;">' +
              'Interactive Task Graph (Click a Task Card to Toggle OPEN ↔ CLOSED)' +
            '</div>' +
            '<div class="grid-2">' +
              simState.dagNodes.map(function (node) {
                const isClosed = Boolean(closedMap[node.id]);
                const isReady = Boolean(readyMap[node.id]);
                const enriched = closedMap[node.id] || readyMap[node.id] || blockedMap[node.id] || { prerequisites: [], dependents: [], openBlockers: [] };

                let badgeHtml = '<span class="tag tag-amber">BLOCKED (' + enriched.openBlockers.length + ')</span>';
                let borderStyle = 'border-color:rgba(245,158,11,0.45);';
                if (isClosed) {
                  badgeHtml = '<span class="tag tag-hydrogen">✓ CLOSED</span>';
                  borderStyle = 'border-color:rgba(52,211,153,0.55);background:rgba(52,211,153,0.06);';
                } else if (isReady) {
                  badgeHtml = '<span class="tag tag-neon">● READY (gc ready)</span>';
                  borderStyle = 'border-color:var(--neon);background:rgba(34,211,238,0.07);';
                }

                const prereqChips = enriched.prerequisites.length === 0
                  ? '<span style="font-size:0.76rem;color:var(--text-2);">None (root task)</span>'
                  : enriched.prerequisites.map(function (pid) {
                      const pClosed = Boolean(closedMap[pid]);
                      return (
                        '<span class="tag ' + (pClosed ? 'tag-hydrogen' : 'tag-amber') + '" style="margin-right:4px;margin-top:3px;">' +
                          escapeHtml(pid) + (pClosed ? ' ✓' : ' (open)') +
                          ' <button type="button" data-remove-edge="' + escapeHtml(node.id + '|' + pid) + '" title="Remove dependency" style="background:none;border:none;color:inherit;cursor:pointer;padding:0 2px;font-weight:800;">×</button>' +
                        '</span>'
                      );
                    }).join('');

                return (
                  '<div class="mini-card clickable" data-toggle-node="' + escapeHtml(node.id) + '" style="' + borderStyle + '">' +
                    '<h4>' +
                      '<span><code>' + escapeHtml(node.id) + '</code> ' + escapeHtml(node.title) + '</span>' +
                      badgeHtml +
                    '</h4>' +
                    '<div style="margin-top:7px;font-size:0.78rem;color:var(--text-1);">' +
                      '<strong>Needs:</strong> ' + prereqChips +
                    '</div>' +
                    '<div style="margin-top:5px;font-size:0.76rem;color:var(--text-2);">' +
                      '<strong>Unblocks:</strong> ' + (enriched.dependents.length ? escapeHtml(enriched.dependents.join(', ')) : 'final deliverable') +
                    '</div>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="grid-2" style="margin-bottom:16px;">' +
            '<div class="do-box">' +
              '<div class="do-label">● READY QUEUE (`gc ready`) — ' + dag.ready.length + ' CLAIMABLE NOW</div>' +
              (dag.ready.length === 0
                ? '<p style="margin:0;font-size:0.83rem;color:var(--text-2);">' +
                    (dag.closed.length === simState.dagNodes.length
                      ? 'All tasks CLOSED! Convoy complete.'
                      : 'No tasks ready — resolve open blockers or check for cycles.') +
                  '</p>'
                : '<ul style="margin:0;padding-left:18px;font-size:0.84rem;color:var(--text-0);">' +
                    dag.ready.map(function (r) {
                      return '<li style="margin-bottom:4px;"><code>' + escapeHtml(r.id) + '</code> — ' + escapeHtml(r.title) + ' <span class="tag tag-hydrogen">0 open blockers</span></li>';
                    }).join('') +
                  '</ul>'
              ) +
            '</div>' +

            '<div class="dont-box" style="border-color:rgba(245,158,11,0.45);background:rgba(245,158,11,0.06);">' +
              '<div class="dont-label" style="color:var(--amber);">◐ BLOCKED QUEUE (`gc bd blocked`) — ' + dag.blocked.length + ' WAITING</div>' +
              (dag.blocked.length === 0
                ? '<p style="margin:0;font-size:0.83rem;color:var(--text-2);">0 blocked tasks! Every remaining open task is ready for parallel execution.</p>'
                : '<ul style="margin:0;padding-left:18px;font-size:0.84rem;color:var(--text-0);">' +
                    dag.blocked.map(function (b) {
                      return '<li style="margin-bottom:4px;"><code>' + escapeHtml(b.id) + '</code> — ' + escapeHtml(b.title) + ' <span class="tag tag-amber">waiting on: ' + escapeHtml(b.openBlockers.join(', ')) + '</span></li>';
                    }).join('') +
                  '</ul>'
              ) +
            '</div>' +
          '</div>' +

          '<div>' +
            '<div class="lesson-kicker" style="margin-bottom:6px;">Generated Copyable `gc bd dep add` &amp; `gc convoy create` Script</div>' +
            '<div class="cmd-code-wrap">' +
              '<pre><code>' + escapeHtml(scriptText) + '</code></pre>' +
              '<button class="btn btn-primary btn-sm copy-btn" data-copy-text="' + escapeHtml(scriptText) + '" type="button">Copy Script</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      // Preset buttons
      host.querySelectorAll('[data-dag-preset]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const pid = btn.getAttribute('data-dag-preset');
          const cloned = clonePreset(pid);
          simState.presetId = pid;
          simState.convoyName = cloned.convoyName;
          simState.dagNodes = cloned.nodes;
          simState.dagEdges = cloned.edges;
          simState.dagTrapAlert = null;
          renderDagSimulator(host);
        });
      });

      const reopenBtn = host.querySelector('#dag-reopen-all');
      if (reopenBtn) {
        reopenBtn.addEventListener('click', function () {
          simState.dagNodes.forEach(function (n) { n.status = 'open'; });
          simState.dagTrapAlert = null;
          renderDagSimulator(host);
        });
      }

      const testTrapBtn = host.querySelector('#dag-test-trap-btn');
      if (testTrapBtn) {
        testTrapBtn.addEventListener('click', function () {
          const first = simState.dagNodes[0] ? simState.dagNodes[0].id : 'app-101';
          const second = simState.dagNodes[1] ? simState.dagNodes[1].id : 'app-102';
          simState.dagTrapAlert = {
            level: 'danger',
            title: 'Backwards Chronological Wiring (`gc bd dep add ' + first + ' ' + second + '`)',
            message: 'Beginners often type `gc bd dep add ' + first + ' ' + second + '` thinking *"do ' + first + ' then ' + second + '"*. ' +
              'In Gas City, `gc bd dep add <dependent> <prerequisite>` means **`' + first + '` NEEDS `' + second + '`** — which locks your foundation task behind the API that depends on it! ' +
              'Always say **"X needs Y"** out loud: `gc bd dep add ' + second + ' ' + first + '`.',
            swapDep: second,
            swapPre: first
          };
          renderDagSimulator(host);
        });
      }

      const dismissTrapBtn = host.querySelector('#dag-dismiss-trap-btn');
      if (dismissTrapBtn) {
        dismissTrapBtn.addEventListener('click', function () {
          simState.dagTrapAlert = null;
          renderDagSimulator(host);
        });
      }

      const fixSwapBtn = host.querySelector('#dag-fix-swap-btn');
      if (fixSwapBtn && simState.dagTrapAlert) {
        fixSwapBtn.addEventListener('click', function () {
          const dep = simState.dagTrapAlert.swapDep;
          const pre = simState.dagTrapAlert.swapPre;
          simState.dagTrapAlert = null;
          if (!simState.dagEdges.some(function (e) { return e.dependent === dep && e.prerequisite === pre; })) {
            if (!wouldCreatePath(pre, dep, simState.dagEdges)) {
              simState.dagEdges.push({ dependent: dep, prerequisite: pre });
              showToast('Wired: ' + dep + ' needs ' + pre);
            }
          }
          renderDagSimulator(host);
        });
      }

      const addNodeBtn = host.querySelector('#dag-add-node-btn');
      if (addNodeBtn) {
        addNodeBtn.addEventListener('click', function () {
          const idInput = host.querySelector('#dag-new-id');
          const titleInput = host.querySelector('#dag-new-title');
          const rawId = ((idInput && idInput.value) || '').trim();
          const rawTitle = ((titleInput && titleInput.value) || '').trim();
          const newId = rawId || ('app-' + simState.nextCustomSeq);
          if (simState.dagNodes.some(function (n) { return n.id === newId; })) {
            simState.dagTrapAlert = {
              level: 'warn',
              title: 'Duplicate Bead ID `' + newId + '`',
              message: 'Task `' + newId + '` already exists in this graph. Pick a unique bead ID.'
            };
            renderDagSimulator(host);
            return;
          }
          simState.nextCustomSeq += 1;
          simState.dagNodes.push({
            id: newId,
            title: rawTitle || ('Custom Task ' + newId),
            status: 'open'
          });
          simState.selectedDep = newId;
          simState.dagTrapAlert = null;
          renderDagSimulator(host);
        });
      }

      const depSel = host.querySelector('#dag-dep-select');
      const preSel = host.querySelector('#dag-pre-select');
      if (depSel) depSel.addEventListener('change', function () { simState.selectedDep = depSel.value; });
      if (preSel) preSel.addEventListener('change', function () { simState.selectedPre = preSel.value; });

      const addEdgeBtn = host.querySelector('#dag-add-edge-btn');
      if (addEdgeBtn) {
        addEdgeBtn.addEventListener('click', function () {
          const dep = depSel ? depSel.value : simState.selectedDep;
          const pre = preSel ? preSel.value : simState.selectedPre;

          if (dep === pre) {
            simState.dagTrapAlert = {
              level: 'danger',
              title: 'Self-Dependency (`' + dep + '` needs `' + pre + '`)',
              message: 'A bead cannot depend on itself (`gc bd dep add ' + dep + ' ' + pre + '`). Select two distinct tasks where X needs Y.'
            };
            renderDagSimulator(host);
            return;
          }

          if (simState.dagEdges.some(function (e) { return e.dependent === dep && e.prerequisite === pre; })) {
            showToast('Dependency ' + dep + ' needs ' + pre + ' already wired');
            return;
          }

          // Check if `pre` already depends on `dep` (would create a cycle -> classic Temporal Trap!)
          if (wouldCreatePath(pre, dep, simState.dagEdges)) {
            simState.dagTrapAlert = {
              level: 'danger',
              title: 'Cycle Blocked! `' + pre + '` Already Depends on `' + dep + '`',
              message: 'Running `gc bd dep add ' + dep + ' ' + pre + '` says **`' + dep + '` needs `' + pre + '`**, which creates a deadlock cycle because `' + pre + '` already waits on `' + dep + '`! ' +
                'Remember: `gc bd dep add <dependent> <prerequisite>` always puts the **waiting task first** and the **prerequisite second**.',
              swapDep: pre,
              swapPre: dep
            };
            renderDagSimulator(host);
            return;
          }

          // Check if user wired a lower-numbered foundation task to need a higher-numbered later task
          const depNum = parseTrailingNumber(dep);
          const preNum = parseTrailingNumber(pre);
          if (depNum !== null && preNum !== null && depNum < preNum) {
            simState.dagEdges.push({ dependent: dep, prerequisite: pre });
            simState.dagTrapAlert = {
              level: 'warn',
              title: 'Double-Check Direction: Did You Mean `' + pre + '` Needs `' + dep + '`?',
              message: 'You wired `gc bd dep add ' + dep + ' ' + pre + '` (**`' + dep + '` needs `' + pre + '`**). Because `' + dep + '` is numbered earlier than `' + pre + '`, verify you did not fall into the chronological trap! If `' + pre + '` actually depends on `' + dep + '`, click the swap button.',
              swapDep: pre,
              swapPre: dep
            };
            renderDagSimulator(host);
            return;
          }

          simState.dagEdges.push({ dependent: dep, prerequisite: pre });
          simState.dagTrapAlert = null;
          showToast('Wired: ' + dep + ' needs ' + pre);
          renderDagSimulator(host);
        });
      }

      // Remove edge buttons (stop propagation so card doesn't toggle OPEN/CLOSED)
      host.querySelectorAll('[data-remove-edge]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          const parts = btn.getAttribute('data-remove-edge').split('|');
          simState.dagEdges = simState.dagEdges.filter(function (edge) {
            return !(edge.dependent === parts[0] && edge.prerequisite === parts[1]);
          });
          renderDagSimulator(host);
        });
      });

      // Toggle node status OPEN <-> CLOSED
      host.querySelectorAll('[data-toggle-node]').forEach(function (card) {
        card.addEventListener('click', function () {
          const id = card.getAttribute('data-toggle-node');
          const target = simState.dagNodes.find(function (n) { return n.id === id; });
          if (target) {
            target.status = target.status === 'closed' ? 'open' : 'closed';
            renderDagSimulator(host);
          }
        });
      });
    }

    /* ---------------- SIMULATOR 3: FORMULA & TIER RECOMMENDER ---------------- */
    function renderRecommenderSimulator(host) {
      const rec = recommendFormulaAndTier(simState.criteria);

      const objectives = [
        { value: 'greenfield-plan', label: 'greenfield-plan — Turn Idea into PRD & Bead DAG' },
        { value: 'feature-code', label: 'feature-code — Implement App / Feature Code' },
        { value: 'research-report', label: 'research-report — Read-Only Audit / Architecture Report' },
        { value: 'multi-review', label: 'multi-review — Multi-Lane Code & Security Review' },
        { value: 'iterative-gate', label: 'iterative-gate — Repeat Until Test/Eval Gate Passes' },
        { value: 'scheduled-order', label: 'scheduled-order — Recurring Patrol / Hygiene Automation' }
      ];

      const workflows = [
        { value: 'branch-refinery', label: 'branch-refinery — Isolated Worktree + Refinery Merge Gate' },
        { value: 'worktree-push', label: 'worktree-push — Isolated Worktree + Direct Push' },
        { value: 'local-direct', label: 'local-direct — Direct In-Place Working Tree Commit' }
      ];

      const depths = [
        { value: 'routine-ops', label: 'routine-ops — Fast Patrols, Hygiene & Deterministic Checks' },
        { value: 'standard-build', label: 'standard-build — Daily Feature Coding, Tests & Debugging' },
        { value: 'deep-architecture', label: 'deep-architecture — Complex Specs, Refactors & Quorum Synthesis' }
      ];

      host.innerHTML =
        '<div class="card">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">' +
            '<div>' +
              '<div class="lesson-kicker">Simulator 3 of 3 · Dispatch Decision Engine</div>' +
              '<h3 style="margin:0;font-size:1.16rem;">Formula &amp; Antigravity Model Tier Recommender</h3>' +
            '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              '<span class="tag tag-neon">' + escapeHtml(rec.formula) + '</span>' +
              '<span class="tag ' + escapeHtml(rec.tierTagClass) + '">Tier: ' + escapeHtml(rec.tier) + ' (' + escapeHtml(rec.agent) + ')</span>' +
            '</div>' +
          '</div>' +

          '<div class="builder-controls" style="margin-top:8px;">' +
            '<div class="field">' +
              '<label for="rec-objective">1. Task Objective</label>' +
              '<select class="select" id="rec-objective">' +
                objectives.map(function (o) {
                  return '<option value="' + escapeHtml(o.value) + '" ' + (simState.criteria.objective === o.value ? 'selected' : '') + '>' + escapeHtml(o.label) + '</option>';
                }).join('') +
              '</select>' +
            '</div>' +
            '<div class="field">' +
              '<label for="rec-workflow">2. Repo Workflow</label>' +
              '<select class="select" id="rec-workflow">' +
                workflows.map(function (w) {
                  return '<option value="' + escapeHtml(w.value) + '" ' + (simState.criteria.workflow === w.value ? 'selected' : '') + '>' + escapeHtml(w.label) + '</option>';
                }).join('') +
              '</select>' +
            '</div>' +
            '<div class="field">' +
              '<label for="rec-depth">3. Reasoning Depth</label>' +
              '<select class="select" id="rec-depth">' +
                depths.map(function (d) {
                  return '<option value="' + escapeHtml(d.value) + '" ' + (simState.criteria.depth === d.value ? 'selected' : '') + '>' + escapeHtml(d.label) + '</option>';
                }).join('') +
              '</select>' +
            '</div>' +
          '</div>' +

          '<div class="grid-2" style="margin:14px 0;">' +
            '<div class="mini-card" style="border-color:var(--neon);">' +
              '<h4><span>Recommended Formula / Primitive</span><span class="tag tag-neon">WORKFLOW</span></h4>' +
              '<div style="font-family:var(--mono);font-size:1.02rem;font-weight:700;color:var(--neon);margin:6px 0;">' + escapeHtml(rec.formulaTitle) + '</div>' +
              '<p>' + formatInlineCode(rec.rationale) + '</p>' +
            '</div>' +
            '<div class="mini-card" style="border-color:var(--carbon);">' +
              '<h4><span>Recommended Antigravity Tier</span><span class="tag ' + escapeHtml(rec.tierTagClass) + '">' + escapeHtml(rec.tier.toUpperCase()) + '</span></h4>' +
              '<div style="font-family:var(--mono);font-size:1.02rem;font-weight:700;color:var(--text-0);margin:6px 0;">' +
                escapeHtml(rec.model) + ' → Pool <code>' + escapeHtml(rec.agent) + '</code>' +
              '</div>' +
              '<p>Routed via headless <code>agy-gc</code> wrapper (<code>flock</code> workspace trust) on native WSL2 <code>ext4</code>.</p>' +
            '</div>' +
          '</div>' +

          '<div class="grid-2">' +
            '<div>' +
              '<div class="lesson-kicker" style="margin-bottom:6px;">Copyable `gc` Dispatch Snippet</div>' +
              '<div class="cmd-code-wrap">' +
                '<pre><code>' + escapeHtml(rec.gcSnippet) + '</code></pre>' +
                '<button class="btn btn-primary btn-sm copy-btn" data-copy-text="' + escapeHtml(rec.gcSnippet) + '" type="button">Copy</button>' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<div class="lesson-kicker" style="margin-bottom:6px;">Copyable `city.toml` / Order Config</div>' +
              '<div class="cmd-code-wrap">' +
                '<pre><code>' + escapeHtml(rec.cityToml) + '</code></pre>' +
                '<button class="btn btn-sm copy-btn" data-copy-text="' + escapeHtml(rec.cityToml) + '" type="button">Copy</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      ['objective', 'workflow', 'depth'].forEach(function (field) {
        const el = host.querySelector('#rec-' + field);
        if (el) {
          el.addEventListener('change', function () {
            simState.criteria[field] = el.value;
            renderRecommenderSimulator(host);
          });
        }
      });
    }

    render();
  }

  window.GCT.SIMULATORS = {
    LIFECYCLE_MODES: LIFECYCLE_MODES,
    DAG_PRESETS: DAG_PRESETS,
    mountSimulators: mountSimulators,
    recommendFormulaAndTier: recommendFormulaAndTier,
    computeDagState: computeDagState
  };
})();
