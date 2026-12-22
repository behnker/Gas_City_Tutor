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
   * 4. END-TO-END BUILD -> DEPLOY -> WISP/DOLT CLEANUP PIPELINE (7 Stages)
   * ========================================================================= */
  const END_TO_END_STAGES = [
    {
      num: 1,
      code: '01',
      id: 'initiate-wake',
      phase: 'BUILD & VERIFY',
      phaseTagClass: 'tag-neon',
      archZone: 'initiate',
      shortTitle: 'Initiate & Wake Rig',
      title: '01 · Initiate & Wake Rig',
      summary: 'Resume the dormant rig (`gc rig resume <rig>`), verify supervisor & Dolt `:3307` health, and frame the build via a Mayor architecture interview or `mol-idea-to-plan` PRD + parallel design exploration.',
      highlights: [
        'Newly attached or parked rigs start suspended — always run `gc rig resume <rig>` before dispatching pool work.',
        '`gastown.mayor` (Carbon) interviews for constraints or runs `mol-idea-to-plan` (6 review legs + human gate + 6 design legs).',
        'Durable intent enters the rig `.beads` `issues` table while ephemeral wisp churn remains near zero.'
      ],
      activeWorkers: '1 active (gastown.mayor · Carbon + rig Witness waking)',
      issuesRows: '42 durable rows (+1 Epic / PRD bead)',
      wispsRows: '18 ephemeral wisps (rig wake check)',
      doltHealth: 'HEALTHY · 14 ms SQL · 18 MB store',
      telemetry: {
        activeWorkers: '1 active',
        activeWorkersDetail: 'gastown.mayor [Carbon] + rig/witness waking (pools 0/6)',
        activeWorkersPct: 20,
        issuesCount: 42,
        issuesRows: '42 durable rows',
        issuesDetail: '+1 Epic / PRD spec bead recorded in permanent Capability Ledger',
        wispsCount: 18,
        wispsBloatedCount: 18,
        wispsRows: '18 wisps',
        wispsDetail: 'Minimal startup health wisps; pools idle until convoy sling',
        doltStatus: 'HEALTHY',
        doltTagClass: 'tag-hydrogen',
        doltHealth: '14 ms query · 18 MB chunks',
        doltDetail: 'Dolt :3307 responsive; gc status cache hydration <40 ms'
      },
      stateSnapshot:
        'rig_state: AWAKE (resumed from dormant)\n' +
        'planner:   gastown.mayor -> mol-idea-to-plan\n' +
        'artifacts: .prd-reviews/ + .designs/ + modular file contract\n' +
        'git_tree:  branch main (clean @ baseline)',
      commands:
        '# Wake dormant rig & kick off PRD / architecture decomposition\n' +
        'gc rig resume Gas_City_Tutor\n' +
        'gc status\n' +
        'IDEA=$(gc bd create "Gas_City_Tutor v2.2 Epic" --rig Gas_City_Tutor -t epic -p 1 --json | jq -r .id)\n' +
        'gc sling Gas_City_Tutor/agy "$IDEA" --on mol-idea-to-plan',
      gcCmd:
        '# Wake dormant rig & kick off PRD / architecture decomposition\n' +
        'gc rig resume Gas_City_Tutor\n' +
        'gc status\n' +
        'IDEA=$(gc bd create "Gas_City_Tutor v2.2 Epic" --rig Gas_City_Tutor -t epic -p 1 --json | jq -r .id)\n' +
        'gc sling Gas_City_Tutor/agy "$IDEA" --on mol-idea-to-plan'
    },
    {
      num: 2,
      code: '02',
      id: 'scaffold-convoy',
      phase: 'BUILD & VERIFY',
      phaseTagClass: 'tag-neon',
      archZone: 'dag',
      shortTitle: 'Scaffold & "X needs Y" Convoy',
      title: '02 · Scaffold & "X needs Y" Convoy',
      summary: 'Mayor commits the shared modular contract scaffold first, files scoped task beads (`gc bd create --rig <rig>`), wires `"X needs Y"` dependencies (`gc bd dep add <dependent> <prerequisite>`), verifies `gc bd blocked`, and groups everything with `gc convoy create`.',
      highlights: [
        'Scaffold shared exports (`window.GCT.*`) once on `main` so parallel workers own disjoint files with zero merge collisions.',
        'Always read `gc bd dep add <dependent> <prerequisite>` aloud as **"X needs Y"** and confirm via `gc bd blocked`.',
        '`gc convoy create` binds every task into a single live progress tracker (`closed / total`) without pre-assigning workers.'
      ],
      activeWorkers: '2 active (Mayor wiring DAG + rig Witness ready)',
      issuesRows: '48 durable rows (+5 scoped tasks + 1 convoy)',
      wispsRows: '24 ephemeral wisps (DAG & convoy metadata)',
      doltHealth: 'HEALTHY · 16 ms SQL · 18 MB store',
      telemetry: {
        activeWorkers: '2 active',
        activeWorkersDetail: 'gastown.mayor [Carbon] + rig/witness [Neon] · 0 pool workers',
        activeWorkersPct: 30,
        issuesCount: 48,
        issuesRows: '48 durable rows',
        issuesDetail: '+5 file-scoped task beads + 1 release convoy wired via "X needs Y"',
        wispsCount: 24,
        wispsBloatedCount: 310,
        wispsRows: '24 wisps',
        wispsDetail: '3 root tasks READY (0 blockers), 2 integration tasks BLOCKED',
        doltStatus: 'HEALTHY',
        doltTagClass: 'tag-hydrogen',
        doltHealth: '16 ms query · 18 MB chunks',
        doltDetail: 'DAG edges indexed in Dolt; gc graph & gc bd blocked instant'
      },
      stateSnapshot:
        'scaffold:  committed modular contracts on main\n' +
        'ready:     3 parallel module beads (0 open blockers)\n' +
        'blocked:   1 integration/deploy bead (waiting on module beads)\n' +
        'convoy:    gct-fxl tracking 0/4 closed',
      commands:
        '# File scoped rig beads, wire "X needs Y", verify blocked queue & create convoy\n' +
        'SIM=$(gc bd create "Add Simulators 4 & 5 in js/simulators.js" --rig Gas_City_Tutor -t task -p 1 --json | jq -r .id)\n' +
        'CUR=$(gc bd create "Add Lesson 13 & Field Guide cards" --rig Gas_City_Tutor -t task -p 1 --json | jq -r .id)\n' +
        'SHIP=$(gc bd create "Integrate v2.2 badges, smoke-test.sh & deploy" --rig Gas_City_Tutor -t task -p 1 --json | jq -r .id)\n' +
        'gc bd dep add "$SHIP" "$SIM"   # SHIP needs SIM\n' +
        'gc bd dep add "$SHIP" "$CUR"   # SHIP needs CUR\n' +
        'gc bd blocked --rig Gas_City_Tutor\n' +
        'gc convoy create "Gas_City_Tutor v2.2 Release" "$SIM" "$CUR" "$SHIP"',
      gcCmd:
        '# File scoped rig beads, wire "X needs Y", verify blocked queue & create convoy\n' +
        'SIM=$(gc bd create "Add Simulators 4 & 5 in js/simulators.js" --rig Gas_City_Tutor -t task -p 1 --json | jq -r .id)\n' +
        'CUR=$(gc bd create "Add Lesson 13 & Field Guide cards" --rig Gas_City_Tutor -t task -p 1 --json | jq -r .id)\n' +
        'SHIP=$(gc bd create "Integrate v2.2 badges, smoke-test.sh & deploy" --rig Gas_City_Tutor -t task -p 1 --json | jq -r .id)\n' +
        'gc bd dep add "$SHIP" "$SIM"   # SHIP needs SIM\n' +
        'gc bd dep add "$SHIP" "$CUR"   # SHIP needs CUR\n' +
        'gc bd blocked --rig Gas_City_Tutor\n' +
        'gc convoy create "Gas_City_Tutor v2.2 Release" "$SIM" "$CUR" "$SHIP"'
    },
    {
      num: 3,
      code: '03',
      id: 'parallel-grind',
      phase: 'BUILD & VERIFY',
      phaseTagClass: 'tag-carbon',
      archZone: 'grind',
      shortTitle: 'Parallel Multi-Tier Pool Grind',
      title: '03 · Parallel Multi-Tier Pool Grind',
      summary: '`gc sling` dispatches unblocked beads across multi-tier pools **without `--assignee`**; Reconciler `scale_check` spawns workers; each worker atomically claims hidden wisps via `gc hook --claim --drain-ack --json`, refreshes heartbeat leases, and isolates commits (`mol-polecat-work` worktrees or `flock` modular ownership).',
      highlights: [
        'Never pass `--assignee` when slinging to a pool — unclaimed routed wisps are what trigger Reconciler `scale_check` to spawn workers.',
        'Workers MUST claim via `gc hook --claim --drain-ack --json` (never `gc bd ready`, which hides unclaimed ephemeral wisps) and run `gc bd heartbeat`.',
        'Commit isolation uses either dedicated `.gc/worktrees/` branches (`mol-polecat-work`) or serialized `flock /tmp/gct-git.lock` per owned module (`mol-do-work`).'
      ],
      activeWorkers: '5 active (3 parallel pool workers + Witness + Mayor)',
      issuesRows: '48 durable rows (3 IN_PROGRESS · leases healthy)',
      wispsRows: '62 ephemeral wisps (molecule steps + 30s patrols)',
      doltHealth: 'ACTIVE · 24 ms SQL · 19 MB store',
      telemetry: {
        activeWorkers: '5 active',
        activeWorkersDetail: '3 parallel pool workers (Carbon/Neon/Kilo) + Witness + Mayor',
        activeWorkersPct: 88,
        issuesCount: 48,
        issuesRows: '48 durable rows',
        issuesDetail: '3 tasks IN_PROGRESS with active 4m heartbeat leases; 1 task BLOCKED',
        wispsCount: 62,
        wispsBloatedCount: 2940,
        wispsRows: '62 wisps',
        wispsDetail: '15 mol-do-work / mol-polecat-work step wisps + Witness 30s patrol ticks',
        doltStatus: 'ACTIVE',
        doltTagClass: 'tag-neon',
        doltHealth: '24 ms query · 19 MB chunks',
        doltDetail: 'Concurrent wisp claims & heartbeat lease updates flowing cleanly'
      },
      stateSnapshot:
        'pool_slots: agy-1 [WORKING], agy-neon-1 [WORKING], kilo-free-1 [WORKING]\n' +
        'claim_hook: gc hook --claim --drain-ack --json -> claimed step wisp\n' +
        'isolation:  mol-polecat-work worktrees OR flock /tmp/gct-git.lock\n' +
        'witness:    all worker leases healthy (<60s since last heartbeat)',
      commands:
        '# 1. Dispatch ready beads to pools WITHOUT --assignee\n' +
        'gc sling Gas_City_Tutor/agy "$SIM" --on mol-do-work\n' +
        'gc sling Gas_City_Tutor/agy-neon "$CUR" --on mol-do-work\n\n' +
        '# 2. Inside each spawned pool worker: claim wisp, heartbeat lease & isolate commit\n' +
        'gc hook --claim --drain-ack --json\n' +
        'gc bd update "$SIM" --claim && gc bd heartbeat "$SIM"\n' +
        'node --check js/simulators.js\n' +
        'flock /tmp/gct-git.lock sh -c \'git add js/simulators.js && git commit -m "feat(simulators): add v2.2 simulators"\'',
      gcCmd:
        '# 1. Dispatch ready beads to pools WITHOUT --assignee\n' +
        'gc sling Gas_City_Tutor/agy "$SIM" --on mol-do-work\n' +
        'gc sling Gas_City_Tutor/agy-neon "$CUR" --on mol-do-work\n\n' +
        '# 2. Inside each spawned pool worker: claim wisp, heartbeat lease & isolate commit\n' +
        'gc hook --claim --drain-ack --json\n' +
        'gc bd update "$SIM" --claim && gc bd heartbeat "$SIM"\n' +
        'node --check js/simulators.js\n' +
        'flock /tmp/gct-git.lock sh -c \'git add js/simulators.js && git commit -m "feat(simulators): add v2.2 simulators"\''
    },
    {
      num: 4,
      code: '04',
      id: 'verify-land',
      phase: 'BUILD & VERIFY',
      phaseTagClass: 'tag-hydrogen',
      archZone: 'verify',
      shortTitle: 'Verification Gate & Convoy Land',
      title: '04 · Verification Gate & Convoy Land',
      summary: 'Run automated verification (`bash smoke-test.sh`, `gc lint`), land merges via Refinery or record ADR-0009 typed outcomes (`gc.work_outcome=shipped` + `gc.work_commit`), exit cleanly via `gc runtime drain-ack`, and run `gc convoy check` to auto-close the completed convoy.',
      highlights: [
        'Every shipped bead records `gc.outcome=pass`, `gc.work_outcome=shipped`, `gc.work_commit=<SHA>`, and `gc.work_verification` in the Capability Ledger.',
        'Ephemeral workers MUST finish with `gc runtime drain-ack` so pool slots release immediately with zero zombie processes.',
        '`gc convoy check` verifies all tracked child beads are closed and transitions the parent convoy to `CLOSED`.'
      ],
      activeWorkers: '1 active (workers drained via drain-ack · 0 zombies)',
      issuesRows: '48 durable rows (4/4 tasks CLOSED · convoy landed)',
      wispsRows: '74 ephemeral wisps (molecule steps closed)',
      doltHealth: 'HEALTHY · 19 ms SQL · 20 MB store',
      telemetry: {
        activeWorkers: '1 active',
        activeWorkersDetail: '3/3 pool workers ran gc runtime drain-ack & exited; Witness awake',
        activeWorkersPct: 18,
        issuesCount: 48,
        issuesRows: '48 durable rows',
        issuesDetail: 'All tasks CLOSED with ADR-0009 gc.work_commit SHAs; convoy 100% complete',
        wispsCount: 74,
        wispsBloatedCount: 5820,
        wispsRows: '74 wisps',
        wispsDetail: 'Step & drain wisps closed (sitting in wisps table until TTL / prune)',
        doltStatus: 'HEALTHY',
        doltTagClass: 'tag-hydrogen',
        doltHealth: '19 ms query · 20 MB chunks',
        doltDetail: 'Full work -> commit -> verification lineage committed to Dolt'
      },
      stateSnapshot:
        'smoke_gate: bash smoke-test.sh PASS · gc lint PASS\n' +
        'ledger:     gc.work_outcome=shipped · gc.work_commit=7a91e3c\n' +
        'workers:    DRAINED (gc runtime drain-ack acknowledged)\n' +
        'convoy:     gct-fxl -> CLOSED (all children complete)',
      commands:
        '# Verify full suite + PackV2 lint, record ADR-0009 shipped outcome, drain & close convoy\n' +
        'bash smoke-test.sh && gc lint .\n' +
        'COMMIT=$(git rev-parse HEAD)\n' +
        'gc bd update "$SHIP" --set-metadata gc.outcome=pass --set-metadata gc.work_outcome=shipped \\\n' +
        '  --set-metadata gc.work_commit="$COMMIT" --set-metadata gc.work_branch=main --status=closed\n' +
        'gc convoy check\n' +
        'gc runtime drain-ack',
      gcCmd:
        '# Verify full suite + PackV2 lint, record ADR-0009 shipped outcome, drain & close convoy\n' +
        'bash smoke-test.sh && gc lint .\n' +
        'COMMIT=$(git rev-parse HEAD)\n' +
        'gc bd update "$SHIP" --set-metadata gc.outcome=pass --set-metadata gc.work_outcome=shipped \\\n' +
        '  --set-metadata gc.work_commit="$COMMIT" --set-metadata gc.work_branch=main --status=closed\n' +
        'gc convoy check\n' +
        'gc runtime drain-ack'
    },
    {
      num: 5,
      code: '05',
      id: 'cloud-publish',
      phase: 'CLOUD PUBLISH',
      phaseTagClass: 'tag-neon',
      archZone: 'deploy',
      shortTitle: 'Cloud Publish & PackV2',
      title: '05 · Cloud Publish & PackV2 Distribution',
      summary: 'Push verified `main` to GitHub -> GitHub Actions runs the headless smoke gate -> deploy static web assets + `/llms.txt` to Cloudflare Pages/Workers (`npx wrangler deploy`) -> distribute the PackV2 commands/skills into any Gas City (`gc import add <repo> --name tutor`).',
      highlights: [
        'GitHub Actions runs `bash smoke-test.sh` (Node VM harness + local HTTP check) before publishing to Cloudflare edge.',
        'Serving `/llms.txt` alongside `index.html` lets external AI agents ingest your city playbooks at zero runtime compute cost.',
        '`gc import add <repo> --name tutor` mounts `gc tutor serve`, `gc tutor guide`, and `skills/best-practices/SKILL.md` into any city.'
      ],
      activeWorkers: '1 active (rig Witness still patrolling every 30s!)',
      issuesRows: '48 durable rows (release SHA permanently linked)',
      wispsRows: '86 ephemeral wisps (+120/hr idle patrol churn starting!)',
      doltHealth: 'WATCH · 34 ms SQL (idle rig still ticking)',
      telemetry: {
        activeWorkers: '1 active',
        activeWorkersDetail: 'Deploy finished, BUT rig Witness/dispatcher still running 30s patrols!',
        activeWorkersPct: 16,
        issuesCount: 48,
        issuesRows: '48 durable rows',
        issuesDetail: 'Durable release history complete; 0 open backlog items remain',
        wispsCount: 86,
        wispsBloatedCount: 8150,
        wispsRows: '86 wisps (+rising)',
        wispsDetail: 'Notice: idle unparked rig + 30s orders add ~120 wisps/hr (~3,000+/day)!',
        doltStatus: 'WATCH',
        doltTagClass: 'tag-warning',
        doltHealth: '34 ms query · 23 MB chunks',
        doltDetail: 'Shipped live! Next critical Day-2 move: park the idle rig to stop churn'
      },
      stateSnapshot:
        'github_ci:  main pushed -> smoke-test.sh workflow GREEN\n' +
        'cloudflare: npx wrangler deploy -> live edge + /llms.txt 200 OK\n' +
        'pack_v2:    gc import add <repo> --name tutor -> commands mounted\n' +
        'day2_alert: rig still awake with 0 open tasks (generating patrol wisps)',
      commands:
        '# Push to GitHub CI, deploy static assets + /llms.txt to Cloudflare, and import PackV2\n' +
        'git push origin main\n' +
        'npx wrangler deploy\n' +
        'curl -fsSI https://gas-city-tutor.ralph-behnke91.workers.dev/llms.txt\n' +
        'gc import add https://github.com/behnker/Gas_City_Tutor --name tutor',
      gcCmd:
        '# Push to GitHub CI, deploy static assets + /llms.txt to Cloudflare, and import PackV2\n' +
        'git push origin main\n' +
        'npx wrangler deploy\n' +
        'curl -fsSI https://gas-city-tutor.ralph-behnke91.workers.dev/llms.txt\n' +
        'gc import add https://github.com/behnker/Gas_City_Tutor --name tutor'
    },
    {
      num: 6,
      code: '06',
      id: 'park-idle-rig',
      phase: 'DAY-2 HYGIENE',
      phaseTagClass: 'tag-amber',
      archZone: 'park',
      shortTitle: 'Park Idle Rig (Stop Churn)',
      title: '06 · Park Idle Rig (Stop Wisp Churn)',
      summary: 'Run `gc rig suspend <rig>` as soon as the rig backlog is drained so per-rig Witness, Refinery, and order dispatchers stop running 30-second patrols and generating thousands of new patrol wisps on an idle repository.',
      highlights: [
        'An awake rig with 0 open beads still runs 30s Witness/order ticks — burning free/paid tokens and writing ~2,880–3,000+ wisps/day.',
        '`gc rig suspend <rig>` cleanly stops per-rig background sessions while preserving 100% of your Git history and `.beads` data.',
        'Whenever new work arrives tomorrow, one `gc rig resume <rig>` wakes the rig back up in seconds.'
      ],
      activeWorkers: '0 rig sessions (parked via gc rig suspend · 0 token burn)',
      issuesRows: '48 durable rows (100% preserved while suspended)',
      wispsRows: '86 ephemeral wisps (growth FROZEN at +0/hr)',
      doltHealth: 'STABILIZED · 0 idle writes/min (ready for GC)',
      telemetry: {
        activeWorkers: '0 rig sessions',
        activeWorkersDetail: 'Gas_City_Tutor SUSPENDED — Witness & patrol orders cleanly parked',
        activeWorkersPct: 0,
        issuesCount: 48,
        issuesRows: '48 durable rows',
        issuesDetail: 'All 48 permanent Capability Ledger beads remain queryable anytime',
        wispsCount: 86,
        wispsBloatedCount: 10420,
        wispsRows: '86 wisps (frozen)',
        wispsDetail: 'New patrol wisp creation halted (+0/hr vs +3,000+/day when unparked!)',
        doltStatus: 'STABILIZED',
        doltTagClass: 'tag-neon',
        doltHealth: '17 ms query · 0 idle writes',
        doltDetail: 'Churn stopped; ready for Step 07 Wisp Compaction & Dolt chunk GC'
      },
      stateSnapshot:
        'rig_status: SUSPENDED (gc rig suspend Gas_City_Tutor)\n' +
        'patrols:    0 running (stopped 30s Witness & order:* wisp loop)\n' +
        'token_burn: $0.00 / 0 Neurons while parked\n' +
        'wake_cmd:   gc rig resume Gas_City_Tutor (whenever next sprint starts)',
      commands:
        '# Verify 0 remaining ready/in-progress work, then suspend the idle rig\n' +
        'gc ready --rig Gas_City_Tutor\n' +
        'gc rig suspend Gas_City_Tutor\n' +
        'gc status',
      gcCmd:
        '# Verify 0 remaining ready/in-progress work, then suspend the idle rig\n' +
        'gc ready --rig Gas_City_Tutor\n' +
        'gc rig suspend Gas_City_Tutor\n' +
        'gc status'
    },
    {
      num: 7,
      code: '07',
      id: 'wisp-compaction-gc',
      phase: 'DAY-2 HYGIENE',
      phaseTagClass: 'tag-hydrogen',
      archZone: 'gc',
      shortTitle: 'Wisp Compaction & Dolt GC',
      title: '07 · Wisp Compaction & Dolt GC',
      summary: 'Keep `issues` (your durable Capability Ledger) forever, but aggressively prune `wisps` (ephemeral `order:*` runs, molecule step wisps, patrol heartbeats). Default 7-day wisp retention + 30s orders create ~3,000+ wisps/day (10,000+ rows stalling `gc status` cache hydration and `gc doctor`). Apply the 3-step policy + batch prune + `gc maintenance dolt-gc` cleanup.',
      highlights: [
        'NEVER delete closed `issues` — they hold your permanent ADR-0009 `gc.work_commit` ledger and `mol-polecat-report` findings.',
        'Set `[beads.policies.order_tracking] delete_after_close = "1h"` + `[maintenance.dolt] enabled = true` in `city.toml` to cap future wisp retention.',
        'Audit `wisps` via `gc bd sql`, batch-delete expired `>1h` closed `order:*` wisps with `gc bd delete --from-file`, then run `gc maintenance dolt-gc`.'
      ],
      activeWorkers: '0 rig sessions (clean idle city · instant CLI)',
      issuesRows: '48 durable rows (100% KEPT — Capability Ledger intact)',
      wispsRows: '6 active/recent wisps (pruned >1h closed wisps!)',
      doltHealth: 'OPTIMAL · 9 ms SQL · 11 MB compacted',
      telemetry: {
        activeWorkers: '0 rig sessions',
        activeWorkersDetail: 'Clean idle city; Dolt maintenance GC complete',
        activeWorkersPct: 0,
        issuesCount: 48,
        issuesRows: '48 durable rows (KEPT)',
        issuesDetail: '100% of durable issues & ADR-0009 commit lineage preserved!',
        wispsCount: 6,
        wispsBloatedCount: 10890,
        wispsRows: '6 wisps (pruned!)',
        wispsDetail: 'Reclaimed expired >1h closed order:* & molecule wisps (vs 10,890+ bloated rows)',
        doltStatus: 'OPTIMAL',
        doltTagClass: 'tag-hydrogen',
        doltHealth: '9 ms query · 11 MB (-52% disk)',
        doltDetail: 'gc status cache hydration & gc doctor run in <35 ms instead of multi-second stalls'
      },
      stateSnapshot:
        'issues_table: 48 rows KEPT (epics, features, reports, ADR-0009 SHAs)\n' +
        'wisps_table:  6 rows (<1h recent) · >1h closed order:* wisps deleted\n' +
        'policy:       delete_after_close = "1h" · [maintenance.dolt] enabled = true\n' +
        'dolt_chunks:  compacted via gc maintenance dolt-gc (11 MB clean)',
      commands:
        '# Step 1 (city.toml): [beads.policies.order_tracking] delete_after_close = "1h" + [maintenance.dolt] enabled = true\n' +
        '# Step 2: Audit wisps table & batch-reclaim expired >1h closed order:* wisps\n' +
        'gc bd sql "SELECT status, count(*) FROM wisps GROUP BY status"\n' +
        'gc bd sql --csv "SELECT id FROM wisps WHERE status = \'closed\' AND id LIKE \'order:%\' AND updated_at < NOW() - INTERVAL 1 HOUR" \\\n' +
        '  | tail -n +2 > /tmp/expired-order-wisps.txt\n' +
        'gc bd delete --from-file /tmp/expired-order-wisps.txt --force\n\n' +
        '# Step 3: Compact & reclaim dead Dolt disk chunks\n' +
        'gc maintenance dolt-gc',
      gcCmd:
        '# Step 1 (city.toml): [beads.policies.order_tracking] delete_after_close = "1h" + [maintenance.dolt] enabled = true\n' +
        '# Step 2: Audit wisps table & batch-reclaim expired >1h closed order:* wisps\n' +
        'gc bd sql "SELECT status, count(*) FROM wisps GROUP BY status"\n' +
        'gc bd sql --csv "SELECT id FROM wisps WHERE status = \'closed\' AND id LIKE \'order:%\' AND updated_at < NOW() - INTERVAL 1 HOUR" \\\n' +
        '  | tail -n +2 > /tmp/expired-order-wisps.txt\n' +
        'gc bd delete --from-file /tmp/expired-order-wisps.txt --force\n\n' +
        '# Step 3: Compact & reclaim dead Dolt disk chunks\n' +
        'gc maintenance dolt-gc'
    }
  ];

  const WISP_CLEANUP_PROTOCOL = [
    {
      step: 'Step 1 of 3',
      title: 'Configure 1-Hour Order Wisp TTL & Automated Dolt Maintenance in `city.toml`',
      tag: 'city.toml',
      tagClass: 'tag-neon',
      snippet:
        '# ~/gas-city/city.toml — Prevent 7-day wisp accumulation (~3,000+ wisps/day)\n' +
        '[beads.policies.order_tracking]\n' +
        'delete_after_close = "1h"\n\n' +
        '[maintenance.dolt]\n' +
        'enabled = true\n\n' +
        '# Hot-apply policy without restarting active sessions:\n' +
        '# gc config show && gc reload --soft'
    },
    {
      step: 'Step 2 of 3',
      title: 'Audit `wisps` Counts & Batch-Reclaim Expired `>1h` Closed `order:*` Wisps',
      tag: 'SQL + Batch Delete',
      tagClass: 'tag-amber',
      snippet:
        '# Inspect durable issues vs ephemeral wisps row counts\n' +
        'gc bd sql "SELECT status, count(*) FROM wisps GROUP BY status"\n\n' +
        '# Export expired (>1h closed) order:* tracking wisp IDs & batch-delete safely\n' +
        'gc bd sql --csv "SELECT id FROM wisps WHERE status = \'closed\' AND id LIKE \'order:%\' AND updated_at < NOW() - INTERVAL 1 HOUR" \\\n' +
        '  | tail -n +2 > /tmp/expired-order-wisps.txt\n' +
        'wc -l /tmp/expired-order-wisps.txt\n' +
        'gc bd delete --from-file /tmp/expired-order-wisps.txt --force'
    },
    {
      step: 'Step 3 of 3',
      title: 'Reclaim Dead Dolt Storage Chunks & Verify Data-Plane Latency',
      tag: 'Dolt GC',
      tagClass: 'tag-hydrogen',
      snippet:
        '# Reclaim unreferenced Dolt prolly-tree disk chunks after batch wisp deletion\n' +
        'gc maintenance dolt-gc\n' +
        'gc dolt health\n' +
        'gc doctor'
    }
  ];

  /* =========================================================================
   * 5. 11-PROVIDER FREE-TOKEN WATERFALL, 429 FAILOVER & city.toml GENERATOR
   *    (Companion PackV2 v1.2: https://github.com/behnker/gc-free-router)
   * ========================================================================= */
  const FREE_TOKEN_PROVIDERS = [
    {
      id: 'cloudflare',
      num: 1,
      name: 'Cloudflare Workers AI',
      shortName: 'Cloudflare Workers AI',
      consoleUrl: 'https://dash.cloudflare.com/',
      endpoint: 'https://api.cloudflare.com/client/v4/accounts/<ID>/ai/v1',
      quota: '10,000 Neurons/day (9,500 watermark · resets 00:00 UTC)',
      guardrail: 'Hard local pre-flight cutoff at 9,500 Neurons/day (95% watermark) defeats Workers Paid $0.011/1k trap',
      privacy: 'private-safe',
      trainsOnData: false,
      trainsOnDataLabel: 'No (Private-Safe)',
      envKey: 'CLOUDFLARE_API_TOKEN',
      addKeyCmd: 'save-cloudflare-key',
      keyless: false,
      defaultConfigured: true,
      codingModel: '@cf/qwen/qwen2.5-coder-32b-instruct',
      patrolModel: '@cf/meta/llama-3.1-8b-instruct-fast',
      activeDefaultModels: [
        '@cf/qwen/qwen2.5-coder-32b-instruct',
        '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
        '@cf/meta/llama-3.1-8b-instruct-fast'
      ],
      exhaustLabel: '9,500-Neuron Cap',
      dailyCapacityK: 428
    },
    {
      id: 'groq',
      num: 2,
      name: 'Groq LPU Cloud',
      shortName: 'Groq LPU',
      consoleUrl: 'https://console.groq.com/keys',
      endpoint: 'https://api.groq.com/openai/v1',
      quota: 'Free developer RPM/RPD & TPD per model',
      guardrail: 'Instant Retry-After 429 cooldown + $0 developer key policy (does not train on API prompts)',
      privacy: 'private-safe',
      trainsOnData: false,
      trainsOnDataLabel: 'No (Private-Safe)',
      envKey: 'GROQ_API_KEY',
      addKeyCmd: 'gc freerouter add-key groq',
      keyless: false,
      defaultConfigured: true,
      codingModel: 'openai/gpt-oss-120b',
      patrolModel: 'openai/gpt-oss-20b',
      activeDefaultModels: [
        'openai/gpt-oss-120b',
        'qwen/qwen3.8-27b',
        'openai/gpt-oss-20b'
      ],
      exhaustLabel: '429 RPM/TPD',
      dailyCapacityK: 500
    },
    {
      id: 'gemini',
      num: 3,
      name: 'Google AI Studio (Gemini)',
      shortName: 'Google AI Studio',
      consoleUrl: 'https://aistudio.google.com/apikey',
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai',
      quota: 'gemini-2.5-flash & flash-lite 1M context (Free RPM/RPD)',
      guardrail: 'Unpaid AI Studio tier logs/trains on prompts outside EEA; blocked automatically on private repos',
      privacy: 'oss-only',
      trainsOnData: true,
      trainsOnDataLabel: 'Yes — Free Tier Logs/Trains (OSS Only)',
      envKey: 'GEMINI_API_KEY',
      addKeyCmd: 'gc freerouter add-key gemini',
      keyless: false,
      defaultConfigured: true,
      codingModel: 'gemini-2.5-flash',
      patrolModel: 'gemini-2.5-flash-lite',
      activeDefaultModels: [
        'gemini-2.5-flash',
        'gemini-2.5-flash-lite'
      ],
      exhaustLabel: '429 RPD Cap',
      dailyCapacityK: 650
    },
    {
      id: 'nvidia',
      num: 4,
      name: 'NVIDIA NIM Build',
      shortName: 'NVIDIA NIM',
      consoleUrl: 'https://build.nvidia.com/',
      endpoint: 'https://integrate.api.nvidia.com/v1',
      quota: 'Free developer prototyping tier · ~40 RPM cap',
      guardrail: '~40 RPM sliding window breaker + zero-training prototyping endpoint',
      privacy: 'private-safe',
      trainsOnData: false,
      trainsOnDataLabel: 'No (Private-Safe)',
      envKey: 'NVIDIA_API_KEY',
      addKeyCmd: 'gc freerouter add-key nvidia',
      keyless: false,
      defaultConfigured: true,
      codingModel: 'qwen/qwen2.5-coder-32b-instruct',
      patrolModel: 'meta/llama-3.3-70b-instruct',
      activeDefaultModels: [
        'qwen/qwen2.5-coder-32b-instruct',
        'meta/llama-3.3-70b-instruct'
      ],
      exhaustLabel: '429 (40 RPM)',
      dailyCapacityK: 460
    },
    {
      id: 'zai',
      num: 5,
      name: 'Z.AI (Zhipu GLM)',
      shortName: 'Z.AI (GLM)',
      consoleUrl: 'https://z.ai/',
      endpoint: 'https://api.z.ai/api/paas/v4',
      quota: 'glm-4.7-flash free tier (concurrency=1 enforced)',
      guardrail: 'Strict concurrency=1 in-flight semaphore overflows parallel calls cleanly + oss-only filter',
      privacy: 'oss-only',
      trainsOnData: true,
      trainsOnDataLabel: 'Yes — Free Tier Logs/Trains (OSS Only)',
      envKey: 'ZAI_API_KEY',
      addKeyCmd: 'gc freerouter add-key zai',
      keyless: false,
      defaultConfigured: false,
      codingModel: 'glm-4.7-flash',
      patrolModel: 'glm-4.7-flash',
      activeDefaultModels: [
        'glm-4.7-flash'
      ],
      exhaustLabel: '429 / Busy (c=1)',
      dailyCapacityK: 340
    },
    {
      id: 'kilo',
      num: 6,
      name: 'Kilo AI Gateway',
      shortName: 'Kilo AI (:free)',
      consoleUrl: 'https://app.kilo.ai/',
      endpoint: 'https://api.kilo.ai/api/openrouter/v1',
      quota: 'Curated $0 :free coding models on app.kilo.ai',
      guardrail: 'Strict kilo/auto:free & :free suffix allowlist ($0-only; oss-only filter)',
      privacy: 'oss-only',
      trainsOnData: true,
      trainsOnDataLabel: 'Yes — Free Tier Logs/Trains (OSS Only)',
      envKey: 'KILO_API_KEY',
      addKeyCmd: 'gc freerouter add-key kilo',
      keyless: false,
      defaultConfigured: true,
      codingModel: 'kilo/auto:free',
      patrolModel: 'kilo/auto:free',
      activeDefaultModels: [
        'kilo/auto:free'
      ],
      exhaustLabel: '429 Throttle',
      dailyCapacityK: 540
    },
    {
      id: 'opencode',
      num: 7,
      name: 'OpenCode Console (Zen)',
      shortName: 'OpenCode Zen',
      consoleUrl: 'https://opencode.ai/',
      endpoint: 'https://opencode.ai/zen/v1',
      quota: 'Rotating $0 free models in OpenCode Console',
      guardrail: 'Strict $0 Zen catalog model IDs allowlist (blocks non-zero IDs pre-flight)',
      privacy: 'oss-only',
      trainsOnData: true,
      trainsOnDataLabel: 'Yes — Free Tier Logs/Trains (OSS Only)',
      envKey: 'OPENCODE_API_KEY',
      addKeyCmd: 'gc freerouter add-key opencode',
      keyless: false,
      defaultConfigured: false,
      codingModel: 'big-pickle',
      patrolModel: 'big-pickle',
      activeDefaultModels: [
        'big-pickle'
      ],
      exhaustLabel: '429 Throttle',
      dailyCapacityK: 300
    },
    {
      id: 'tokenrouter',
      num: 8,
      name: 'TokenRouter',
      shortName: 'TokenRouter',
      consoleUrl: 'https://tokenrouter.com/',
      endpoint: 'https://api.tokenrouter.com/v1',
      quota: 'Dedicated -free models ($0/M input & output)',
      guardrail: 'Strict -free model suffix + $0 hard spend cap',
      privacy: 'oss-only',
      trainsOnData: true,
      trainsOnDataLabel: 'Yes — Free Tier Logs/Trains (OSS Only)',
      envKey: 'TOKENROUTER_API_KEY',
      addKeyCmd: 'gc freerouter add-key tokenrouter',
      keyless: false,
      defaultConfigured: false,
      codingModel: 'deepseek/deepseek-chat-free',
      patrolModel: 'deepseek/deepseek-chat-free',
      activeDefaultModels: [
        'deepseek/deepseek-chat-free'
      ],
      exhaustLabel: '429 Cap',
      dailyCapacityK: 280
    },
    {
      id: 'blockrun',
      num: 9,
      name: 'BlockRun',
      shortName: 'BlockRun',
      consoleUrl: 'https://blockrun.ai/',
      endpoint: 'https://api.blockrun.ai/v1',
      quota: '$0 open-weight flash models (paid x402 disabled)',
      guardrail: 'x402 paid micropayments hard-disabled ($0 :free tier only)',
      privacy: 'oss-only',
      trainsOnData: true,
      trainsOnDataLabel: 'Yes — Free Tier Logs/Trains (OSS Only)',
      envKey: 'BLOCKRUN_API_KEY',
      addKeyCmd: 'gc freerouter add-key blockrun',
      keyless: false,
      defaultConfigured: false,
      codingModel: 'meta-llama/llama-3.3-70b-instruct:free',
      patrolModel: 'meta-llama/llama-3.3-70b-instruct:free',
      activeDefaultModels: [
        'meta-llama/llama-3.3-70b-instruct:free'
      ],
      exhaustLabel: '429 Cap',
      dailyCapacityK: 240
    },
    {
      id: 'ovhcloud',
      num: 10,
      name: 'OVHcloud AI Endpoints',
      shortName: 'OVHcloud EU (Keyless)',
      consoleUrl: 'https://endpoints.ai.cloud.ovh.net/',
      endpoint: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1',
      quota: 'Keyless "" anonymous EU sandbox',
      guardrail: 'Low-RPM circuit breaker · active out-of-the-box with 0 keys (EU GDPR zero-training)',
      privacy: 'private-safe',
      trainsOnData: false,
      trainsOnDataLabel: 'No (Private-Safe)',
      envKey: 'OVHCLOUD_API_KEY',
      addKeyCmd: 'gc freerouter add-key ovhcloud',
      keyless: true,
      defaultConfigured: true,
      codingModel: 'DeepSeek-V4.1-Flash-1017',
      patrolModel: 'Mistral-Small-3.2-24B-Instruct-2506',
      activeDefaultModels: [
        'DeepSeek-V4.1-Flash-1017',
        'Mistral-Small-3.2-24B-Instruct-2506',
        'Meta-Llama-3_3-70B-Instruct'
      ],
      exhaustLabel: '429 Low-RPM',
      dailyCapacityK: 210
    },
    {
      id: 'openrouter',
      num: 11,
      name: 'OpenRouter (:free + Budgeted API)',
      shortName: 'OpenRouter (:free)',
      consoleUrl: 'https://openrouter.ai/settings/keys',
      endpoint: 'https://openrouter.ai/api/v1',
      quota: '$0 :free models + live /api/v1/key balance & daily USD cap',
      guardrail: 'Locked to $0 :free by default; paid models (gc-paid-budget) 403-blocked unless unlocked via gc freerouter set-budget <usd>',
      privacy: 'oss-only',
      trainsOnData: true,
      trainsOnDataLabel: 'Yes — Free Tier Logs/Trains (OSS Only)',
      envKey: 'OPENROUTER_API_KEY',
      addKeyCmd: 'gc freerouter add-key openrouter',
      keyless: false,
      defaultConfigured: true,
      codingModel: 'qwen/qwen3-coder:free',
      patrolModel: 'deepseek/deepseek-chat-v3-0324:free',
      activeDefaultModels: [
        'qwen/qwen3-coder:free',
        'deepseek/deepseek-chat-v3-0324:free'
      ],
      paidBudgetModels: [
        'deepseek/deepseek-chat ($0.27/$1.10)',
        'openai/gpt-4.1-mini ($0.40/$1.60)',
        'anthropic/claude-sonnet-4 ($3/$15)'
      ],
      exhaustLabel: '429 :free Cap',
      dailyCapacityK: 480
    }
  ];

  const CAPABILITY_RINGS = {
    'gc-free-coding': {
      id: 'gc-free-coding',
      label: 'gc-free-coding (Ring A: Polecats & Refinery Review)',
      shortLabel: 'gc-free-coding (Ring A · Coding)',
      roles: 'Polecats (mol-do-work / mol-polecat-work), mol-polecat-report audits, code review legs',
      order: ['gemini', 'groq', 'nvidia', 'cloudflare', 'zai', 'kilo', 'openrouter', 'tokenrouter', 'blockrun', 'opencode', 'ovhcloud'],
      summary: 'Prioritizes deep coding & 1M-context reasoning models first (Gemini 2.5 Flash, Groq GPT-OSS-120B/Qwen-3.8-27B, NVIDIA Qwen-Coder-32B, Cloudflare Qwen-Coder-32B, Kilo :free, OpenRouter Qwen3-Coder :free) down to keyless OVHcloud.'
    },
    'gc-free-patrol': {
      id: 'gc-free-patrol',
      label: 'gc-free-patrol (Ring B: Witness, Deacon & Dogs)',
      shortLabel: 'gc-free-patrol (Ring B · Patrol)',
      roles: 'Witness 30s patrols, Deacon health sweeps, Boot checks, bd.dog & gastown.dog hygiene',
      order: ['cloudflare', 'groq', 'gemini', 'openrouter', 'tokenrouter', 'blockrun', 'kilo', 'opencode', 'zai', 'nvidia', 'ovhcloud'],
      summary: 'Prioritizes ultra-fast, high-RPM / edge-cached endpoints (Cloudflare Llama-3.1-8B-Fast behind gas-city-gw 1h cache, Groq GPT-OSS-20B, Gemini Flash-Lite, OpenRouter DeepSeek-V3 :free) to absorb 24/7 patrols at $0.'
    },
    'gc-free-private': {
      id: 'gc-free-private',
      label: 'gc-free-private (Strict Private-Safe Zero-Training Filter)',
      shortLabel: 'gc-free-private (Private-Safe Only)',
      roles: 'Proprietary repositories, confidential customer logic, internal ops & private patrols',
      order: ['nvidia', 'groq', 'cloudflare', 'ovhcloud', 'gemini', 'zai', 'kilo', 'openrouter', 'opencode', 'tokenrouter', 'blockrun'],
      summary: 'Hard-filters out all 7 oss-only prompt-logging free tiers (including OpenRouter :free) and fails over strictly across the 4 No (Private-Safe) endpoints (NVIDIA NIM, Groq, Cloudflare <=9,500 Neurons, OVHcloud EU).'
    }
  };

  function normalizeBoolOption(val, defaultVal) {
    if (val === undefined || val === null) return defaultVal;
    if (typeof val === 'boolean') return val;
    if (typeof val === 'number') return val !== 0;
    const s = String(val).trim().toLowerCase();
    if (s === 'false' || s === '0' || s === 'no' || s === 'off' || s === 'disabled') return false;
    if (s === 'true' || s === '1' || s === 'yes' || s === 'on' || s === 'enabled') return true;
    return defaultVal;
  }

  function normalizePrivacyMode(opts) {
    const o = opts || {};
    if (o.isPrivate === true || o.privateRepo === true || o.confidential === true) return 'private';
    if (o.isPrivate === false || o.privateRepo === false || o.confidential === false) {
      if (!o.privacyMode && !o.repoPrivacy && !o.privacy) return 'public';
    }
    const raw = String(o.privacyMode || o.repoPrivacy || o.privacy || 'public').trim().toLowerCase();
    if (raw.includes('private') || raw.includes('confidential') || raw.includes('proprietary') || raw.includes('internal')) {
      return 'private';
    }
    return 'public';
  }

  function normalizeRingId(rawRing) {
    const r = String(rawRing || 'gc-free-coding').trim().toLowerCase();
    if (r === 'gc-free-patrol' || r === 'patrol' || r === 'ring-b') return 'gc-free-patrol';
    if (r === 'gc-free-private' || r === 'private' || r === 'private-safe') return 'gc-free-private';
    return 'gc-free-coding';
  }

  /**
   * Pure 10-Provider Free-Token Waterfall (`gc-free-router` v1.0) & 429 / 9,500-Neuron
   * failover simulator + copy-ready `gc import add` & `city.toml` generator.
   * Preserves full backwards-compatibility with v2.2 option & output fields.
   */
  function computeFreeTokenWaterfall(optsInput) {
    const o = optsInput || {};

    const ringId = normalizeRingId(o.ring || o.virtualModel || o.capabilityRing);
    const ringDef = CAPABILITY_RINGS[ringId] || CAPABILITY_RINGS['gc-free-coding'];

    const rawPatrols = String(o.patrols !== undefined ? o.patrols : (o.backgroundPatrols !== undefined ? o.backgroundPatrols : (o.dogs !== undefined ? o.dogs : '24x7'))).trim().toLowerCase();
    const patrols = (rawPatrols === 'low' || rawPatrols === 'minimal' || rawPatrols === 'parked' || rawPatrols === '1') ? 'low' : '24x7';

    const rawResearch = String(o.research !== undefined ? o.research : (o.researchSpikes !== undefined ? o.researchSpikes : (o.audits !== undefined ? o.audits : 'moderate'))).trim().toLowerCase();
    const research = (rawResearch === 'none' || rawResearch === '0' || rawResearch === 'off')
      ? 'none'
      : ((rawResearch === 'heavy' || rawResearch === 'high' || rawResearch === 'large' || rawResearch === '3') ? 'heavy' : 'moderate');

    const rawFeatures = String(o.features !== undefined ? o.features : (o.featureTasks !== undefined ? o.featureTasks : (o.polecatTasks !== undefined ? o.polecatTasks : 'medium'))).trim().toLowerCase();
    const features = (rawFeatures === 'small' || rawFeatures === 'low' || rawFeatures === 'light' || rawFeatures === '1')
      ? 'small'
      : ((rawFeatures === 'large' || rawFeatures === 'heavy' || rawFeatures === 'high' || rawFeatures === '3') ? 'large' : 'medium');

    const rawArch = String(o.architecture !== undefined ? o.architecture : (o.deepArchitecture !== undefined ? o.deepArchitecture : (o.refineryReviews !== undefined ? o.refineryReviews : (o.reviews !== undefined ? o.reviews : 'standard')))).trim().toLowerCase();
    const architecture = (rawArch === 'light' || rawArch === 'low' || rawArch === 'small' || rawArch === 'minimal' || rawArch === '1')
      ? 'light'
      : ((rawArch === 'intensive' || rawArch === 'heavy' || rawArch === 'high' || rawArch === 'large' || rawArch === '3') ? 'intensive' : 'standard');

    const cloudflareGateway = normalizeBoolOption(
      o.cloudflareGateway !== undefined ? o.cloudflareGateway : (o.useGateway !== undefined ? o.useGateway : (o.cfGateway !== undefined ? o.cfGateway : (o.aiGateway !== undefined ? o.aiGateway : o.gateway))),
      true
    );

    const privacyMode = normalizePrivacyMode(o);
    const isPrivate = privacyMode === 'private';
    const privacyGuardActive = Boolean(isPrivate || ringId === 'gc-free-private');

    // Build configured & exhausted provider maps across all 10 vendors
    const configuredMap = {};
    const exhaustedMap = {};
    const rawCfg = (o.configuredProviders && typeof o.configuredProviders === 'object') ? o.configuredProviders : {};
    const rawExh = (o.exhaustedProviders && typeof o.exhaustedProviders === 'object') ? o.exhaustedProviders : {};

    FREE_TOKEN_PROVIDERS.forEach(function (p) {
      const defCfg = Object.prototype.hasOwnProperty.call(rawCfg, p.id)
        ? normalizeBoolOption(rawCfg[p.id], p.defaultConfigured)
        : p.defaultConfigured;
      configuredMap[p.id] = defCfg;
      exhaustedMap[p.id] = Object.prototype.hasOwnProperty.call(rawExh, p.id)
        ? normalizeBoolOption(rawExh[p.id], false)
        : false;
    });

    // Honor legacy v2.2 boolean flags when explicitly supplied
    if (o.cloudflareWorkersAi !== undefined || o.useCloudflare !== undefined || o.cfWorkersAi !== undefined || o.cloudflare !== undefined) {
      const cfFlag = o.cloudflareWorkersAi !== undefined ? o.cloudflareWorkersAi : (o.useCloudflare !== undefined ? o.useCloudflare : (o.cfWorkersAi !== undefined ? o.cfWorkersAi : o.cloudflare));
      configuredMap.cloudflare = normalizeBoolOption(cfFlag, configuredMap.cloudflare);
    }
    if (o.kiloFree !== undefined || o.useKilo !== undefined || o.appKiloAi !== undefined || o.kilo !== undefined) {
      const kiloFlag = o.kiloFree !== undefined ? o.kiloFree : (o.useKilo !== undefined ? o.useKilo : (o.appKiloAi !== undefined ? o.appKiloAi : o.kilo));
      configuredMap.kilo = normalizeBoolOption(kiloFlag, configuredMap.kilo);
    }

    const providerById = {};
    FREE_TOKEN_PROVIDERS.forEach(function (p) { providerById[p.id] = p; });

    const usePatrolModel = ringId === 'gc-free-patrol';
    let activePrimary = null;
    let standbyIndex = 0;

    const orderedProviders = ringDef.order.map(function (pid, idx) {
      const base = providerById[pid];
      const configured = Boolean(configuredMap[pid]);
      const exhausted = Boolean(exhaustedMap[pid]);
      const blockedByPrivacy = Boolean(privacyGuardActive && base.privacy === 'oss-only');
      const eligible = Boolean(configured && !blockedByPrivacy && !exhausted);
      let isActivePrimary = false;
      let status = 'unconfigured';
      let statusLabel = base.keyless ? 'DISABLED (Keyless toggled off)' : ('NO KEY (' + base.envKey + ')');

      if (blockedByPrivacy) {
        status = 'blocked-privacy';
        statusLabel = '🔒 BLOCKED BY PRIVATE GUARD (oss-only)';
      } else if (!configured) {
        status = 'unconfigured';
        statusLabel = base.keyless ? 'OFF (Toggle Keyless EU Sandbox On)' : ('NO KEY · run `' + base.addKeyCmd + '`');
      } else if (exhausted) {
        status = 'cooldown-429';
        statusLabel = pid === 'cloudflare'
          ? '⚡ 9,500-NEURON WATERMARK HIT -> FAILOVER ($0.00)'
          : ('⚡ HTTP 429 (' + base.exhaustLabel + ') -> COOLDOWN SKIPPED');
      } else if (!activePrimary) {
        isActivePrimary = true;
        status = 'active-primary';
        statusLabel = base.keyless
          ? '★ ACTIVE PRIMARY · KEYLESS $0.00'
          : '★ ACTIVE PRIMARY · SERVING AT $0.00';
      } else {
        standbyIndex += 1;
        status = 'standby';
        statusLabel = 'STANDBY FALLBACK #' + standbyIndex + (base.keyless ? ' (KEYLESS)' : '');
      }

      const enriched = {
        rank: idx + 1,
        id: base.id,
        num: base.num,
        name: base.name,
        shortName: base.shortName,
        consoleUrl: base.consoleUrl,
        endpoint: base.endpoint,
        quota: base.quota,
        guardrail: base.guardrail,
        privacy: base.privacy,
        trainsOnData: Boolean(base.trainsOnData),
        trainsOnDataLabel: base.trainsOnDataLabel || (base.privacy === 'private-safe' ? 'No (Private-Safe)' : 'Yes — Free Tier Logs/Trains (OSS Only)'),
        envKey: base.envKey,
        addKeyCmd: base.addKeyCmd,
        keyless: base.keyless,
        exhaustLabel: base.exhaustLabel,
        dailyCapacityK: base.dailyCapacityK,
        selectedModel: usePatrolModel ? base.patrolModel : base.codingModel,
        codingModel: base.codingModel,
        patrolModel: base.patrolModel,
        activeDefaultModels: Array.isArray(base.activeDefaultModels) ? base.activeDefaultModels.slice() : [base.codingModel, base.patrolModel],
        paidBudgetModels: Array.isArray(base.paidBudgetModels) ? base.paidBudgetModels.slice() : [],
        configured: configured,
        exhausted: exhausted,
        blockedByPrivacy: blockedByPrivacy,
        eligible: eligible,
        isActivePrimary: isActivePrimary,
        status: status,
        statusLabel: statusLabel
      };

      if (isActivePrimary) {
        activePrimary = enriched;
      }
      return enriched;
    });

    const eligibleProviders = orderedProviders.filter(function (p) { return p.eligible; });
    const exhaustedActiveCount = orderedProviders.filter(function (p) { return p.configured && !p.blockedByPrivacy && p.exhausted; }).length;
    const configuredCount = orderedProviders.filter(function (p) { return p.configured; }).length;

    // Daily token demand across the 4 workload categories (in thousands of tokens/day)
    const patrolDemandK = patrols === 'low' ? 120 : 480;
    const researchDemandK = research === 'none' ? 0 : (research === 'heavy' ? 920 : 360);
    const featureDemandK = features === 'small' ? 300 : (features === 'large' ? 1600 : 760);
    const archDemandK = architecture === 'light' ? 160 : (architecture === 'intensive' ? 680 : 320);
    const totalTokensK = patrolDemandK + researchDemandK + featureDemandK + archDemandK;

    // Tier 0: Cloudflare AI Gateway `gas-city-gw` 1h Edge Prompt Cache (0 Neurons / $0)
    let remPatrolK = patrolDemandK;
    let remResearchK = researchDemandK;
    let remFeatureK = featureDemandK;
    const remArchK = archDemandK;

    let tier0TokensK = 0;
    if (cloudflareGateway) {
      const cachedPatrolK = Math.round(remPatrolK * 0.45);
      const cachedResearchK = Math.round(remResearchK * 0.15);
      const cachedLintK = Math.round(remFeatureK * 0.08);
      tier0TokensK = cachedPatrolK + cachedResearchK + cachedLintK;
      remPatrolK -= cachedPatrolK;
      remResearchK -= cachedResearchK;
      remFeatureK -= cachedLintK;
    }

    // Tier 1: Cloudflare Workers AI Free Tier — HARD WATERMARK AT 9,500 / 10,000 NEURONS/DAY!
    const NEURONS_LIMIT = 10000;
    const NEURONS_WATERMARK = 9500;
    const CF_WATERMARK_TOKENS_K = 428; // 95% of ~450k tokens/day
    const cfEligible = Boolean(configuredMap.cloudflare && !exhaustedMap.cloudflare);
    let tier1TokensK = 0;
    let neuronsUsed = 0;

    if (configuredMap.cloudflare && exhaustedMap.cloudflare) {
      // Pre-flight breaker tripped right at 9,500 Neurons — 0 paid Neurons billed!
      neuronsUsed = NEURONS_WATERMARK;
      tier1TokensK = 0;
    } else if (cfEligible) {
      const patrolAbsorbed = Math.min(remPatrolK, CF_WATERMARK_TOKENS_K);
      remPatrolK -= patrolAbsorbed;
      let remainingCfCap = CF_WATERMARK_TOKENS_K - patrolAbsorbed;

      const opsSpillover = Math.min(remResearchK, Math.round(remainingCfCap * 0.5));
      remResearchK -= opsSpillover;
      remainingCfCap -= opsSpillover;

      const triageSpillover = Math.min(Math.round(remFeatureK * 0.15), remainingCfCap);
      remFeatureK -= triageSpillover;

      tier1TokensK = patrolAbsorbed + opsSpillover + triageSpillover;
      neuronsUsed = Math.min(NEURONS_WATERMARK, Math.round((tier1TokensK / CF_WATERMARK_TOKENS_K) * NEURONS_WATERMARK));
    }

    // Tier 2: Remaining 9 Free-Token Waterfall Vendors (Groq, Gemini, NVIDIA, Z.AI, Kilo, OpenCode, TokenRouter, BlockRun, OVHcloud)
    const kiloRoutingAllowed = Boolean(configuredMap.kilo && !privacyGuardActive && !exhaustedMap.kilo);
    const nonCfEligibleCapacityK = eligibleProviders
      .filter(function (p) { return p.id !== 'cloudflare'; })
      .reduce(function (acc, p) { return acc + p.dailyCapacityK; }, 0);

    const remainingOffloadableK = remPatrolK + remResearchK + Math.round(remFeatureK * 0.88);
    const tier2TokensK = Math.min(remainingOffloadableK, nonCfEligibleCapacityK);

    let toAbsorb = tier2TokensK;
    const absorbPatrol = Math.min(remPatrolK, toAbsorb);
    remPatrolK -= absorbPatrol;
    toAbsorb -= absorbPatrol;

    const absorbResearch = Math.min(remResearchK, toAbsorb);
    remResearchK -= absorbResearch;
    toAbsorb -= absorbResearch;

    const absorbFeature = Math.min(remFeatureK, toAbsorb);
    remFeatureK -= absorbFeature;

    const blockedOssCapacityK = privacyGuardActive
      ? orderedProviders
          .filter(function (p) { return p.configured && p.blockedByPrivacy; })
          .reduce(function (acc, p) { return acc + p.dailyCapacityK; }, 0)
      : 0;

    // Tier 3: Subscription Frontier Reserve (Antigravity Carbon / Neon — Mayor & Refinery)
    const tier3TokensK = Math.max(0, remPatrolK + remResearchK + remFeatureK + remArchK);
    const freeTokensK = tier0TokensK + tier1TokensK + tier2TokensK;
    const paidQuotaSavedPct = totalTokensK > 0
      ? Math.min(97, Math.max(0, Math.round((freeTokensK / totalTokensK) * 100)))
      : 0;

    function pctOfTotal(k) {
      return totalTokensK > 0 ? Math.round((k / totalTokensK) * 100) : 0;
    }

    // Build live failover trace string
    const traceHops = [];
    traceHops.push(ringId + ' (127.0.0.1:4010/v1)');
    if (cloudflareGateway) {
      traceHops.push('gas-city-gw [1h Cache · cf-aig-authorization]');
    }
    for (let i = 0; i < orderedProviders.length; i++) {
      const pr = orderedProviders[i];
      if (pr.isActivePrimary) {
        traceHops.push('✓ #' + pr.rank + ' ' + pr.shortName + ' (' + pr.selectedModel + ' · $0.00)');
        break;
      }
      if (pr.status === 'cooldown-429') {
        traceHops.push('✗ #' + pr.rank + ' ' + pr.shortName + ' [' + pr.exhaustLabel + ' SKIP]');
      } else if (pr.status === 'blocked-privacy' && pr.configured) {
        traceHops.push('🔒 #' + pr.rank + ' ' + pr.shortName + ' [oss-only SKIP]');
      }
    }
    if (!activePrimary) {
      traceHops.push('⚠ All free upstreams exhausted/unconfigured -> Safe local 503 ($0.00 billed; escalate to agy-neon)');
    }
    const failoverTrace = traceHops.join(' → ');

    const dailyPaidCapUsd = Math.max(0, Number(o.dailyPaidCapUsd || 0) || 0);

    const privacyWarning = privacyGuardActive
      ? 'PRIVATE-SAFE FILTER ACTIVE: All 7 oss-only free endpoints (Google AI Studio, Z.AI, Kilo :free, OpenRouter :free, OpenCode, TokenRouter, BlockRun) are hard-blocked so confidential prompts are never logged or used for training. Waterfall fails over strictly across your 4 No (Private-Safe) providers (Cloudflare Workers AI <=9,500 Neurons, Groq, NVIDIA NIM, and keyless OVHcloud EU) at $0.00 spend.'
      : '';

    const tiers = [
      {
        tierNum: 0,
        id: 'tier-0-gateway',
        shortLabel: 'Layer 0 · gas-city-gw 1h Edge Cache',
        title: 'Layer 0 · Cloudflare Authenticated AI Gateway (gas-city-gw)',
        provider: 'https://gateway.ai.cloudflare.com/v1/<ACCOUNT_ID>/gas-city-gw/compat',
        models: ['cf-aig-authorization: Bearer <CF_TOKEN>', 'Authorization: Bearer <PROVIDER_KEY>'],
        roles: 'Repeated Witness/Deacon 30s patrol prompts, deterministic schema checks, identical Dog headers',
        costLabel: '$0.00 · 0 Neurons',
        tagClass: 'tag-neon',
        enabled: cloudflareGateway,
        tokensK: tier0TokensK,
        sharePct: pctOfTotal(tier0TokensK),
        statusLabel: cloudflareGateway ? 'ACTIVE · 1H EDGE CACHE + 2-HEADER AUTH' : 'BYPASSED (Direct Upstream Calls)',
        note: cloudflareGateway
          ? '1-token save-cloudflare-key provisions gas-city-gw: cf-aig-authorization authenticates to Cloudflare while Authorization passes cleanly to Groq/NVIDIA/Workers AI.'
          : 'Enable gas-city-gw to serve repeated 30s patrol checks from Cloudflare edge cache at 0 Neurons / 0 RPM.'
      },
      {
        tierNum: 1,
        id: 'tier-1-cloudflare',
        shortLabel: 'Layer 1 · CF Workers AI (9,500 Cap)',
        title: 'Layer 1 · Cloudflare Workers AI (9,500 / 10,000 Neuron Watermark)',
        provider: 'https://api.cloudflare.com/client/v4/accounts/<ID>/ai/v1',
        models: ['@cf/qwen/qwen2.5-coder-32b-instruct', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'],
        roles: 'Primary Ring B patrols, Boot checks, Dogs & private-safe coding spillover',
        costLabel: '$0.00 · ' + neuronsUsed.toLocaleString('en-US') + ' / 9,500 Neurons',
        tagClass: exhaustedMap.cloudflare ? 'tag-warning' : 'tag-hydrogen',
        enabled: cfEligible,
        tokensK: tier1TokensK,
        sharePct: pctOfTotal(tier1TokensK),
        statusLabel: exhaustedMap.cloudflare
          ? '⚡ 9,500-NEURON HARD CAP HIT (PRE-FLIGHT CUTOFF -> $0.00 OVERAGE)'
          : (configuredMap.cloudflare ? ('ACTIVE · ' + neuronsUsed.toLocaleString('en-US') + ' / 9,500 NEURON WATERMARK') : 'NO KEY (run save-cloudflare-key)'),
        note: 'Workers Paid ($5/mo) silently bills $0.011/1k Neurons past 10k — gc-free-router enforces a hard local pre-flight cutoff at 9,500 Neurons/day (95%).'
      },
      {
        tierNum: 2,
        id: 'tier-2-waterfall',
        shortLabel: 'Layer 2 · 9-Vendor $0 Waterfall',
        title: 'Layer 2 · Self-Healing 9-Vendor $0 Failover Pool (:4010/v1)',
        provider: 'http://127.0.0.1:4010/v1 (' + ringId + ')',
        models: eligibleProviders.slice(0, 4).map(function (p) { return p.shortName + ': ' + p.selectedModel; }),
        roles: privacyGuardActive
          ? 'Strictly private-safe upstreams (Groq, NVIDIA NIM, OVHcloud EU keyless) — 6 oss-only vendors blocked'
          : 'All configured $0 upstreams (Gemini 2.5 Flash 1M, NVIDIA, Groq, Kilo :free, Z.AI c=1, OpenCode, TokenRouter, BlockRun, OVHcloud)',
        costLabel: '$0.00 Guaranteed',
        tagClass: privacyGuardActive ? 'tag-neon' : 'tag-warning',
        enabled: eligibleProviders.some(function (p) { return p.id !== 'cloudflare'; }),
        blockedByPrivacy: privacyGuardActive,
        tokensK: tier2TokensK,
        sharePct: pctOfTotal(tier2TokensK),
        statusLabel: activePrimary
          ? ('SERVING VIA #' + activePrimary.rank + ' ' + activePrimary.shortName.toUpperCase() + (exhaustedActiveCount > 0 ? (' (' + exhaustedActiveCount + ' IN 429 COOLDOWN)') : ''))
          : '0 ELIGIBLE FREE UPSTREAMS',
        note: privacyGuardActive
          ? '6 oss-only endpoints filtered out; private prompts fail over across Groq, NVIDIA NIM, Cloudflare, and keyless OVHcloud EU.'
          : 'On any HTTP 429 or Retry-After header, gc-free-router cools down that vendor and fails over to the next healthy $0 provider in <40ms.'
      },
      {
        tierNum: 3,
        id: 'tier-3-premium',
        shortLabel: 'Layer 3 · Carbon / Mayor Reserve',
        title: 'Layer 3 · Subscription Frontier Reserve (Antigravity Carbon / Opus)',
        provider: 'agy-gc (Gemini 4 Carbon) · gastown.mayor & gastown.refinery',
        models: ['gemini-4-carbon-high', 'claude-opus-4-6'],
        roles: 'Strictly gastown.mayor orchestration, mol-idea-to-plan PRD DAGs, mol-review-quorum & Refinery merges',
        costLabel: 'Subscription Quota Reserved',
        tagClass: 'tag-carbon',
        enabled: true,
        tokensK: tier3TokensK,
        sharePct: pctOfTotal(tier3TokensK),
        statusLabel: 'RESERVED FOR ARCHITECTURE (' + pctOfTotal(tier3TokensK) + '% OF TOKENS)',
        note: 'Saves ' + paidQuotaSavedPct + '% of daily city volume so frontier Carbon quota never drains on 30-second patrols or routine coding!'
      }
    ];

    // Generate copy-ready gc import add + secret setup script
    const addKeyCommands = orderedProviders
      .filter(function (p) { return p.configured && !p.keyless && p.id !== 'cloudflare'; })
      .map(function (p) { return p.addKeyCmd + '   # Saves ' + p.envKey + ' into 0600 ~/.config/kilo/.env'; });

    const importBootstrapLines = [
      '# 1. Import standalone gc-free-router PackV2 into your city',
      'gc import add https://github.com/behnker/gc-free-router --name freerouter',
      '',
      '# 2. (Optional) 1-Token Cloudflare setup -> provisions Authenticated AI Gateway (gas-city-gw)',
      '#    Token permissions: Workers Scripts: Edit | Workers AI: Edit | AI Gateway: Edit + Run',
      configuredMap.cloudflare ? 'save-cloudflare-key' : '# save-cloudflare-key   # (enable Cloudflare Workers AI + gas-city-gw 1h cache)',
      '',
      '# 3. Add free-tier provider keys (hidden terminal input -> 0600 ~/.config/kilo/.env)',
      '#    Note: OVHcloud AI Endpoints works immediately out-of-the-box with ZERO keys (keyless "")!'
    ].concat(
      addKeyCommands.length > 0 ? addKeyCommands : ['# (Running in 100% keyless OVHcloud EU anonymous sandbox mode!)']
    ).concat([
      '',
      '# 4. Verify $0-only policy guardrails, set daily paid cap & launch local :4010/v1 proxy',
      'gc freerouter set-budget ' + (dailyPaidCapUsd > 0 ? dailyPaidCapUsd.toFixed(2) : '0') + '   # ' + (dailyPaidCapUsd > 0 ? ('Unlocks gc-paid-budget up to $' + dailyPaidCapUsd.toFixed(2) + '/day on OpenRouter') : 'Locks strict $0.00-only mode (403 PAID_MODEL_BLOCKED)'),
      'gc freerouter doctor --probe',
      'gc freerouter models --ring ' + (ringId === 'gc-free-patrol' ? 'patrol' : 'coding') + (privacyGuardActive ? ' --privacy private' : ''),
      'gc freerouter serve --daemon',
      'gc freerouter status'
    ]);
    const importBootstrap = importBootstrapLines.join('\n');

    const polecatProvider = privacyGuardActive ? 'freerouter-private' : 'freerouter-coding';
    const cityTomlLines = [
      '# ~/gas-city/city.toml — gc-free-router 10-Provider $0 Waterfall (' + (privacyGuardActive ? 'PRIVATE-SAFE MODE' : 'OSS MAX-THROUGHPUT MODE') + ')',
      '# Proxy: http://127.0.0.1:4010/v1 | Guaranteed API Spend: $0.00 | CF Watermark: 9,500 / 10,000 Neurons',
      '# Active Ring Primary: ' + (activePrimary ? (activePrimary.name + ' -> ' + activePrimary.selectedModel) : 'Local agy-neon fallback'),
      '',
      '[packs.freerouter]',
      'source = "https://github.com/behnker/gc-free-router"',
      '',
      '[beads.policies.order_tracking]',
      'delete_after_close = "1h"   # Prevent ~3,000+/day wisp bloat',
      '',
      '[maintenance.dolt]',
      'enabled = true              # Automated Dolt chunk compaction',
      '',
      '# Smart Virtual Models exposed by `gc freerouter serve --daemon` on 127.0.0.1:4010/v1',
      '[providers.freerouter-coding]',
      'display_name = "gc-free-router Ring A (gc-free-coding · 10-Vendor $0 Waterfall)"',
      'command = "kilo"',
      'args = ["run", "--auto", "-m", "freerouter/gc-free-coding"]',
      'prompt_mode = "arg"',
      'process_names = ["kilo"]',
      '',
      '[providers.freerouter-patrol]',
      'display_name = "gc-free-router Ring B (gc-free-patrol · Fast Patrol & 1h Edge Cache)"',
      'command = "kilo"',
      'args = ["run", "--auto", "-m", "freerouter/gc-free-patrol"]',
      'prompt_mode = "arg"',
      'process_names = ["kilo"]',
      '',
      '[providers.freerouter-private]',
      'display_name = "gc-free-router Private-Safe Ring (CF <=9.5k / Groq / NVIDIA / OVH EU)"',
      'command = "kilo"',
      'args = ["run", "--auto", "-m", "freerouter/gc-free-private"]',
      'prompt_mode = "arg"',
      'process_names = ["kilo"]',
      '',
      '# Role-to-Ring Patches: $0 Waterfall for Dogs/Patrols/Polecats; Carbon Reserved for Mayor & Refinery',
      '[[patches.agent]]',
      'name = "bd.dog"',
      'provider = "freerouter-patrol"    # Ring B: gas-city-gw 1h cache + 9,500-Neuron cap + Groq',
      '',
      '[[patches.agent]]',
      'name = "gastown.dog"',
      'provider = "freerouter-patrol"    # Ring B: $0 city hygiene sweeps',
      '',
      '[[patches.agent]]',
      'dir = "my-rig"',
      'name = "gastown.witness"',
      'provider = "' + (privacyGuardActive ? 'freerouter-private' : 'freerouter-patrol') + '"',
      '',
      '[[patches.agent]]',
      'dir = "my-rig"',
      'name = "gastown.polecat"',
      'provider = "' + polecatProvider + '"   # ' + (privacyGuardActive ? 'Strict private-safe zero-training waterfall' : 'Ring A: 10-vendor $0 coding waterfall'),
      '',
      '[[patches.agent]]',
      'name = "gastown.mayor"',
      'provider = "agy"                  # Carbon reserved for architecture & mol-idea-to-plan',
      '',
      '[[patches.agent]]',
      'dir = "my-rig"',
      'name = "gastown.refinery"',
      'provider = "agy"                  # Carbon reserved for merge verification & conflict resolution'
    ];
    const cityToml = cityTomlLines.join('\n');

    const kiloJsonObj = {
      $schema: 'https://kilo.ai/config.json',
      model: 'freerouter/' + ringId,
      small_model: 'freerouter/gc-free-patrol',
      provider: {
        freerouter: {
          npm: '@ai-sdk/openai-compatible',
          name: 'gc-free-router Local 10-Vendor $0 Waterfall (:4010/v1)',
          options: {
            baseURL: 'http://127.0.0.1:4010/v1',
            apiKey: 'freerouter-local-$0-guard'
          },
          models: {
            'gc-free-coding': { name: 'Ring A: Polecats & Code Review (10-Provider $0 Waterfall)' },
            'gc-free-patrol': { name: 'Ring B: Witness, Deacon & Dogs (1h Edge Cache + High-RPM)' },
            'gc-free-private': { name: 'Private-Safe Only (CF <=9.5k / Groq / NVIDIA / OVHcloud EU)' }
          }
        }
      }
    };
    const kiloJson =
      '// ~/.config/kilo/kilo.json — Points Kilo CLI at local gc-free-router (:4010/v1)\n' +
      '// Gateway header split handled inside proxy: cf-aig-authorization (Gateway) != Authorization (Upstream)\n' +
      JSON.stringify(kiloJsonObj, null, 2);

    const combinedConfig = importBootstrap + '\n\n' + cityToml + '\n\n' + kiloJson;

    return {
      ring: ringId,
      ringLabel: ringDef.label,
      ringSummary: ringDef.summary,
      patrols: patrols,
      research: research,
      features: features,
      architecture: architecture,
      cloudflareWorkersAi: Boolean(configuredMap.cloudflare),
      cloudflareGateway: cloudflareGateway,
      kiloFree: Boolean(configuredMap.kilo),
      privacyMode: privacyMode,
      isPrivate: isPrivate,
      privacyGuardActive: privacyGuardActive,
      privacyWarning: privacyWarning,
      kiloRoutingAllowed: kiloRoutingAllowed,
      kiloBlockedTokensK: blockedOssCapacityK,
      dailyPaidCapUsd: dailyPaidCapUsd,
      guaranteedSpendUsd: 0,
      guaranteedSpendLabel: dailyPaidCapUsd > 0 ? ('$0.00 Free Rings (+ $' + dailyPaidCapUsd.toFixed(2) + '/day OpenRouter Cap)') : '$0.00',
      neuronsUsed: neuronsUsed,
      neuronsWatermark: NEURONS_WATERMARK,
      neuronsLimit: NEURONS_LIMIT,
      neuronsRemaining: Math.max(0, NEURONS_WATERMARK - neuronsUsed),
      configuredProviders: configuredMap,
      exhaustedProviders: exhaustedMap,
      configuredCount: configuredCount,
      eligibleCount: eligibleProviders.length,
      exhaustedCount: exhaustedActiveCount,
      orderedProviders: orderedProviders,
      activePrimary: activePrimary,
      failoverTrace: failoverTrace,
      totalTokensK: totalTokensK,
      freeTokensK: freeTokensK,
      paidTokensK: tier3TokensK,
      paidQuotaSavedPct: paidQuotaSavedPct,
      savedPercent: paidQuotaSavedPct,
      quotaSavedPct: paidQuotaSavedPct,
      tiers: tiers,
      importBootstrap: importBootstrap,
      cityToml: cityToml,
      kiloJson: kiloJson,
      combinedConfig: combinedConfig,
      configSnippet: combinedConfig
    };
  }

  /* =========================================================================
   * 6. INTERACTIVE WORKBENCH UI MOUNT (`mountSimulators`)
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
      activeSubTab: 'lifecycle', // 'lifecycle' | 'dag' | 'recommender' | 'end-to-end' | 'waterfall'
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
      },
      // Sim 4: End-to-End Build -> Deploy -> Wisp/Dolt Cleanup Pipeline
      e2eStageIdx: 0,
      e2eShowBloat: false,
      // Sim 5: 10-Provider Free-Token Waterfall, 429 Failover & city.toml Generator
      waterfall: {
        ring: 'gc-free-coding',
        patrols: '24x7',
        research: 'moderate',
        features: 'medium',
        architecture: 'standard',
        cloudflareGateway: true,
        privacyMode: 'public',
        dailyPaidCapUsd: 0,
        configuredProviders: {
          cloudflare: true,
          groq: true,
          gemini: true,
          nvidia: true,
          zai: false,
          kilo: true,
          opencode: false,
          tokenrouter: false,
          blockrun: false,
          ovhcloud: true,
          openrouter: true
        },
        exhaustedProviders: {
          cloudflare: false,
          groq: false,
          gemini: false,
          nvidia: false,
          zai: false,
          kilo: false,
          opencode: false,
          tokenrouter: false,
          blockrun: false,
          ovhcloud: false,
          openrouter: false
        }
      }
    };

    function render() {
      container.innerHTML =
        '<div class="card" style="margin-bottom:18px;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px;">' +
            '<div>' +
              '<div class="lesson-kicker">Interactive Mental-Model Workbench · 5 Visual Simulators</div>' +
              '<h2 style="margin:0 0 4px;font-size:1.3rem;">See How Gas City Thinks, Ships &amp; Optimizes Tokens Under the Hood</h2>' +
              '<p style="margin:0;color:var(--text-2);font-size:0.89rem;">Step through the 6-stage Steam Engine loop, wire live <code>"X needs Y"</code> bead graphs, pick Formulas &amp; Tiers, trace the 7-stage <strong>Build → Deploy → Wisp/Dolt Cleanup</strong> lifecycle, and test <strong>11-Provider <code>$0</code> Free-Token Failover (<code>gc-free-router</code> v1.2)</strong>.</p>' +
            '</div>' +
            '<button class="btn btn-primary btn-sm" id="sim-jump-terminal" type="button">Open Interactive Terminal Sandbox →</button>' +
          '</div>' +
          '<div class="pill-group" role="tablist" aria-label="Visual Simulators" style="margin-bottom:0;">' +
            '<button class="pill-btn ' + (simState.activeSubTab === 'lifecycle' ? 'active' : '') + '" data-sim-subtab="lifecycle" role="tab" aria-selected="' + (simState.activeSubTab === 'lifecycle') + '" type="button">1. Steam Engine Lifecycle</button>' +
            '<button class="pill-btn ' + (simState.activeSubTab === 'dag' ? 'active' : '') + '" data-sim-subtab="dag" role="tab" aria-selected="' + (simState.activeSubTab === 'dag') + '" type="button">2. Dependency Graph ("X needs Y")</button>' +
            '<button class="pill-btn ' + (simState.activeSubTab === 'recommender' ? 'active' : '') + '" data-sim-subtab="recommender" role="tab" aria-selected="' + (simState.activeSubTab === 'recommender') + '" type="button">3. Formula &amp; Tier Recommender</button>' +
            '<button class="pill-btn ' + (simState.activeSubTab === 'end-to-end' ? 'active' : '') + '" data-sim-subtab="end-to-end" role="tab" aria-selected="' + (simState.activeSubTab === 'end-to-end') + '" type="button">4. Build → Deploy → Wisp Cleanup</button>' +
            '<button class="pill-btn ' + (simState.activeSubTab === 'waterfall' ? 'active' : '') + '" data-sim-subtab="waterfall" role="tab" aria-selected="' + (simState.activeSubTab === 'waterfall') + '" type="button">5. 11-Provider Free-Token Waterfall</button>' +
          '</div>' +
        '</div>' +
        '<div id="sim-active-body"></div>';

      const jumpBtn = container.querySelector('#sim-jump-terminal');
      if (jumpBtn && appApi && typeof appApi.navigateToTab === 'function' && !jumpBtn._gctBound) {
        jumpBtn._gctBound = true;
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
      } else if (simState.activeSubTab === 'recommender') {
        renderRecommenderSimulator(body);
      } else if (simState.activeSubTab === 'end-to-end') {
        renderEndToEndSimulator(body);
      } else if (simState.activeSubTab === 'waterfall') {
        renderWaterfallSimulator(body);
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
              '<div class="lesson-kicker">Simulator 1 of 5 · Execution Architecture</div>' +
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
              '<div class="lesson-kicker">Simulator 2 of 5 · Bead DAG &amp; Parallelism</div>' +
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

                let badgeHtml = '<span class="tag tag-warning"><svg class="gc-icon gc-icon--sm" aria-hidden="true"><use href="gcds/icons.svg#gc-warning"></use></svg>BLOCKED (' + enriched.openBlockers.length + ')</span>';
                let borderStyle = 'border-color:var(--gc-warning-border);';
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
                        '<span class="tag ' + (pClosed ? 'tag-hydrogen' : 'tag-warning') + '" style="margin-right:4px;margin-top:3px;">' +
                          (pClosed ? '' : '<svg class="gc-icon gc-icon--sm" aria-hidden="true"><use href="gcds/icons.svg#gc-warning"></use></svg>') + escapeHtml(pid) + (pClosed ? ' ✓' : ' (open)') +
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

            '<div class="dont-box" style="border-color:var(--gc-warning-border);background:var(--gc-warning-subtle);">' +
              '<div class="dont-label" style="color:var(--gc-warning);"><svg class="gc-icon gc-icon--sm" aria-hidden="true"><use href="gcds/icons.svg#gc-warning"></use></svg> BLOCKED QUEUE (`gc bd blocked`) — ' + dag.blocked.length + ' WAITING</div>' +
              (dag.blocked.length === 0
                ? '<p style="margin:0;font-size:0.83rem;color:var(--text-2);">0 blocked tasks! Every remaining open task is ready for parallel execution.</p>'
                : '<ul style="margin:0;padding-left:18px;font-size:0.84rem;color:var(--text-0);">' +
                    dag.blocked.map(function (b) {
                      return '<li style="margin-bottom:4px;"><code>' + escapeHtml(b.id) + '</code> — ' + escapeHtml(b.title) + ' <span class="tag tag-warning"><svg class="gc-icon gc-icon--sm" aria-hidden="true"><use href="gcds/icons.svg#gc-warning"></use></svg>waiting on: ' + escapeHtml(b.openBlockers.join(', ')) + '</span></li>';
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
              '<div class="lesson-kicker">Simulator 3 of 5 · Dispatch Decision Engine</div>' +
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
        if (el && !el._gctBound) {
          el._gctBound = true;
          el.addEventListener('change', function () {
            simState.criteria[field] = el.value;
            renderRecommenderSimulator(host);
          });
        }
      });
    }

    /* ---------------- SIMULATOR 4: END-TO-END BUILD -> DEPLOY -> WISP CLEANUP ---------------- */
    function renderEndToEndSimulator(host) {
      const stages = END_TO_END_STAGES;
      const idx = Math.max(0, Math.min(stages.length - 1, simState.e2eStageIdx || 0));
      simState.e2eStageIdx = idx;
      const st = stages[idx];
      const tel = st.telemetry;
      const showBloat = Boolean(simState.e2eShowBloat);

      const displayedWisps = showBloat
        ? (tel.wispsBloatedCount.toLocaleString('en-US') + '+ bloated wisps')
        : tel.wispsRows;
      const wispMeterPct = showBloat
        ? Math.min(100, Math.max(12, Math.round((tel.wispsBloatedCount / 11000) * 100)))
        : Math.min(100, Math.max(6, Math.round((tel.wispsCount / 140) * 100)));
      const wispBarColor = showBloat ? 'var(--danger)' : (idx >= 6 ? 'var(--hydrogen)' : 'var(--amber)');

      const doltStatusLabel = (showBloat && idx >= 4) ? 'DEGRADED · 4.8s STALL' : tel.doltStatus;
      const doltBadgeClass = (showBloat && idx >= 4) ? 'tag-danger' : tel.doltTagClass;
      const doltHealthText = (showBloat && idx >= 4)
        ? '4,820 ms query · 310 MB uncompacted'
        : tel.doltHealth;
      const doltDetailText = (showBloat && idx >= 4)
        ? '7d retention + 30s orders (~3,000+ wisps/day -> 10k+ rows) stalling gc status & gc doctor!'
        : tel.doltDetail;

      const archNodes = [
        { zone: 'initiate', label: '01 Wake & Plan', sub: 'gc rig resume + PRD' },
        { zone: 'dag', label: '02 "X needs Y" DAG', sub: 'dep add + convoy' },
        { zone: 'grind', label: '03 Pool Grind', sub: 'gc hook + heartbeat' },
        { zone: 'verify', label: '04 Gate & Land', sub: 'ADR-0009 + drain-ack' },
        { zone: 'deploy', label: '05 Cloud & PackV2', sub: 'wrangler + /llms.txt' },
        { zone: 'park', label: '06 Park Idle Rig', sub: 'gc rig suspend' },
        { zone: 'gc', label: '07 Wisp & Dolt GC', sub: '1h TTL + dolt-gc' }
      ];

      host.innerHTML =
        '<div class="card">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">' +
            '<div>' +
              '<div class="lesson-kicker">Simulator 4 of 5 · Full Delivery &amp; Day-2 Store Hygiene</div>' +
              '<h3 style="margin:0;font-size:1.16rem;">End-to-End "Initiate → Build → Deploy → Wisp/Dolt Cleanup" Pipeline</h3>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
              '<span class="tag ' + escapeHtml(st.phaseTagClass) + '">PHASE: ' + escapeHtml(st.phase) + '</span>' +
              '<button class="btn btn-sm ' + (showBloat ? 'btn-danger' : 'btn-carbon') + '" id="e2e-toggle-bloat" type="button">' +
                (showBloat ? '⚠️ Simulating 7d Wisp Bloat (10k+ rows) — Reset to Healthy' : '⚡ Simulate Unparked 7d Wisp Bloat (~3,000+/day)') +
              '</button>' +
            '</div>' +
          '</div>' +

          '<div class="why-box">' +
            '<strong>Why Shipping Isn\'t Stage 05 — It\'s Stage 07:</strong> Most tutorials stop at <code>git push</code>. In Gas City, an unparked idle rig + default 7-day wisp retention generates <strong>~3,000+ ephemeral wisps/day</strong> from 30-second patrols and orders. Walk all 7 stages below to master initiation, parallel multi-tier execution, Cloudflare + PackV2 publishing, <code>gc rig suspend</code>, and Wisp/Dolt compaction.' +
          '</div>' +

          '<div class="interactive-box" style="margin:14px 0;">' +
            '<div class="interactive-title">' +
              '<span>Visual Architecture Flowchart · Stage 0' + st.num + ' of 0' + stages.length + '</span>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                '<button class="btn btn-sm" id="e2e-prev-btn" type="button" ' + (idx === 0 ? 'disabled' : '') + '>← Prev Stage</button>' +
                '<button class="btn btn-primary btn-sm" id="e2e-next-btn" type="button" ' + (idx === stages.length - 1 ? 'disabled' : '') + '>Next Stage →</button>' +
              '</div>' +
            '</div>' +

            '<div class="state-flow" style="padding:10px 12px;background:var(--bg-1);border:1px solid var(--border);border-radius:var(--radius-sm);margin-bottom:12px;justify-content:space-between;">' +
              archNodes.map(function (an, aIdx) {
                const isAct = aIdx === idx;
                const isDone = aIdx < idx;
                const borderCol = isAct ? 'var(--neon)' : (isDone ? 'var(--hydrogen)' : 'var(--border)');
                const bgCol = isAct ? 'var(--neon-dim)' : (isDone ? 'rgba(52,211,153,0.07)' : 'var(--bg-0)');
                return (
                  '<div style="display:flex;align-items:center;gap:6px;flex:1;min-width:122px;">' +
                    '<button type="button" data-e2e-stage="' + aIdx + '" style="flex:1;text-align:left;cursor:pointer;padding:7px 9px;border-radius:7px;border:1px solid ' + borderCol + ';background:' + bgCol + ';color:var(--text-0);">' +
                      '<div style="font-family:var(--mono);font-size:0.72rem;font-weight:700;color:' + (isAct ? 'var(--neon)' : (isDone ? 'var(--hydrogen)' : 'var(--text-1)')) + ';">' +
                        (isDone ? '✓ ' : (isAct ? '● ' : '')) + escapeHtml(an.label) +
                      '</div>' +
                      '<div style="font-family:var(--mono);font-size:0.67rem;color:var(--text-2);margin-top:2px;">' + escapeHtml(an.sub) + '</div>' +
                    '</button>' +
                    (aIdx < archNodes.length - 1 ? '<span class="state-arrow" aria-hidden="true">→</span>' : '') +
                  '</div>'
                );
              }).join('') +
            '</div>' +

            '<div class="grid-4" style="margin-bottom:14px;">' +
              '<div class="mini-card" style="border-color:rgba(34,211,238,0.4);">' +
                '<h4><span>Active Workers</span><span class="tag tag-neon">RUNTIME</span></h4>' +
                '<div style="font-family:var(--mono);font-size:1.05rem;font-weight:800;color:var(--neon);margin:4px 0;">' + escapeHtml(tel.activeWorkers) + '</div>' +
                '<div class="progress-track" style="margin:6px 0;"><div class="progress-fill" style="width:' + tel.activeWorkersPct + '%;background:var(--neon);"></div></div>' +
                '<p style="font-size:0.76rem;">' + escapeHtml(tel.activeWorkersDetail) + '</p>' +
              '</div>' +

              '<div class="mini-card" style="border-color:rgba(52,211,153,0.45);">' +
                '<h4><span><code>issues</code> Ledger</span><span class="tag tag-hydrogen">KEEP 100%</span></h4>' +
                '<div style="font-family:var(--mono);font-size:1.05rem;font-weight:800;color:var(--hydrogen);margin:4px 0;">' + escapeHtml(tel.issuesRows) + '</div>' +
                '<div class="progress-track" style="margin:6px 0;"><div class="progress-fill" style="width:28%;background:var(--hydrogen);"></div></div>' +
                '<p style="font-size:0.76rem;">' + escapeHtml(tel.issuesDetail) + '</p>' +
              '</div>' +

              '<div class="mini-card" style="border-color:' + (showBloat ? 'rgba(251,113,133,0.65)' : 'rgba(245,158,11,0.45)') + ';">' +
                '<h4><span><code>wisps</code> Table</span><span class="tag ' + (showBloat ? 'tag-danger' : 'tag-amber') + '">' + (showBloat ? '7D BLOAT!' : 'PRUNE >1H') + '</span></h4>' +
                '<div style="font-family:var(--mono);font-size:1.05rem;font-weight:800;color:' + wispBarColor + ';margin:4px 0;">' + escapeHtml(displayedWisps) + '</div>' +
                '<div class="progress-track" style="margin:6px 0;"><div class="progress-fill" style="width:' + wispMeterPct + '%;background:' + wispBarColor + ';"></div></div>' +
                '<p style="font-size:0.76rem;">' + escapeHtml(showBloat ? 'Unparked 30s patrols + 7d TTL = ~3,000+ wisps/day piling up in Dolt!' : tel.wispsDetail) + '</p>' +
              '</div>' +

              '<div class="mini-card" style="border-color:rgba(167,139,250,0.45);">' +
                '<h4><span>Dolt Store Health</span><span class="tag ' + escapeHtml(doltBadgeClass) + '">' + (doltBadgeClass === 'tag-warning' ? '<svg class="gc-icon gc-icon--sm" aria-hidden="true"><use href="gcds/icons.svg#gc-warning"></use></svg>' : '') + escapeHtml(doltStatusLabel) + '</span></h4>' +
                '<div style="font-family:var(--mono);font-size:0.96rem;font-weight:800;color:var(--text-0);margin:4px 0;">' + escapeHtml(doltHealthText) + '</div>' +
                '<div class="progress-track" style="margin:6px 0;"><div class="progress-fill" style="width:' + ((showBloat && idx >= 4) ? '96' : '22') + '%;background:' + ((showBloat && idx >= 4) ? 'var(--danger)' : 'var(--carbon)') + ';"></div></div>' +
                '<p style="font-size:0.76rem;">' + escapeHtml(doltDetailText) + '</p>' +
              '</div>' +
            '</div>' +

            '<div class="callout callout-info" style="margin:0 0 12px;">' +
              '<strong>' + escapeHtml(st.title) + ':</strong> ' + formatInlineCode(st.summary) +
              '<ul class="takeaways-list" style="margin:8px 0 0;">' +
                st.highlights.map(function (h) { return '<li>' + formatInlineCode(h) + '</li>'; }).join('') +
              '</ul>' +
            '</div>' +

            '<div class="grid-2">' +
              '<div class="mini-card">' +
                '<h4><span>City &amp; Data-Plane State Snapshot</span><span class="tag tag-carbon">TELEMETRY</span></h4>' +
                '<pre style="margin-top:8px;font-size:0.79rem;"><code>' + escapeHtml(st.stateSnapshot) + '</code></pre>' +
              '</div>' +
              '<div class="mini-card">' +
                '<h4><span>Exact Stage 0' + st.num + ' Commands</span><span class="tag tag-amber">CLI</span></h4>' +
                '<div class="cmd-code-wrap" style="margin-top:8px;">' +
                  '<pre style="font-size:0.79rem;"><code>' + escapeHtml(st.commands) + '</code></pre>' +
                  '<button class="btn btn-primary btn-sm copy-btn" data-copy-text="' + escapeHtml(st.commands) + '" type="button">Copy</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="interactive-box" style="margin:14px 0 0;border-color:' + (idx >= 5 ? 'var(--hydrogen)' : 'var(--border)') + ';">' +
            '<div class="interactive-title">' +
              '<span>Day-2 Data-Plane Architecture: Durable `issues` (KEEP) vs Ephemeral `wisps` (PRUNE)</span>' +
              (idx < 6
                ? '<button class="btn btn-success btn-sm" id="e2e-jump-cleanup" type="button">Jump to Stage 07 Wisp &amp; Dolt GC →</button>'
                : '<span class="tag tag-hydrogen">STAGE 07 ACTIVE · 3-STEP HYGIENE PROTOCOL</span>') +
            '</div>' +

            '<div class="do-dont-grid" style="margin-top:0;margin-bottom:14px;">' +
              '<div class="do-box">' +
                '<div class="do-label">✓ KEEP FOREVER — `issues` Table (Durable Capability Ledger)</div>' +
                '<p style="margin:0 0 6px;font-size:0.83rem;color:var(--text-1);">Stores epics, features, bug beads, <code>"X needs Y"</code> dependency graphs, read-only <code>mol-polecat-report</code> findings, and <strong>ADR-0009</strong> shipped metadata (<code>gc.work_outcome=shipped</code> + <code>gc.work_commit</code> SHA).</p>' +
                '<div style="font-family:var(--mono);font-size:0.75rem;color:var(--hydrogen);">Typical footprint: ~20–100 high-signal rows/project · NEVER delete!</div>' +
              '</div>' +
              '<div class="dont-box">' +
                '<div class="dont-label">✗ PRUNE AGGRESSIVELY — `wisps` Table (Ephemeral Scratch Runs)</div>' +
                '<p style="margin:0 0 6px;font-size:0.83rem;color:var(--text-1);">Stores transient <code>order:*</code> tracking runs, <code>mol-do-work.*</code> / <code>mol-polecat-work.*</code> step wisps, and 30-second patrol heartbeats. Default <strong>7d retention + 30s orders = ~3,000+ wisps/day</strong> (10,000+ rows stalling <code>gc status</code> cache hydration &amp; <code>gc doctor</code>).</p>' +
                '<div style="font-family:var(--mono);font-size:0.75rem;color:var(--amber);">Fix: Suspend idle rigs + <code>delete_after_close = "1h"</code> + batch delete + <code>dolt-gc</code>.</div>' +
              '</div>' +
            '</div>' +

            '<div class="grid-3">' +
              WISP_CLEANUP_PROTOCOL.map(function (item) {
                return (
                  '<div class="mini-card">' +
                    '<h4><span>' + escapeHtml(item.step) + '</span><span class="tag ' + escapeHtml(item.tagClass) + '">' + escapeHtml(item.tag) + '</span></h4>' +
                    '<div style="font-size:0.82rem;font-weight:600;color:var(--text-0);margin:4px 0 8px;">' + formatInlineCode(item.title) + '</div>' +
                    '<div class="cmd-code-wrap">' +
                      '<pre style="font-size:0.75rem;"><code>' + escapeHtml(item.snippet) + '</code></pre>' +
                      '<button class="btn btn-sm copy-btn" data-copy-text="' + escapeHtml(item.snippet) + '" type="button">Copy</button>' +
                    '</div>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>';

      host.querySelectorAll('[data-e2e-stage]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          simState.e2eStageIdx = Number(btn.getAttribute('data-e2e-stage'));
          renderEndToEndSimulator(host);
        });
      });

      const prevBtn = host.querySelector('#e2e-prev-btn');
      if (prevBtn && !prevBtn._gctBound) {
        prevBtn._gctBound = true;
        prevBtn.addEventListener('click', function () {
          if (simState.e2eStageIdx > 0) {
            simState.e2eStageIdx -= 1;
            renderEndToEndSimulator(host);
          }
        });
      }

      const nextBtn = host.querySelector('#e2e-next-btn');
      if (nextBtn && !nextBtn._gctBound) {
        nextBtn._gctBound = true;
        nextBtn.addEventListener('click', function () {
          if (simState.e2eStageIdx < END_TO_END_STAGES.length - 1) {
            simState.e2eStageIdx += 1;
            renderEndToEndSimulator(host);
          }
        });
      }

      const bloatBtn = host.querySelector('#e2e-toggle-bloat');
      if (bloatBtn && !bloatBtn._gctBound) {
        bloatBtn._gctBound = true;
        bloatBtn.addEventListener('click', function () {
          simState.e2eShowBloat = !simState.e2eShowBloat;
          renderEndToEndSimulator(host);
        });
      }

      const jumpCleanupBtn = host.querySelector('#e2e-jump-cleanup');
      if (jumpCleanupBtn && !jumpCleanupBtn._gctBound) {
        jumpCleanupBtn._gctBound = true;
        jumpCleanupBtn.addEventListener('click', function () {
          simState.e2eStageIdx = 6;
          renderEndToEndSimulator(host);
        });
      }
    }

    /* ---------------- SIMULATOR 5: 10-PROVIDER FREE-TOKEN WATERFALL (gc-free-router) ---------------- */
    function renderWaterfallSimulator(host) {
      const wf = simState.waterfall;
      const calc = computeFreeTokenWaterfall(wf);

      const patrolOpts = [
        { value: 'low', label: 'low — Suspend Idle Rigs + On-Demand Patrols (~120k tok/day)' },
        { value: '24x7', label: '24x7 — Continuous Witness/Deacon Patrols & Hygiene Dogs (~480k tok/day)' }
      ];
      const researchOpts = [
        { value: 'none', label: 'none — 0 Research Spikes / Audits Today' },
        { value: 'moderate', label: 'moderate — 2–4 Parallel mol-polecat-report Audits (~360k tok/day)' },
        { value: 'heavy', label: 'heavy — 10+ Deep Codebase & Perf Research Probes (~920k tok/day)' }
      ];
      const featureOpts = [
        { value: 'small', label: 'small — 1–3 Scoped Feature Polecat Tasks (~300k tok/day)' },
        { value: 'medium', label: 'medium — 4–8 Multi-File Convoy Polecat Tasks (~760k tok/day)' },
        { value: 'large', label: 'large — 12+ Parallel Swarm Polecat Builds (~1.6M tok/day)' }
      ];
      const archOpts = [
        { value: 'light', label: 'light — Quick Mayor Triage & Single Merge Gate (~160k tok/day)' },
        { value: 'standard', label: 'standard — Daily Mayor mol-idea-to-plan + Refinery (~320k tok/day)' },
        { value: 'intensive', label: 'intensive — Multi-Epic Architecture + Review Quorums (~680k tok/day)' }
      ];
      const privacyOpts = [
        { value: 'public', label: 'OSS / Public Repo (Allow All 11 $0 Free-Token Providers)' },
        { value: 'private', label: 'Private / Proprietary Repo (Enforce No-Training Private-Safe Filter!)' }
      ];
      const budgetOpts = [
        { value: '0', label: '$0.00/day Strict Free-Only Mode (gc freerouter set-budget 0 — Paid 403-Locked)' },
        { value: '2', label: '$2.00/day OpenRouter Paid Cap (gc freerouter set-budget 2.00 — unlocks gc-paid-budget)' },
        { value: '5', label: '$5.00/day OpenRouter Paid Cap (gc freerouter set-budget 5.00 — unlocks gc-paid-budget)' }
      ];

      const savedBadgeClass = calc.paidQuotaSavedPct >= 60
        ? 'tag-hydrogen'
        : (calc.paidQuotaSavedPct >= 25 ? 'tag-neon' : 'tag-warning');

      const neuronPct = Math.min(100, Math.round((calc.neuronsUsed / calc.neuronsLimit) * 100));

      host.innerHTML =
        '<div class="card">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">' +
            '<div>' +
              '<div class="lesson-kicker">Simulator 5 of 5 · Companion PackV2: gc-free-router v1.2 (http://127.0.0.1:4010/v1)</div>' +
              '<h3 style="margin:0;font-size:1.16rem;">11-Provider Free-Token Waterfall, Data-Training Matrix &amp; <code>city.toml</code> Generator</h3>' +
            '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
              '<span class="tag tag-hydrogen">Free Rings Spend: $0.00</span>' +
              '<span class="tag ' + (calc.dailyPaidCapUsd > 0 ? 'tag-amber' : 'tag-hydrogen') + '">OpenRouter Paid Cap: $' + calc.dailyPaidCapUsd.toFixed(2) + '/day</span>' +
              '<span class="tag ' + savedBadgeClass + '">Paid Quota Saved: ' + calc.paidQuotaSavedPct + '%</span>' +
              '<span class="tag ' + (wf.exhaustedProviders.cloudflare ? 'tag-warning' : 'tag-neon') + '">' + (wf.exhaustedProviders.cloudflare ? '<svg class="gc-icon gc-icon--sm" aria-hidden="true"><use href="gcds/icons.svg#gc-warning"></use></svg>' : '') + 'CF Watermark: ' + calc.neuronsUsed.toLocaleString('en-US') + ' / 9,500 Neurons</span>' +
              '<span class="tag ' + (calc.privacyGuardActive ? 'tag-danger' : 'tag-hydrogen') + '">' +
                (calc.privacyGuardActive ? '🔒 PRIVATE-SAFE FILTER' : '🌐 OSS 11-VENDOR MODE') +
              '</span>' +
            '</div>' +
          '</div>' +

          '<div class="why-box">' +
            '<strong>How <code>gc-free-router</code> v1.2 Guarantees <code>$0.00</code> Spend + Data Privacy Across 11 Vendors:</strong> Import <code>https://github.com/behnker/gc-free-router</code> (<code>gc freerouter serve --daemon</code> on <code>127.0.0.1:4010/v1</code>) to unify 11 free-tier LLM upstreams (including OpenRouter <code>:free</code> + optional daily USD budget cap via <code>gc freerouter set-budget</code>) behind smart virtual models (<code>gc-free-coding</code>, <code>gc-free-patrol</code>, <code>gc-free-private</code>). Every provider below explicitly declares its <strong>Active Default Model(s)</strong> and <strong>"Trains on Your Data?"</strong> policy.' +
          '</div>' +

          (calc.privacyGuardActive ? (
            '<div class="callout callout-danger" id="wf-privacy-warning-banner">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">' +
                '<strong>🔒 PRIVATE-SAFE ZERO-TRAINING GUARD ACTIVE</strong>' +
                '<span class="tag tag-danger">7 oss-only Vendors Hard-Blocked</span>' +
              '</div>' +
              '<div>' + escapeHtml(calc.privacyWarning) + '</div>' +
            '</div>'
          ) : '') +

          '<div class="interactive-box" style="margin:14px 0;">' +
            '<div class="interactive-title">' +
              '<span>1. Capability Ring, Privacy Policy, OpenRouter Budget Cap &amp; <code>gas-city-gw</code></span>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                '<button class="btn btn-sm" data-wf-preset="all10" type="button">Enable All 11 Keys</button>' +
                '<button class="btn btn-sm" data-wf-preset="keyless" type="button">Keyless Zero-Signup Only (OVHcloud)</button>' +
                '<button class="btn btn-carbon btn-sm" data-wf-preset="burst429" type="button">⚡ Trip Top 3 (Watch 429 Failover)</button>' +
                '<button class="btn btn-sm" data-wf-preset="reset" type="button">Reset Breakers</button>' +
              '</div>' +
            '</div>' +

            '<div style="margin-bottom:10px;">' +
              '<div style="font-size:0.74rem;font-family:var(--mono);color:var(--text-2);text-transform:uppercase;margin-bottom:6px;">Select Smart Virtual Model (Capability Ring)</div>' +
              '<div class="pill-group" style="margin-bottom:6px;">' +
                Object.keys(CAPABILITY_RINGS).map(function (rid) {
                  const r = CAPABILITY_RINGS[rid];
                  return (
                    '<button class="pill-btn ' + (calc.ring === rid ? 'active' : '') + '" data-wf-ring="' + escapeHtml(rid) + '" type="button">' +
                      escapeHtml(r.shortLabel) +
                    '</button>'
                  );
                }).join('') +
              '</div>' +
              '<div style="font-size:0.8rem;color:var(--text-1);"><strong>Ring Policy:</strong> ' + escapeHtml(calc.ringSummary) + '</div>' +
            '</div>' +

            '<div class="grid-2" style="margin-bottom:12px;">' +
              '<div class="mini-card" style="border-color:' + (calc.privacyGuardActive ? 'var(--danger)' : 'var(--neon)') + ';">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">' +
                  '<label for="wf-privacy-mode" style="font-weight:700;font-size:0.88rem;color:var(--text-0);">Repo Privacy Policy</label>' +
                  '<span class="tag ' + (calc.privacyGuardActive ? 'tag-danger' : 'tag-neon') + '">' + (calc.privacyGuardActive ? 'PRIVATE-SAFE ONLY' : 'OSS / PUBLIC') + '</span>' +
                '</div>' +
                '<select class="select" id="wf-privacy-mode" style="width:100%;margin-bottom:6px;">' +
                  privacyOpts.map(function (p) {
                    return '<option value="' + escapeHtml(p.value) + '" ' + (wf.privacyMode === p.value ? 'selected' : '') + '>' + escapeHtml(p.label) + '</option>';
                  }).join('') +
                '</select>' +
                '<p style="font-size:0.76rem;">4 <code>No (Private-Safe)</code> vendors (Cloudflare, Groq, NVIDIA, OVHcloud EU) vs 7 <code>Yes — Free Tier Logs/Trains (OSS Only)</code> vendors (Gemini free, Z.AI, Kilo, OpenRouter :free, OpenCode, TokenRouter, BlockRun).</p>' +
              '</div>' +

              '<label class="mini-card clickable" for="wf-cf-gateway" style="display:flex;gap:10px;align-items:flex-start;border-color:' + (wf.cloudflareGateway ? 'var(--neon)' : 'var(--border)') + ';">' +
                '<input type="checkbox" id="wf-cf-gateway" ' + (wf.cloudflareGateway ? 'checked' : '') + ' style="width:18px;height:18px;margin-top:2px;accent-color:var(--neon);" />' +
                '<div>' +
                  '<div style="font-weight:700;font-size:0.88rem;color:var(--text-0);">Cloudflare AI Gateway (<code>gas-city-gw</code>) <span class="tag tag-neon">1h Edge Cache</span></div>' +
                  '<p style="margin-top:4px;font-size:0.77rem;">Provisioned by <code>save-cloudflare-key</code> (1 token / 3 perms). Separates <code>cf-aig-authorization: Bearer &lt;CF_TOKEN&gt;</code> from upstream <code>Authorization: Bearer &lt;PROVIDER_KEY&gt;</code>; repeated patrols burn <strong>0 Neurons</strong>.</p>' +
                '</div>' +
              '</label>' +
            '</div>' +

            '<div class="field" style="margin-bottom:10px;">' +
              '<label for="wf-paid-budget">OpenRouter Opt-In Paid Daily Spend Cap (<code>gc freerouter set-budget</code>)</label>' +
              '<select class="select" id="wf-paid-budget">' +
                budgetOpts.map(function (bo) {
                  return '<option value="' + escapeHtml(bo.value) + '" ' + (String(wf.dailyPaidCapUsd || 0) === bo.value ? 'selected' : '') + '>' + escapeHtml(bo.label) + '</option>';
                }).join('') +
              '</select>' +
            '</div>' +

            '<div class="builder-controls" style="margin-top:6px;">' +
              '<div class="field">' +
                '<label for="wf-patrols">Background Patrols &amp; Dogs</label>' +
                '<select class="select" id="wf-patrols">' +
                  patrolOpts.map(function (o) {
                    return '<option value="' + escapeHtml(o.value) + '" ' + (wf.patrols === o.value ? 'selected' : '') + '>' + escapeHtml(o.label) + '</option>';
                  }).join('') +
                '</select>' +
              '</div>' +
              '<div class="field">' +
                '<label for="wf-research">Research &amp; Audit Spikes</label>' +
                '<select class="select" id="wf-research">' +
                  researchOpts.map(function (o) {
                    return '<option value="' + escapeHtml(o.value) + '" ' + (wf.research === o.value ? 'selected' : '') + '>' + escapeHtml(o.label) + '</option>';
                  }).join('') +
                '</select>' +
              '</div>' +
              '<div class="field">' +
                '<label for="wf-features">Feature Polecat Tasks</label>' +
                '<select class="select" id="wf-features">' +
                  featureOpts.map(function (o) {
                    return '<option value="' + escapeHtml(o.value) + '" ' + (wf.features === o.value ? 'selected' : '') + '>' + escapeHtml(o.label) + '</option>';
                  }).join('') +
                '</select>' +
              '</div>' +
              '<div class="field">' +
                '<label for="wf-architecture">Deep Architecture &amp; Refinery</label>' +
                '<select class="select" id="wf-architecture">' +
                  archOpts.map(function (o) {
                    return '<option value="' + escapeHtml(o.value) + '" ' + (wf.architecture === o.value ? 'selected' : '') + '>' + escapeHtml(o.label) + '</option>';
                  }).join('') +
                '</select>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="interactive-box" style="margin:14px 0;">' +
            '<div class="interactive-title">' +
              '<span>2. Live 11-Provider Waterfall, Active Default Models &amp; "Trains on Your Data?" Deck</span>' +
              '<span style="color:var(--hydrogen);font-weight:800;">Eligible: ' + calc.eligibleCount + '/11 · Configured: ' + calc.configuredCount + '/11 · Cooldown: ' + calc.exhaustedCount + '</span>' +
            '</div>' +

            '<div class="callout ' + (calc.activePrimary ? 'callout-success' : 'callout-warn') + '" style="margin:0 0 12px;">' +
              '<div style="font-family:var(--mono);font-size:0.79rem;word-break:break-word;">' + (calc.activePrimary ? '' : '<svg class="gc-icon gc-icon--sm" aria-hidden="true"><use href="gcds/icons.svg#gc-warning"></use></svg> Warning: ') + '<strong>LIVE FAILOVER TRACE:</strong> ' + escapeHtml(calc.failoverTrace) + '</div>' +
              '<div style="margin-top:6px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-family:var(--mono);font-size:0.74rem;color:var(--text-1);">' +
                '<span>Cloudflare Billing-Trap Guard: <strong>' + calc.neuronsUsed.toLocaleString('en-US') + ' / 9,500 Neurons</strong> (95% hard pre-flight cutoff vs 10,000 Workers Paid $0.011/1k cliff)</span>' +
                '<span>Free-Ring Overage Billed: <strong style="color:var(--hydrogen);">$0.00</strong></span>' +
              '</div>' +
              '<div class="progress-track" style="margin-top:5px;height:8px;">' +
                '<div class="progress-fill" style="width:' + neuronPct + '%;background:' + (wf.exhaustedProviders.cloudflare ? 'var(--gc-warning)' : 'var(--hydrogen)') + ';"></div>' +
              '</div>' +
            '</div>' +

            '<div class="table-wrap" style="margin-bottom:14px;">' +
              '<table>' +
                '<thead>' +
                  '<tr>' +
                    '<th>#</th>' +
                    '<th>Provider</th>' +
                    '<th>Active Default Model(s)</th>' +
                    '<th>Trains on Your Data?</th>' +
                    '<th>Free Quota &amp; Spend Guardrail</th>' +
                  '</tr>' +
                '</thead>' +
                '<tbody>' +
                  FREE_TOKEN_PROVIDERS.map(function (prov) {
                    const tCls = prov.trainsOnData ? 'tag-warning' : 'tag-hydrogen';
                    return (
                      '<tr>' +
                        '<td><code>#' + prov.num + '</code></td>' +
                        '<td><strong>' + escapeHtml(prov.name) + '</strong>' + (prov.keyless ? ' <span class="tag tag-neon">KEYLESS</span>' : '') + '</td>' +
                        '<td>' + prov.activeDefaultModels.map(function (mId) { return '<div><code>' + escapeHtml(mId) + '</code></div>'; }).join('') + '</td>' +
                        '<td><span class="tag ' + tCls + '">' + (prov.trainsOnData ? '<svg class="gc-icon gc-icon--sm" aria-hidden="true"><use href="gcds/icons.svg#gc-warning"></use></svg>' : '') + escapeHtml(prov.trainsOnDataLabel) + '</span></td>' +
                        '<td style="font-size:0.77rem;">' + escapeHtml(prov.quota) + '</td>' +
                      '</tr>'
                    );
                  }).join('') +
                '</tbody>' +
              '</table>' +
            '</div>' +

            '<div class="grid-2">' +
              calc.orderedProviders.map(function (p) {
                let borderCol = 'var(--border)';
                let bgCol = 'var(--bg-1)';
                let rankBadgeClass = 'tag';
                if (p.isActivePrimary) {
                  borderCol = 'var(--hydrogen)';
                  bgCol = 'rgba(52, 211, 153, 0.08)';
                  rankBadgeClass = 'tag tag-hydrogen';
                } else if (p.status === 'standby') {
                  borderCol = 'rgba(34, 211, 238, 0.42)';
                  rankBadgeClass = 'tag tag-neon';
                } else if (p.status === 'cooldown-429') {
                  borderCol = 'rgba(245, 158, 11, 0.65)';
                  bgCol = 'rgba(245, 158, 11, 0.06)';
                  rankBadgeClass = 'tag tag-amber';
                } else if (p.status === 'blocked-privacy') {
                  borderCol = 'rgba(251, 113, 133, 0.5)';
                  bgCol = 'rgba(251, 113, 133, 0.05)';
                  rankBadgeClass = 'tag tag-danger';
                }

                const privBadgeClass = p.trainsOnData ? 'tag-warning' : 'tag-hydrogen';

                return (
                  '<div class="mini-card" style="border-color:' + borderCol + ';background:' + bgCol + ';">' +
                    '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;flex-wrap:wrap;margin-bottom:5px;">' +
                      '<div style="font-weight:700;font-size:0.9rem;color:var(--text-0);">' +
                        '<span class="' + rankBadgeClass + '" style="margin-right:6px;">#' + p.rank + '</span>' +
                        escapeHtml(p.name) +
                        (p.keyless ? ' <span class="tag tag-neon">KEYLESS ""</span>' : '') +
                      '</div>' +
                      '<span class="tag ' + privBadgeClass + '" title="Trains on Your Data?">' + (p.trainsOnData ? '<svg class="gc-icon gc-icon--sm" aria-hidden="true"><use href="gcds/icons.svg#gc-warning"></use></svg>' : '') + escapeHtml(p.trainsOnDataLabel) + '</span>' +
                    '</div>' +
                    '<div style="font-family:var(--mono);font-size:0.73rem;color:' + (p.isActivePrimary ? 'var(--hydrogen)' : (p.status === 'cooldown-429' ? 'var(--gc-warning)' : (p.status === 'blocked-privacy' ? 'var(--danger)' : 'var(--text-1)'))) + ';font-weight:700;margin-bottom:5px;">' +
                      escapeHtml(p.statusLabel) +
                    '</div>' +
                    '<div style="font-size:0.77rem;color:var(--text-1);margin-bottom:3px;"><strong>Ring Selected Model:</strong> <code>' + escapeHtml(p.selectedModel) + '</code></div>' +
                    '<div style="font-size:0.75rem;color:var(--text-1);margin-bottom:3px;"><strong>Active Default Model(s):</strong> ' + p.activeDefaultModels.map(function (mId) { return '<code>' + escapeHtml(mId) + '</code>'; }).join(', ') + '</div>' +
                    '<div style="font-size:0.75rem;color:var(--text-1);margin-bottom:3px;"><strong>Trains on Your Data?</strong> ' + escapeHtml(p.trainsOnDataLabel) + ' · <strong>Quota:</strong> ' + escapeHtml(p.quota) + '</div>' +
                    '<div style="font-size:0.74rem;color:var(--text-2);margin-bottom:8px;"><strong>Endpoint:</strong> <code>' + escapeHtml(p.endpoint) + '</code><br/><strong>Guardrail:</strong> ' + escapeHtml(p.guardrail) + '</div>' +
                    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding-top:7px;border-top:1px solid var(--border);">' +
                      '<button class="btn btn-sm ' + (p.configured ? 'btn-success' : '') + '" data-wf-key="' + escapeHtml(p.id) + '" type="button">' +
                        (p.configured
                          ? (p.keyless ? '✓ Keyless Active' : ('✓ Key Set (' + escapeHtml(p.envKey) + ')'))
                          : (p.keyless ? '+ Enable Keyless' : ('+ Configure ' + escapeHtml(p.envKey)))) +
                      '</button>' +
                      '<button class="btn btn-sm ' + (p.exhausted ? 'btn-danger' : '') + '" data-wf-exhaust="' + escapeHtml(p.id) + '" type="button" ' + (!p.configured || p.blockedByPrivacy ? 'disabled' : '') + '>' +
                        (p.exhausted ? ('↺ Recover ' + escapeHtml(p.exhaustLabel)) : ('⚡ Simulate ' + escapeHtml(p.exhaustLabel))) +
                      '</button>' +
                    '</div>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="interactive-box" style="margin:14px 0;">' +
            '<div class="interactive-title">' +
              '<span>3. 4-Layer City Token Absorption Summary</span>' +
              '<span style="color:var(--hydrogen);font-weight:800;">Paid Frontier Quota Saved: ' + calc.paidQuotaSavedPct + '% (' + calc.freeTokensK.toLocaleString('en-US') + 'k / ' + calc.totalTokensK.toLocaleString('en-US') + 'k tok/day at $0.00)</span>' +
            '</div>' +
            '<div style="background:var(--bg-1);border:1px solid var(--border);border-radius:var(--radius-sm);padding:12px;margin-bottom:12px;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px;font-family:var(--mono);font-size:0.77rem;">' +
                '<span>$0 Waterfall + 1h Edge Cache: <strong style="color:var(--hydrogen);">' + calc.paidQuotaSavedPct + '%</strong> (' + calc.freeTokensK.toLocaleString('en-US') + 'k tok/day)</span>' +
                '<span>Carbon / Opus Mayor &amp; Refinery Reserve: <strong style="color:var(--carbon);">' + (100 - calc.paidQuotaSavedPct) + '%</strong> (' + calc.paidTokensK.toLocaleString('en-US') + 'k tok/day)</span>' +
              '</div>' +
              '<div class="progress-track" style="height:12px;">' +
                '<div class="progress-fill" style="width:' + calc.paidQuotaSavedPct + '%;background:linear-gradient(90deg, var(--neon), var(--hydrogen), var(--amber));"></div>' +
              '</div>' +
            '</div>' +
            '<div class="grid-2">' +
              calc.tiers.map(function (t) {
                const borderCol = t.enabled ? (t.tierNum === 0 ? 'var(--neon)' : (t.tierNum === 1 ? 'var(--hydrogen)' : (t.tierNum === 2 ? 'var(--amber)' : 'var(--carbon)'))) : 'var(--border)';
                return (
                  '<div class="mini-card" style="border-color:' + borderCol + ';">' +
                    '<h4>' +
                      '<span>' + escapeHtml(t.shortLabel) + '</span>' +
                      '<span class="tag ' + escapeHtml(t.tagClass) + '">' + t.sharePct + '% · ' + t.tokensK.toLocaleString('en-US') + 'k tok</span>' +
                    '</h4>' +
                    '<div style="font-family:var(--mono);font-size:0.73rem;color:var(--text-1);margin:4px 0 6px;">' +
                      '<strong>Status:</strong> ' + escapeHtml(t.statusLabel) + ' · <strong>Cost:</strong> ' + escapeHtml(t.costLabel) +
                    '</div>' +
                    '<div style="font-size:0.78rem;color:var(--text-0);margin-bottom:5px;"><strong>Roles:</strong> ' + escapeHtml(t.roles) + '</div>' +
                    '<p style="font-size:0.76rem;">' + escapeHtml(t.note) + '</p>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="grid-2">' +
            '<div>' +
              '<div class="lesson-kicker" style="margin-bottom:6px;">Output A · Copy-Ready `gc import add` &amp; `gc freerouter` Setup</div>' +
              '<div class="cmd-code-wrap">' +
                '<pre style="max-height:430px;overflow:auto;font-size:0.77rem;"><code>' + escapeHtml(calc.importBootstrap) + '</code></pre>' +
                '<button class="btn btn-primary btn-sm copy-btn" data-copy-text="' + escapeHtml(calc.importBootstrap) + '" type="button">Copy Setup</button>' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<div class="lesson-kicker" style="margin-bottom:6px;">Output B · Copy-Ready `~/gas-city/city.toml` (Capability Rings)</div>' +
              '<div class="cmd-code-wrap">' +
                '<pre style="max-height:430px;overflow:auto;font-size:0.77rem;"><code>' + escapeHtml(calc.cityToml) + '</code></pre>' +
                '<button class="btn btn-sm copy-btn" data-copy-text="' + escapeHtml(calc.cityToml) + '" type="button">Copy city.toml</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      host.querySelectorAll('[data-wf-ring]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          simState.waterfall.ring = btn.getAttribute('data-wf-ring');
          renderWaterfallSimulator(host);
        });
      });

      host.querySelectorAll('[data-wf-key]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const pid = btn.getAttribute('data-wf-key');
          simState.waterfall.configuredProviders[pid] = !simState.waterfall.configuredProviders[pid];
          if (!simState.waterfall.configuredProviders[pid]) {
            simState.waterfall.exhaustedProviders[pid] = false;
          }
          renderWaterfallSimulator(host);
        });
      });

      host.querySelectorAll('[data-wf-exhaust]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const pid = btn.getAttribute('data-wf-exhaust');
          simState.waterfall.exhaustedProviders[pid] = !simState.waterfall.exhaustedProviders[pid];
          renderWaterfallSimulator(host);
        });
      });

      host.querySelectorAll('[data-wf-preset]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const preset = btn.getAttribute('data-wf-preset');
          if (preset === 'all10') {
            FREE_TOKEN_PROVIDERS.forEach(function (p) {
              simState.waterfall.configuredProviders[p.id] = true;
              simState.waterfall.exhaustedProviders[p.id] = false;
            });
          } else if (preset === 'keyless') {
            FREE_TOKEN_PROVIDERS.forEach(function (p) {
              simState.waterfall.configuredProviders[p.id] = Boolean(p.keyless);
              simState.waterfall.exhaustedProviders[p.id] = false;
            });
          } else if (preset === 'burst429') {
            const cur = computeFreeTokenWaterfall(simState.waterfall);
            let tripped = 0;
            cur.orderedProviders.forEach(function (p) {
              if (p.configured && !p.blockedByPrivacy && tripped < 3) {
                simState.waterfall.exhaustedProviders[p.id] = true;
                tripped += 1;
              }
            });
          } else if (preset === 'reset') {
            FREE_TOKEN_PROVIDERS.forEach(function (p) {
              simState.waterfall.exhaustedProviders[p.id] = false;
            });
          }
          renderWaterfallSimulator(host);
        });
      });

      [
        { id: 'wf-patrols', key: 'patrols' },
        { id: 'wf-research', key: 'research' },
        { id: 'wf-features', key: 'features' },
        { id: 'wf-architecture', key: 'architecture' },
        { id: 'wf-privacy-mode', key: 'privacyMode' }
      ].forEach(function (item) {
        const sel = host.querySelector('#' + item.id);
        if (sel && !sel._gctBound) {
          sel._gctBound = true;
          sel.addEventListener('change', function () {
            simState.waterfall[item.key] = sel.value;
            renderWaterfallSimulator(host);
          });
        }
      });

      const budgetSel = host.querySelector('#wf-paid-budget');
      if (budgetSel && !budgetSel._gctBound) {
        budgetSel._gctBound = true;
        budgetSel.addEventListener('change', function () {
          simState.waterfall.dailyPaidCapUsd = Number(budgetSel.value || 0) || 0;
          renderWaterfallSimulator(host);
        });
      }

      const gwChk = host.querySelector('#wf-cf-gateway');
      if (gwChk && !gwChk._gctBound) {
        gwChk._gctBound = true;
        gwChk.addEventListener('change', function () {
          simState.waterfall.cloudflareGateway = Boolean(gwChk.checked);
          renderWaterfallSimulator(host);
        });
      }
    }

    render();
  }

  window.GCT.SIMULATORS = {
    LIFECYCLE_MODES: LIFECYCLE_MODES,
    DAG_PRESETS: DAG_PRESETS,
    END_TO_END_STAGES: END_TO_END_STAGES,
    FREE_TOKEN_PROVIDERS: FREE_TOKEN_PROVIDERS,
    CAPABILITY_RINGS: CAPABILITY_RINGS,
    mountSimulators: mountSimulators,
    recommendFormulaAndTier: recommendFormulaAndTier,
    computeDagState: computeDagState,
    computeFreeTokenWaterfall: computeFreeTokenWaterfall
  };
})();
