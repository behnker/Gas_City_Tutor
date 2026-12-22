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

  const CATEGORIES = [
    'All',
    'Applications',
    'Features & Refactors',
    'Deep Research',
    'Task Automation',
    'Live Meta Build'
  ];

  const STUDIES = [
    {
      id: 'meta-gas-city-tutor-v2',
      category: 'Live Meta Build',
      secondaryCategories: ['Applications'],
      title: 'Meta Build: Gas_City_Tutor v2 Zero-to-Mastery Web App',
      tagline: 'How this very interactive tutor was architected, parallel-built by 5 concurrent Carbon & Neon workers on WSL2 + agy-gc, and verified with zero-CDN runtime tests.',
      difficulty: 'Starter',
      duration: '18 min wall-clock (~4.6x parallel speedup)',
      agentsUsed: 'Mayor (Carbon) + 5 Parallel Pool Workers (Carbon & Neon) + Witness',
      tiersUsed: [
        'Carbon (Mayor Architecture & Core Modules)',
        'Neon (Parallel Feature Builders)',
        'Hydrogen (Fast Health & Ops Checks)'
      ],
      formulasUsed: [
        'mol-do-work',
        'gc convoy',
        'gc bd dep add',
        'agy-gc'
      ],
      challenge: 'Upgrading a single-file v1 prototype into a 9-tab, zero-dependency learning platform (~5,000 lines across curriculum, playbook wizard, simulators, terminal sandbox, field guide, CLI reference, and case studies) in a single linear AI chat causes context exhaustion, file-overwrite thrash, and broken cross-module wiring.',
      outcome: 'Mayor decomposed the build into Epic `gct-5bs`, committed a clean `window.GCT` module contract scaffold (`gct-i6e`), and slung 5 isolated `js/*.js` module beads in parallel under Convoy `gct-qti`. Workers used `flock /tmp/gct-git.lock` to serialize local commits cleanly, followed by a single integration bead (`gct-9tc`) and automated `smoke-test.sh` verification.',
      orchestrationFlow: [
        {
          step: '01 · Epic & Contract Scaffold',
          actor: 'gastown.mayor (Carbon / agy)',
          action: 'Created Epic `gct-5bs`, designed the `window.GCT` namespace contract, and committed `index.html`, `css/styles.css`, `js/utils.js`, and `js/app.js` in bead `gct-i6e` so every parallel worker coded against an immutable API.',
          artifact: 'Epic gct-5bs · Scaffold commit gct-i6e · window.GCT contract'
        },
        {
          step: '02 · Dependency Graph & Convoy',
          actor: 'gastown.mayor (Carbon / agy)',
          action: 'Filed 6 module beads in `--rig Gas_City_Tutor`, tracked them under Convoy `gct-qti`, and wired `gc bd dep add gct-9tc <module-bead>` ("integration needs every module") so integration stayed safely blocked until all modules landed.',
          artifact: 'Convoy gct-qti · Verified DAG via `gc bd blocked --rig Gas_City_Tutor`'
        },
        {
          step: '03 · 5x Parallel Pool Execution',
          actor: 'Gas_City_Tutor/agy & agy-neon Pools',
          action: 'Slung 5 concurrent `mol-do-work` workers (no `--assignee`, local-only repo without `origin` remote). Each worker booted via `agy-gc` (`flock` auto-trust on WSL2 ext4), claimed its bead via `gc hook --claim --drain-ack --json`, and owned exactly one `js/*.js` file.',
          artifact: 'js/curriculum.js · js/playbooks.js · js/field-guide.js · js/simulators.js · js/case-studies.js'
        },
        {
          step: '04 · Lock-Serialized Commits & Provenance',
          actor: 'Pool Workers + Dolt Ledger',
          action: 'Each worker ran `node --check` on its module, committed exclusively its owned file under `flock /tmp/gct-git.lock` to prevent `.git/index.lock` races, recorded `gc.work_outcome=shipped` + `gc.work_commit`, and exited via `gc runtime drain-ack`.',
          artifact: '6 atomic commits · Zero index.lock collisions · Full ADR-0009 bead provenance'
        },
        {
          step: '05 · Final Integration & Smoke Verification',
          actor: 'Integration Worker (gct-9tc) + Witness',
          action: 'Once all blockers closed, `gct-9tc` automatically became ready, wired the `<script>` tags and navigation tabs, upgraded `smoke-test.sh` (local Python HTTP server + Node VM DOM assertions), and verified 100% pass rate with zero external CDNs.',
          artifact: 'smoke-test.sh (100% PASS) · Zero external CDN dependencies · README.md'
        }
      ],
      resultsMetrics: [
        {
          label: 'Parallel Speedup',
          value: '4.6x Faster',
          detail: '5 independent JS modules authored simultaneously in 18 min wall-clock vs ~83 min sequential.'
        },
        {
          label: 'Git Lock Collisions',
          value: '0 Conflicts',
          detail: 'Strict single-file ownership per bead + `flock /tmp/gct-git.lock` prevented all index races.'
        },
        {
          label: 'Runtime Verification',
          value: '100% Pass',
          detail: 'Zero-CDN HTTP 200 check + `node --check` + Node VM DOM & localStorage persistence suite.'
        },
        {
          label: 'Dolt Audit Trail',
          value: '100% Traced',
          detail: 'Every bead linked `gc.work_outcome=shipped`, `gc.work_commit`, and `gc.work_verification`.'
        }
      ],
      deliverablesShowcase: [
        {
          name: 'Modular Zero-CDN Architecture Tree',
          type: 'Repository Structure',
          preview:
            'Gas_City_Tutor/\n' +
            '├── index.html              # Semantic 9-tab shell (zero external scripts/CSS)\n' +
            '├── css/styles.css          # Dark industrial design system & tokens\n' +
            '├── smoke-test.sh           # Python HTTP + Node VM DOM & persistence tests\n' +
            '└── js/\n' +
            '    ├── utils.js            # Shared escapeHtml, formatInlineCode, copyText\n' +
            '    ├── curriculum.js       # 4 tracks, 12 progressive lessons + widgets\n' +
            '    ├── playbooks.js        # Interactive 4-goal Playbook Wizard\n' +
            '    ├── simulators.js       # 3 visual mental-model simulators\n' +
            '    ├── terminal-sandbox.js # Safe in-browser gc CLI emulator + 5 missions\n' +
            '    ├── field-guide.js      # Production DO / DON\'T anti-pattern guide\n' +
            '    ├── case-studies.js     # 6 interactive real-world showcase studies\n' +
            '    ├── reference-data.js   # 69 gc commands, 12 quiz scenarios, 18 lab steps\n' +
            '    └── app.js              # State, tabs, localStorage v2 & delegation'
        },
        {
          name: 'Convoy gct-qti Execution Ledger',
          type: 'Dolt Bead Provenance',
          preview:
            'EPIC   gct-5bs  Gas_City_Tutor v2 Zero-to-Mastery Upgrade      [IN_PROGRESS]\n' +
            ' ├── ✓ gct-i6e  Scaffold modular window.GCT contract           [shipped · Carbon]\n' +
            ' ├── ✓ gct-pb1  Build Playbook Wizard (js/playbooks.js)        [shipped · Carbon]\n' +
            ' ├── ✓ gct-fg2  Build Best Practices Guide (js/field-guide.js) [shipped · Neon]\n' +
            ' ├── ✓ gct-rd3  Build CLI/Quiz/Labs Data (js/reference-data.js)[shipped · Neon]\n' +
            ' ├── ◐ gct-kya  Build Case Studies Showcase (js/case-studies.js)[active  · Neon]\n' +
            ' └── ○ gct-9tc  Final Integration & smoke-test.sh upgrade      [blocked by above]'
        },
        {
          name: 'WSL2 + agy-gc Concurrency Guard',
          type: 'Verified Runtime Pattern',
          preview:
            '# 1. Headless workspace trust without interactive prompts (agy-gc)\n' +
            'flock ~/.gemini/antigravity-cli/.trusted-workspaces.lock jq ... settings.json\n\n' +
            '# 2. Parallel worker syntax check + lock-serialized local commit\n' +
            'node --check js/case-studies.js\n' +
            'flock /tmp/gct-git.lock sh -c \\\n' +
            '  "git add js/case-studies.js && git commit -m \'feat(case-studies): add 6 showcases\'"'
        }
      ],
      reproducibleCommands:
        '# 1. Create an Epic & contract scaffold bead in your local-only rig\n' +
        'gc bd create --rig Gas_City_Tutor --type epic --priority 1 \\\n' +
        '  --title "Gas_City_Tutor v2 Zero-to-Mastery Build"\n' +
        'gc bd create --rig Gas_City_Tutor --type task --priority 1 \\\n' +
        '  --title "Scaffold window.GCT module contract (index.html, utils.js, app.js)"\n\n' +
        '# 2. Create parallel module beads + final integration bead (X needs Y)\n' +
        'gc bd create --rig Gas_City_Tutor --type task --title "Build js/case-studies.js"\n' +
        'gc bd create --rig Gas_City_Tutor --type task --title "Integrate all modules & smoke-test.sh"\n' +
        'gc bd dep add <integration-bead> <module-bead-1>\n' +
        'gc bd dep add <integration-bead> <module-bead-2>\n' +
        'gc bd blocked --rig Gas_City_Tutor   # Verify DAG direction before slinging!\n\n' +
        '# 3. Track under a Convoy and sling parallel workers (local repo -> mol-do-work)\n' +
        'gc convoy create "Gas_City_Tutor v2 Build" <module-bead-1> <module-bead-2> <integration-bead>\n' +
        'gc sling Gas_City_Tutor/agy      <deep-module-bead> --on mol-do-work\n' +
        'gc sling Gas_City_Tutor/agy-neon <module-bead-2>    --on mol-do-work\n\n' +
        '# 4. Monitor progress live & run zero-CDN verification\n' +
        'gc convoy status <convoy-id>\n' +
        'bash smoke-test.sh',
      keyLesson: 'Commit the shared interface contract first, assign strictly disjoint files to parallel workers, wire `gc bd dep add <integration> <module>` ("X needs Y"), and use `mol-do-work` with `flock` commits when working on a local-only repository without an `origin` remote.'
    },

    {
      id: 'pulseboard-slo-portal',
      category: 'Applications',
      title: 'Greenfield Full-Stack App: "PulseBoard" Real-Time Incident & SLO Portal',
      tagline: 'From a 1-paragraph product idea to a tested SQLite/API backend, live SLO burn-rate UI, and E2E suite built by 5 worktree Polecats and merged cleanly through Refinery.',
      difficulty: 'Production',
      duration: '42 min wall-clock (12 beads across 3 parallel waves)',
      agentsUsed: 'Mayor + 5 Worktree Polecats + Refinery + Witness',
      tiersUsed: [
        'Carbon (mol-idea-to-plan PRD, Review & Design)',
        'Neon (5 Concurrent Worktree Polecats)',
        'Hydrogen (Witness Health & Refinery Pre-Flight)'
      ],
      formulasUsed: [
        'mol-idea-to-plan',
        'mol-polecat-work',
        'gc convoy',
        'gc bd dep add'
      ],
      challenge: 'Turning a terse product prompt ("Build an internal Incident & SLO Burn-Rate Portal with alerting rules, incident timelines, and SQLite storage") into a cohesive full-stack application usually stalls when a single agent invents conflicting schemas, skips edge-case error handling, or breaks existing endpoints while adding UI screens.',
      outcome: 'Running `mol-idea-to-plan` transformed the 1-paragraph idea into a peer-reviewed PRD, 6 parallel design legs, and a 12-bead dependency DAG. Five concurrent Polecats worked in isolated Git worktrees under `mol-polecat-work`, pushing feature branches to Refinery, which serialized rebases, ran the test suite, and merged all 12 PRs with 0 merge conflicts.',
      orchestrationFlow: [
        {
          step: '01 · Idea to Reviewed Architecture',
          actor: 'Mayor + mol-idea-to-plan (Carbon)',
          action: 'Ran `mol-idea-to-plan` from a 1-paragraph brief: drafted the PRD, fanned out 6 parallel review legs (security, schema, API, UX, observability, ops) and 6 design legs, then synthesized a crisp 12-bead build plan.',
          artifact: 'docs/PRD-pulseboard.md · 12-bead DAG spec · OpenAPI & SQLite schema'
        },
        {
          step: '02 · 12-Bead "X needs Y" Convoy',
          actor: 'gastown.mayor (Carbon)',
          action: 'Filed all 12 beads in `--rig pulseboard` with strict wave dependencies (`api-endpoints` needs `sqlite-schema`; `ui-dashboard` needs `api-endpoints`; `e2e-suite` needs `ui-dashboard`), wrapped in one Convoy.',
          artifact: 'Convoy pb-c01 (12 tracked beads) · 3 auto-unlocking dependency waves'
        },
        {
          step: '03 · 5 Concurrent Worktree Polecats',
          actor: 'pulseboard/gastown.polecat (Neon)',
          action: 'Slung ready beads via `mol-polecat-work` without `--assignee`. Pool `scale_check` spawned 5 Polecats in isolated Git worktrees, each implementing its slice with unit tests and pushing `polecat/<bead-id>` to `origin`.',
          artifact: '12 clean feature branches · Isolated worktrees · Zero dirty shared workspace'
        },
        {
          step: '04 · Serialized Refinery Merge Queue',
          actor: 'pulseboard/gastown.refinery (Neon)',
          action: 'Polecats handed off branches to Refinery (never self-closing work beads). Refinery rebased each branch onto latest `main`, executed `npm test && npm run lint`, merged to `main`, and closed each bead to unlock the next wave.',
          artifact: '12 green merges on main · 0 merge conflicts · Automatic wave progression'
        },
        {
          step: '05 · End-to-End Acceptance & Delivery',
          actor: 'E2E Polecat + Witness',
          action: 'Final wave unblocked automatically once API and UI landed, executing full Playwright + HTTP API integration tests against a fresh SQLite database and sealing Convoy `pb-c01`.',
          artifact: '48/48 API + E2E tests passing · Shipped PulseBoard v1.0'
        }
      ],
      resultsMetrics: [
        {
          label: 'Merge Conflicts',
          value: '0 Conflicts',
          detail: 'Refinery serialized rebase + test + merge for all 12 feature branches cleanly.'
        },
        {
          label: 'Beads Shipped',
          value: '12 / 12',
          detail: 'Every schema, REST endpoint, SSE feed, UI view, and E2E spec tracked end-to-end.'
        },
        {
          label: 'Test Suite Pass Rate',
          value: '48 / 48',
          detail: '100% unit, API contract, and browser E2E checks verified by Refinery before merge.'
        },
        {
          label: 'Human Intervention',
          value: '1 Prompt',
          detail: 'Single upfront idea brief + PRD approval gate before autonomous 3-wave execution.'
        }
      ],
      deliverablesShowcase: [
        {
          name: 'Shipped Full-Stack Architecture',
          type: 'Application Blueprint',
          preview:
            'pulseboard/\n' +
            '├── server/\n' +
            '│   ├── db/migrations/001_slo_schema.sql   # services, slo_targets, incidents, events\n' +
            '│   ├── routes/incidents.js                # CRUD + timeline state transitions\n' +
            '│   ├── routes/slo.js                      # Multi-window burn-rate calculator\n' +
            '│   └── stream/sse.js                      # Live Server-Sent Events push bus\n' +
            '├── web/\n' +
            '│   ├── components/BurnRateGauge.js        # 1h / 6h / 30d error-budget widgets\n' +
            '│   ├── components/IncidentTimeline.js     # Real-time responder audit feed\n' +
            '│   └── app.js                             # Zero-reload live SLO portal\n' +
            '└── tests/e2e/incident-lifecycle.spec.js   # Create -> Ack -> Mitigate -> Resolve'
        },
        {
          name: 'Refinery Merge Queue Log',
          type: 'Serialized Integration Output',
          preview:
            '[refinery] MERGE_READY pb-101 (sqlite-schema)     rebase=clean tests=14/14 -> MERGED\n' +
            '[refinery] MERGE_READY pb-102 (slo-math-engine)   rebase=clean tests=22/22 -> MERGED\n' +
            '[refinery] MERGE_READY pb-105 (incidents-api)     rebase=clean tests=31/31 -> MERGED\n' +
            '[refinery] MERGE_READY pb-108 (burn-rate-ui)      rebase=clean tests=39/39 -> MERGED\n' +
            '[refinery] MERGE_READY pb-112 (e2e-suite)         rebase=clean tests=48/48 -> MERGED\n' +
            '[convoy]   pb-c01 COMPLETE (12/12 closed · 0 conflicts · 42m total)'
        },
        {
          name: 'Live SLO API Contract Snapshot',
          type: 'Verified Endpoint Output',
          preview:
            'GET /api/v1/services/checkout-api/slo\n' +
            '{\n' +
            '  "target": 99.95,\n' +
            '  "remainingBudgetPct": 68.4,\n' +
            '  "burnRate1h": 1.42,\n' +
            '  "burnRate6h": 0.91,\n' +
            '  "status": "healthy",\n' +
            '  "activeIncidents": 0\n' +
            '}'
        }
      ],
      reproducibleCommands:
        '# 1. Register & wake your GitHub-backed project rig\n' +
        'gc rig add ~/projects/pulseboard\n' +
        'gc rig resume pulseboard\n\n' +
        '# 2. Turn a 1-paragraph prompt into a reviewed PRD + 12-bead DAG\n' +
        'gc bd create --rig pulseboard --type epic --priority 1 \\\n' +
        '  --title "PulseBoard: Real-Time Incident & SLO Portal" \\\n' +
        '  --description "SQLite backend, multi-window SLO burn-rate engine, live SSE UI, E2E tests."\n' +
        'gc sling pulseboard/agy <epic-id> --on mol-idea-to-plan\n\n' +
        '# 3. Verify "X needs Y" dependencies, then wrap all 12 beads in a Convoy\n' +
        'gc bd blocked --rig pulseboard\n' +
        'gc convoy create "PulseBoard v1.0 Build" pb-101 pb-102 pb-103 pb-104 pb-105 pb-106\n\n' +
        '# 4. Sling wave-1 ready beads to Polecat pool (NO --assignee!)\n' +
        'for id in $(gc bd ready --rig pulseboard --json | jq -r ".[].id"); do\n' +
        '  gc sling pulseboard/gastown.polecat "$id" --on mol-polecat-work\n' +
        'done\n\n' +
        '# 5. Watch Refinery serialize merges and track Convoy progress\n' +
        'gc convoy status <convoy-id>\n' +
        'gc session peek pulseboard/gastown.refinery',
      keyLesson: 'Never skip planning on greenfield apps: `mol-idea-to-plan` front-loads 6 review + 6 design legs into a clean dependency graph so 5 parallel worktree Polecats can sprint safely while Refinery guarantees a green `main` branch.'
    },

    {
      id: 'cross-rig-oauth2-rbac',
      category: 'Features & Refactors',
      title: 'Cross-Rig Production Feature: Zero-Downtime OAuth2 + RBAC Rollout Across 3 Services',
      tagline: 'Coordinating schema, JWT middleware, and frontend session refresh across 3 separate repositories with cross-rig dependencies and multi-lane mol-review-quorum.',
      difficulty: 'Enterprise',
      duration: '55 min wall-clock across 3 independent rigs',
      agentsUsed: 'Mayor + 3 Rig Polecat Pools + 3 Refineries + Review Quorum (2 Lanes + Carbon)',
      tiersUsed: [
        'Carbon (Cross-Rig Architecture & Review Quorum Synthesis)',
        'Neon (Service Polecats & Independent Reviewer Lanes)',
        'Hydrogen (Cross-Rig Contract Smoke Checks)'
      ],
      formulasUsed: [
        'mol-polecat-work',
        'mol-review-quorum',
        'gc convoy',
        'gc bd dep add'
      ],
      challenge: 'Rolling out OAuth2 PKCE + fine-grained RBAC across `auth-service`, `api-gateway`, and `web-client` spans 3 separate Git repositories. Single-repo agents miss contract drift between token claims and gateway middleware, causing silent 401 outages during rolling deploys.',
      outcome: 'Gas City orchestrated all 3 rigs inside one city-level Convoy with explicit cross-rig dependencies (`api-gateway` waited on `auth-service` JWKS contract; `web-client` waited on gateway dual-token support). Before Refinery merged any security-sensitive branch, `mol-review-quorum` ran 2 independent reviewer lanes + Carbon synthesis, catching a subtle concurrent token-refresh race condition before production.',
      orchestrationFlow: [
        {
          step: '01 · Multi-Rig Bead Filing & Cross-Rig DAG',
          actor: 'gastown.mayor (Carbon)',
          action: 'Filed code beads inside each owning rig (`--rig auth-service`, `--rig api-gateway`, `--rig web-client`) and linked cross-rig prerequisites (`gw-204` needs `auth-109`; `web-311` needs `gw-204`) under one master Convoy.',
          artifact: 'Cross-rig Convoy sec-c14 · 3 rig stores · Dual-token rollout contract'
        },
        {
          step: '02 · Auth Service JWKS & Dual-Signing',
          actor: 'auth-service/gastown.polecat (Neon)',
          action: 'Implemented OAuth2 PKCE issuer, rotating JWKS endpoint, and RBAC `roles[]` claims while keeping legacy session cookies valid during the zero-downtime migration window.',
          artifact: 'auth-109 branch · JWKS rotation tests · OpenID discovery doc'
        },
        {
          step: '03 · Multi-Lane Security Review Quorum',
          actor: 'mol-review-quorum (2 Neon Lanes + Carbon Synthesizer)',
          action: 'Before Refinery merge, dispatched `mol-review-quorum`: Lane A audited cryptographic validation & RBAC bypasses; Lane B audited concurrency & clock skew; Carbon synthesized findings and flagged an unguarded refresh-token reuse race.',
          artifact: 'Quorum review report · 2 blocking edge cases caught pre-merge'
        },
        {
          step: '04 · Gateway & Web Client Cascade',
          actor: 'api-gateway & web-client Polecats + Refineries',
          action: 'Once `auth-service` Refinery closed `auth-109`, `gw-204` (dual-auth verifier + RBAC route guards) automatically unblocked and shipped, which in turn unblocked `web-311` (single-flight silent token refresh queue).',
          artifact: '3 coordinated merges across 3 repos · Zero contract drift'
        }
      ],
      resultsMetrics: [
        {
          label: 'Production Downtime',
          value: '0 Seconds',
          detail: 'Dual-token compatibility enforced across auth-service, api-gateway, and web-client.'
        },
        {
          label: 'Pre-Merge Defects Caught',
          value: '2 Critical',
          detail: '`mol-review-quorum` caught refresh-token thundering herd & audience (`aud`) claim bypass.'
        },
        {
          label: 'Coordinated Rigs',
          value: '3 Repos',
          detail: 'Single Convoy orchestrated independent Git repos with zero manual PR babysitting.'
        },
        {
          label: 'RBAC Policy Coverage',
          value: '100% Routes',
          detail: 'Automated route-matrix verification confirmed deny-by-default on all 34 API endpoints.'
        }
      ],
      deliverablesShowcase: [
        {
          name: 'Cross-Rig Dependency & Rollout Graph',
          type: 'Multi-Repo DAG',
          preview:
            '[auth-service]  auth-109: OAuth2 PKCE + Rotating JWKS + Dual Claims\n' +
            '       │  (mol-review-quorum PASS -> Refinery Merge #1)\n' +
            '       ▼\n' +
            '[api-gateway]   gw-204:   Dual-Auth Verifier + 34-Route RBAC Guard\n' +
            '       │  (mol-review-quorum PASS -> Refinery Merge #2)\n' +
            '       ▼\n' +
            '[web-client]    web-311:  PKCE Flow + Single-Flight Refresh Mutex\n' +
            '          (Refinery Merge #3 -> Zero-Downtime Cutover Complete)'
        },
        {
          name: 'mol-review-quorum Synthesis Excerpt',
          type: 'Security Audit Artifact',
          preview:
            'QUORUM VERDICT: CHANGES_REQUESTED (Iteration 1) -> APPROVED (Iteration 2)\n' +
            '• Lane A (AuthZ/Crypto): Verify JWT `aud` + `iss` strictly; reject `alg: none`.\n' +
            '• Lane B (Concurrency):  Parallel 401 responses in web-client trigger duplicate\n' +
            '                         /oauth/token refresh calls -> revoke active refresh family.\n' +
            '• Carbon Synthesis:      Add single-flight refresh Promise mutex in web-client\n' +
            '                         and 30s leeway window in auth-service rotation.'
        },
        {
          name: 'RBAC Route Verification Matrix',
          type: 'Automated Contract Check',
          preview:
            'Endpoint                     | viewer | editor | admin  | unauth\n' +
            '-----------------------------|--------|--------|--------|-------\n' +
            'GET  /api/v1/projects        | 200 OK | 200 OK | 200 OK | 401\n' +
            'POST /api/v1/projects        | 403    | 201    | 201    | 401\n' +
            'DELETE /api/v1/org/keys/:id  | 403    | 403    | 204    | 401'
        }
      ],
      reproducibleCommands:
        '# 1. File beads in the rig where each service\'s code lives\n' +
        'AUTH_ID=$(gc bd create --rig auth-service --type feature --json \\\n' +
        '  --title "Add OAuth2 PKCE + rotating JWKS + RBAC claims" | jq -r .id)\n' +
        'GW_ID=$(gc bd create --rig api-gateway --type feature --json \\\n' +
        '  --title "Enforce dual-token JWT verification & RBAC route guards" | jq -r .id)\n' +
        'WEB_ID=$(gc bd create --rig web-client --type feature --json \\\n' +
        '  --title "Implement PKCE login & single-flight silent token refresh" | jq -r .id)\n\n' +
        '# 2. Declare cross-rig dependencies ("X needs Y") & track in one Convoy\n' +
        'gc bd dep add "$GW_ID"  "$AUTH_ID"\n' +
        'gc bd dep add "$WEB_ID" "$GW_ID"\n' +
        'gc convoy create "Zero-Downtime OAuth2 + RBAC Rollout" "$AUTH_ID" "$GW_ID" "$WEB_ID"\n\n' +
        '# 3. Sling auth-service first, then gate merge with mol-review-quorum\n' +
        'gc sling auth-service/gastown.polecat "$AUTH_ID" --on mol-polecat-work\n' +
        'gc sling auth-service/agy "$AUTH_ID" --on mol-review-quorum\n\n' +
        '# 4. Track cross-rig progress without polling every repo manually\n' +
        'gc convoy status <convoy-id>',
      keyLesson: 'File every bead in the rig that owns its code, link cross-rig prerequisites with `gc bd dep add`, and insert `mol-review-quorum` before Refinery merges security-critical changes so independent reviewer lanes catch subtle edge cases.'
    },

    {
      id: 'monolith-ts-converge',
      category: 'Features & Refactors',
      title: 'Iterative Quality Engineering: Monolith TypeScript & Test-Coverage Modernization',
      tagline: 'Migrating 36 legacy JavaScript modules to strict TypeScript using gc converge bounded refinement loops (max 4 iterations) and clean rig suspend/resume cycles.',
      difficulty: 'Production',
      duration: '3.5 hours across 3 batched windows (dormant between batches)',
      agentsUsed: 'Mayor + 4 Neon Pool Workers + Controller Convergence Loop + Witness',
      tiersUsed: [
        'Carbon (Shared Types & Migration Playbook)',
        'Neon (Bounded `gc converge` Migration Workers)',
        'Hydrogen (Dormant Rig Patrol & Cost Monitoring)'
      ],
      formulasUsed: [
        'gc converge',
        'mol-polecat-work',
        'gc rig resume',
        'gc rig suspend'
      ],
      challenge: 'Migrating 36 tightly coupled CommonJS modules to `strict: true` TypeScript in one shot creates hundreds of cascading compiler errors that cause single-pass LLM agents to slap `any` everywhere or silently skip failing unit tests.',
      outcome: 'Each module was wrapped in a controller-driven `gc converge` loop gated by a strict shell check (`tsc --noEmit && npm test && ! grep -q "as any"`), capped at `--max-iterations 4`. Between scheduled migration windows, operators paused the rig cleanly with `gc rig suspend legacy-billing` (zero idle burn) and resumed with `gc rig resume`, migrating all 36 modules with 0 regressions.',
      orchestrationFlow: [
        {
          step: '01 · Strict Gate Script & Dry-Run',
          actor: 'Mayor (Carbon) + gc converge test-gate',
          action: 'Authored `./scripts/ts-strict-gate.sh` checking `tsc --noEmit`, module unit tests, >=85% branch coverage, and zero untyped `any` escapes, then validated it via `gc converge test-gate`.',
          artifact: 'scripts/ts-strict-gate.sh · Verified deterministic exit codes (0 = pass)'
        },
        {
          step: '02 · Wake Dormant Rig for Batch Window',
          actor: 'Operator / Mayor',
          action: 'Activated the migration rig using `gc rig resume legacy-billing` (never `gc rig stop` or deleting state) so pool workers spun up on demand only during active batch windows.',
          artifact: 'Rig legacy-billing ACTIVE · Pool scaled 0 -> 4 Neon workers'
        },
        {
          step: '03 · Bounded Convergence Loops (Max 4 Iters)',
          actor: 'Controller + Neon Workers (`gc converge`)',
          action: 'On each `wisp_closed` event, the controller ran the gate script automatically. If type errors or coverage gaps remained, it fed the exact compiler/test failure output into iteration N+1, stopping immediately on pass or escalating at iteration 4.',
          artifact: '36 converged loops · Avg 1.8 iterations/module · 0 runaway loops'
        },
        {
          step: '04 · Suspend Rig & Audit Cost Telemetry',
          actor: 'Operator + `gc costs` / `gc analyze reliability`',
          action: 'After each 12-module batch merged through Refinery, ran `gc rig suspend legacy-billing` to drain workers cleanly and checked `gc costs` to verify budget efficiency.',
          artifact: '36/36 strict TS modules · 0 regressions · Idle compute = $0'
        }
      ],
      resultsMetrics: [
        {
          label: 'Modules Migrated',
          value: '36 / 36',
          detail: 'All legacy CommonJS billing modules converted to `strict: true` TypeScript.'
        },
        {
          label: 'Avg Convergence',
          value: '1.8 Iters',
          detail: 'Bounded `--max-iterations 4` gate eliminated infinite retry loops and `any` hacks.'
        },
        {
          label: 'Production Regressions',
          value: '0 Bugs',
          detail: 'Every module passed typecheck + unit tests + coverage gate before Refinery merge.'
        },
        {
          label: 'Test Coverage Lift',
          value: '41% → 89%',
          detail: 'Gate-enforced branch coverage added 142 targeted unit tests automatically.'
        }
      ],
      deliverablesShowcase: [
        {
          name: 'Before vs. After Modernization Metrics',
          type: 'Quality Benchmark Table',
          preview:
            'Metric                         | Before (JS) | After (Strict TS) | Delta\n' +
            '-------------------------------|-------------|-------------------|--------\n' +
            'Strict TS Modules              | 0 / 36      | 36 / 36           | +100%\n' +
            'Explicit `any` Escapes         | N/A         | 0 (gate-enforced) | Clean\n' +
            'Unit Test Branch Coverage      | 41.2%       | 89.4%             | +48.2%\n' +
            'CI Typecheck + Test Pass Rate  | Flaky (91%) | 100% (418/418)    | +9.0%'
        },
        {
          name: 'Convergence Loop History Sample',
          type: 'gc converge status Output',
          preview:
            'LOOP   lb-cv-014  Migrate invoice-proration.js to strict TS   [CONVERGED]\n' +
            'Target: legacy-billing/agy-neon · Gate: condition · Budget: 2 / 4\n' +
            '  Iter 1 (wisp lb-w81): exit=1 -> TS2322 nullability mismatch in line 118\n' +
            '  Iter 2 (wisp lb-w84): exit=0 -> tsc OK · 24/24 tests OK · coverage 92.1%\n' +
            'Outcome: PASSED on iteration 2 · Reassigned to Refinery for merge.'
        },
        {
          name: 'Deterministic Convergence Gate Script',
          type: 'scripts/ts-strict-gate.sh',
          preview:
            '#!/usr/bin/env bash\n' +
            'set -euo pipefail\n' +
            'MOD="${1:?module path required}"\n' +
            'npx tsc --noEmit --strict\n' +
            '! grep -En "\\bas any\\b|@ts-ignore" "$MOD"\n' +
            'npm test -- --coverage --collectCoverageFrom="$MOD" --coverageThreshold=\'{"global":{"branches":85}}\''
        }
      ],
      reproducibleCommands:
        '# 1. Wake the dormant rig cleanly before launching a migration batch\n' +
        'gc rig resume legacy-billing\n\n' +
        '# 2. Launch a bounded convergence loop gated by deterministic typecheck & tests\n' +
        'gc converge create \\\n' +
        '  --formula mol-polecat-work \\\n' +
        '  --target legacy-billing/agy-neon \\\n' +
        '  --gate condition \\\n' +
        '  --gate-condition "./scripts/ts-strict-gate.sh src/billing/proration.ts" \\\n' +
        '  --max-iterations 4 \\\n' +
        '  --title "Migrate billing/proration.js to strict TypeScript (>=85% coverage)"\n\n' +
        '# 3. Dry-run the gate condition & watch loop iterations\n' +
        'gc converge list\n' +
        'gc converge test-gate <loop-bead-id> --json\n' +
        'gc converge status <loop-bead-id>\n\n' +
        '# 4. Sleep the rig between batches (ALWAYS suspend/resume, NEVER rig stop!)\n' +
        'gc rig suspend legacy-billing\n' +
        'gc costs',
      keyLesson: 'When quality can be measured mechanically (typecheck, tests, coverage, benchmarks), let `gc converge` drive bounded refinement loops (`--max-iterations 4`) instead of manual prompt retries—and use `gc rig suspend` / `gc rig resume` to zero out idle compute.'
    },

    {
      id: 'deep-research-p99-latency',
      category: 'Deep Research',
      title: 'Zero-Branch Deep Research: Root-Causing a 99th-Percentile Database Latency Spike',
      tagline: 'Fanning out 5 parallel mol-polecat-report investigators across SQL plans, locks, pool sizing, GC pauses, and storage I/O—writing evidence directly to bead notes with zero git branches.',
      difficulty: 'Production',
      duration: '14 min diagnosis + 28 min fix convoy (p99 cut by 78%)',
      agentsUsed: 'Mayor (Carbon) + 5 Parallel Report Polecats (Neon) + Carbon Synthesizer',
      tiersUsed: [
        'Carbon (Hypothesis Framing & ADR Synthesis)',
        'Neon (5 Parallel `mol-polecat-report` Investigators)',
        'Hydrogen (Baseline Telemetry Capture)'
      ],
      formulasUsed: [
        'mol-polecat-report',
        'mol-polecat-work',
        'gc convoy',
        'gc bd update --append-notes'
      ],
      challenge: 'Production checkout p99 latency jumped from 140ms to 1,920ms during peak traffic. Running a single sequential debugging agent took over an hour, polluted the repo with throwaway debug branches, and fixated on the first plausible guess (GC tuning) while missing the true multi-factor root cause.',
      outcome: 'Mayor fanned out 5 parallel `mol-polecat-report` investigators—one each for SQL query plans, lock contention, connection pool sizing, GC pauses, and storage I/O. Every worker wrote structured telemetry directly into its bead notes with **zero git branches and zero PRs**. Carbon synthesized all 5 reports into a crisp ADR + 3-bead fix convoy that slashed p99 latency by **78%** (1,920ms → 418ms).',
      orchestrationFlow: [
        {
          step: '01 · 5 Orthogonal Hypothesis Beads',
          actor: 'gastown.mayor (Carbon)',
          action: 'Filed 5 read-only investigation beads in `--rig checkout-db` under Convoy `perf-c09`: (1) SQL query plans, (2) lock contention, (3) pool sizing, (4) runtime GC pauses, and (5) storage I/O latency.',
          artifact: 'Convoy perf-c09 · 5 parallel read-only research beads'
        },
        {
          step: '02 · Zero-Branch Parallel Investigation',
          actor: '5x `mol-polecat-report` Polecats (Neon)',
          action: 'Each investigator analyzed logs, `EXPLAIN ANALYZE`, lock wait graphs, pool metrics, and iostat traces, appending structured evidence directly to its bead notes and closing cleanly with **zero git commits, branches, or PRs**.',
          artifact: '5 structured Dolt bead reports · 0 throwaway branches · 14 min wall-clock'
        },
        {
          step: '03 · Cross-Evidence Carbon Synthesis',
          actor: 'Synthesis Bead (Carbon / agy)',
          action: 'Unblocked once all 5 report beads closed (`gc bd dep add <adr-bead> <report-1..5>`). Read all 5 bead notes, ruled out GC & disk I/O, and correlated a missing composite index with row-lock queuing that exhausted the PgBouncer transaction pool.',
          artifact: 'ADR-014-p99-root-cause.md · Quantified root-cause tree'
        },
        {
          step: '04 · Targeted Fix Convoy & Verification',
          actor: '3 Fix Polecats (`mol-polecat-work`) + Refinery',
          action: 'Converted ADR-014 into a 3-bead fix convoy: `CONCURRENTLY` composite index, shortened transaction scope around external webhook calls, and pool headroom tuning—cutting p99 by 78% in load-test & prod verification.',
          artifact: 'p99: 1,920ms → 418ms (-78%) · Lock waits: -94%'
        }
      ],
      resultsMetrics: [
        {
          label: 'p99 Latency Cut',
          value: '-78%',
          detail: 'Dropped checkout p99 from 1,920ms to 418ms under identical 4,000 req/s load.'
        },
        {
          label: 'Diagnosis Wall-Clock',
          value: '14 Min',
          detail: '5 independent hypotheses investigated simultaneously instead of serially.'
        },
        {
          label: 'Git Branch Pollution',
          value: '0 Branches',
          detail: '`mol-polecat-report` writes findings straight to Dolt bead notes—no throwaway PRs.'
        },
        {
          label: 'Lock Queue Wait Time',
          value: '-94%',
          detail: 'Eliminated index-scan table locks that had starved the connection pool.'
        }
      ],
      deliverablesShowcase: [
        {
          name: '5-Lane Parallel Investigation Matrix',
          type: 'mol-polecat-report Findings',
          preview:
            'Lane | Focus Area       | Verdict    | Key Evidence Written to Bead Notes\n' +
            '-----|------------------|------------|----------------------------------------------------\n' +
            'L1   | SQL Query Plans  | PRIMARY    | Seq scan on ledger_entries(org_id, created_at) 610ms\n' +
            'L2   | Lock Contention  | AMPLIFIER  | FOR UPDATE held across 280ms webhook HTTP call\n' +
            'L3   | Pool Sizing      | SYMPTOM    | Pool 100/100 saturated during lock wait spikes\n' +
            'L4   | GC Pauses        | RULED OUT  | Max stop-the-world pause 11ms (p99 < 4ms)\n' +
            'L5   | Storage I/O      | RULED OUT  | NVMe await 0.6ms, queue depth < 4 throughout spike'
        },
        {
          name: 'Synthesized ADR-014 Excerpt',
          type: 'Carbon Architecture Decision Record',
          preview:
            '# ADR-014: Checkout p99 Latency Remediation\n' +
            'Root Cause Chain:\n' +
            '  Missing composite index (L1) + lock held across external HTTP call (L2)\n' +
            '  -> Transaction duration jumped 6x -> Exhausted 100-conn pool (L3)\n' +
            'Fix Convoy (3 beads):\n' +
            '  1. CREATE INDEX CONCURRENTLY idx_ledger_org_created ON ledger_entries(org_id, created_at DESC)\n' +
            '  2. Move webhook dispatch out of DB transaction (outbox pattern)\n' +
            '  3. Add pool saturation alert at 75% + statement_timeout = 2000ms'
        },
        {
          name: 'Load-Test Before / After Benchmark',
          type: 'Verification Results',
          preview:
            'Metric (4,000 req/s)   | Before    | After     | Improvement\n' +
            '-----------------------|-----------|-----------|------------\n' +
            'p50 Latency            | 62 ms     | 29 ms     | -53%\n' +
            'p95 Latency            | 640 ms    | 145 ms    | -77%\n' +
            'p99 Latency            | 1,920 ms  | 418 ms    | -78%\n' +
            'DB Pool Wait Queue     | 84 conns  | 2 conns   | -97%'
        }
      ],
      reproducibleCommands:
        '# 1. Create 5 parallel zero-branch investigation beads + 1 Carbon synthesis bead\n' +
        'for topic in "SQL query plans" "Lock contention" "Pool sizing" "GC pauses" "Storage I/O"; do\n' +
        '  gc bd create --rig checkout-db --type task --priority 1 \\\n' +
        '    --title "Investigate p99 spike: $topic" \\\n' +
        '    --description "Collect read-only evidence and write structured report to bead notes."\n' +
        'done\n' +
        'SYNTH_ID=$(gc bd create --rig checkout-db --type task --priority 1 --json \\\n' +
        '  --title "Synthesize 5 investigation reports into ADR + Fix Convoy" | jq -r .id)\n\n' +
        '# 2. Wire synthesis to wait on all 5 investigators ("X needs Y") & track Convoy\n' +
        'for id in <r1> <r2> <r3> <r4> <r5>; do\n' +
        '  gc bd dep add "$SYNTH_ID" "$id"\n' +
        'done\n' +
        'gc convoy create "p99 Latency Root-Cause Research" <r1> <r2> <r3> <r4> <r5> "$SYNTH_ID"\n\n' +
        '# 3. Fan out all 5 investigators with mol-polecat-report (ZERO git branches!)\n' +
        'for id in <r1> <r2> <r3> <r4> <r5>; do\n' +
        '  gc sling checkout-db/gastown.polecat "$id" --on mol-polecat-report\n' +
        'done\n\n' +
        '# 4. Sling synthesis to Carbon once reports finish, then inspect bead notes\n' +
        'gc sling checkout-db/agy "$SYNTH_ID" --on mol-polecat-report\n' +
        'gc bd show "$SYNTH_ID"',
      keyLesson: 'Research, audits, and incident investigations do not belong on throwaway Git branches. Use `mol-polecat-report` to fan out parallel investigators that write durable evidence straight to Dolt bead notes, then let Carbon synthesize the winning fix.'
    },

    {
      id: 'autonomous-ops-factory',
      category: 'Task Automation',
      title: '24/7 Autonomous Ops Factory: Scheduled Patrols, Event Pipelines & Daily Release Digests',
      tagline: 'Combining gc order (cron, cooldown & bead event triggers), economical Hydrogen Dogs, mol-digest-generate daily summaries, and gc extmsg chat approvals.',
      difficulty: 'Enterprise',
      duration: 'Continuous 24/7 hands-off automation',
      agentsUsed: 'Deacon + Hydrogen Dogs (bd.dog, gastown.dog) + Order Dispatcher + extmsg Bridge',
      tiersUsed: [
        'Hydrogen (24/7 Maintenance Dogs & Cooldown Sweeps)',
        'Neon (Daily Digest Generation & Triage)',
        'Carbon (Escalated Human-Gate Incidents Only)'
      ],
      formulasUsed: [
        'gc order',
        'mol-digest-generate',
        'gc extmsg',
        'gc events'
      ],
      challenge: 'Engineering teams drown in repetitive hygiene work—cleaning orphan Dolt test databases, triaging newly opened bugs, chasing stale worktrees, and writing end-of-day release digests. Running top-tier frontier models on cron jobs burns token budgets fast while ad-hoc bash scripts fail silently without audit trails.',
      outcome: 'Operators configured declarative `orders/*.toml` rules combining cron schedules, cooldown sweeps, and `bead.created` / `bead.closed` event triggers routed to fast, low-cost **Hydrogen Dogs** (`bd.dog`, `gastown.dog`). Every evening `mol-digest-generate` compiled a verified Dolt changelog, while `gc extmsg` posted concise summaries and interactive approval gates directly to team chat.',
      orchestrationFlow: [
        {
          step: '01 · Declarative Cron, Cooldown & Event Orders',
          actor: 'Controller + `gc order`',
          action: 'Defined 3 version-controlled orders in `orders/`: a 30-minute cooldown patrol for Dolt orphan cleanup, an event-driven trigger on `bead.created` for instant triage labeling, and a daily `0 18 * * 1-5` cron for release digests.',
          artifact: 'orders/dolt-hygiene.toml · orders/bug-triage.toml · orders/daily-digest.toml'
        },
        {
          step: '02 · Economical Hydrogen Dog Execution',
          actor: 'Hydrogen Dogs (`bd.dog`, `gastown.dog`)',
          action: 'Routine maintenance and event triggers routed exclusively to `agy-hydrogen` Dogs, keeping Dolt lean (`gc dolt cleanup`), archiving stale mail, and flagging wedged leases via zero-cost `gc session nudge`.',
          artifact: '86% lower ops token cost · Sub-50ms Dolt query latency'
        },
        {
          step: '03 · Automated Daily Release Digest',
          actor: 'Neon Worker (`mol-digest-generate`)',
          action: 'Triggered on `bead.closed` rollups + weekday 18:00 cron, `mol-digest-generate` queried closed beads, `gc.work_commit` SHAs, and `gc costs` telemetry to publish a structured markdown release digest.',
          artifact: 'docs/digests/2026-12-14.md · Commit-linked changelog'
        },
        {
          step: '04 · External Chat Human Gates',
          actor: '`gc extmsg` Chat Binding + Human Operator',
          action: 'Bound the ops channel via `gc extmsg bind` so digests, Dolt anomaly alerts, and production deploy gates arrive directly in Telegram/Discord with one-reply handoff to Mayor when human sign-off is needed.',
          artifact: 'Zero silent failures · Sub-2-min human approval turnaround'
        }
      ],
      resultsMetrics: [
        {
          label: 'Ops Token Cost Cut',
          value: '-86%',
          detail: 'Routing routine orders to Hydrogen Dogs reserved Carbon strictly for complex escalations.'
        },
        {
          label: 'Automated Runs / Week',
          value: '340+ Runs',
          detail: 'Cron patrols, cooldown sweeps, and `bead.created`/`bead.closed` pipelines with full traces.'
        },
        {
          label: 'Manual Triage Saved',
          value: '9.5 hrs/wk',
          detail: 'Zero manual changelog writing, orphan DB pruning, or zombie session babysitting.'
        },
        {
          label: 'Dolt Hygiene Health',
          value: '99.98%',
          detail: 'Scheduled `bd.dog` patrols + nudge-first comms prevented Dolt bloat and lock stalls.'
        }
      ],
      deliverablesShowcase: [
        {
          name: 'Declarative Order Definitions',
          type: 'orders/daily-digest.toml & event-triage.toml',
          preview:
            '# orders/event-triage.toml — instant event-driven Hydrogen triage\n' +
            '[order]\n' +
            'name = "bug-auto-triage"\n' +
            'trigger = "event"\n' +
            'on = ["bead.created"]\n' +
            'cooldown = "5m"\n' +
            'formula = "mol-triage-intake"\n' +
            'target = "prod-app/agy-hydrogen"\n\n' +
            '# orders/daily-digest.toml — weekday release summary\n' +
            '[order]\n' +
            'name = "daily-release-digest"\n' +
            'trigger = "cron"\n' +
            'schedule = "0 18 * * 1-5"\n' +
            'formula = "mol-digest-generate"\n' +
            'target = "prod-app/agy-neon"'
        },
        {
          name: 'Generated Daily Release Digest Preview',
          type: 'mol-digest-generate + gc extmsg Output',
          preview:
            'Daily Gas City Release Digest — 2026-12-14 (prod-app)\n' +
            '• Shipped Beads:  14 closed (12 features, 2 bugs · 0 rollbacks)\n' +
            '• Dolt Health:    OK (0 orphan DBs · avg query 14ms · 3 stale mails archived)\n' +
            '• Spend Summary:  $1.84 total (Carbon 22% · Neon 64% · Hydrogen 14%)\n' +
            '• Human Gate:     Convoy rel-2026-12-14 ready for prod tag -> Reply /approve'
        },
        {
          name: 'Live Event Stream Trace',
          type: 'gc events --follow',
          preview:
            '18:00:01Z  order.triggered   order=daily-release-digest trigger=cron\n' +
            '18:00:03Z  bead.created      id=pa-w912 formula=mol-digest-generate\n' +
            '18:00:29Z  bead.closed       id=pa-w912 outcome=pass commit=none\n' +
            '18:00:30Z  extmsg.delivered  channel=ops-releases recipient=human'
        }
      ],
      reproducibleCommands:
        '# 1. Inspect existing scheduled & event-driven orders and validate config\n' +
        'gc order list\n' +
        'gc order show mol-dog-stale-db\n' +
        'gc order check\n\n' +
        '# 2. Test-fire your daily digest order & inspect live event stream\n' +
        'gc order run daily-release-digest\n' +
        'gc events --follow\n\n' +
        '# 3. Run Hydrogen Dog Dolt hygiene & check session/cost telemetry\n' +
        'gc dolt health --json\n' +
        'gc dolt cleanup\n' +
        'gc costs\n' +
        'gc analyze reliability\n\n' +
        '# 4. Bind external chat notifications for digests & human approval gates\n' +
        'gc extmsg bind --help\n' +
        'gc session nudge gastown.deacon "PATROL_CHECK: verify nightly orders"',
      keyLesson: 'Combine declarative `gc order` triggers (cron, cooldown, `bead.created`/`bead.closed`) with economical Hydrogen Dogs (`agy-hydrogen`) for 24/7 maintenance, and reserve `gc extmsg` + Carbon escalations for decisions that truly need a human.'
    },

    {
      id: 'gc-free-router-10-vendor-waterfall',
      category: 'Task Automation',
      secondaryCategories: ['Live Meta Build', 'Applications'],
      title: 'Companion PackV2: gc-free-router — Self-Healing 10-Vendor $0 Token Waterfall',
      tagline: 'How a zero-dependency PackV2 proxy on 127.0.0.1:4010/v1 unifies 10 free-tier LLM providers, enforces a 9,500-Neuron Cloudflare billing guard, separates AI Gateway headers, and fails over in <40ms at $0.00 spend.',
      difficulty: 'Production',
      duration: '22 min PackV2 build (continuous $0.00/day multi-agent operation)',
      agentsUsed: 'Mayor (Carbon) + gc freerouter (:4010/v1) + Ring A Polecats + Ring B Witness/Deacon/Dogs',
      tiersUsed: [
        'Carbon (Mayor Architecture & Refinery Merge Gate)',
        'Neon (gc-free-coding Ring A Across 10 $0 Vendors)',
        'Hydrogen (gc-free-patrol Ring B + gas-city-gw 1h Edge Cache)'
      ],
      formulasUsed: [
        'gc import add',
        'gc freerouter',
        'pack.toml',
        'mol-polecat-work'
      ],
      challenge: 'Pinning Gas City patrols or OSS Polecats to a single free API tier hits HTTP 429 RPM/TPD walls mid-convoy, passing a Cloudflare AI Gateway token in `Authorization` breaks upstream Groq/NVIDIA auth, and upgrading Cloudflare to Workers Paid ($5/mo) silently removes the 10k hard stop and bills `$0.011/1k Neurons` past 10,000.',
      outcome: 'Built and shipped the standalone companion PackV2 `https://github.com/behnker/gc-free-router` (`[pack] name = "freerouter"`, `schema = 2`). Its local OpenAI-compatible daemon (`gc freerouter serve --daemon` on `127.0.0.1:4010/v1`) exposes three capability rings (`gc-free-coding`, `gc-free-patrol`, `gc-free-private`), enforces a hard local **9,500-Neuron/day** cutoff, splits `cf-aig-authorization` from upstream `Authorization`, and fails over across 10 free-tier vendors (ending in keyless anonymous OVHcloud EU) at **$0.00 guaranteed spend**.',
      orchestrationFlow: [
        {
          step: '01 · Standalone PackV2 & CLI Surface',
          actor: 'gastown.mayor (Carbon) + gc lint',
          action: 'Packaged `gc-free-router` as a reusable Gas City PackV2 (`schema = 2`) exposing `gc freerouter serve`, `status`, `doctor --probe`, `models`, `add-key`, and `test`, installable in any city via `gc import add https://github.com/behnker/gc-free-router --name freerouter`.',
          artifact: 'pack.toml (name="freerouter") · 6 PackV2 CLI commands · 0 external npm deps'
        },
        {
          step: '02 · 1-Token Cloudflare gas-city-gw & 2-Header Split',
          actor: 'save-cloudflare-key + gas-city-gw',
          action: 'Configured 1 Custom Cloudflare API Token (`Workers Scripts: Edit`, `Workers AI: Edit`, `AI Gateway: Edit + Run`) to provision Authenticated AI Gateway `gas-city-gw` (1h edge prompt cache), keeping `cf-aig-authorization: Bearer <CF_TOKEN>` separate from `Authorization: Bearer <PROVIDER_KEY>`.',
          artifact: 'gas-city-gw 1h edge cache (0 Neurons on repeated patrols) · Zero 401 header collisions'
        },
        {
          step: '03 · 9,500-Neuron Watermark & $0 Policy Guards',
          actor: 'gc freerouter doctor --probe',
          action: 'Enforced strict `$0-only` pre-flight guards across all 10 vendors: 9,500 / 10,000 Neuron hard cap on Cloudflare, `concurrency=1` semaphore on Z.AI `glm-4.7-flash`, `:free` / `-free` allowlists on Kilo/OpenCode/TokenRouter, `x402` paid disabled on BlockRun, and `0600` `~/.config/kilo/.env` verification.',
          artifact: '9,500-Neuron pre-flight breaker · $0.00 overage guarantee across all 10 vendors'
        },
        {
          step: '04 · Capability Rings & Privacy Filtering',
          actor: '127.0.0.1:4010/v1 Waterfall Proxy',
          action: 'Exposed `gc-free-coding` (Ring A: Gemini 2.5 Flash 1M, NVIDIA, Groq, CF, Kilo `:free`...), `gc-free-patrol` (Ring B: CF + 1h cache, Groq 8B, Gemini Lite...), and `gc-free-private` (strictly 4 `private-safe` zero-training endpoints: CF, Groq, NVIDIA, keyless OVHcloud EU).',
          artifact: '3 Smart Virtual Models · Automatic <40ms Retry-After 429 cooldown failover'
        }
      ],
      resultsMetrics: [
        {
          label: 'Guaranteed API Spend',
          value: '$0.00',
          detail: '9,500-Neuron pre-flight cap, `x402=OFF`, and strict `:free` allowlists prevent paid spillover.'
        },
        {
          label: 'Unified Free Vendors',
          value: '10 Providers',
          detail: '4 `private-safe` + 6 `oss-only` upstreams ending in keyless OVHcloud EU sandbox.'
        },
        {
          label: '429 Failover Speed',
          value: '< 40 ms',
          detail: 'Automatic `Retry-After` cooldown hops seamlessly to the next healthy ring provider.'
        },
        {
          label: 'Patrol Cache Savings',
          value: '0 Neurons',
          detail: '`gas-city-gw` 1h edge cache serves identical 30s patrol prompts before hitting Workers AI.'
        }
      ],
      deliverablesShowcase: [
        {
          name: 'Live 10-Provider Waterfall Dashboard (`gc freerouter status`)',
          type: 'CLI Telemetry Output',
          preview:
            'gc-free-router v1.0 · Proxy: http://127.0.0.1:4010/v1 (ONLINE) · Gateway: gas-city-gw (1h cache)\n' +
            'Cloudflare Neurons: 3,420 / 9,500 HARD WATERMARK (10,000 Workers Paid cliff guarded · $0.00)\n' +
            '#  PROVIDER               PRIVACY       STATE          GUARDRAIL / QUOTA\n' +
            '1  Cloudflare Workers AI  private-safe  READY          3,420/9,500 Neurons (resets 00:00 UTC)\n' +
            '2  Groq                   private-safe  READY          Free dev RPM/TPD (Retry-After armed)\n' +
            '3  Google AI Studio       oss-only      READY          gemini-2.5-flash 1M ctx (OSS only)\n' +
            '4  NVIDIA NIM             private-safe  READY          ~40 RPM breaker (Qwen-Coder-32B)\n' +
            '5  Z.AI / Zhipu           oss-only      READY          glm-4.7-flash (concurrency=1 mutex)\n' +
            '6  Kilo AI                oss-only      READY          strict :free suffix allowlist\n' +
            '7  OpenCode               oss-only      STANDBY        Zen $0 catalog allowlist\n' +
            '8  TokenRouter            oss-only      STANDBY        -free models + $0 spend cap\n' +
            '9  BlockRun               oss-only      STANDBY        $0 open/flash tier (x402=DISABLED)\n' +
            '10 OVHcloud AI Endpoints  private-safe  KEYLESS READY  Anonymous "" EU sandbox (0-key fallback)'
        },
        {
          name: 'Cloudflare 2-Header Separation (`cf-aig-authorization` vs `Authorization`)',
          type: 'Authenticated AI Gateway Contract',
          preview:
            'POST https://gateway.ai.cloudflare.com/v1/<ACCOUNT_ID>/gas-city-gw/compat/chat/completions\n' +
            'cf-aig-authorization: Bearer <CF_API_TOKEN>     # Authenticates to gas-city-gw edge cache\n' +
            'Authorization:        Bearer <GROQ_API_KEY>     # Authenticates cleanly to upstream vendor\n' +
            'cf-aig-cache-ttl:     3600                      # 1h edge cache -> 0 tokens on repeated patrols'
        },
        {
          name: 'Hybrid Pack Wiring in `~/gas-city/city.toml`',
          type: 'Capability Ring Configuration',
          preview:
            '[providers.freerouter-coding]\n' +
            'command = "kilo"\n' +
            'args = ["run", "--auto", "-m", "freerouter/gc-free-coding"]\n\n' +
            '[providers.freerouter-patrol]\n' +
            'command = "kilo"\n' +
            'args = ["run", "--auto", "-m", "freerouter/gc-free-patrol"]\n\n' +
            '[[patches.agent]]\n' +
            'name = "bd.dog"\n' +
            'provider = "freerouter-patrol"   # Ring B: 0-token cache + 9,500-Neuron cap + Groq\n\n' +
            '[[patches.agent]]\n' +
            'dir = "Gas_City_Tutor"\n' +
            'name = "gastown.polecat"\n' +
            'provider = "freerouter-coding"   # Swap to freerouter-private for confidential code!'
        }
      ],
      reproducibleCommands:
        '# 1. Import standalone gc-free-router PackV2 into your Gas City\n' +
        'gc import add https://github.com/behnker/gc-free-router --name freerouter\n\n' +
        '# 2. Provision Authenticated AI Gateway (gas-city-gw) & add free vendor keys (0600 .env)\n' +
        'save-cloudflare-key\n' +
        'gc freerouter add-key groq\n' +
        'gc freerouter add-key gemini\n' +
        'gc freerouter add-key nvidia\n' +
        'gc freerouter add-key kilo\n\n' +
        '# 3. Audit $0-only policy, run mock-upstream failover tests & start :4010/v1 proxy\n' +
        'gc freerouter doctor --probe\n' +
        'gc freerouter models --ring coding --privacy private\n' +
        'gc freerouter test\n' +
        'gc freerouter serve --daemon\n' +
        'gc freerouter status',
      keyLesson: 'Never rely on a single free API endpoint or assume Cloudflare Workers Paid stops at 10k Neurons: run `gc-free-router` locally on `127.0.0.1:4010/v1` to enforce a 9,500-Neuron hard cutoff, split `cf-aig-authorization` from `Authorization`, filter private repos via `gc-free-private`, and fail over across 10 `$0` vendors down to keyless OVHcloud EU.'
    }    ,
    {
      id: 'free-tier-coding-video-showcase',
      category: 'Task Automation',
      secondaryCategories: ['Live Meta Build', 'Applications'],
      title: 'Free-Tier-Coding Showcase — 6 Broadcast 1080p Videos Built by $0 Polecats',
      tagline: 'Remotion 4 + Suno music + human-gated storyboards + -14 LUFS mastering + wrangler pages deploy → a <25 MiB public showcase, entirely on $0 FreeRouter Polecats.',
      difficulty: 'Intermediate',
      duration: '~45 min wall-clock for 6 videos (parallel Polecat fan-out)',
      agentsUsed: 'Mayor (Carbon) + 6 Parallel Pool Workers (freerouter-coding) + Dogs',
      tiersUsed: [
        'Carbon (Mayor + Script Gate)',
        'FreeRouter Ring A (freerouter-coding) for 1080p renders',
        'FreeRouter Ring B (freerouter-patrol) for health checks'
      ],
      formulasUsed: [
        'mol-idea-to-plan',
        'mol-polecat-work',
        'gc convoy',
        'node scripts/ensure-browser.mjs',
        'node scripts/script-review.mjs'
      ],
      challenge: 'Ship 6 broadcast-grade 1080p launch videos (product briefings, marketing launch films, animated/real-life character music videos at 124 BPM, beat-reactive abstract visualizers) without burning paid video-editor or ElevenLabs credits, while guaranteeing a human-approved script gate and <25 MiB public pages publishing.',
      outcome: 'Mayor (Carbon) decomposed the showcase into 6 rig beads (one per video) plus 1 mastering bead, wired `gc bd dep add` to the shared storyboard-review gate, and slung 3 parallel freerouter-coding Polecats per lane. Each lane authored the storyboard (`plans/storyboards.json`), passed the human review gate (`node scripts/script-review.mjs check → approve`), rendered with `npx remotion render` (5 theme templates × Suno 48 kHz true-stereo pairing), mastered with -14 LUFS EBU R128 loudness + +faststart, and reported sizes. A final publishing bead deployed everything to https://free-tier-coding-showcase.pages.dev via `wrangler pages deploy` — public HTML, videos, and music, all $0.',
      orchestrationFlow: [
        {
          step: '01 · Epic & Shared Gate',
          actor: 'gastown.mayor (Carbon / agy)',
          action: 'Created Epic `free-tier-coding`, decomposed the 6 videos into child beads, and filed the shared `plans/storyboards.json` bead as the dependency gate for every render.',
          artifact: 'Epic free-tier-coding · storyboards.json gate bead · gc bd dep add fan-out'
        },
        {
          step: '02 · Human-Gated Script Review',
          actor: 'Human Gate + ElevenLabs',
          action: 'Workers authored narration scripts and called `node scripts/script-review.mjs check`. Only after a human ran `approve` did ElevenLabs TTS synthesis start — agents never self-approved.',
          artifact: 'plans/storyboards.json · script-review.mjs approve log · TTS audio'
        },
        {
          step: '03 · 5-Theme × 4-Mode 1080p Render',
          actor: 'freerouter-coding Pools (10-Vendor $0 Waterfall)',
          action: '3 parallel Polecats rendered 1080p videos via `npx remotion render` with `@remotion/cli` using the `neon-launch`, `aurora-zen`, `steampunk-glass`, `executive-minimal`, `daylight-editorial` themes + Suno 48 kHz true-stereo prompts. Character music videos anchored at 124 BPM frame-locked choreography; abstract visualizers with Dial-Up / Dial-Down sliders.',
          artifact: '6 × 1080p MP4s · 5 theme templates · Suno music pairings'
        },
        {
          step: '04 · Master & Verify Size',
          actor: 'Mastering Polecat (freerouter-patrol)',
          action: 'Final pass at -14 LUFS EBU R128 loudness with +faststart, verifying every file stays under the 25 MiB Cloudflare Pages single-file limit.',
          artifact: '6 audio-mastered MP4s · -16.5 dB auto-ducking · +faststart'
        },
        {
          step: '05 · Publish to Cloudflare Pages',
          actor: 'Publishing Polecat + wrangler pages deploy',
          action: 'Packaged the videos and landing page and deployed to https://free-tier-coding-showcase.pages.dev, with the rig suspended afterward to stop patrol-token burn.',
          artifact: 'https://free-tier-coding-showcase.pages.dev · 6 videos live · $0 hosting'
        }
      ],
      resultsMetrics: [
        {
          label: 'Videos Shipped',
          value: '6 / 6',
          detail: 'Product briefings, marketing launch films, character music videos, beat-reactive visualizers — all 1080p, all $0.'
        },
        {
          label: 'Production Cost',
          value: '$0.00',
          detail: 'Every render, mastering step and host ran on free-tier infrastructure (freerouter-coding/patrol + Cloudflare Pages).'
        },
        {
          label: 'Script Gate Pass Rate',
          value: '100% Human-Approved',
          detail: 'Zero agent self-approvals — every narration script passed `script-review.mjs approve` before TTS synthesis.'
        },
        {
          label: 'Page Load Readiness',
          value: 'Instant',
          detail: '+faststart + <25 MiB single-file limit → browsers play every video immediately on https://free-tier-coding-showcase.pages.dev.'
        }
      ],
      deliverablesShowcase: [
        {
          name: '1080p Broadcast Video Showcase (100-Video Scale Mode)',
          type: 'Public Pages Site',
          preview:
            'https://free-tier-coding-showcase.pages.dev\n' +
            '├── videos/gas-city-tutor-promo.mp4        (steampunk-glass · 4.10 MiB)\n' +
            '├── videos/freerouter-explainer.mp4        (steampunk-glass · 5.49 MiB)\n' +
            '├── videos/nexite-ceo-gas-city-intro.mp4   (executive-minimal · Anat Shakedd CEO Briefing · 8.22 MiB)\n' +
            '├── videos/marketing-launch-dream-teams.mp4 (neon-launch · FreeRouter v2.2 Dream Teams · 5.73 MiB)\n' +
            '├── videos/character-music-video.mp4       (steampunk-glass · Animated + Live-Action 124 BPM · 10.99 MiB)\n' +
            '├── videos/relaxing-music-visualizer.mp4   (aurora-zen · Dial-Up/Down Beat-Reactive · 8.91 MiB)\n' +
            '└── index.html (100-Video Searchable Catalog + Live 60fps WebAudio Visualizer + Script Review Studio)'
        },
        {
          name: 'Human Gate + $0 Pipeline Artifact',
          type: 'Script Review & Provenance',
          preview:
            'plans/storyboards.json  →  script-review.mjs check\n' +
            '→ human approve  →  ElevenLabs TTS\n' +
            '→ remotion render (@remotion/cli)\n' +
            '→ ffmpeg -af loudnorm=I=-14  →  +faststart\n' +
            '→ wrangler pages deploy\n' +
            'All recorded in bead notes + Convoy ledger (gc convoy create "Free-Tier-Coding Showcase").'
        }
      ],
      reproducibleCommands:
        '# 1. Bootstrap rig: Node 22+ + FFmpeg + Remotion 4\n' +
        'node scripts/ensure-browser.mjs\n' +
        'npm install -D remotion @remotion/cli @remotion/media-utils\n\n' +
        '# 2. Author & gate the narration script (human approves before TTS)\n' +
        'node scripts/script-review.mjs check\n' +
        'node scripts/script-review.mjs approve plans/storyboards.json\n\n' +
        '# 3. Render (pick a theme + Suno prompt, e.g. neon-launch)\n' +
        'npx remotion render src/index.tsx out/neon-launch.mp4 --props=\'{"theme":"neon-launch"}\'\n\n' +
        '# 4. Master (-14 LUFS EBU R128 + +faststart) + verify <25 MiB\n' +
        'ffmpeg -i out/neon-launch.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v copy mastered.mp4\n' +
        'ffmpeg -i mastered.mp4 -movflags +faststart mastered-faststart.mp4\n\n' +
        '# 5. Publish under the 25 MiB Cloudflare Pages limit\n' +
        'bash scripts/publish-cloudflare-pages.sh\n' +
        '# → https://free-tier-coding-showcase.pages.dev\n' +
        '# Source repo: https://github.com/behnker/Free-Tier-Coding',
      keyLesson: 'The showcase is a code-as-video pipeline, not a video-edit job: `plans/storyboards.json` is the single human-facing gate, Remotion 4 renders React/JSX straight to 1080p, the -14 LUFS + +faststart master keeps files small and browser-instant, and wrangler pages deploy puts it online for $0 — never let agents self-approve scripts or skip the size check.'
    }
  ];


  function matchesCategory(study, cat) {
    if (!cat || cat === 'All') return true;
    if (study.category === cat) return true;
    if (Array.isArray(study.secondaryCategories) && study.secondaryCategories.indexOf(cat) !== -1) {
      return true;
    }
    return false;
  }

  function filterStudies(query, category) {
    let qArg = query;
    let catArg = category;

    // Support both filterStudies(query, category) and graceful single-arg or swapped calls
    if (arguments.length === 1 && typeof query === 'string' && CATEGORIES.indexOf(query) !== -1) {
      qArg = '';
      catArg = query;
    } else if (
      arguments.length >= 2 &&
      typeof query === 'string' &&
      CATEGORIES.indexOf(query) !== -1 &&
      (category == null || CATEGORIES.indexOf(category) === -1)
    ) {
      qArg = category;
      catArg = query;
    }

    const q = String(qArg == null ? '' : qArg).trim().toLowerCase();
    const cat = String(catArg == null || catArg === '' ? 'All' : catArg);

    return STUDIES.filter(function (study) {
      if (!matchesCategory(study, cat)) return false;
      if (!q) return true;

      const haystack = [
        study.id,
        study.category,
        (study.secondaryCategories || []).join(' '),
        study.title,
        study.tagline,
        study.difficulty,
        study.duration,
        study.agentsUsed,
        (study.tiersUsed || []).join(' '),
        (study.formulasUsed || []).join(' '),
        study.challenge,
        study.outcome || '',
        study.reproducibleCommands,
        study.keyLesson,
        (study.orchestrationFlow || []).map(function (s) {
          return s.step + ' ' + s.actor + ' ' + s.action + ' ' + s.artifact;
        }).join(' '),
        (study.resultsMetrics || []).map(function (m) {
          return m.label + ' ' + m.value + ' ' + m.detail;
        }).join(' '),
        (study.deliverablesShowcase || []).map(function (d) {
          return d.name + ' ' + d.type + ' ' + d.preview;
        }).join(' ')
      ].join(' ').toLowerCase();

      return haystack.indexOf(q) !== -1;
    });
  }

  function difficultyTagClass(difficulty) {
    if (difficulty === 'Starter') return 'tag-hydrogen';
    if (difficulty === 'Enterprise') return 'tag-carbon';
    return 'tag-amber';
  }

  function categoryTagClass(category) {
    if (category === 'Live Meta Build') return 'tag-carbon';
    if (category === 'Applications') return 'tag-neon';
    if (category === 'Features & Refactors') return 'tag-amber';
    if (category === 'Deep Research') return 'tag-hydrogen';
    if (category === 'Task Automation') return 'tag-neon';
    return 'tag-neon';
  }

  function tierTagClass(tierLabel) {
    const lower = String(tierLabel || '').toLowerCase();
    if (lower.indexOf('carbon') !== -1) return 'tag-carbon';
    if (lower.indexOf('hydrogen') !== -1) return 'tag-hydrogen';
    return 'tag-neon';
  }

  function mountCaseStudies(containerEl, appApi) {
    if (!containerEl) return;

    const utils = getUtils();
    const escapeHtml = utils.escapeHtml;
    const formatInlineCode = utils.formatInlineCode;

    let activeCategory = 'All';
    let searchQuery = '';
    let selectedId = STUDIES[0] ? STUDIES[0].id : '';
    let activeSubTab = 'overview';

    const SUB_TABS = [
      { id: 'overview', label: '1. Overview & Results Metrics' },
      { id: 'timeline', label: '2. City Execution Timeline' },
      { id: 'deliverables', label: '3. Shipped Deliverables & Preview' },
      { id: 'recipe', label: '4. Replicate This Build (gc Recipe)' },
      { id: 'all', label: 'Show All Sections' }
    ];

    function findEl(id) {
      if (containerEl && typeof containerEl.querySelector === 'function') {
        const inside = containerEl.querySelector('#' + id);
        if (inside) return inside;
      }
      if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
        return document.getElementById(id);
      }
      return null;
    }

    function buildCategoryPillsHtml() {
      return CATEGORIES.map(function (cat) {
        const count = STUDIES.filter(function (s) { return matchesCategory(s, cat); }).length;
        const isActive = activeCategory === cat;
        return (
          '<button class="pill-btn ' + (isActive ? 'active' : '') + '" data-cs-cat="' + escapeHtml(cat) + '" aria-pressed="' + (isActive ? 'true' : 'false') + '" type="button">' +
            escapeHtml(cat) + ' <span style="opacity:0.75;font-family:var(--mono);font-size:0.72rem;">(' + count + ')</span>' +
          '</button>'
        );
      }).join('');
    }

    function buildGalleryHtml(filtered) {
      if (filtered.length === 0) {
        return (
          '<div class="callout callout-info" style="grid-column:1/-1;">' +
            '<strong>No case studies matched "' + escapeHtml(searchQuery) + '"</strong> in category <code>' + escapeHtml(activeCategory) + '</code>. ' +
            'Try searching for <code>mol-idea-to-plan</code>, <code>converge</code>, <code>p99</code>, <code>refinery</code>, <code>order</code>, <code>extmsg</code>, or <code>flock</code>.' +
            '<div style="margin-top:10px;"><button class="btn btn-sm btn-primary" id="cs-clear-filters" data-cs-clear="true" type="button">Reset Filters</button></div>' +
          '</div>'
        );
      }

      return filtered.map(function (study, idx) {
        const isSelected = study.id === selectedId;
        const secondaryTags = (study.secondaryCategories || []).map(function (sc) {
          return '<span class="tag ' + categoryTagClass(sc) + '">' + escapeHtml(sc) + '</span>';
        }).join('');

        const headlinePills = (study.resultsMetrics || []).slice(0, 3).map(function (m) {
          return (
            '<span class="metric-pill" style="padding:3px 8px;font-size:0.71rem;">' +
              '<strong style="color:var(--neon);">' + escapeHtml(m.value) + '</strong> ' + escapeHtml(m.label) +
            '</span>'
          );
        }).join('');

        const tierBadges = (study.tiersUsed || []).map(function (t) {
          const shortTier = t.split('(')[0].trim();
          return '<span class="tag ' + tierTagClass(t) + '">' + escapeHtml(shortTier) + '</span>';
        }).join('');

        return (
          '<button class="mini-card clickable ' + (isSelected ? 'selected' : '') + '" data-study-id="' + escapeHtml(study.id) + '" aria-pressed="' + (isSelected ? 'true' : 'false') + '" type="button" style="text-align:left;color:var(--text-0);width:100%;display:flex;flex-direction:column;justify-content:space-between;gap:10px;padding:15px;">' +
            '<div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">' +
                '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">' +
                  '<span class="tag ' + categoryTagClass(study.category) + '">' + escapeHtml(study.category) + '</span>' +
                  secondaryTags +
                '</div>' +
                '<span class="tag ' + difficultyTagClass(study.difficulty) + '">' + escapeHtml(study.difficulty) + '</span>' +
              '</div>' +
              '<div class="lesson-kicker" style="margin-bottom:4px;">Case Study ' + String(idx + 1).padStart(2, '0') + ' · ' + escapeHtml(study.duration) + '</div>' +
              '<h3 style="margin:0 0 6px;font-size:0.99rem;line-height:1.35;color:var(--text-0);">' + escapeHtml(study.title) + '</h3>' +
              '<p style="margin:0 0 10px;font-size:0.82rem;color:var(--text-2);line-height:1.45;">' + escapeHtml(study.tagline) + '</p>' +
            '</div>' +
            '<div>' +
              '<div class="tag-row" style="margin:0 0 8px;">' + tierBadges + '</div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;">' + headlinePills + '</div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;padding-top:8px;border-top:1px solid var(--border);font-size:0.75rem;font-family:var(--mono);color:' + (isSelected ? 'var(--neon)' : 'var(--text-2)') + ';">' +
                '<span>' + (isSelected ? '● Inspecting Below' : 'Click to Inspect Blueprint') + '</span>' +
                '<span>→</span>' +
              '</div>' +
            '</div>' +
          '</button>'
        );
      }).join('');
    }

    function buildInspectorHtml(filtered) {
      if (filtered.length === 0) {
        return '';
      }

      let currentIdx = filtered.findIndex(function (s) { return s.id === selectedId; });
      if (currentIdx < 0) {
        currentIdx = 0;
        selectedId = filtered[0].id;
      }
      const study = filtered[currentIdx];
      const safeRecipe = escapeHtml(study.reproducibleCommands);

      const showOverview = activeSubTab === 'overview' || activeSubTab === 'all';
      const showTimeline = activeSubTab === 'timeline' || activeSubTab === 'all';
      const showDeliverables = activeSubTab === 'deliverables' || activeSubTab === 'all';
      const showRecipe = activeSubTab === 'recipe' || activeSubTab === 'all';

      const subTabsHtml = SUB_TABS.map(function (tab) {
        const isAct = activeSubTab === tab.id;
        return (
          '<button class="pill-btn ' + (isAct ? 'active' : '') + '" data-cs-subtab="' + escapeHtml(tab.id) + '" aria-pressed="' + (isAct ? 'true' : 'false') + '" type="button">' +
            escapeHtml(tab.label) +
          '</button>'
        );
      }).join('');

      const metricsHtml = (study.resultsMetrics || []).map(function (m, idx) {
        const accents = ['var(--neon)', 'var(--hydrogen)', 'var(--carbon)', 'var(--amber)'];
        const accent = accents[idx % accents.length];
        return (
          '<div class="mini-card" style="border-top:3px solid ' + accent + ';background:var(--bg-0);">' +
            '<div style="font-family:var(--mono);font-size:0.71rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-2);margin-bottom:4px;">' + escapeHtml(m.label) + '</div>' +
            '<div style="font-family:var(--mono);font-size:1.45rem;font-weight:800;color:' + accent + ';line-height:1.2;margin-bottom:6px;">' + escapeHtml(m.value) + '</div>' +
            '<p style="margin:0;font-size:0.8rem;color:var(--text-1);">' + formatInlineCode(m.detail) + '</p>' +
          '</div>'
        );
      }).join('');

      const timelineHtml = (study.orchestrationFlow || []).map(function (step) {
        return (
          '<div class="pipeline-step" style="display:flex;flex-direction:column;justify-content:space-between;gap:8px;">' +
            '<div>' +
              '<div class="step-num">' + escapeHtml(step.step) + '</div>' +
              '<div class="tag-row" style="margin:0 0 8px;">' +
                '<span class="tag tag-carbon">' + escapeHtml(step.actor) + '</span>' +
              '</div>' +
              '<p style="color:var(--text-1);font-size:0.82rem;line-height:1.5;">' + formatInlineCode(step.action) + '</p>' +
            '</div>' +
            '<div style="padding-top:8px;border-top:1px dashed var(--border);font-family:var(--mono);font-size:0.73rem;color:var(--hydrogen);">' +
              'Artifact: ' + formatInlineCode(step.artifact) +
            '</div>' +
          '</div>'
        );
      }).join('');

      const deliverablesHtml = (study.deliverablesShowcase || []).map(function (item) {
        const safePreview = escapeHtml(item.preview);
        return (
          '<div class="interactive-box" style="margin:0 0 12px;">' +
            '<div class="interactive-title" style="margin-bottom:8px;">' +
              '<span>' + escapeHtml(item.name) + '</span>' +
              '<div style="display:flex;gap:6px;align-items:center;">' +
                '<span class="tag tag-neon">' + escapeHtml(item.type) + '</span>' +
                '<button class="btn btn-sm copy-btn" data-copy-text="' + safePreview + '" type="button">Copy Preview</button>' +
              '</div>' +
            '</div>' +
            '<pre><code>' + safePreview + '</code></pre>' +
          '</div>'
        );
      }).join('');

      return (
        '<article class="card" data-inspector-study="' + escapeHtml(study.id) + '" style="margin-top:18px;border-color:var(--border-strong);">' +
          '<div class="lesson-header">' +
            '<div style="flex:1;min-width:260px;">' +
              '<div class="lesson-kicker">' +
                'Case Study Deep-Dive · ' + escapeHtml(study.category) +
                (study.secondaryCategories && study.secondaryCategories.length > 0 ? ' / ' + escapeHtml(study.secondaryCategories.join(' / ')) : '') +
              '</div>' +
              '<h2 style="margin:0 0 6px;font-size:1.34rem;">' + escapeHtml(study.title) + '</h2>' +
              '<p style="margin:0 0 10px;font-size:0.9rem;color:var(--text-2);">' + escapeHtml(study.tagline) + '</p>' +
              '<div class="tag-row">' +
                '<span class="tag ' + difficultyTagClass(study.difficulty) + '">' + escapeHtml(study.difficulty) + '</span>' +
                '<span class="tag tag-neon">Duration: ' + escapeHtml(study.duration) + '</span>' +
                '<span class="tag">Topology: ' + escapeHtml(study.agentsUsed) + '</span>' +
              '</div>' +
              '<div class="tag-row" style="margin-top:6px;">' +
                (study.tiersUsed || []).map(function (t) {
                  return '<span class="tag ' + tierTagClass(t) + '">' + escapeHtml(t) + '</span>';
                }).join('') +
                (study.formulasUsed || []).map(function (f) {
                  return '<span class="tag tag-amber">' + escapeHtml(f) + '</span>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
              '<button class="btn btn-sm" id="cs-prev-study" data-cs-nav="prev" type="button" ' + (filtered.length <= 1 ? 'disabled' : '') + '>← Prev Study</button>' +
              '<button class="btn btn-sm" id="cs-next-study" data-cs-nav="next" type="button" ' + (filtered.length <= 1 ? 'disabled' : '') + '>Next Study →</button>' +
            '</div>' +
          '</div>' +

          '<div class="pill-group" id="cs-subtabs" role="tablist" aria-label="Case Study Inspector Sections" style="margin-bottom:16px;">' +
            subTabsHtml +
          '</div>' +

          '<div id="cs-inspector-panels">' +
            '<!-- PANEL 1: OVERVIEW & RESULTS METRICS -->' +
            '<section data-cs-panel="overview" style="display:' + (showOverview ? 'block' : 'none') + ';margin-bottom:16px;">' +
              '<div class="lesson-kicker" style="margin-bottom:8px;">Measured Outcomes &amp; Headline Results</div>' +
              '<div class="grid-4" style="margin-bottom:16px;">' + metricsHtml + '</div>' +
              '<div class="do-dont-grid">' +
                '<div class="dont-box">' +
                  '<div class="dont-label">⚠ THE CHALLENGE — Why Single-Agent Chat Struggled</div>' +
                  '<p style="margin:0;font-size:0.86rem;color:var(--text-1);line-height:1.55;">' + formatInlineCode(study.challenge) + '</p>' +
                '</div>' +
                '<div class="do-box">' +
                  '<div class="do-label">✓ THE GAS CITY OUTCOME — Orchestrated Execution</div>' +
                  '<p style="margin:0;font-size:0.86rem;color:var(--text-1);line-height:1.55;">' + formatInlineCode(study.outcome || '') + '</p>' +
                '</div>' +
              '</div>' +
              '<div class="callout callout-info" style="margin-top:14px;">' +
                '<strong>#1 Newcomer Takeaway:</strong> ' + formatInlineCode(study.keyLesson) +
              '</div>' +
            '</section>' +

            '<!-- PANEL 2: STEP-BY-STEP CITY EXECUTION TIMELINE -->' +
            '<section data-cs-panel="timeline" style="display:' + (showTimeline ? 'block' : 'none') + ';margin-bottom:16px;">' +
              '<div class="lesson-kicker" style="margin-bottom:8px;">Step-by-Step City Execution Timeline (Actors, Formulas &amp; Artifacts)</div>' +
              '<div class="pipeline-flow">' + timelineHtml + '</div>' +
            '</section>' +

            '<!-- PANEL 3: SHIPPED DELIVERABLES & OUTPUT PREVIEW -->' +
            '<section data-cs-panel="deliverables" style="display:' + (showDeliverables ? 'block' : 'none') + ';margin-bottom:16px;">' +
              '<div class="lesson-kicker" style="margin-bottom:8px;">Shipped Deliverables &amp; Concrete Output Showcase</div>' +
              deliverablesHtml +
            '</section>' +

            '<!-- PANEL 4: REPLICATE THIS BUILD (gc RECIPE) -->' +
            '<section data-cs-panel="recipe" style="display:' + (showRecipe ? 'block' : 'none') + ';margin-bottom:16px;">' +
              '<div class="interactive-box" style="margin:0;">' +
                '<div class="interactive-title">' +
                  '<span>Replicate This Build — Annotated <code>gc</code> Command Recipe</span>' +
                  '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                    '<button class="btn btn-primary btn-sm copy-btn" data-copy-text="' + safeRecipe + '" type="button">Copy gc Recipe</button>' +
                    '<button class="btn btn-carbon btn-sm" data-cs-try-terminal="true" type="button">Try Similar Commands in Terminal Sandbox</button>' +
                  '</div>' +
                '</div>' +
                '<p style="margin:0 0 10px;font-size:0.84rem;color:var(--text-2);">Copy this production recipe verbatim and swap in your own rig name, or jump straight into the safe Terminal Sandbox to practice the core <code>gc</code> primitives.</p>' +
                '<pre><code>' + safeRecipe + '</code></pre>' +
              '</div>' +
            '</section>' +
          '</div>' +

          '<div class="lesson-footer">' +
            '<div style="font-size:0.81rem;color:var(--text-2);">' +
              'Showing study <strong>' + (currentIdx + 1) + ' of ' + filtered.length + '</strong> · Formulated with ' +
              (study.formulasUsed || []).map(function (f) { return '<code>' + escapeHtml(f) + '</code>'; }).join(' ') +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button class="btn btn-sm copy-btn" data-copy-text="' + safeRecipe + '" type="button">Copy gc Recipe</button>' +
              '<button class="btn btn-primary btn-sm" id="cs-try-terminal" data-cs-try-terminal="true" type="button">Try Similar Commands in Terminal Sandbox →</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }

    function bindCategoryEvents(root) {
      if (!root || typeof root.querySelectorAll !== 'function') return;
      root.querySelectorAll('[data-cs-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeCategory = btn.getAttribute('data-cs-cat') || 'All';
          updateDynamicRegions();
        });
      });
    }

    function bindGalleryEvents(root) {
      if (!root || typeof root.querySelectorAll !== 'function') return;
      root.querySelectorAll('[data-study-id]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const nextId = btn.getAttribute('data-study-id');
          if (!nextId) return;
          selectedId = nextId;
          updateDynamicRegions();
        });
      });
      root.querySelectorAll('[data-cs-clear]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          searchQuery = '';
          activeCategory = 'All';
          const inputEl = findEl('cs-search');
          if (inputEl) inputEl.value = '';
          updateDynamicRegions();
        });
      });
    }

    function bindInspectorEvents(root, filtered) {
      if (!root || typeof root.querySelectorAll !== 'function') return;

      root.querySelectorAll('[data-cs-subtab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const nextTab = btn.getAttribute('data-cs-subtab');
          if (!nextTab) return;
          activeSubTab = nextTab;
          updateInspectorOnly(filtered);
        });
      });

      root.querySelectorAll('[data-cs-nav]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (!filtered || filtered.length <= 1) return;
          const dir = btn.getAttribute('data-cs-nav');
          const idx = filtered.findIndex(function (s) { return s.id === selectedId; });
          const safeIdx = idx < 0 ? 0 : idx;
          const nextIdx = dir === 'prev'
            ? (safeIdx - 1 + filtered.length) % filtered.length
            : (safeIdx + 1) % filtered.length;
          selectedId = filtered[nextIdx].id;
          updateDynamicRegions();
        });
      });

      root.querySelectorAll('[data-cs-try-terminal]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (appApi && typeof appApi.navigateToTab === 'function') {
            appApi.navigateToTab('terminal');
          }
        });
      });
    }

    function enhanceInspectorJargon(targetEl) {
      if (window.GCT && window.GCT.GLOSSARY && typeof window.GCT.GLOSSARY.enhanceContainer === 'function') {
        window.GCT.GLOSSARY.enhanceContainer(targetEl);
      }
    }

    function annotateInspectorHtml(rawHtml) {
      if (window.GCT && window.GCT.GLOSSARY && typeof window.GCT.GLOSSARY.annotateProseHtml === 'function') {
        return window.GCT.GLOSSARY.annotateProseHtml(rawHtml);
      }
      return rawHtml;
    }

    function updateInspectorOnly(filtered) {
      const list = filtered || filterStudies(searchQuery, activeCategory);
      const inspectorEl = findEl('cs-inspector');
      if (inspectorEl) {
        inspectorEl.innerHTML = annotateInspectorHtml(buildInspectorHtml(list));
        enhanceInspectorJargon(inspectorEl);
        bindInspectorEvents(inspectorEl, list);
      }
    }

    function updateDynamicRegions() {
      const filtered = filterStudies(searchQuery, activeCategory);
      if (filtered.length > 0 && !filtered.some(function (s) { return s.id === selectedId; })) {
        selectedId = filtered[0].id;
      }

      const countEl = findEl('cs-count-label');
      if (countEl) {
        countEl.textContent = 'Showing ' + filtered.length + ' of ' + STUDIES.length + ' case studies';
      }

      const catsEl = findEl('cs-categories');
      if (catsEl) {
        catsEl.innerHTML = buildCategoryPillsHtml();
        bindCategoryEvents(catsEl);
      }

      const galleryEl = findEl('cs-gallery');
      if (galleryEl) {
        galleryEl.innerHTML = buildGalleryHtml(filtered);
        bindGalleryEvents(galleryEl);
      }

      updateInspectorOnly(filtered);
    }

    // Initial full render directly into containerEl so both browsers and minimal DOM test harnesses see full content
    const initialFiltered = filterStudies(searchQuery, activeCategory);
    containerEl.innerHTML =
      '<div class="card" style="margin-bottom:16px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:10px;">' +
          '<div>' +
            '<div class="lesson-kicker">Case Studies &amp; Results Showcase</div>' +
            '<h2 style="margin:0 0 4px;font-size:1.34rem;">What Builders Ship with Gas City (<code>gc</code>)</h2>' +
            '<p style="margin:0;color:var(--text-2);font-size:0.89rem;">Explore 8 concrete production architectures, measured outcomes, shipped deliverables, and copy-ready orchestration recipes.</p>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
            '<span class="metric-pill"><span class="dot dot-hydrogen"></span>8 Real-World Builds · 5 Domains · Copyable Orchestration Recipes</span>' +
            '<span class="metric-pill" id="cs-count-label">Showing ' + initialFiltered.length + ' of ' + STUDIES.length + ' case studies</span>' +
          '</div>' +
        '</div>' +
        '<div class="search-row" style="margin-top:12px;">' +
          '<label class="sr-only" for="cs-search">Search Gas City case studies</label>' +
          '<input class="input search-input" id="cs-search" type="search" placeholder="Search case studies by domain, formula, metric, or tool (e.g. mol-idea-to-plan, converge, p99, refinery, order, agy-gc)..." />' +
        '</div>' +
        '<div class="pill-group" id="cs-categories" role="group" aria-label="Filter Case Study Categories" style="margin-bottom:0;">' +
          buildCategoryPillsHtml() +
        '</div>' +
      '</div>' +
      '<div class="grid-3" id="cs-gallery" aria-label="Case Study Gallery">' +
        buildGalleryHtml(initialFiltered) +
      '</div>' +
      '<div id="cs-inspector">' +
        annotateInspectorHtml(buildInspectorHtml(initialFiltered)) +
      '</div>';

    enhanceInspectorJargon(findEl('cs-inspector') || containerEl);

    const searchInput = findEl('cs-search');
    if (searchInput) {
      searchInput.addEventListener('input', function (e) {
        searchQuery = (e && e.target && typeof e.target.value === 'string') ? e.target.value : '';
        updateDynamicRegions();
      });
    }

    // Bind events on child regions (real DOM) or containerEl fallback (minimal mock DOM)
    const catsEl = findEl('cs-categories');
    const galleryEl = findEl('cs-gallery');
    const inspectorEl = findEl('cs-inspector');

    if (catsEl && catsEl.innerHTML) {
      bindCategoryEvents(catsEl);
    } else {
      bindCategoryEvents(containerEl);
    }

    if (galleryEl && galleryEl.innerHTML) {
      bindGalleryEvents(galleryEl);
    } else {
      bindGalleryEvents(containerEl);
    }

    if (inspectorEl && inspectorEl.innerHTML) {
      bindInspectorEvents(inspectorEl, initialFiltered);
    } else {
      bindInspectorEvents(containerEl, initialFiltered);
    }
  }

  window.GCT.CASE_STUDIES = {
    CATEGORIES: CATEGORIES,
    STUDIES: STUDIES,
    filterStudies: filterStudies,
    mountCaseStudies: mountCaseStudies
  };
})();
