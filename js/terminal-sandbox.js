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
      showToast: function () {},
      copyText: function () {}
    };
  }

  /* =========================================================================
   * 1. 5 GUIDED SANDBOX MISSIONS
   * ========================================================================= */
  const MISSIONS = [
    {
      id: 'mission-1-wake-rig',
      num: '01',
      title: 'Mission 1: Inspect the City & Wake a Dormant Rig',
      desc: 'Run `gc doctor` or `gc rig list` to spot the suspended rig, then wake it with `gc rig resume wyvern-app`.',
      sampleCmds: ['gc doctor', 'gc rig resume wyvern-app'],
      check: function (city) {
        if (!city || !city.telemetry || !Array.isArray(city.rigs)) return false;
        const wyv = city.rigs.find(function (r) { return r.name === 'wyvern-app'; });
        return Boolean(city.telemetry.inspectedCity && wyv && wyv.suspended === false);
      }
    },
    {
      id: 'mission-2-inbox-zero',
      num: '02',
      title: 'Mission 2: Triage Inbox to Zero Unread',
      desc: 'Follow Read → Process → Archive: run `gc mail inbox`, read `gc-m1` with `gc mail read gc-m1`, and close it with `gc mail archive gc-m1`.',
      sampleCmds: ['gc mail inbox', 'gc mail read gc-m1', 'gc mail archive gc-m1'],
      check: function (city) {
        if (!city || !city.telemetry || !Array.isArray(city.mail)) return false;
        const activeUnread = city.mail.filter(function (m) { return !m.archived && m.unread; }).length;
        return Boolean(
          city.telemetry.mailInboxChecked &&
          city.telemetry.mailReadCount >= 1 &&
          city.telemetry.mailArchivedCount >= 1 &&
          activeUnread === 0
        );
      }
    },
    {
      id: 'mission-3-dag-wire',
      num: '03',
      title: 'Mission 3: File Two Tasks & Wire "X needs Y" Dependency',
      desc: 'Create two beads with `gc bd create "..."`, wire `<dependent> <prerequisite>` via `gc bd dep add`, and verify with `gc bd blocked`.',
      sampleCmds: [
        'gc bd create "Design caching schema"',
        'gc bd create "Wire Redis cache layer"',
        'gc bd dep add gct-105 gct-104',
        'gc bd blocked'
      ],
      check: function (city) {
        if (!city || !city.telemetry) return false;
        return Boolean(
          city.telemetry.beadsCreated >= 2 &&
          city.telemetry.depsAdded >= 1 &&
          city.telemetry.bdBlockedChecked >= 1
        );
      }
    },
    {
      id: 'mission-4-sling-report',
      num: '04',
      title: 'Mission 4: Dispatch a Zero-Branch Research Investigation',
      desc: 'Dispatch a read-only investigation onto a pool using `--on mol-polecat-report` so no git branches pollute the repo.',
      sampleCmds: ['gc sling Gas_City_Tutor/agy "Audit Dolt query indexes" --on mol-polecat-report'],
      check: function (city) {
        return Boolean(city && city.telemetry && city.telemetry.slungReport);
      }
    },
    {
      id: 'mission-5-convoy-nudge',
      num: '05',
      title: 'Mission 5: Group Beads into a Convoy & Nudge an Agent',
      desc: 'Bundle related beads with `gc convoy create "<name>" <id1> <id2>` and send a zero-cost wake signal via `gc session nudge`.',
      sampleCmds: [
        'gc convoy create "Cache Rollout" gct-102 gct-103',
        'gc session nudge gastown.mayor "Cache convoy ready for review"'
      ],
      check: function (city) {
        if (!city || !city.telemetry) return false;
        return Boolean(city.telemetry.convoysCreated >= 1 && city.telemetry.nudgesSent >= 1);
      }
    }
  ];

  /* =========================================================================
   * 2. VIRTUAL CITY FACTORY (`createVirtualCity`)
   * ========================================================================= */
  function createVirtualCity() {
    return {
      cityName: 'gas-city',
      cityPath: '/home/ralph/gas-city',
      supervisorRunning: true,
      governanceEnabled: false,
      freerouterBudgetUsd: 0,
      dolt: {
        host: '127.0.0.1',
        port: 3307,
        healthy: true,
        latencyMs: 3,
        orphanDbs: 0
      },
      counters: {
        gc: 301,
        gct: 104,
        wyv: 202,
        convoy: 2,
        converge: 2,
        mail: 2,
        wisp: 1
      },
      telemetry: {
        commandsRun: 0,
        inspectedCity: false,
        resumedRigs: [],
        mailInboxChecked: false,
        mailReadCount: 0,
        mailArchivedCount: 0,
        beadsCreated: 0,
        depsAdded: 0,
        bdBlockedChecked: 0,
        slungCount: 0,
        slungReport: false,
        convoysCreated: 0,
        nudgesSent: 0
      },
      rigs: [
        {
          name: 'gas-city',
          prefix: 'gc',
          role: 'HQ',
          path: '/home/ralph/gas-city',
          suspended: false
        },
        {
          name: 'Gas_City_Tutor',
          prefix: 'gct',
          role: 'rig',
          path: '/home/ralph/projects/Gas_City_Tutor',
          suspended: false
        },
        {
          name: 'wyvern-app',
          prefix: 'wyv',
          role: 'rig',
          path: '/home/ralph/projects/wyvern-app',
          suspended: true
        }
      ],
      agents: [
        { name: 'gastown.mayor', scope: 'city', tier: 'Carbon', provider: 'agy', mode: 'always', desc: 'City-wide architecture & decomposition coordinator' },
        { name: 'gastown.deacon', scope: 'city', tier: 'Neon', provider: 'agy-neon', mode: 'always', desc: 'City health & Dolt :3307 patrol daemon' },
        { name: 'gastown.boot', scope: 'city', tier: 'Hydrogen', provider: 'agy-hydrogen', mode: 'always', desc: 'Startup bootstrapper & readiness watchdog' },
        { name: 'Gas_City_Tutor/agy', scope: 'Gas_City_Tutor', tier: 'Carbon', provider: 'agy', mode: 'pool (0..2)', desc: 'Deep architecture, synthesis & report pool' },
        { name: 'Gas_City_Tutor/agy-neon', scope: 'Gas_City_Tutor', tier: 'Neon', provider: 'agy-neon', mode: 'pool (0..4)', desc: 'Default feature & test builder pool' },
        { name: 'Gas_City_Tutor/agy-hydrogen', scope: 'Gas_City_Tutor', tier: 'Hydrogen', provider: 'agy-hydrogen', mode: 'pool (0..6)', desc: 'Fast maintenance & hygiene Dog pool' },
        { name: 'Gas_City_Tutor/gastown.witness', scope: 'Gas_City_Tutor', tier: 'Neon', provider: 'agy-neon', mode: 'always', desc: 'Rig lease & stuck-worker monitor' },
        { name: 'wyvern-app/gastown.polecat', scope: 'wyvern-app', tier: 'Neon', provider: 'agy-neon', mode: 'pool (0..4)', desc: 'Isolated git worktree feature pool' },
        { name: 'wyvern-app/gastown.witness', scope: 'wyvern-app', tier: 'Neon', provider: 'agy-neon', mode: 'always', desc: 'Rig lease & health monitor' },
        { name: 'wyvern-app/gastown.refinery', scope: 'wyvern-app', tier: 'Neon', provider: 'agy-neon', mode: 'on-demand', desc: 'Serialized rebase, test gate & main merger' }
      ],
      formulas: [
        {
          name: 'mol-do-work',
          version: '2.0',
          gitMode: 'Direct working-tree commit',
          recommendedTier: 'Neon',
          steps: ['do-work (claim, implement, verify, commit, close)', 'drain (close drain step & gc runtime drain-ack)'],
          desc: 'Fastest execution loop: claims target bead from input convoy, commits directly to current branch, records ADR-0009 outcome.'
        },
        {
          name: 'mol-polecat-commit',
          version: '2.0',
          gitMode: 'Isolated worktree → direct push',
          recommendedTier: 'Neon',
          steps: ['prepare-worktree', 'implement-and-test', 'commit-and-push', 'drain'],
          desc: 'Runs in an isolated git worktree to prevent parallel file collisions, pushing verified commits directly.'
        },
        {
          name: 'mol-polecat-work',
          version: '2.0',
          gitMode: 'Isolated worktree → feature branch → Refinery',
          recommendedTier: 'Neon / Carbon',
          steps: ['prepare-worktree', 'implement-and-verify', 'push-branch-and-nudge-refinery', 'drain'],
          desc: 'Production multi-agent workflow: Polecat pushes feature branch and nudges Refinery for serialized rebase and merge.'
        },
        {
          name: 'mol-idea-to-plan',
          version: '2.0',
          gitMode: 'Spec & Bead DAG generation',
          recommendedTier: 'Carbon',
          steps: ['draft-prd', 'architecture-review', 'emit-bead-dag', 'wire-convoy', 'drain'],
          desc: 'Transforms a high-level human idea into a reviewed specification and dependency-wired bead graph.'
        },
        {
          name: 'mol-polecat-report',
          version: '2.0',
          gitMode: 'Zero-branch read-only report',
          recommendedTier: 'Carbon',
          steps: ['investigate-read-only', 'verify-zero-git-diff', 'attach-structured-report', 'drain'],
          desc: 'Deep codebase or operational investigation recording findings in durable bead notes without creating git branches.'
        },
        {
          name: 'mol-review-quorum',
          version: '2.0',
          gitMode: 'Parallel read-only review lanes',
          recommendedTier: 'Carbon / Neon',
          steps: ['fanout-review-lanes (correctness, security, arch)', 'synthesize-quorum-verdict', 'drain'],
          desc: 'Dispatches independent review perspectives in parallel and aggregates blocking vs non-blocking findings.'
        },
        {
          name: 'mol-scoped-work',
          version: '2.1',
          gitMode: 'Graph-first v2 scoped worktree',
          recommendedTier: 'Carbon / Neon',
          steps: ['scope-files', 'implement', 'verify-gate', 'commit-and-close', 'drain'],
          desc: 'v2 graph-compiled workflow enforcing explicit file scope boundaries and automated verification.'
        }
      ],
      orders: [
        { name: 'dolt-health', trigger: 'cooldown (5m)', target: 'gastown.deacon', action: 'exec: gc dolt health --json', status: 'healthy (last run 2m ago)' },
        { name: 'mol-dog-stale-db', trigger: 'cooldown (1h)', target: 'Gas_City_Tutor/agy-hydrogen', action: 'formula: mol-dog-stale-db', status: 'idle (0 orphan testdb_*)' },
        { name: 'cascade-nudge-on-blocker-close', trigger: 'event (bead_closed)', target: 'controller', action: 'exec: nudge unblocked assignees', status: 'armed' }
      ],
      sessions: [
        {
          name: 'gastown.mayor',
          agent: 'gastown.mayor',
          rig: 'gas-city',
          tier: 'Carbon',
          status: 'awake',
          activity: 'Watching city convoys & inbox',
          transcript: [
            '[mayor] Gas City supervisor active on native WSL2 ext4.',
            '[mayor] Notice: rig wyvern-app is suspended (1 open bead wyv-201).',
            '[mayor] Awaiting operator directives or convoy updates.'
          ]
        },
        {
          name: 'gastown.deacon',
          agent: 'gastown.deacon',
          rig: 'gas-city',
          tier: 'Neon',
          status: 'awake',
          activity: 'Dolt :3307 patrol OK (3ms)',
          transcript: [
            '[deacon] Probed Dolt SQL server on 127.0.0.1:3307 -> OK (3ms).',
            '[deacon] Checked orphan test databases -> 0 found.'
          ]
        },
        {
          name: 'Gas_City_Tutor/gastown.witness',
          agent: 'Gas_City_Tutor/gastown.witness',
          rig: 'Gas_City_Tutor',
          tier: 'Neon',
          status: 'awake',
          activity: 'Patrolling Gas_City_Tutor leases',
          transcript: [
            '[witness] Rig Gas_City_Tutor active: 0 expired leases, 1 ready bead (gct-102).'
          ]
        }
      ],
      beads: [
        {
          id: 'gct-101',
          rig: 'Gas_City_Tutor',
          title: 'Scaffold modular GCT v2 shell & dark theme',
          type: 'task',
          priority: 1,
          status: 'closed',
          assignee: 'gc-wisp-a101',
          dependsOn: [],
          notes: 'Shipped modular shell and CSS tokens.',
          metadata: {
            'gc.outcome': 'pass',
            'gc.work_outcome': 'shipped',
            'gc.work_commit': '6003a3d',
            'gc.work_branch': 'main'
          }
        },
        {
          id: 'gct-102',
          rig: 'Gas_City_Tutor',
          title: 'Add interactive Playbook Wizard',
          type: 'feature',
          priority: 1,
          status: 'open',
          assignee: '',
          dependsOn: ['gct-101'],
          notes: '',
          metadata: {
            'gc.execution_routed_to': 'Gas_City_Tutor/agy-neon'
          }
        },
        {
          id: 'gct-103',
          rig: 'Gas_City_Tutor',
          title: 'Run E2E smoke verification suite',
          type: 'task',
          priority: 2,
          status: 'open',
          assignee: '',
          dependsOn: ['gct-102'],
          notes: '',
          metadata: {}
        },
        {
          id: 'wyv-201',
          rig: 'wyvern-app',
          title: 'Upgrade OAuth PKCE token rotation',
          type: 'feature',
          priority: 1,
          status: 'open',
          assignee: '',
          dependsOn: [],
          notes: '',
          metadata: {}
        }
      ],
      convoys: [
        {
          id: 'gct-cv1',
          name: 'Tutor v2 Core Rollout',
          status: 'open',
          beadIds: ['gct-101', 'gct-102', 'gct-103']
        }
      ],
      convergeLoops: [
        {
          id: 'conv-01',
          title: 'Zero-warning CSS & accessibility gate',
          target: 'Gas_City_Tutor/agy-neon',
          formula: 'mol-do-work',
          gate: 'condition (./smoke-test.sh)',
          iteration: 2,
          maxIterations: 5,
          status: 'converged'
        }
      ],
      mail: [
        {
          id: 'gc-m1',
          from: 'wyvern-app/gastown.witness',
          to: 'human',
          subject: 'NOTICE: Rig wyvern-app suspended with ready bead wyv-201',
          body:
            'Hello Operator,\n\n' +
            'Rig "wyvern-app" is currently SUSPENDED while feature bead wyv-201 ("Upgrade OAuth PKCE token rotation") sits OPEN with 0 blockers.\n\n' +
            'Recommended actions:\n' +
            '  1. Inspect health & rigs:  gc doctor   (or gc rig list)\n' +
            '  2. Wake the dormant rig:   gc rig resume wyvern-app\n' +
            '  3. Archive this message:   gc mail archive gc-m1\n\n' +
            '— wyvern-app/gastown.witness',
          unread: true,
          archived: false,
          timestamp: '2026-12-14T22:58:10Z'
        }
      ],
      events: [
        '22:45:01  city.started       supervisor=active dolt=127.0.0.1:3307 (3ms)',
        '22:50:19  bead.closed        id=gct-101 outcome=shipped commit=6003a3d',
        '22:58:10  mail.delivered     id=gc-m1 from=wyvern-app/gastown.witness to=human'
      ]
    };
  }

  /* =========================================================================
   * 3. SHELL TOKENIZER & VIRTUAL COMMAND EXECUTOR (`executeCommand`)
   * ========================================================================= */
  function tokenizeShell(input) {
    const tokens = [];
    const str = String(input || '').trim();
    let cur = '';
    let inSingle = false;
    let inDouble = false;
    let escaped = false;

    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (escaped) {
        cur += ch;
        escaped = false;
        continue;
      }
      if (ch === '\\' && !inSingle) {
        escaped = true;
        continue;
      }
      if (ch === "'" && !inDouble) {
        inSingle = !inSingle;
        continue;
      }
      if (ch === '"' && !inSingle) {
        inDouble = !inDouble;
        continue;
      }
      if (/\s/.test(ch) && !inSingle && !inDouble) {
        if (cur.length > 0) {
          tokens.push(cur);
          cur = '';
        }
        continue;
      }
      cur += ch;
    }
    if (cur.length > 0) tokens.push(cur);
    return tokens;
  }

  function parseFlagsAndPositional(tokens, booleanFlags) {
    const boolSet = new Set(booleanFlags || ['--json', '--dry-run', '-n', '--force', '--formula', '-f', '-h', '--help']);
    const flags = {};
    const positional = [];

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.startsWith('--') && tok.includes('=')) {
        const eq = tok.indexOf('=');
        flags[tok.slice(0, eq)] = tok.slice(eq + 1);
      } else if (tok.startsWith('-')) {
        if (boolSet.has(tok)) {
          flags[tok] = true;
        } else if (i + 1 < tokens.length && !tokens[i + 1].startsWith('-')) {
          flags[tok] = tokens[i + 1];
          i += 1;
        } else {
          flags[tok] = true;
        }
      } else {
        positional.push(tok);
      }
    }
    return { flags: flags, positional: positional };
  }

  function padRight(str, len) {
    const s = String(str == null ? '' : str);
    return s.length >= len ? s : s + ' '.repeat(len - s.length);
  }

  function nowClock() {
    return '00:14:' + String(Math.floor(10 + Math.random() * 49)).padStart(2, '0');
  }

  function getOpenBlockers(city, bead) {
    const map = {};
    city.beads.forEach(function (b) { map[b.id] = b; });
    return (bead.dependsOn || []).filter(function (pid) {
      return map[pid] && map[pid].status !== 'closed';
    });
  }

  function findBead(city, idInput) {
    if (!idInput) return null;
    const low = String(idInput).toLowerCase();
    return city.beads.find(function (b) { return b.id.toLowerCase() === low; }) || null;
  }

  function findRig(city, nameOrPrefix) {
    if (!nameOrPrefix) return null;
    const low = String(nameOrPrefix).toLowerCase();
    return city.rigs.find(function (r) {
      return r.name.toLowerCase() === low || r.prefix.toLowerCase() === low;
    }) || null;
  }

  function nextBeadId(city, rigObj) {
    const pfx = (rigObj && rigObj.prefix) || 'gct';
    if (!city.counters[pfx]) city.counters[pfx] = 101;
    const id = pfx + '-' + city.counters[pfx];
    city.counters[pfx] += 1;
    return id;
  }

  function evaluateCompletedMissions(city) {
    return MISSIONS.filter(function (m) { return m.check(city); }).map(function (m) { return m.id; });
  }

  function hasPathInCity(city, startId, targetId) {
    if (startId === targetId) return true;
    const visited = {};
    const queue = [startId];
    while (queue.length > 0) {
      const curr = queue.shift();
      if (curr === targetId) return true;
      if (visited[curr]) continue;
      visited[curr] = true;
      const b = findBead(city, curr);
      if (b && Array.isArray(b.dependsOn)) {
        b.dependsOn.forEach(function (nxt) {
          if (!visited[nxt]) queue.push(nxt);
        });
      }
    }
    return false;
  }

  function makeResult(city, ok, kind, output, extra) {
    return Object.assign({
      ok: ok,
      kind: kind,
      output: output,
      completedMissions: evaluateCompletedMissions(city)
    }, extra || {});
  }

  function executeCommand(cityState, rawCmd) {
    if (!cityState || !Array.isArray(cityState.rigs)) {
      return { ok: false, kind: 'err', output: 'Error: Invalid virtual city state.', completedMissions: [] };
    }

    const trimmed = String(rawCmd || '').trim();
    if (!trimmed) {
      return makeResult(cityState, true, 'out', '');
    }

    cityState.telemetry.commandsRun += 1;
    const tokens = tokenizeShell(trimmed);
    const root = tokens[0];

    /* --- Sandbox Built-ins: help, clear, reset --- */
    if (root === 'clear') {
      return makeResult(cityState, true, 'out', '', { clear: true });
    }

    if (root === 'reset') {
      const fresh = createVirtualCity();
      Object.keys(cityState).forEach(function (k) { delete cityState[k]; });
      Object.assign(cityState, fresh);
      return makeResult(cityState, true, 'ok', '✓ Virtual Gas City sandbox reset to initial state (wyvern-app suspended, 1 unread mail gc-m1).', { reset: true });
    }

    if (root === 'help' || (root === 'gc' && (tokens.length === 1 || tokens[1] === 'help' || tokens[1] === '--help' || tokens[1] === '-h'))) {
      const helpText = [
        'Gas City Interactive Sandbox — Supported Commands:',
        '',
        '  City & Health     gc status | gc doctor | gc costs | gc analyze | gc events',
        '  Rigs              gc rig list | gc rig status <rig> | gc rig resume <rig> | gc rig suspend <rig> | gc rig add <path>',
        '  Agents & Sessions gc agent list | gc session list | gc session peek <target> | gc session nudge <target> "<msg>"',
        '  Beads & DAG       gc bd create "<title>" [--rig <rig>] [-t task|feature|bug] [-p 1..3]',
        '                    gc bd list | gc bd show <id> | gc bd dep add <dependent> <prerequisite>',
        '                    gc bd blocked | gc bd close <id> | gc ready | gc graph',
        '  Formulas & Sling  gc formula list | gc formula show <name>',
        '                    gc sling <target> <bead-or-title> [--on <formula>] [--dry-run]',
        '  Convoys           gc convoy create "<name>" <id1> <id2>... | gc convoy list | gc convoy status <id>',
        '                    gc convoy stranded | gc convoy check',
        '  Automation        gc order list | gc converge list | gc converge create --title "..." --target <agent> --formula <f>',
        '  Auto-Governance   gc tutor govern [--status|--enable|--dry-run] | gc tutor onboard-rig <path-or-url> [--private|--public] [--dry-run]',
        '                    gc tutor auto-park [--apply|--dry-run] [--keep <rig>] [--json] | gc tutor guide --list',
        '  FreeRouter ($0)   gc freerouter status | gc freerouter models [--ring coding|patrol] [--privacy private|oss]',
        '                    gc freerouter doctor [--probe] | gc freerouter serve --daemon | gc freerouter add-key <provider>',
        '                    gc freerouter set-budget <usd_per_day>',
        '  Mail Lifecycle    gc mail inbox | gc mail count | gc mail read <id> | gc mail archive <id> | gc mail send <to> -s "..." -m "..."',
        '  Sandbox Controls  help | clear | reset'
      ].join('\n');
      return makeResult(cityState, true, 'out', helpText);
    }

    /* --- Friendly Beginner Mistake Hints --- */
    if (root === 'tmux') {
      return makeResult(
        cityState,
        false,
        'warn',
        '⚠️ Anti-Pattern Blocked: Never poke agent panes directly with raw `tmux ' + (tokens[1] || 'send-keys') + '`!\n' +
        '   Instead, deliver a safe zero-cost wake signal via:\n' +
        '     gc session nudge gastown.mayor "Your message"\n' +
        '   Or inspect recent output non-intrusively via:\n' +
        '     gc session peek gastown.mayor'
      );
    }

    if (root === 'bd') {
      return makeResult(
        cityState,
        false,
        'warn',
        '💡 Hint: Always invoke `bd` through `gc bd ...` so Gas City routes your query to the right rig Dolt store!\n' +
        '   Try: `gc ' + trimmed + '`'
      );
    }

    if (root === 'rm' && trimmed.toLowerCase().includes('dolt')) {
      return makeResult(
        cityState,
        false,
        'err',
        '🛑 DANGER: Never run `rm -rf` on Dolt data directories! Use `gc dolt cleanup` to safely prune orphan test databases.'
      );
    }

    if (root !== 'gc') {
      return makeResult(
        cityState,
        false,
        'err',
        'Command not recognized in Gas City sandbox: `' + root + '`. Prefix Gas City commands with `gc` (or type `help`).'
      );
    }

    const sub = tokens[1];
    const rest = tokens.slice(2);

    if (sub === 'issue' || sub === 'issues' || sub === 'ticket') {
      return makeResult(
        cityState,
        false,
        'warn',
        '💡 Hint: In Gas City, durable work items are called **beads** (`gc bd`), backed by Dolt SQL.\n' +
        '   • Create a task:   gc bd create "Implement feature"\n' +
        '   • List all beads:  gc bd list\n' +
        '   • Claimable work:  gc ready'
      );
    }

    /* --- City Overview Commands --- */
    if (sub === 'status') {
      const openBeads = cityState.beads.filter(function (b) { return b.status !== 'closed'; });
      const readyBeads = openBeads.filter(function (b) {
        const rig = findRig(cityState, b.rig);
        return (!rig || !rig.suspended) && getOpenBlockers(cityState, b).length === 0;
      });
      const unreadMail = cityState.mail.filter(function (m) { return !m.archived && m.unread; }).length;
      const lines = [
        'City: ' + cityState.cityName + ' (' + cityState.cityPath + ')',
        'Supervisor: RUNNING · Dolt SQL: 127.0.0.1:' + cityState.dolt.port + ' (healthy, ' + cityState.dolt.latencyMs + 'ms)',
        'Sessions: ' + cityState.sessions.length + ' active · Beads: ' + openBeads.length + ' open (' + readyBeads.length + ' ready) · Unread Mail: ' + unreadMail,
        '',
        'RIG               PREFIX   STATE       PATH',
        '----------------  -------  ----------  ----------------------------------------'
      ];
      cityState.rigs.forEach(function (r) {
        const stateStr = r.suspended ? 'SUSPENDED' : (r.role === 'HQ' ? 'HQ/ACTIVE' : 'ACTIVE');
        lines.push(padRight(r.name, 18) + padRight(r.prefix, 9) + padRight(stateStr, 12) + r.path);
      });
      return makeResult(cityState, true, 'out', lines.join('\n'));
    }

    if (sub === 'doctor') {
      cityState.telemetry.inspectedCity = true;
      const suspendedRigs = cityState.rigs.filter(function (r) { return r.suspended; });
      const lines = [
        'Gas City Doctor — Workspace & Data-Plane Diagnostics',
        '  [✓] filesystem     WSL2 native Linux ext4 (/home/ralph/...) — 9P /mnt/c avoided',
        '  [✓] agy-gc         Headless flock workspace-trust wrapper verified in PATH',
        '  [✓] dolt-server    127.0.0.1:3307 reachable (' + cityState.dolt.latencyMs + 'ms query latency, 0 orphan testdb_*)',
        '  [✓] formulas-v2    7 formulas compiled cleanly (formula_compiler >= 2.0.0)',
        '  [✓] leases         0 expired worker bead leases across active stores'
      ];
      if (suspendedRigs.length > 0) {
        suspendedRigs.forEach(function (sr) {
          lines.push('  [!] rig-suspended  Rig "' + sr.name + '" is SUSPENDED — run `gc rig resume ' + sr.name + '` to wake its agents');
        });
        lines.push('\nDoctor summary: 5 passed, ' + suspendedRigs.length + ' warning(s).');
        return makeResult(cityState, true, 'warn', lines.join('\n'));
      }
      lines.push('  [✓] rigs           All ' + cityState.rigs.length + ' rigs active and healthy');
      lines.push('\nDoctor summary: All checks passed! City is 100% healthy.');
      return makeResult(cityState, true, 'ok', lines.join('\n'));
    }

    if (sub === 'costs') {
      const out = [
        'City Usage & Estimated Cost Summary (3-Tier Antigravity Routing)',
        'TIER                      POOL / AGENT                  RUNS   TOKENS     EST. COST',
        '------------------------  ----------------------------  -----  ---------  ---------',
        'Gemini 4 Carbon (High)    gastown.mayor, */agy          4      148,200    $0.64',
        'Gemini 4 Neon             */agy-neon, witness, deacon   19     412,900    $0.51',
        'Gemini 4 Hydrogen         */agy-hydrogen, boot, dogs    28     94,100     $0.04',
        '-----------------------------------------------------------------------------------',
        'Total today: $1.19 (Saved ~62% by routing routine patrols to Hydrogen & daily builds to Neon)'
      ].join('\n');
      return makeResult(cityState, true, 'out', out);
    }

    if (sub === 'analyze') {
      const closed = cityState.beads.filter(function (b) { return b.status === 'closed'; }).length;
      const open = cityState.beads.length - closed;
      const out = [
        'Gas City Read-Only Telemetry Analysis (`gc analyze`)',
        '  • Total Beads:        ' + cityState.beads.length + ' (' + closed + ' closed, ' + open + ' open/in-progress)',
        '  • Typed Outcomes:     100% ADR-0009 compliant (shipped / no-op metadata present)',
        '  • Convoys Tracked:    ' + cityState.convoys.length + ' active/completed work graphs',
        '  • Comm Hygiene:       ' + cityState.telemetry.nudgesSent + ' zero-cost ephemeral nudges sent (Dolt bloat avoided)',
        '  • Sandbox Commands:   ' + cityState.telemetry.commandsRun + ' executed in this session'
      ].join('\n');
      return makeResult(cityState, true, 'out', out);
    }

    if (sub === 'events') {
      const recent = cityState.events.slice(-12);
      return makeResult(cityState, true, 'out', 'TIME      EVENT              DETAILS\n--------  -----------------  --------------------------------------------------\n' + recent.join('\n'));
    }

    if (sub === 'dolt') {
      const dSub = rest[0] || 'status';
      if (dSub === 'stop' || dSub === 'restart') {
        return makeResult(
          cityState,
          false,
          'warn',
          '⚠️ Operational Guardrail: Never blindly restart Dolt without capturing non-fatal diagnostics first!\n' +
          '   1. timeout 5 gc dolt sql -q "SHOW FULL PROCESSLIST"\n' +
          '   2. gc dolt logs -n 500\n' +
          '   3. timeout 60 gc dolt health --json\n' +
          '   4. timeout 10 gc dolt status\n' +
          '   5. Escalate evidence to mayor before restarting.'
        );
      }
      if (dSub === 'cleanup') {
        return makeResult(cityState, true, 'ok', '✓ Dolt cleanup scanned 127.0.0.1:3307: 0 orphaned testdb_*/beads_t* databases found.');
      }
      if (dSub === 'health') {
        return makeResult(cityState, true, 'ok', '{"ok":true,"host":"127.0.0.1","port":3307,"latency_ms":3,"databases":["beads_gc","beads_gct","beads_wyv"],"orphans":0}');
      }
      return makeResult(cityState, true, 'out', 'Dolt SQL Server: RUNNING on 127.0.0.1:3307 (PID 4182) · 3 rig stores online · latency 3ms');
    }

    /* --- Rig Commands --- */
    if (sub === 'rig') {
      const rigAction = rest[0] || 'list';
      const rigArg = rest[1];

      if (rigAction === 'start') {
        return makeResult(
          cityState,
          false,
          'warn',
          '💡 Hint: Rigs do not use `gc rig start`. To wake a suspended rig, run:\n' +
          '     gc rig resume ' + (rigArg || 'wyvern-app')
        );
      }

      if (rigAction === 'list') {
        cityState.telemetry.inspectedCity = true;
        const lines = [
          'RIG               PREFIX   STATUS      OPEN BEADS   PATH',
          '----------------  -------  ----------  -----------  ----------------------------------------'
        ];
        cityState.rigs.forEach(function (r) {
          const openCount = cityState.beads.filter(function (b) { return b.rig === r.name && b.status !== 'closed'; }).length;
          const st = r.suspended ? 'SUSPENDED' : (r.role === 'HQ' ? 'HQ/ACTIVE' : 'ACTIVE');
          lines.push(padRight(r.name, 18) + padRight(r.prefix, 9) + padRight(st, 12) + padRight(String(openCount), 13) + r.path);
        });
        return makeResult(cityState, true, 'out', lines.join('\n'));
      }

      if (rigAction === 'status') {
        const targetRig = findRig(cityState, rigArg || 'Gas_City_Tutor');
        if (!targetRig) {
          return makeResult(cityState, false, 'err', 'Rig not found: "' + rigArg + '". Run `gc rig list` to see registered rigs.');
        }
        const rigBeads = cityState.beads.filter(function (b) { return b.rig === targetRig.name; });
        const rigAgents = cityState.agents.filter(function (a) { return a.scope === targetRig.name; });
        const lines = [
          'Rig: ' + targetRig.name + ' (prefix: ' + targetRig.prefix + ')',
          'Path: ' + targetRig.path,
          'State: ' + (targetRig.suspended ? 'SUSPENDED (run `gc rig resume ' + targetRig.name + '` to wake)' : 'ACTIVE'),
          'Configured Agents (' + rigAgents.length + '): ' + rigAgents.map(function (a) { return a.name + ' [' + a.tier + ']'; }).join(', '),
          'Beads (' + rigBeads.length + ' total): ' + rigBeads.map(function (b) { return b.id + ' (' + b.status.toUpperCase() + ')'; }).join(', ')
        ];
        return makeResult(cityState, true, 'out', lines.join('\n'));
      }

      if (rigAction === 'resume') {
        if (!rigArg) {
          return makeResult(cityState, false, 'err', 'Usage: gc rig resume <rig-name>');
        }
        const r = findRig(cityState, rigArg);
        if (!r) {
          return makeResult(cityState, false, 'err', 'Rig not found: "' + rigArg + '". Available rigs: ' + cityState.rigs.map(function (x) { return x.name; }).join(', '));
        }
        if (!r.suspended) {
          return makeResult(cityState, true, 'out', 'Rig "' + r.name + '" is already ACTIVE.');
        }
        r.suspended = false;
        if (!cityState.telemetry.resumedRigs.includes(r.name)) {
          cityState.telemetry.resumedRigs.push(r.name);
        }
        const witnessName = r.name + '/gastown.witness';
        if (!cityState.sessions.some(function (s) { return s.name === witnessName; })) {
          cityState.sessions.push({
            name: witnessName,
            agent: witnessName,
            rig: r.name,
            tier: 'Neon',
            status: 'awake',
            activity: 'Resumed patrol on ' + r.name,
            transcript: ['[witness] Rig ' + r.name + ' resumed! Ready bead wyv-201 now visible to gc ready.']
          });
        }
        cityState.events.push(nowClock() + '  rig.resumed        rig=' + r.name + ' witness=awake');
        return makeResult(cityState, true, 'ok', '✓ Resumed rig "' + r.name + '" — reconciler woke `' + witnessName + '` and exposed ready beads.');
      }

      if (rigAction === 'suspend') {
        if (!rigArg) {
          return makeResult(cityState, false, 'err', 'Usage: gc rig suspend <rig-name>');
        }
        const r = findRig(cityState, rigArg);
        if (!r) {
          return makeResult(cityState, false, 'err', 'Rig not found: "' + rigArg + '".');
        }
        r.suspended = true;
        cityState.sessions = cityState.sessions.filter(function (s) { return s.rig !== r.name; });
        cityState.events.push(nowClock() + '  rig.suspended      rig=' + r.name);
        return makeResult(cityState, true, 'warn', '⏸ Suspended rig "' + r.name + '" — rig-scoped sessions drained.');
      }

      if (rigAction === 'add') {
        const parsed = parseFlagsAndPositional(rest.slice(1));
        const rawPath = parsed.positional[0];
        if (!rawPath) {
          return makeResult(cityState, false, 'err', 'Usage: gc rig add <repo-path> [--prefix <pfx>]');
        }
        const parts = rawPath.replace(/\/+$/, '').split('/');
        const name = parts[parts.length - 1] || 'new-rig';
        if (findRig(cityState, name)) {
          return makeResult(cityState, false, 'warn', 'Rig "' + name + '" is already registered.');
        }
        const prefix = (parsed.flags['--prefix'] || name.replace(/[^a-zA-Z]/g, '').slice(0, 3) || 'rig').toLowerCase();
        cityState.rigs.push({
          name: name,
          prefix: prefix,
          role: 'rig',
          path: rawPath.startsWith('/') ? rawPath : ('/home/ralph/projects/' + rawPath),
          suspended: false
        });
        cityState.agents.push({
          name: name + '/agy-neon',
          scope: name,
          tier: 'Neon',
          provider: 'agy-neon',
          mode: 'pool (0..4)',
          desc: 'Default feature & test pool for ' + name
        });
        cityState.events.push(nowClock() + '  rig.added          rig=' + name + ' prefix=' + prefix);
        return makeResult(cityState, true, 'ok', '✓ Registered rig "' + name + '" (prefix: ' + prefix + ') on Dolt :3307 with default `agy-neon` pool.');
      }

      return makeResult(cityState, false, 'err', 'Unknown `gc rig` subcommand "' + rigAction + '". Try: list, status, resume, suspend, add.');
    }

    /* --- Agent & Session Commands --- */
    if (sub === 'agent') {
      const lines = [
        'AGENT                           TIER       MODE          DESCRIPTION',
        '------------------------------  ---------  ------------  --------------------------------------------'
      ];
      cityState.agents.forEach(function (a) {
        lines.push(padRight(a.name, 32) + padRight(a.tier, 11) + padRight(a.mode, 14) + a.desc);
      });
      return makeResult(cityState, true, 'out', lines.join('\n'));
    }

    if (sub === 'session') {
      const sAct = rest[0] || 'list';
      if (sAct === 'list') {
        const parsed = parseFlagsAndPositional(rest.slice(1));
        const rigFilter = parsed.flags['--rig'];
        const list = rigFilter
          ? cityState.sessions.filter(function (s) { return s.rig.toLowerCase() === String(rigFilter).toLowerCase(); })
          : cityState.sessions;
        const lines = [
          'SESSION                              TIER       STATE     ACTIVITY',
          '-----------------------------------  ---------  --------  ------------------------------------------'
        ];
        list.forEach(function (s) {
          lines.push(padRight(s.name, 37) + padRight(s.tier, 11) + padRight(s.status.toUpperCase(), 10) + s.activity);
        });
        return makeResult(cityState, true, 'out', lines.join('\n'));
      }

      if (sAct === 'peek') {
        const target = rest[1];
        if (!target) {
          return makeResult(cityState, false, 'err', 'Usage: gc session peek <session-or-agent>');
        }
        const low = target.toLowerCase();
        const found = cityState.sessions.find(function (s) {
          return s.name.toLowerCase() === low || s.agent.toLowerCase() === low || s.name.toLowerCase().includes(low);
        });
        if (!found) {
          return makeResult(cityState, false, 'err', 'No active session matching "' + target + '". Run `gc session list` to view running sessions.');
        }
        return makeResult(
          cityState,
          true,
          'out',
          '--- Peek: ' + found.name + ' [' + found.tier + ' · ' + found.status + '] ---\n' +
          (found.transcript || []).join('\n')
        );
      }

      if (sAct === 'nudge') {
        const target = rest[1];
        const msg = rest.slice(2).join(' ').trim();
        if (!target || !msg) {
          return makeResult(cityState, false, 'err', 'Usage: gc session nudge <target> "<message>"');
        }
        const low = target.toLowerCase();
        let found = cityState.sessions.find(function (s) {
          return s.name.toLowerCase() === low || s.agent.toLowerCase() === low || s.name.toLowerCase().includes(low);
        });
        if (found) {
          found.transcript.push('[nudge from human] ' + msg);
          found.activity = 'Processed nudge: "' + msg.slice(0, 32) + (msg.length > 32 ? '...' : '') + '"';
        }
        cityState.telemetry.nudgesSent += 1;
        cityState.events.push(nowClock() + '  session.nudged     target=' + target + ' (0 Dolt commits)');
        return makeResult(
          cityState,
          true,
          'ok',
          '✓ Delivered ephemeral nudge to `' + target + '`: "' + msg + '" (zero Dolt commit overhead).'
        );
      }

      return makeResult(cityState, false, 'err', 'Unknown `gc session` subcommand "' + sAct + '". Try: list, peek, nudge.');
    }

    /* --- Ready & Graph Top-Level Commands --- */
    if (sub === 'ready') {
      const readyList = [];
      let hiddenSuspended = 0;
      cityState.beads.forEach(function (b) {
        if (b.status === 'closed') return;
        if (getOpenBlockers(cityState, b).length > 0) return;
        const r = findRig(cityState, b.rig);
        if (r && r.suspended) {
          hiddenSuspended += 1;
        } else {
          readyList.push(b);
        }
      });

      const lines = ['READY WORK ACROSS ACTIVE STORES (' + readyList.length + ' claimable):'];
      if (readyList.length === 0) {
        lines.push('  (No unblocked open beads in active rigs)');
      } else {
        readyList.forEach(function (b) {
          lines.push('  ● ' + padRight(b.id, 10) + '[P' + b.priority + ' · ' + b.type + ']  ' + b.title + '  (' + b.rig + ')');
        });
      }
      if (hiddenSuspended > 0) {
        lines.push('\n  Note: ' + hiddenSuspended + ' ready bead(s) hidden in SUSPENDED rig(s) — run `gc rig list` / `gc rig resume <rig>`.');
      }
      return makeResult(cityState, true, 'out', lines.join('\n'));
    }

    if (sub === 'graph') {
      const lines = ['DEPENDENCY GRAPH ("X needs Y" — prerequisite must close before dependent):'];
      cityState.beads.forEach(function (b) {
        const openBlk = getOpenBlockers(cityState, b);
        let stateTag = '[● READY]  ';
        if (b.status === 'closed') stateTag = '[✓ CLOSED] ';
        else if (b.status === 'in_progress') stateTag = '[▶ ACTIVE] ';
        else if (openBlk.length > 0) stateTag = '[◐ BLOCKED]';

        const needsStr = (b.dependsOn && b.dependsOn.length > 0)
          ? '  <-- needs: ' + b.dependsOn.join(', ')
          : '  (root)';
        lines.push('  ' + stateTag + ' ' + padRight(b.id, 9) + b.title + needsStr);
      });
      return makeResult(cityState, true, 'out', lines.join('\n'));
    }

    /* --- Beads (`gc bd ...`) --- */
    if (sub === 'bd') {
      const bdAct = rest[0] || 'list';

      if (bdAct === 'ready') {
        return executeCommand(cityState, 'gc ready');
      }

      if (bdAct === 'create') {
        const parsed = parseFlagsAndPositional(rest.slice(1));
        const title = parsed.positional.join(' ').trim() || parsed.flags['--title'];
        if (!title) {
          return makeResult(cityState, false, 'err', 'Usage: gc bd create "<title>" [--rig <rig>] [-t task|feature|bug] [-p 1..3]');
        }
        const rigName = parsed.flags['--rig'] || 'Gas_City_Tutor';
        const rigObj = findRig(cityState, rigName) || findRig(cityState, 'Gas_City_Tutor');
        const bType = parsed.flags['-t'] || parsed.flags['--type'] || 'task';
        const prio = Number(parsed.flags['-p'] || parsed.flags['--priority'] || 1) || 1;
        const newId = nextBeadId(cityState, rigObj);

        const newBead = {
          id: newId,
          rig: rigObj.name,
          title: title,
          type: bType,
          priority: prio,
          status: 'open',
          assignee: '',
          dependsOn: [],
          notes: '',
          metadata: {}
        };
        cityState.beads.push(newBead);
        cityState.telemetry.beadsCreated += 1;
        cityState.events.push(nowClock() + '  bead.created       id=' + newId + ' rig=' + rigObj.name + ' title="' + title + '"');

        if (parsed.flags['--json']) {
          return makeResult(cityState, true, 'ok', JSON.stringify({ id: newId, title: title, status: 'open', priority: prio }));
        }
        return makeResult(cityState, true, 'ok', '✓ Created bead ' + newId + ' · ' + title + ' [P' + prio + ' · ' + bType + ' · OPEN] in rig ' + rigObj.name);
      }

      if (bdAct === 'list') {
        const parsed = parseFlagsAndPositional(rest.slice(1));
        const rigFilter = parsed.flags['--rig'];
        const statusFilter = parsed.flags['--status'];
        const list = cityState.beads.filter(function (b) {
          if (rigFilter && b.rig.toLowerCase() !== String(rigFilter).toLowerCase()) return false;
          if (statusFilter && b.status.toLowerCase() !== String(statusFilter).toLowerCase()) return false;
          return true;
        });
        const lines = [
          'ST  ID         PRIO  TYPE     RIG              TITLE',
          '--  ---------  ----  -------  ---------------  ------------------------------------------'
        ];
        list.forEach(function (b) {
          const icon = b.status === 'closed' ? '✓' : (b.status === 'in_progress' ? '◐' : '○');
          lines.push(
            padRight(icon, 4) +
            padRight(b.id, 11) +
            padRight('P' + b.priority, 6) +
            padRight(b.type, 9) +
            padRight(b.rig, 17) +
            b.title
          );
        });
        return makeResult(cityState, true, 'out', lines.join('\n'));
      }

      if (bdAct === 'show') {
        const id = rest[1];
        if (!id) return makeResult(cityState, false, 'err', 'Usage: gc bd show <bead-id>');
        const b = findBead(cityState, id);
        if (!b) return makeResult(cityState, false, 'err', 'Bead not found: "' + id + '". Run `gc bd list` to inspect IDs.');

        const icon = b.status === 'closed' ? '✓' : (b.status === 'in_progress' ? '◐' : '○');
        const dependents = cityState.beads.filter(function (other) {
          return (other.dependsOn || []).includes(b.id);
        });
        const metaKeys = Object.keys(b.metadata || {});
        const trackingConvoys = cityState.convoys.filter(function (cv) {
          return (cv.beadIds || []).includes(b.id);
        });

        const lines = [
          icon + ' ' + b.id + ' · ' + b.title + '   [P' + b.priority + ' · ' + b.status.toUpperCase() + ']',
          'Rig: ' + b.rig + ' · Type: ' + b.type + (b.assignee ? ' · Assignee: ' + b.assignee : ''),
          '',
          'METADATA'
        ];
        if (metaKeys.length === 0) {
          lines.push('  (none)');
        } else {
          metaKeys.forEach(function (k) {
            lines.push('  ' + k + ': ' + b.metadata[k]);
          });
        }
        if (b.notes) {
          lines.push('', 'NOTES', '  ' + b.notes);
        }
        if (b.dependsOn && b.dependsOn.length > 0) {
          lines.push('', 'DEPENDS ON (Prerequisites)');
          b.dependsOn.forEach(function (pid) {
            const pb = findBead(cityState, pid);
            lines.push('  → ' + (pb && pb.status === 'closed' ? '✓ ' : '○ ') + pid + (pb ? ': ' + pb.title : ''));
          });
        }
        if (dependents.length > 0) {
          lines.push('', 'BLOCKS (Downstream Dependents)');
          dependents.forEach(function (db) {
            lines.push('  ← ' + (db.status === 'closed' ? '✓ ' : '○ ') + db.id + ': ' + db.title);
          });
        }
        if (trackingConvoys.length > 0) {
          lines.push('', 'TRACKED BY');
          trackingConvoys.forEach(function (cv) {
            lines.push('  ← ' + cv.id + ': ' + cv.name);
          });
        }
        return makeResult(cityState, true, 'out', lines.join('\n'));
      }

      if (bdAct === 'dep') {
        const depOp = rest[1];
        const childId = rest[2];
        const blockerId = rest[3];
        if (depOp !== 'add' || !childId || !blockerId) {
          return makeResult(cityState, false, 'err', 'Usage: gc bd dep add <dependent-X> <prerequisite-Y>   ("X needs Y")');
        }
        const child = findBead(cityState, childId);
        const blocker = findBead(cityState, blockerId);
        if (!child) return makeResult(cityState, false, 'err', 'Dependent bead not found: "' + childId + '".');
        if (!blocker) return makeResult(cityState, false, 'err', 'Prerequisite bead not found: "' + blockerId + '".');
        if (child.id === blocker.id) {
          return makeResult(cityState, false, 'err', 'Temporal Trap: A bead cannot depend on itself (' + child.id + ').');
        }
        if (hasPathInCity(cityState, blocker.id, child.id)) {
          return makeResult(
            cityState,
            false,
            'err',
            '⚠️ Temporal Trap / Cycle Rejected: `' + blocker.id + '` already depends on `' + child.id + '`!\n' +
            '   Remember: `gc bd dep add <dependent> <prerequisite>` means "<dependent> NEEDS <prerequisite>".'
          );
        }
        if (!child.dependsOn.includes(blocker.id)) {
          child.dependsOn.push(blocker.id);
        }
        cityState.telemetry.depsAdded += 1;
        cityState.events.push(nowClock() + '  bead.dep_added     ' + child.id + ' needs ' + blocker.id);
        return makeResult(
          cityState,
          true,
          'ok',
          '✓ Wired dependency: `' + child.id + '` ("' + child.title + '") now NEEDS `' + blocker.id + '` ("' + blocker.title + '").'
        );
      }

      if (bdAct === 'blocked') {
        cityState.telemetry.bdBlockedChecked += 1;
        const blocked = cityState.beads.filter(function (b) {
          return b.status !== 'closed' && getOpenBlockers(cityState, b).length > 0;
        });
        if (blocked.length === 0) {
          return makeResult(cityState, true, 'out', 'BLOCKED BEADS: 0 (every open bead is currently unblocked!)');
        }
        const lines = ['BLOCKED BEADS (' + blocked.length + ' waiting on open prerequisites):'];
        blocked.forEach(function (b) {
          const blk = getOpenBlockers(cityState, b);
          lines.push('  ◐ ' + padRight(b.id, 10) + b.title + '   [waiting on: ' + blk.join(', ') + ']');
        });
        return makeResult(cityState, true, 'out', lines.join('\n'));
      }

      if (bdAct === 'close') {
        const id = rest[1];
        if (!id) return makeResult(cityState, false, 'err', 'Usage: gc bd close <bead-id>');
        const b = findBead(cityState, id);
        if (!b) return makeResult(cityState, false, 'err', 'Bead not found: "' + id + '".');
        b.status = 'closed';
        b.metadata['gc.outcome'] = b.metadata['gc.outcome'] || 'pass';
        b.metadata['gc.work_outcome'] = b.metadata['gc.work_outcome'] || 'shipped';

        const newlyReady = cityState.beads.filter(function (other) {
          return other.status !== 'closed' && (other.dependsOn || []).includes(b.id) && getOpenBlockers(cityState, other).length === 0;
        });
        cityState.events.push(nowClock() + '  bead.closed        id=' + b.id + ' unblocked=' + newlyReady.length);
        let msg = '✓ Closed bead ' + b.id + ' (' + b.title + ').';
        if (newlyReady.length > 0) {
          msg += '\n  ↳ Unblocked & now READY: ' + newlyReady.map(function (n) { return n.id + ' ("' + n.title + '")'; }).join(', ');
        }
        return makeResult(cityState, true, 'ok', msg);
      }

      if (bdAct === 'heartbeat') {
        const b = findBead(cityState, rest[1]);
        if (!b) return makeResult(cityState, false, 'err', 'Usage: gc bd heartbeat <bead-id>');
        return makeResult(cityState, true, 'ok', '✓ Heartbeat ' + b.id + ' — ' + b.title + ' (lease refreshed for 4m)');
      }

      if (bdAct === 'update') {
        const b = findBead(cityState, rest[1]);
        if (!b) return makeResult(cityState, false, 'err', 'Usage: gc bd update <bead-id> [--claim] [--status=closed]');
        const parsed = parseFlagsAndPositional(rest.slice(2), ['--claim']);
        if (parsed.flags['--claim']) {
          b.status = 'in_progress';
          b.assignee = 'human-sandbox';
        }
        if (parsed.flags['--status']) {
          b.status = String(parsed.flags['--status']).toLowerCase();
        }
        return makeResult(cityState, true, 'ok', '✓ Updated bead ' + b.id + ' [' + b.status.toUpperCase() + ']');
      }

      return makeResult(cityState, false, 'err', 'Unknown `gc bd` subcommand "' + bdAct + '". Try: create, list, show, dep add, blocked, close.');
    }

    /* --- Formulas (`gc formula ...`) --- */
    if (sub === 'formula') {
      const fAct = rest[0] || 'list';
      if (fAct === 'list') {
        const lines = [
          'FORMULA              TIER            GIT / ISOLATION MODE                           DESCRIPTION',
          '-------------------  --------------  ---------------------------------------------  ----------------------------------------'
        ];
        cityState.formulas.forEach(function (f) {
          lines.push(padRight(f.name, 21) + padRight(f.recommendedTier, 16) + padRight(f.gitMode, 47) + f.desc);
        });
        return makeResult(cityState, true, 'out', lines.join('\n'));
      }

      if (fAct === 'show') {
        const fName = rest[1];
        if (!fName) return makeResult(cityState, false, 'err', 'Usage: gc formula show <formula-name>');
        const f = cityState.formulas.find(function (x) { return x.name === fName; });
        if (!f) {
          return makeResult(cityState, false, 'err', 'Formula not found: "' + fName + '". Run `gc formula list` to view installed formulas.');
        }
        const lines = [
          'Formula: ' + f.name + ' (v' + f.version + ')',
          'Git / Repo Mode: ' + f.gitMode,
          'Recommended Antigravity Tier: ' + f.recommendedTier,
          'Summary: ' + f.desc,
          '',
          'COMPILED WORKFLOW STEPS:'
        ].concat(f.steps.map(function (st, idx) {
          return '  ' + (idx + 1) + '. ' + st;
        }));
        return makeResult(cityState, true, 'out', lines.join('\n'));
      }

      return makeResult(cityState, false, 'err', 'Unknown `gc formula` subcommand "' + fAct + '". Try: list, show.');
    }

    /* --- Dispatch (`gc sling ...`) --- */
    if (sub === 'sling') {
      const parsed = parseFlagsAndPositional(rest);
      const target = parsed.positional[0];
      const beadOrTitle = parsed.positional.slice(1).join(' ').trim();
      const isDryRun = Boolean(parsed.flags['--dry-run'] || parsed.flags['-n']);
      const isFormulaFlag = Boolean(parsed.flags['--formula'] || parsed.flags['-f']);
      const formulaName = parsed.flags['--on'] || (isFormulaFlag ? beadOrTitle : 'mol-do-work');

      if (!target || !beadOrTitle) {
        return makeResult(cityState, false, 'err', 'Usage: gc sling <target-agent> <bead-id-or-title> [--on <formula>] [--dry-run]');
      }

      const formulaObj = cityState.formulas.find(function (f) { return f.name === formulaName; });
      if (!formulaObj) {
        return makeResult(cityState, false, 'err', 'Unknown formula "' + formulaName + '". Run `gc formula list` to inspect available formulas.');
      }

      // Determine target rig
      const rigPart = target.includes('/') ? target.split('/')[0] : 'gas-city';
      const rigObj = findRig(cityState, rigPart) || findRig(cityState, 'Gas_City_Tutor');
      if (rigObj && rigObj.suspended && !parsed.flags['--force']) {
        return makeResult(
          cityState,
          false,
          'warn',
          '⚠️ Target rig "' + rigObj.name + '" is currently SUSPENDED.\n' +
          '   Wake it first with: `gc rig resume ' + rigObj.name + '`'
        );
      }

      const existingBead = findBead(cityState, beadOrTitle);

      if (isDryRun) {
        return makeResult(
          cityState,
          true,
          'out',
          '[DRY-RUN] Would sling ' + (existingBead ? 'bead ' + existingBead.id : 'new bead "' + beadOrTitle + '"') +
          ' -> target `' + target + '` on formula `' + formulaObj.name + '` (' + formulaObj.gitMode + ').'
        );
      }

      let targetBead = existingBead;
      let autoCreated = false;
      if (!targetBead) {
        const newId = nextBeadId(cityState, rigObj);
        targetBead = {
          id: newId,
          rig: rigObj.name,
          title: isFormulaFlag ? ('Run ' + formulaObj.name) : beadOrTitle,
          type: 'task',
          priority: 1,
          status: 'in_progress',
          assignee: '',
          dependsOn: [],
          notes: '',
          metadata: {}
        };
        cityState.beads.push(targetBead);
        cityState.telemetry.beadsCreated += 1;
        autoCreated = true;
      }

      const wispId = 'gc-wisp-' + (900 + cityState.counters.wisp);
      cityState.counters.wisp += 1;

      const inputConvoyId = rigObj.prefix + '-cv' + cityState.counters.convoy;
      cityState.counters.convoy += 1;

      targetBead.status = 'in_progress';
      targetBead.assignee = wispId;
      targetBead.metadata['gc.routed_to'] = target;
      targetBead.metadata['gc.formula'] = formulaObj.name;
      targetBead.metadata['gc.input_convoy'] = inputConvoyId;

      cityState.convoys.push({
        id: inputConvoyId,
        name: 'input convoy for ' + targetBead.id,
        status: 'open',
        beadIds: [targetBead.id]
      });

      const agentShort = target.includes('/') ? target.split('/')[1] : target;
      const tierGuess = target.endsWith('/agy') || target === 'agy' || target.includes('mayor')
        ? 'Carbon'
        : (target.includes('hydrogen') ? 'Hydrogen' : 'Neon');
      const sessionName = agentShort + '-' + wispId;

      cityState.sessions.push({
        name: sessionName,
        agent: target,
        rig: rigObj.name,
        tier: tierGuess,
        status: 'working',
        activity: 'Executing ' + formulaObj.name + ' on ' + targetBead.id,
        transcript: [
          '[' + sessionName + '] Spawned via agy-gc flock trust wrapper.',
          '[' + sessionName + '] gc hook --claim --drain-ack --json -> claimed ' + targetBead.id,
          '[' + sessionName + '] Running formula ' + formulaObj.name + ' (' + formulaObj.gitMode + ')...'
        ]
      });

      cityState.telemetry.slungCount += 1;
      if (formulaObj.name === 'mol-polecat-report') {
        cityState.telemetry.slungReport = true;
      }
      cityState.events.push(nowClock() + '  work.slung         bead=' + targetBead.id + ' target=' + target + ' formula=' + formulaObj.name);

      const lines = [
        '✓ Routed ' + (autoCreated ? 'auto-created bead ' : 'bead ') + targetBead.id + ' ("' + targetBead.title + '")',
        '  • Target Pool:   ' + target + ' [' + tierGuess + ']',
        '  • Formula:       ' + formulaObj.name + ' (' + formulaObj.gitMode + ')',
        '  • Input Convoy:  ' + inputConvoyId,
        '  • Spawned Wisp:  ' + sessionName + ' (inspect with `gc session peek ' + sessionName + '`)'
      ];
      return makeResult(cityState, true, 'ok', lines.join('\n'));
    }

    /* --- Convoys (`gc convoy ...`) --- */
    if (sub === 'convoy') {
      const cAct = rest[0] || 'list';

      if (cAct === 'create') {
        const name = rest[1];
        const memberIds = rest.slice(2);
        if (!name || memberIds.length === 0) {
          return makeResult(cityState, false, 'err', 'Usage: gc convoy create "<convoy-name>" <bead-id-1> [<bead-id-2> ...]');
        }
        const resolvedIds = [];
        for (let i = 0; i < memberIds.length; i++) {
          const b = findBead(cityState, memberIds[i]);
          if (!b) {
            return makeResult(cityState, false, 'err', 'Cannot add unknown bead "' + memberIds[i] + '" to convoy. Check `gc bd list`.');
          }
          if (!resolvedIds.includes(b.id)) resolvedIds.push(b.id);
        }
        const cvId = 'gct-cv' + cityState.counters.convoy;
        cityState.counters.convoy += 1;
        cityState.convoys.push({
          id: cvId,
          name: name,
          status: 'open',
          beadIds: resolvedIds
        });
        cityState.telemetry.convoysCreated += 1;
        cityState.events.push(nowClock() + '  convoy.created     id=' + cvId + ' members=' + resolvedIds.join(','));
        return makeResult(cityState, true, 'ok', '✓ Created convoy ' + cvId + ' ("' + name + '") tracking ' + resolvedIds.length + ' bead(s): ' + resolvedIds.join(', '));
      }

      if (cAct === 'list') {
        const lines = [
          'CONVOY     STATUS   PROGRESS   NAME',
          '---------  -------  ---------  ----------------------------------------'
        ];
        cityState.convoys.forEach(function (cv) {
          const total = cv.beadIds.length;
          const done = cv.beadIds.filter(function (id) {
            const b = findBead(cityState, id);
            return b && b.status === 'closed';
          }).length;
          lines.push(padRight(cv.id, 11) + padRight(cv.status.toUpperCase(), 9) + padRight(done + '/' + total, 11) + cv.name);
        });
        return makeResult(cityState, true, 'out', lines.join('\n'));
      }

      if (cAct === 'status') {
        const cvId = rest[1] || (cityState.convoys[0] && cityState.convoys[0].id);
        const cv = cityState.convoys.find(function (x) { return x.id.toLowerCase() === String(cvId || '').toLowerCase(); });
        if (!cv) return makeResult(cityState, false, 'err', 'Convoy not found: "' + cvId + '". Run `gc convoy list`.');

        const members = cv.beadIds.map(function (id) { return findBead(cityState, id); }).filter(Boolean);
        const done = members.filter(function (b) { return b.status === 'closed'; }).length;
        const lines = [
          'Convoy ' + cv.id + ' · ' + cv.name + ' [' + cv.status.toUpperCase() + ' · ' + done + '/' + members.length + ' complete]',
          '',
          'MEMBER BEADS:'
        ];
        members.forEach(function (b) {
          const blk = getOpenBlockers(cityState, b);
          const st = b.status === 'closed' ? '✓ CLOSED' : (b.status === 'in_progress' ? '◐ IN_PROGRESS (' + b.assignee + ')' : (blk.length ? '○ BLOCKED (needs ' + blk.join(', ') + ')' : '● READY'));
          lines.push('  ' + padRight(b.id, 10) + padRight(st, 32) + b.title);
        });
        return makeResult(cityState, true, 'out', lines.join('\n'));
      }

      if (cAct === 'stranded') {
        const stranded = [];
        cityState.convoys.forEach(function (cv) {
          if (cv.status === 'closed') return;
          const readyUnclaimed = cv.beadIds.filter(function (id) {
            const b = findBead(cityState, id);
            return b && b.status === 'open' && !b.assignee && getOpenBlockers(cityState, b).length === 0;
          });
          if (readyUnclaimed.length > 0) {
            stranded.push(cv.id + ' ("' + cv.name + '") -> ready unclaimed: ' + readyUnclaimed.join(', '));
          }
        });
        if (stranded.length === 0) {
          return makeResult(cityState, true, 'ok', '✓ 0 stranded convoys (all ready convoy tasks have active workers or are complete).');
        }
        return makeResult(cityState, true, 'warn', 'STRANDED CONVOYS (ready work waiting for `gc sling`):\n  • ' + stranded.join('\n  • '));
      }

      if (cAct === 'check') {
        let closedNow = 0;
        cityState.convoys.forEach(function (cv) {
          if (cv.status === 'closed' || cv.beadIds.length === 0) return;
          const allClosed = cv.beadIds.every(function (id) {
            const b = findBead(cityState, id);
            return b && b.status === 'closed';
          });
          if (allClosed) {
            cv.status = 'closed';
            closedNow += 1;
          }
        });
        return makeResult(cityState, true, 'ok', '✓ Convoy check complete: ' + closedNow + ' convoy(s) auto-closed.');
      }

      return makeResult(cityState, false, 'err', 'Unknown `gc convoy` subcommand "' + cAct + '". Try: create, list, status, stranded, check.');
    }

    /* --- Standing Orders (`gc order ...`) --- */
    if (sub === 'order') {
      const oAct = rest[0] || 'list';
      if (oAct === 'list' || oAct === 'check') {
        const lines = [
          'ORDER                           TRIGGER               TARGET                        ACTION / STATUS',
          '------------------------------  --------------------  ----------------------------  --------------------------------------'
        ];
        cityState.orders.forEach(function (o) {
          lines.push(padRight(o.name, 32) + padRight(o.trigger, 22) + padRight(o.target, 30) + o.action + ' [' + o.status + ']');
        });
        return makeResult(cityState, true, 'out', lines.join('\n'));
      }
      if (oAct === 'run' || oAct === 'show') {
        const oName = rest[1] || 'dolt-health';
        const o = cityState.orders.find(function (x) { return x.name === oName; });
        if (!o) return makeResult(cityState, false, 'err', 'Order not found: "' + oName + '". Run `gc order list`.');
        if (oAct === 'run') {
          cityState.events.push(nowClock() + '  order.dispatched   order=' + o.name + ' target=' + o.target);
          return makeResult(cityState, true, 'ok', '✓ Dispatched order `' + o.name + '` -> `' + o.target + '` (' + o.action + ').');
        }
        return makeResult(cityState, true, 'out', 'Order: ' + o.name + '\nTrigger: ' + o.trigger + '\nTarget: ' + o.target + '\nAction: ' + o.action + '\nStatus: ' + o.status);
      }
      return makeResult(cityState, false, 'err', 'Unknown `gc order` subcommand "' + oAct + '". Try: list, check, show, run.');
    }

    /* --- Convergence Loops (`gc converge ...`) --- */
    if (sub === 'converge') {
      const vAct = rest[0] || 'list';
      if (vAct === 'list') {
        const lines = [
          'LOOP     STATUS      ITER   TARGET                    FORMULA            TITLE',
          '-------  ----------  -----  ------------------------  -----------------  ------------------------------------'
        ];
        cityState.convergeLoops.forEach(function (c) {
          lines.push(
            padRight(c.id, 9) +
            padRight(c.status.toUpperCase(), 12) +
            padRight(c.iteration + '/' + c.maxIterations, 7) +
            padRight(c.target, 26) +
            padRight(c.formula, 19) +
            c.title
          );
        });
        return makeResult(cityState, true, 'out', lines.join('\n'));
      }

      if (vAct === 'create') {
        const parsed = parseFlagsAndPositional(rest.slice(1));
        const title = parsed.flags['--title'] || parsed.positional.join(' ') || 'Iterative convergence refinement';
        const target = parsed.flags['--target'] || 'Gas_City_Tutor/agy-neon';
        const formula = parsed.flags['--formula'] || 'mol-do-work';
        const gate = parsed.flags['--gate'] || 'condition';
        const gateCond = parsed.flags['--gate-condition'] || './smoke-test.sh';
        const maxIter = Number(parsed.flags['--max-iterations'] || 5) || 5;
        const loopId = 'conv-0' + cityState.counters.converge;
        cityState.counters.converge += 1;

        cityState.convergeLoops.push({
          id: loopId,
          title: title,
          target: target,
          formula: formula,
          gate: gate + (gate === 'condition' ? ' (' + gateCond + ')' : ''),
          iteration: 1,
          maxIterations: maxIter,
          status: 'running'
        });
        cityState.events.push(nowClock() + '  converge.started   id=' + loopId + ' formula=' + formula + ' max=' + maxIter);
        return makeResult(
          cityState,
          true,
          'ok',
          '✓ Created convergence loop ' + loopId + ' ("' + title + '")\n' +
          '  • Target: `' + target + '` · Formula: `' + formula + '` · Gate: ' + gate + ' · Max Iterations: ' + maxIter
        );
      }

      return makeResult(cityState, false, 'err', 'Unknown `gc converge` subcommand "' + vAct + '". Try: list, create.');
    }

    /* --- Mail (`gc mail ...`) --- */
    if (sub === 'mail') {
      const mAct = rest[0] || 'inbox';

      if (mAct === 'inbox') {
        cityState.telemetry.mailInboxChecked = true;
        const active = cityState.mail.filter(function (m) { return !m.archived; });
        if (active.length === 0) {
          return makeResult(cityState, true, 'ok', 'INBOX EMPTY — 0 unread, 0 active messages (Inbox Zero achieved!).');
        }
        const lines = [
          'STATE     ID       FROM                          SUBJECT',
          '--------  -------  ----------------------------  ----------------------------------------------------'
        ];
        active.forEach(function (m) {
          lines.push(
            padRight(m.unread ? '[UNREAD]' : '[READ]', 10) +
            padRight(m.id, 9) +
            padRight(m.from, 30) +
            m.subject
          );
        });
        return makeResult(cityState, true, 'out', lines.join('\n'));
      }

      if (mAct === 'count') {
        const active = cityState.mail.filter(function (m) { return !m.archived; });
        const unread = active.filter(function (m) { return m.unread; }).length;
        return makeResult(cityState, true, 'out', unread + ' unread, ' + active.length + ' total in inbox');
      }

      if (mAct === 'read' || mAct === 'peek') {
        const mId = rest[1];
        if (!mId) return makeResult(cityState, false, 'err', 'Usage: gc mail ' + mAct + ' <mail-id>');
        const msg = cityState.mail.find(function (m) { return m.id.toLowerCase() === mId.toLowerCase(); });
        if (!msg) return makeResult(cityState, false, 'err', 'Mail message not found: "' + mId + '". Run `gc mail inbox`.');
        if (mAct === 'read') {
          msg.unread = false;
          cityState.telemetry.mailReadCount += 1;
        }
        const out = [
          'Message: ' + msg.id + ' ' + (msg.archived ? '[ARCHIVED]' : (msg.unread ? '[UNREAD]' : '[READ]')),
          'From:    ' + msg.from,
          'To:      ' + msg.to,
          'Date:    ' + msg.timestamp,
          'Subject: ' + msg.subject,
          '------------------------------------------------------------------------',
          msg.body
        ].join('\n');
        return makeResult(cityState, true, 'out', out);
      }

      if (mAct === 'archive') {
        const mId = rest[1];
        if (!mId) return makeResult(cityState, false, 'err', 'Usage: gc mail archive <mail-id>');
        const msg = cityState.mail.find(function (m) { return m.id.toLowerCase() === mId.toLowerCase(); });
        if (!msg) return makeResult(cityState, false, 'err', 'Mail message not found: "' + mId + '".');
        msg.unread = false;
        msg.archived = true;
        cityState.telemetry.mailArchivedCount += 1;
        cityState.events.push(nowClock() + '  mail.archived      id=' + msg.id);
        return makeResult(cityState, true, 'ok', '✓ Archived mail bead ' + msg.id + ' — inbox clean.');
      }

      if (mAct === 'send') {
        const parsed = parseFlagsAndPositional(rest.slice(1));
        const to = parsed.positional[0];
        const subj = parsed.flags['-s'] || parsed.flags['--subject'] || '(no subject)';
        const body = parsed.flags['-m'] || parsed.flags['--message'] || '';
        if (!to) return makeResult(cityState, false, 'err', 'Usage: gc mail send <recipient> -s "<subject>" -m "<body>"');
        const newMailId = 'gc-m' + cityState.counters.mail;
        cityState.counters.mail += 1;
        cityState.events.push(nowClock() + '  mail.sent          id=' + newMailId + ' to=' + to + ' subj="' + subj + '"');
        return makeResult(
          cityState,
          true,
          'ok',
          '✓ Sent durable mail bead ' + newMailId + ' to `' + to + '` (Subject: "' + subj + '").\n' +
          '  Tip: Mail creates a Dolt commit — great for durable handoffs/escalations! Use `gc session nudge` for ephemeral wakeups.' +
          (body ? '' : '')
        );
      }

      return makeResult(cityState, false, 'err', 'Unknown `gc mail` subcommand "' + mAct + '". Try: inbox, count, read, peek, archive, send.');
    }

    /* --- Pack Imports (`gc import ...`) --- */
    if (sub === 'import') {
      const impAct = rest[0] || 'list';
      if (impAct === 'list' || impAct === 'check') {
        const out = [
          'PACK         VERSION  SCHEMA  SOURCE',
          '-----------  -------  ------  --------------------------------------------------',
          'gastown      2.0.0    2       builtin:gastown',
          'bd           2.0.0    2       builtin:bd',
          'tutor        3.0.0    2       https://github.com/behnker/Gas_City_Tutor',
          'freerouter   2.0.0    2       https://github.com/behnker/gc-free-router'
        ].join('\n');
        return makeResult(cityState, true, 'out', out);
      }
      if (impAct === 'add') {
        const parsed = parseFlagsAndPositional(rest.slice(1));
        const repoUrl = parsed.positional[0] || 'https://github.com/behnker/gc-free-router';
        const alias = parsed.flags['--name'] || 'freerouter';
        cityState.events.push(nowClock() + '  pack.imported      name=' + alias + ' source=' + repoUrl);
        return makeResult(
          cityState,
          true,
          'ok',
          '✓ Imported PackV2 `' + alias + '` from ' + repoUrl + ' (schema = 2 · commands mounted: `gc ' + alias + '`).'
        );
      }
      return makeResult(cityState, false, 'err', 'Unknown `gc import` subcommand "' + impAct + '". Try: list, check, add.');
    }

    /* --- Auto-Governance PackV2: `gc tutor ...` --- */
    if (sub === 'tutor') {
      const tAct = rest[0] || 'govern';
      const tParsed = parseFlagsAndPositional(
        rest.slice(1),
        ['--status', '--enable', '--dry-run', '-n', '--apply', '--private', '--public', '--json', '--list', '--open', '--print-url', '-h', '--help']
      );

      if (tAct === 'govern') {
        if (tParsed.flags['-h'] || tParsed.flags['--help']) {
          return makeResult(
            cityState,
            true,
            'out',
            'Usage: gc tutor govern [--status | --enable | --dry-run]\n' +
            'Audits or applies the 4-Point City Auto-Governance Tune-Up (`rig-governance` fragment, 1h wisp TTL, Dolt GC, per-rig git/secret guards).'
          );
        }
        const isEnable = Boolean(tParsed.flags['--enable']);
        const isDry = Boolean(tParsed.flags['--dry-run'] || tParsed.flags['-n']);
        if (isEnable) {
          cityState.governanceEnabled = true;
          cityState.events.push(nowClock() + '  tutor.govern       mode=enable controls=4/4');
        }
        const active = Boolean(cityState.governanceEnabled);
        const modeTag = isEnable ? 'APPLIED' : (isDry ? 'DRY-RUN PREVIEW' : 'STATUS AUDIT');
        const nonHq = cityState.rigs.filter(function (r) { return r.role !== 'HQ'; });
        const mark = active ? '[✓]' : '[!]';
        const lines = [
          '==> gc tutor govern [' + modeTag + '] · City: ' + cityState.cityPath,
          '  ' + mark + ' 1. Prompt Fragment:   template-fragments/rig-governance.template.md + append_fragments ("rig-governance")',
          '  [✓] 2. Order Wisp TTL:    [beads.policies.order_tracking] delete_after_close = "1h"',
          '  [✓] 3. Dolt Maintenance:  [maintenance.dolt] enabled = true',
          '  ' + mark + ' 4. Rig Git Guards:    ' + (active ? nonHq.length : 0) + '/' + nonHq.length + ' non-HQ rigs protected (.git/info/exclude + pre-commit)'
        ];
        nonHq.forEach(function (r) {
          lines.push('        ' + mark + ' ' + padRight(r.name, 20) + (active ? 'exclude + pre-commit guard active' : 'missing pre-commit runtime/secret guard') + ' (' + r.path + ')');
        });
        if (isDry) {
          lines.push('\n[DRY-RUN] Verified city.toml TOML transform via tomllib (0 files mutated). Run `gc tutor govern --enable` to apply.');
          return makeResult(cityState, true, 'out', lines.join('\n'));
        }
        if (isEnable) {
          lines.push('\n✓ 4-Point City Auto-Governance Tune-Up active. Run `gc reload --soft` to hot-apply prompt fragments.');
          return makeResult(cityState, true, 'ok', lines.join('\n'));
        }
        if (!active) {
          lines.push('\nAdvisory: Run `gc tutor govern --enable` (followed by `gc reload --soft`) to activate full auto-governance.');
          return makeResult(cityState, true, 'warn', lines.join('\n'));
        }
        return makeResult(cityState, true, 'ok', lines.join('\n'));
      }

      if (tAct === 'onboard-rig') {
        const targetRepo = tParsed.positional[0] || '';
        if (tParsed.flags['-h'] || tParsed.flags['--help'] || !targetRepo) {
          return makeResult(
            cityState,
            Boolean(tParsed.flags['-h'] || tParsed.flags['--help']),
            targetRepo ? 'out' : 'err',
            'Usage: gc tutor onboard-rig <path-or-git-url> [--name NAME] [--prefix PREFIX] [--private|--public] [--dry-run]'
          );
        }
        const rawBase = targetRepo.replace(/\/+$/, '').split('/').pop().replace(/\.git$/, '') || 'new-rig';
        const rigName = String(tParsed.flags['--name'] || rawBase).replace(/[^A-Za-z0-9._-]/g, '-');
        const usedPfx = cityState.rigs.map(function (r) { return r.prefix.toLowerCase(); });
        let prefix = String(tParsed.flags['--prefix'] || '').toLowerCase();
        if (!prefix) {
          const parts = rigName.split(/[-_.]+/).filter(Boolean);
          const cand = parts.length >= 2
            ? parts.map(function (p) { return p[0].toLowerCase(); }).join('').slice(0, 4)
            : rigName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 3);
          prefix = (!usedPfx.includes(cand) && cand.length >= 2) ? cand : (cand.slice(0, 2) + String(cityState.rigs.length + 1));
        }
        const isPublic = Boolean(tParsed.flags['--public']) && !tParsed.flags['--private'];
        const privacy = isPublic ? 'public' : 'private';
        const polecatRing = isPublic ? 'freerouter-coding' : 'freerouter-private';
        const witnessRing = isPublic ? 'freerouter-patrol' : 'freerouter-private';
        const isUrl = /^(https?:\/\/|git@|ssh:\/\/)/.test(targetRepo) || /\.git$/.test(targetRepo);
        const resolvedPath = isUrl ? ('/home/ralph/projects/' + rigName) : targetRepo.replace(/^~\//, '/home/ralph/');
        const isDry = Boolean(tParsed.flags['--dry-run'] || tParsed.flags['-n']);

        if (!isDry && !findRig(cityState, rigName)) {
          cityState.rigs.push({
            name: rigName,
            prefix: prefix,
            role: 'rig',
            path: resolvedPath,
            suspended: true
          });
          cityState.counters[prefix] = 101;
          cityState.events.push(nowClock() + '  tutor.onboard_rig  rig=' + rigName + ' prefix=' + prefix + ' privacy=' + privacy + ' state=SUSPENDED');
        }

        const outLines = [
          '==> Gas_City_Tutor Automated Rig Onboarding ' + (isDry ? '[DRY-RUN]' : '[APPLIED]'),
          '  Resolved Path:   ' + resolvedPath,
          '  Rig Name:        ' + rigName + ' (unique prefix: ' + prefix + ')',
          '  State:           SUSPENDED (--include gastown --start-suspended · 0 idle tokens)',
          '  Git Guards:      .git/info/exclude (.beads/ .gc/ .agents/ .claude/ .gitignore) + pre-commit secret guard',
          '  Privacy Ring:    ' + privacy + ' -> Polecat: ' + polecatRing + ' | Witness: ' + witnessRing
        ];
        return makeResult(cityState, true, isDry ? 'out' : 'ok', outLines.join('\n'));
      }

      if (tAct === 'auto-park') {
        if (tParsed.flags['-h'] || tParsed.flags['--help']) {
          return makeResult(cityState, true, 'out', 'Usage: gc tutor auto-park [--apply | --dry-run] [--keep RIG] [--json]');
        }
        const apply = Boolean(tParsed.flags['--apply']);
        const keepArg = String(tParsed.flags['--keep'] || '').toLowerCase();
        const keepSet = new Set(keepArg.split(',').map(function (s) { return s.trim(); }).filter(Boolean));
        const report = [];
        let idleCount = 0;
        let parkedCount = 0;

        cityState.rigs.forEach(function (r) {
          if (r.role === 'HQ') {
            report.push('  • ' + padRight(r.name + ' [' + r.prefix + ']', 26) + 'HQ rig (always awake)');
            return;
          }
          if (r.suspended) {
            report.push('  • ' + padRight(r.name + ' [' + r.prefix + ']', 26) + 'ALREADY SUSPENDED (0 patrol tokens)');
            return;
          }
          if (keepSet.has(r.name.toLowerCase()) || keepSet.has(r.prefix.toLowerCase())) {
            report.push('  • ' + padRight(r.name + ' [' + r.prefix + ']', 26) + 'KEPT AWAKE (--keep)');
            return;
          }
          const inProg = cityState.beads.filter(function (b) { return b.rig === r.name && b.status === 'in_progress'; }).length;
          const ready = cityState.beads.filter(function (b) {
            return b.rig === r.name && b.status === 'open' && getOpenBlockers(cityState, b).length === 0;
          }).length;
          if (inProg === 0 && ready === 0) {
            idleCount += 1;
            if (apply) {
              r.suspended = true;
              parkedCount += 1;
              report.push('  ✓ ' + padRight(r.name + ' [' + r.prefix + ']', 26) + 'PARKED via `gc rig suspend ' + r.name + '` (0 idle burn)');
            } else {
              report.push('  • ' + padRight(r.name + ' [' + r.prefix + ']', 26) + 'IDLE (0 in_progress, 0 ready) -> would run: gc rig suspend ' + r.name);
            }
          } else {
            report.push('  • ' + padRight(r.name + ' [' + r.prefix + ']', 26) + 'ACTIVE (' + inProg + ' in_progress, ' + ready + ' ready) -> keep awake');
          }
        });

        if (tParsed.flags['--json']) {
          return makeResult(cityState, true, 'ok', JSON.stringify({
            ok: true,
            mode: apply ? 'apply' : 'dry-run',
            idle_rigs_found: idleCount,
            parked_count: parkedCount
          }));
        }

        const header = ['==> gc tutor auto-park ' + (apply ? '[APPLY]' : '[DRY-RUN]') + ' · City: ' + cityState.cityPath].concat(report);
        if (!apply && idleCount > 0) {
          header.push('\nTip: Pass `--apply` (`gc tutor auto-park --apply`) to suspend ' + idleCount + ' idle rig(s).');
        }
        return makeResult(cityState, true, apply ? 'ok' : 'out', header.join('\n'));
      }

      if (tAct === 'guide') {
        return makeResult(
          cityState,
          true,
          'out',
          'Gas_City_Tutor v3.0 Field Guide Topics (`gc tutor guide <topic>`):\n' +
          '  • quickstart · roles · formulas · playbooks · do-dont · cli · dolt · freerouter · governance · registry'
        );
      }

      if (tAct === 'serve') {
        return makeResult(cityState, true, 'ok', '✓ Gas_City_Tutor v3.0 PackV2 web workbench ready at http://127.0.0.1:8080/#lesson=multi-repo-governance');
      }

      if (tAct === 'test') {
        return makeResult(cityState, true, 'ok', '✓ `gc tutor test`: gc lint PASS · doctor/rig-governance PASS · smoke-test.sh ALL PASSED.');
      }

      return makeResult(cityState, false, 'err', 'Unknown `gc tutor` subcommand "' + tAct + '". Try: govern, onboard-rig, auto-park, guide, serve, test.');
    }

    /* --- Companion PackV2: `gc freerouter ...` (11-Provider $0 Token Waterfall) --- */
    if (sub === 'freerouter') {
      const frAct = rest[0] || 'status';
      const frParsed = parseFlagsAndPositional(rest.slice(1), ['--probe', '--daemon', '--json', '-h', '--help']);

      if (frAct === 'set-budget') {
        const rawCap = frParsed.positional[0];
        if (rawCap === undefined || isNaN(Number(rawCap)) || Number(rawCap) < 0) {
          return makeResult(cityState, false, 'err', 'Usage: gc freerouter set-budget <usd_per_day>   (e.g. 0 for strict $0.00-only, or 2.00)');
        }
        const cap = Number(Number(rawCap).toFixed(2));
        cityState.freerouterBudgetUsd = cap;
        cityState.events.push(nowClock() + '  freerouter.budget  daily_paid_cap_usd=' + cap.toFixed(2));
        if (cap === 0) {
          return makeResult(cityState, true, 'ok', '✓ Locked strict $0.00-only mode (`GC_PAID_DAILY_CAP_USD=0.00` — all paid OpenRouter models return 403 PAID_MODEL_BLOCKED).');
        }
        return makeResult(cityState, true, 'ok', '✓ Set daily paid OpenRouter spend cap to $' + cap.toFixed(2) + '/day (`gc-paid-budget` unlocked up to $' + cap.toFixed(2) + ' UTC daily).');
      }

      if (frAct === 'status') {
        const budgetVal = Number(cityState.freerouterBudgetUsd || 0);
        const budgetStr = budgetVal > 0
          ? ('$' + budgetVal.toFixed(2) + '/day cap unlocked (gc-paid-budget)')
          : '$0.00 STRICT FREE-ONLY (403 PAID_MODEL_BLOCKED)';
        const statusLines = [
          'gc-free-router v1.2 · Local Waterfall Proxy: http://127.0.0.1:4010/v1 [ONLINE · 11 PROVIDERS]',
          'AI Gateway: gas-city-gw (1h Edge Prompt Cache · cf-aig-authorization != Authorization)',
          'Cloudflare Watermark: 3,420 / 9,500 Neurons HARD CAP · OpenRouter Paid Budget: ' + budgetStr,
          '',
          '#   PROVIDER               TRAINS ON DATA?      STATE          ACTIVE DEFAULT MODEL(S)',
          '--  ---------------------  -------------------  -------------  -----------------------------------------------',
          '1   Cloudflare Workers AI  No (Private-Safe)    READY          @cf/qwen/qwen2.5-coder-32b-instruct (<=9,500 N)',
          '2   Groq LPU Cloud         No (Private-Safe)    READY          openai/gpt-oss-120b, openai/gpt-oss-20b',
          '3   Google AI Studio       Yes (OSS Only)       READY          gemini-2.5-flash (1M ctx), gemini-2.5-flash-lite',
          '4   NVIDIA NIM Build       No (Private-Safe)    READY          qwen/qwen2.5-coder-32b-instruct (~40 RPM)',
          '5   Z.AI (Zhipu GLM)       Yes (OSS Only)       READY          glm-4.7-flash (concurrency=1 mutex)',
          '6   Kilo AI Gateway        Yes (OSS Only)       READY          kilo/auto:free',
          '7   OpenCode Console       Yes (OSS Only)       STANDBY        big-pickle (Zen $0 catalog)',
          '8   TokenRouter            Yes (OSS Only)       STANDBY        deepseek/deepseek-chat-free',
          '9   BlockRun               Yes (OSS Only)       STANDBY        meta-llama/llama-3.3-70b-instruct:free (x402=OFF)',
          '10  OVHcloud AI Endpoints  No (Private-Safe)    KEYLESS READY  DeepSeek-V4.1-Flash-1017, Mistral-Small-3.2-24B',
          '11  OpenRouter (:free+Cap) Yes (OSS Only)       READY          qwen/qwen3-coder:free, deepseek-chat-v3-0324:free',
          '',
          'Virtual Capability Rings: gc-free-coding (Ring A) · gc-free-patrol (Ring B) · gc-free-private (4 No-Training only)',
          'Total Paid API Spend Today: $0.00'
        ];
        return makeResult(cityState, true, 'ok', statusLines.join('\n'));
      }

      if (frAct === 'models') {
        const ringFilter = String(frParsed.flags['--ring'] || 'all').toLowerCase();
        const privFilter = String(frParsed.flags['--privacy'] || 'all').toLowerCase();
        const catalog = [
          { ring: 'coding', privacy: 'oss-only', provider: 'Google AI Studio', model: 'gemini-2.5-flash', note: '1M context · $0 unpaid tier' },
          { ring: 'coding', privacy: 'private-safe', provider: 'NVIDIA NIM', model: 'qwen/qwen2.5-coder-32b-instruct', note: '~40 RPM · zero-training' },
          { ring: 'coding', privacy: 'private-safe', provider: 'Groq', model: 'llama-3.3-70b-versatile', note: 'Fast LPU · Retry-After breaker' },
          { ring: 'coding', privacy: 'private-safe', provider: 'Cloudflare Workers AI', model: '@cf/qwen/qwen2.5-coder-32b-instruct', note: '<=9,500 Neurons/day hard cap' },
          { ring: 'coding', privacy: 'oss-only', provider: 'Kilo AI', model: 'kilo/kilo-auto/free', note: 'Strict :free allowlist' },
          { ring: 'coding', privacy: 'oss-only', provider: 'Z.AI / Zhipu', model: 'glm-4.7-flash', note: 'concurrency=1 semaphore' },
          { ring: 'coding', privacy: 'oss-only', provider: 'OpenCode', model: 'glm-4.7-free', note: 'Zen $0 catalog allowlist' },
          { ring: 'coding', privacy: 'oss-only', provider: 'TokenRouter', model: 'qwen3-coder-free', note: '-free suffix + $0 cap' },
          { ring: 'coding', privacy: 'oss-only', provider: 'BlockRun', model: 'blockrun/open-coder-free', note: '$0 open tier · x402=OFF' },
          { ring: 'coding', privacy: 'oss-only', provider: 'OpenRouter (:free)', model: 'qwen/qwen3-coder:free', note: 'Trains: Yes (OSS) · :free $0 tier' },
          { ring: 'coding', privacy: 'private-safe', provider: 'OVHcloud AI Endpoints', model: 'DeepSeek-V4.1-Flash-1017', note: 'Keyless "" EU · No Training' },
          { ring: 'patrol', privacy: 'private-safe', provider: 'Cloudflare Workers AI', model: '@cf/meta/llama-3.1-8b-instruct-fast', note: 'gas-city-gw 1h cache + 9,500 cap' },
          { ring: 'patrol', privacy: 'private-safe', provider: 'Groq', model: 'openai/gpt-oss-20b', note: 'High-RPM 30s Witness/Dog patrols' },
          { ring: 'patrol', privacy: 'oss-only', provider: 'Google AI Studio', model: 'gemini-2.5-flash-lite', note: 'High-RPD OSS patrol tier' },
          { ring: 'patrol', privacy: 'oss-only', provider: 'OpenRouter (:free)', model: 'deepseek/deepseek-chat-v3-0324:free', note: 'Trains: Yes (OSS) · :free patrol' },
          { ring: 'patrol', privacy: 'private-safe', provider: 'OVHcloud AI Endpoints', model: 'Mistral-Small-3.2-24B-Instruct-2506', note: 'Keyless "" EU patrol fallback' }
        ];

        const matched = catalog.filter(function (item) {
          if (ringFilter !== 'all' && item.ring !== ringFilter) return false;
          if (privFilter === 'private' || privFilter === 'private-safe') return item.privacy === 'private-safe';
          if (privFilter === 'oss' || privFilter === 'oss-only') return item.privacy === 'oss-only';
          return true;
        });

        const lines = [
          'gc-free-router Allowlisted $0 Models (ring=' + ringFilter + ', privacy=' + privFilter + ') · Virtual IDs: gc-free-coding | gc-free-patrol | gc-free-private',
          'RING    PRIVACY       PROVIDER               MODEL ID                                  GUARDRAIL',
          '------  ------------  ---------------------  ----------------------------------------  ---------------------------------'
        ];
        matched.forEach(function (m) {
          lines.push(
            padRight(m.ring, 8) +
            padRight(m.privacy, 14) +
            padRight(m.provider, 23) +
            padRight(m.model, 42) +
            m.note
          );
        });
        return makeResult(cityState, true, 'out', lines.join('\n'));
      }

      if (frAct === 'doctor') {
        const probeNote = frParsed.flags['--probe']
          ? '  [✓] live-probe     10/10 upstreams validated (OVHcloud EU keyless "" + configured keys reachable <180ms)'
          : '  [i] live-probe     Pass `--probe` (`gc freerouter doctor --probe`) to run live HTTP reachability pings';
        const docLines = [
          'gc-free-router Doctor — $0-Only Policy & Secret Hygiene Check',
          '  [✓] env-perms      ~/.config/kilo/.env permissions verified (0600 · untracked by git)',
          '  [✓] zero-dollar    $0-only allowlists enforced (:free, -free, Zen $0 IDs, BlockRun x402=DISABLED)',
          '  [✓] neuron-cap     Cloudflare pre-flight watermark armed at 9,500 / 10,000 Neurons/day (Workers Paid safe)',
          '  [✓] gateway-auth   gas-city-gw 2-header split verified (cf-aig-authorization != Authorization)',
          '  [✓] zai-mutex      Z.AI glm-4.7-flash concurrency=1 semaphore active',
          probeNote
        ];
        return makeResult(cityState, true, 'ok', docLines.join('\n'));
      }

      if (frAct === 'serve') {
        cityState.events.push(nowClock() + '  freerouter.serve   bind=127.0.0.1:4010/v1 spend_cap=$0.00');
        return makeResult(
          cityState,
          true,
          'ok',
          '✓ `gc freerouter serve' + (frParsed.flags['--daemon'] ? ' --daemon' : '') + '` listening on http://127.0.0.1:4010/v1\n' +
          '  • Smart Virtual Models: `gc-free-coding`, `gc-free-patrol`, `gc-free-private`\n' +
          '  • Guardrails: Cloudflare 9,500-Neuron cap · `cf-aig-authorization` split · OVHcloud keyless "" fallback'
        );
      }

      if (frAct === 'add-key') {
        const prov = (frParsed.positional[0] || '').toLowerCase();
        if (!prov) {
          return makeResult(cityState, false, 'err', 'Usage: gc freerouter add-key <cloudflare|groq|gemini|nvidia|zai|kilo|opencode|tokenrouter|blockrun|ovhcloud|openrouter>');
        }
        return makeResult(
          cityState,
          true,
          'ok',
          '✓ [Sandbox] Saved `' + prov + '` API key via hidden terminal input into `0600 ~/.config/kilo/.env` (never echoed to stdout or git).'
        );
      }

      if (frAct === 'test') {
        return makeResult(
          cityState,
          true,
          'ok',
          '✓ `gc freerouter test`: gc lint PASS · mock 429 Retry-After failover PASS · 9,500-Neuron pre-flight cutoff PASS · private-safe filter PASS.'
        );
      }

      return makeResult(cityState, false, 'err', 'Unknown `gc freerouter` subcommand "' + frAct + '". Try: status, models, doctor, serve, add-key, set-budget, test.');
    }

    return makeResult(
      cityState,
      false,
      'err',
      'Unknown `gc` command: `' + (sub || '') + '`. Type `help` to see all supported Gas City commands in this sandbox.'
    );
  }

  /* =========================================================================
   * 4. TERMINAL SANDBOX UI MOUNT (`mountTerminalSandbox`)
   * ========================================================================= */
  const QUICK_CHIPS = [
    'gc status',
    'gc doctor',
    'gc rig list',
    'gc rig resume wyvern-app',
    'gc mail inbox',
    'gc mail read gc-m1',
    'gc mail archive gc-m1',
    'gc ready',
    'gc bd blocked',
    'gc graph',
    'gc formula list',
    'gc sling Gas_City_Tutor/agy "Audit Dolt query indexes" --on mol-polecat-report',
    'gc tutor govern --enable',
    'gc tutor onboard-rig ~/projects/billing-api --private --dry-run',
    'gc tutor auto-park',
    'gc freerouter status',
    'gc freerouter set-budget 0',
    'gc freerouter models --ring coding --privacy private',
    'gc convoy list',
    'gc session list',
    'gc costs',
    'help'
  ];

  function mountTerminalSandbox(container, appApi) {
    if (!container) return;
    const utils = (appApi && appApi.utils) || getUtils();
    const escapeHtml = utils.escapeHtml;
    const formatInlineCode = utils.formatInlineCode;

    let city = createVirtualCity();
    const cmdHistory = [];
    let historyCursor = -1;
    let transcriptEntries = [
      {
        kind: 'ok',
        text:
          'Welcome to the Gas City (gc) Interactive Terminal Sandbox!\n' +
          'Everything here runs 100% in-browser against a live virtual Dolt-backed city — zero risk to your real machine.\n' +
          'Try completing the 5 Guided Missions above, click any Quick Command chip, or type `help`.'
      }
    ];

    function getPersistedMissions() {
      if (appApi && typeof appApi.getState === 'function') {
        const st = appApi.getState();
        if (st && Array.isArray(st.completedMissions)) return st.completedMissions;
      }
      return [];
    }

    function syncMissions() {
      const doneNow = evaluateCompletedMissions(city);
      if (appApi && typeof appApi.completeSandboxMission === 'function') {
        doneNow.forEach(function (mid) {
          appApi.completeSandboxMission(mid);
        });
      }
      return Array.from(new Set(getPersistedMissions().concat(doneNow)));
    }

    container.innerHTML =
      '<div class="card" style="margin-bottom:16px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">' +
          '<div>' +
            '<div class="lesson-kicker">Safe Hands-On Practice · Zero External Dependencies</div>' +
            '<h2 style="margin:0;font-size:1.25rem;">5 Guided Gas City Sandbox Missions</h2>' +
          '</div>' +
          '<span class="metric-pill" id="term-mission-summary-pill">Missions: 0/' + MISSIONS.length + '</span>' +
        '</div>' +
        '<div class="grid-3" id="term-missions-grid"></div>' +
      '</div>' +

      '<div class="terminal-layout">' +
        '<div>' +
          '<div class="terminal-window" data-theme="dark">' +
            '<div class="terminal-titlebar">' +
              '<div style="display:flex;align-items:center;gap:10px;">' +
                '<div class="terminal-dots" aria-hidden="true">' +
                  '<span class="terminal-dot red"></span>' +
                  '<span class="terminal-dot yellow"></span>' +
                  '<span class="terminal-dot green"></span>' +
                '</div>' +
                '<span style="font-family:var(--mono);font-size:0.77rem;color:var(--text-1);">ralph@gas-city:~/gas-city (Virtual Sandbox)</span>' +
              '</div>' +
              '<div style="display:flex;gap:6px;">' +
                '<button class="btn btn-sm" id="term-clear-btn" type="button">Clear</button>' +
                '<button class="btn btn-danger btn-sm" id="term-reset-btn" type="button">Reset Sandbox</button>' +
              '</div>' +
            '</div>' +

            '<div class="terminal-output" id="term-output" role="log" aria-live="polite"></div>' +

            '<form class="terminal-input-bar" id="term-form" autocomplete="off">' +
              '<label class="terminal-prompt" for="term-input">ralph@gas-city:~/gas-city$</label>' +
              '<input class="terminal-input" id="term-input" type="text" placeholder="Type a gc command (e.g. gc doctor, gc mail inbox, gc ready) and press Enter..." spellcheck="false" />' +
              '<button class="btn btn-primary btn-sm" type="submit">Run</button>' +
            '</form>' +
          '</div>' +

          '<div style="margin-top:12px;">' +
            '<div style="font-size:0.74rem;font-family:var(--mono);color:var(--text-2);text-transform:uppercase;margin-bottom:6px;">1-Click Quick Command Chips</div>' +
            '<div class="pill-group" id="term-quick-chips" style="margin-bottom:0;">' +
              QUICK_CHIPS.map(function (cmd) {
                return '<button class="pill-btn" data-quick-cmd="' + escapeHtml(cmd) + '" type="button" style="font-family:var(--mono);font-size:0.74rem;">' + escapeHtml(cmd) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +

        '<aside class="card" id="term-sidebar" style="padding:16px;" aria-label="Live Virtual City State"></aside>' +
      '</div>';

    const missionsGridEl = container.querySelector('#term-missions-grid');
    const summaryPillEl = container.querySelector('#term-mission-summary-pill');
    const outputEl = container.querySelector('#term-output');
    const inputEl = container.querySelector('#term-input');
    const formEl = container.querySelector('#term-form');
    const sidebarEl = container.querySelector('#term-sidebar');

    function renderMissions() {
      const doneIds = syncMissions();
      summaryPillEl.innerHTML = '<span class="dot dot-hydrogen"></span>Missions: ' + doneIds.length + '/' + MISSIONS.length;

      missionsGridEl.innerHTML = MISSIONS.map(function (m) {
        const isDone = doneIds.includes(m.id);
        return (
          '<div class="mini-card" style="' + (isDone ? 'border-color:var(--hydrogen);background:rgba(52,211,153,0.06);' : '') + '">' +
            '<h4>' +
              '<span>' + escapeHtml(m.title) + '</span>' +
              '<span class="check-pill ' + (isDone ? 'done' : '') + '">' + (isDone ? '✓ DONE' : 'TODO') + '</span>' +
            '</h4>' +
            '<p style="margin-bottom:8px;">' + formatInlineCode(m.desc) + '</p>' +
            '<div style="display:flex;flex-wrap:wrap;gap:5px;">' +
              m.sampleCmds.map(function (sc) {
                return (
                  '<button class="btn btn-sm" data-mission-cmd="' + escapeHtml(sc) + '" type="button" style="font-family:var(--mono);font-size:0.71rem;padding:3px 7px;">' +
                    '▶ ' + escapeHtml(sc.length > 34 ? sc.slice(0, 32) + '…' : sc) +
                  '</button>'
                );
              }).join('') +
            '</div>' +
          '</div>'
        );
      }).join('');

      missionsGridEl.querySelectorAll('[data-mission-cmd]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          runCommandInUi(btn.getAttribute('data-mission-cmd'));
        });
      });
    }

    function renderTranscript() {
      outputEl.innerHTML = transcriptEntries.map(function (entry) {
        if (entry.isCmd) {
          return '<div class="term-line-cmd">ralph@gas-city:~/gas-city$ ' + escapeHtml(entry.text) + '</div>';
        }
        const cls =
          entry.kind === 'ok' ? 'term-line-ok' :
          (entry.kind === 'warn' ? 'term-line-warn' :
          (entry.kind === 'err' ? 'term-line-err' : 'term-line-out'));
        return '<div class="' + cls + '">' + escapeHtml(entry.text) + '</div>';
      }).join('');
      outputEl.scrollTop = outputEl.scrollHeight;
    }

    function renderSidebar() {
      const unreadMail = city.mail.filter(function (m) { return !m.archived && m.unread; });
      const activeMail = city.mail.filter(function (m) { return !m.archived; });
      const openBeads = city.beads.filter(function (b) { return b.status !== 'closed'; });

      sidebarEl.innerHTML =
        '<div class="lesson-kicker" style="margin-bottom:2px;">Live Virtual City Inspector</div>' +
        '<h3 style="margin:0 0 12px;font-size:1rem;">In-Memory Dolt &amp; Runtime State</h3>' +

        '<div style="margin-bottom:12px;">' +
          '<div style="font-family:var(--mono);font-size:0.72rem;color:var(--text-2);text-transform:uppercase;margin-bottom:5px;">Rigs (' + city.rigs.length + ')</div>' +
          city.rigs.map(function (r) {
            return (
              '<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.8rem;padding:4px 0;border-bottom:1px solid var(--border);">' +
                '<span><code>' + escapeHtml(r.name) + '</code> <span style="color:var(--text-2);">(' + escapeHtml(r.prefix) + ')</span></span>' +
                '<span class="tag ' + (r.suspended ? '' : 'tag-hydrogen') + '">' + (r.suspended ? 'SUSPENDED' : 'ACTIVE') + '</span>' +
              '</div>'
            );
          }).join('') +
        '</div>' +

        '<div style="margin-bottom:12px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">' +
            '<span style="font-family:var(--mono);font-size:0.72rem;color:var(--text-2);text-transform:uppercase;">Mail Inbox</span>' +
            '<span class="tag ' + (unreadMail.length > 0 ? 'tag-amber' : 'tag-hydrogen') + '">' + unreadMail.length + ' unread / ' + activeMail.length + ' active</span>' +
          '</div>' +
          (activeMail.length === 0
            ? '<div style="font-size:0.78rem;color:var(--text-2);">Inbox Zero — all mail archived ✓</div>'
            : activeMail.map(function (m) {
                return (
                  '<div style="font-size:0.77rem;padding:4px 0;color:var(--text-1);">' +
                    '<code>' + escapeHtml(m.id) + '</code> ' +
                    (m.unread ? '<span class="tag tag-amber">UNREAD</span> ' : '<span class="tag">READ</span> ') +
                    escapeHtml(m.from) +
                  '</div>'
                );
              }).join('')
          ) +
        '</div>' +

        '<div style="margin-bottom:12px;">' +
          '<div style="font-family:var(--mono);font-size:0.72rem;color:var(--text-2);text-transform:uppercase;margin-bottom:5px;">Beads (' + openBeads.length + ' open / ' + city.beads.length + ' total)</div>' +
          '<div style="max-height:150px;overflow-y:auto;">' +
            city.beads.slice().reverse().map(function (b) {
              const blk = getOpenBlockers(city, b);
              const tagCls = b.status === 'closed' ? 'tag-hydrogen' : (b.status === 'in_progress' ? 'tag-carbon' : (blk.length ? 'tag-warning' : 'tag-neon'));
              const tagText = b.status === 'closed' ? 'CLOSED' : (b.status === 'in_progress' ? 'WORKING' : (blk.length ? 'BLOCKED' : 'READY'));
              return (
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:0.77rem;padding:4px 0;border-bottom:1px solid var(--border);">' +
                  '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><code>' + escapeHtml(b.id) + '</code> ' + escapeHtml(b.title) + '</span>' +
                  '<span class="tag ' + tagCls + '" style="flex-shrink:0;">' + (tagCls === 'tag-warning' ? '<svg class="gc-icon gc-icon--sm" aria-hidden="true"><use href="gcds/icons.svg#gc-warning"></use></svg>' : '') + tagText + '</span>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>' +

        '<div style="margin-bottom:12px;">' +
          '<div style="font-family:var(--mono);font-size:0.72rem;color:var(--text-2);text-transform:uppercase;margin-bottom:5px;">Convoys (' + city.convoys.length + ')</div>' +
          city.convoys.map(function (cv) {
            const done = cv.beadIds.filter(function (id) {
              const b = findBead(city, id);
              return b && b.status === 'closed';
            }).length;
            return (
              '<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.77rem;padding:3px 0;">' +
                '<span><code>' + escapeHtml(cv.id) + '</code> ' + escapeHtml(cv.name) + '</span>' +
                '<span class="tag tag-neon">' + done + '/' + cv.beadIds.length + '</span>' +
              '</div>'
            );
          }).join('') +
        '</div>' +

        '<div>' +
          '<div style="font-family:var(--mono);font-size:0.72rem;color:var(--text-2);text-transform:uppercase;margin-bottom:5px;">Active Sessions (' + city.sessions.length + ')</div>' +
          city.sessions.map(function (s) {
            const tierCls = s.tier === 'Carbon' ? 'tag-carbon' : (s.tier === 'Hydrogen' ? 'tag-hydrogen' : 'tag-neon');
            return (
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:0.76rem;padding:3px 0;">' +
                '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><code>' + escapeHtml(s.name) + '</code></span>' +
                '<span class="tag ' + tierCls + '">' + escapeHtml(s.tier) + ' · ' + escapeHtml(s.status) + '</span>' +
              '</div>'
            );
          }).join('') +
        '</div>';
    }

    function runCommandInUi(cmdStr) {
      const clean = String(cmdStr || '').trim();
      if (!clean) return;

      cmdHistory.push(clean);
      historyCursor = cmdHistory.length;

      transcriptEntries.push({ isCmd: true, text: clean });
      const res = executeCommand(city, clean);

      if (res.clear) {
        transcriptEntries = [];
      } else if (res.output) {
        transcriptEntries.push({ kind: res.kind || 'out', text: res.output });
      }

      renderTranscript();
      renderSidebar();
      renderMissions();
      inputEl.value = '';
      inputEl.focus();
    }

    formEl.addEventListener('submit', function (e) {
      e.preventDefault();
      runCommandInUi(inputEl.value);
    });

    inputEl.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp') {
        if (cmdHistory.length === 0) return;
        e.preventDefault();
        historyCursor = Math.max(0, historyCursor - 1);
        inputEl.value = cmdHistory[historyCursor] || '';
      } else if (e.key === 'ArrowDown') {
        if (cmdHistory.length === 0) return;
        e.preventDefault();
        historyCursor = Math.min(cmdHistory.length, historyCursor + 1);
        inputEl.value = historyCursor < cmdHistory.length ? cmdHistory[historyCursor] : '';
      }
    });

    container.querySelectorAll('[data-quick-cmd]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        runCommandInUi(chip.getAttribute('data-quick-cmd'));
      });
    });

    container.querySelector('#term-clear-btn').addEventListener('click', function () {
      transcriptEntries = [];
      renderTranscript();
      inputEl.focus();
    });

    container.querySelector('#term-reset-btn').addEventListener('click', function () {
      city = createVirtualCity();
      transcriptEntries = [
        { kind: 'ok', text: '✓ Virtual Gas City sandbox reset to clean initial state.' }
      ];
      renderTranscript();
      renderSidebar();
      renderMissions();
      inputEl.focus();
    });

    renderTranscript();
    renderSidebar();
    renderMissions();
  }

  window.GCT.TERMINAL = {
    MISSIONS: MISSIONS,
    createVirtualCity: createVirtualCity,
    executeCommand: executeCommand,
    mountTerminalSandbox: mountTerminalSandbox
  };
})();
