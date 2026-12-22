(function () {
  'use strict';

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.GCT = root.GCT || {};

  function escapeHtml(str) {
    const u = root.GCT && root.GCT.utils;
    if (u && typeof u.escapeHtml === 'function') return u.escapeHtml(str);
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ==========================================================================
   * 40 PLAIN-ENGLISH JARGON & GLOSSARY ENTRIES
   * Covers Gas City, Beads, FreeRouter, Registry, WSL2 & AI Safety Terms
   * ========================================================================== */
  const TERMS = [
    {
      term: 'Mayor',
      aliases: ['Mayors'],
      category: 'Roles & Agents',
      plain: 'Your main AI coordinator who plans projects, files task Beads, and dispatches helpers so you never have to juggle ten separate chat windows.',
      analogy: 'Like a master architect at a brass drafting desk who listens to what you want built and assigns each job to the right craftsperson.',
      cli: 'gc session attach gastown.mayor'
    },
    {
      term: 'Polecat',
      aliases: ['Polecats'],
      category: 'Roles & Agents',
      plain: 'A nimble AI worker that wakes up for one specific task, writes and tests code in its own isolated workspace, and exits cleanly when finished.',
      analogy: 'Like a skilled artisan stepping into a private glass side-bay for one ticket so your main workshop floor never gets cluttered.',
      cli: 'gc sling my-app/gastown.polecat <bead-id> --on mol-polecat-work'
    },
    {
      term: 'Witness',
      aliases: ['Witnesses'],
      category: 'Roles & Agents',
      plain: 'A per-project supervisor that watches active Polecat workers, checks their heartbeat pulses, and rescues tasks if a worker stalls or crashes.',
      analogy: 'Like a friendly floor foreman walking the workshop bay to make sure nobody is stuck waiting on a broken tool.',
      cli: 'gc session list --rig my-app'
    },
    {
      term: 'Refinery',
      aliases: ['Refineries'],
      category: 'Roles & Agents',
      plain: 'The quality-control merge gatekeeper for a project that rebases finished feature branches one by one, re-runs tests, and lands clean code onto main.',
      analogy: 'Like an air-traffic controller lining up incoming planes onto one runway so two helpers never collide on the same file.',
      cli: 'gc session nudge my-app/gastown.refinery "MERGE_READY"'
    },
    {
      term: 'Deacon',
      aliases: ['Deacons'],
      category: 'Roles & Agents',
      plain: 'The city-wide infrastructure patroller that checks database health, spots orphaned sessions across all projects, and dispatches maintenance Dogs.',
      analogy: 'Like the town night-watchman checking that the steam boilers and water pressure stay green across every building.',
      cli: 'gc status'
    },
    {
      term: 'Dog',
      aliases: ['Dogs'],
      category: 'Roles & Agents',
      plain: 'A fast, lightweight maintenance helper dispatched to sweep old temporary notes, clean up stale test databases, and run quick hygiene chores.',
      analogy: 'Like a loyal workshop terrier that trots out after a busy shift to sweep brass shavings off the floor for pennies.',
      cli: 'gc order list'
    },
    {
      term: 'Specialist Hat',
      aliases: ['Specialist Hats'],
      category: 'Roles & Agents',
      plain: 'A focused domain playbook (such as Principal Security Engineer or Frontend Engineer from blackrim-personas) that a Polecat equips for a single task.',
      analogy: 'Like a generalist builder putting on a certified electrician hard-hat and checklist before touching the wiring panel.',
      cli: 'personas match --from-bead <bead-id>'
    },
    {
      term: 'Rig',
      aliases: ['Rigs'],
      category: 'Work & Workflows',
      plain: 'One software project folder (Git repository) connected to your Gas City, complete with its own task ledger and dormant/active power switch.',
      analogy: 'Like an individual workshop bay in your town — when you are not building in it, you park it so it burns zero electricity.',
      cli: 'gc rig add ~/projects/my-app && gc rig resume my-app'
    },
    {
      term: 'Bead',
      aliases: ['Beads'],
      category: 'Work & Workflows',
      plain: 'A single permanent to-do card (task, feature, bug, or epic) stored in your project database so progress survives crashes and laptop restarts.',
      analogy: 'Like a numbered brass order ticket clipped to a kitchen rail — even if chefs change shifts, the order and its notes are never lost.',
      cli: 'gc bd create --rig my-app --type task --title "Add dark-mode toggle"'
    },
    {
      term: 'Wisp',
      aliases: ['Wisps'],
      category: 'Work & Workflows',
      plain: 'A short-lived operational note created automatically for 30-second health patrols or workflow sub-steps, then swept away once closed.',
      analogy: 'Like puffs of white steam from a locomotive — helpful proof the engine is moving, then vented away so they do not fill the cab.',
      cli: 'gc maintenance dolt-gc'
    },
    {
      term: 'Sling',
      aliases: ['Slung', 'Slinging'],
      category: 'Work & Workflows',
      plain: 'The command that dispatches a Bead onto a worker pool and attaches a step-by-step Formula so an available helper wakes up and starts immediately.',
      analogy: 'Like pulling the brass dispatch lever that sends a glowing task capsule down the pneumatic tube to the next free worker.',
      cli: 'gc sling my-app/agy-neon <bead-id> --on mol-do-work'
    },
    {
      term: 'Convoy',
      aliases: ['Convoys'],
      category: 'Work & Workflows',
      plain: 'A tracked batch of related Beads travelling together toward one feature or application release so you can watch overall completion in one place.',
      analogy: 'Like a numbered fleet of delivery trucks carrying all the parts for one house build, with a single progress bar on the dispatch board.',
      cli: 'gc convoy create "Launch v3 UI" <id1> <id2> && gc convoy status <convoy-id>'
    },
    {
      term: 'Formula',
      aliases: ['Formulas'],
      category: 'Work & Workflows',
      plain: 'A reusable recipe file defining the exact steps an AI worker must follow (such as direct commit, isolated branch review, or read-only research).',
      analogy: 'Like a laminated aviation checklist ensuring every pilot verifies instruments, executes the flight plan, and logs landing data the same way.',
      cli: 'gc formula list'
    },
    {
      term: 'Molecule',
      aliases: ['Molecules'],
      category: 'Work & Workflows',
      plain: 'A live, running instance of a Formula poured onto a specific Bead, tracking which step is finished and which step runs next.',
      analogy: 'If a Formula is a blank cake recipe card, a Molecule is the active checklist on your counter with "Preheat" and "Mix" checked off.',
      cli: 'gc bd mol progress <molecule-id>'
    },
    {
      term: 'Hook',
      aliases: ['GUPP', 'Propulsion Principle'],
      category: 'Work & Workflows',
      plain: 'The startup handshake where a newly woken worker claims its assigned task from the queue and begins executing immediately without waiting for human babysitting.',
      analogy: 'Like an automatic latch on a brass conveyor belt that hands the next parcel straight into an open worker\'s hands.',
      cli: 'gc hook --claim --drain-ack --json'
    },
    {
      term: 'Human Gate',
      aliases: ['Human Gates', 'Needs human'],
      category: 'Work & Workflows',
      plain: 'A planned pause point in a workflow where an AI agent asks you a clear decision question and waits for your approval before coding continues.',
      analogy: 'Like a contractor laying out two paint samples and waiting for your signature before painting the whole living room.',
      cli: 'bd-desk start --open   # Or inspect pending gates in gc dashboard'
    },
    {
      term: 'Build Factory',
      aliases: ['Build Factories'],
      category: 'Work & Workflows',
      plain: 'An importable end-to-end software delivery pipeline (like BMAD, gstack, Compound Engineering, or Superpowers) that automates requirements, review panels, coding, and QA.',
      analogy: 'Like snapping a complete pre-engineered assembly line into your workshop instead of bolting every station together by hand.',
      cli: 'gc pack registry search "build factory"'
    },
    {
      term: 'Convergence Loop',
      aliases: ['Convergence Loops'],
      category: 'Work & Workflows',
      plain: 'A bounded repeat-until-green loop that runs a Formula and checks an objective test script up to N times until the gate passes.',
      analogy: 'Like a thermostat cycling a heater and checking the thermometer until the room hits 70°F, with a safety shutoff timer.',
      cli: 'gc converge create --formula mol-do-work --gate condition --gate-condition ./smoke-test.sh --max-iterations 5'
    },
    {
      term: 'Dolt',
      aliases: ['DoltHub'],
      category: 'Engine & Storage',
      plain: 'The Git-style SQL database engine (running locally on port 3307) that stores all your Gas City Beads, dependencies, and outcomes with version history.',
      analogy: 'Like a fireproof bank ledger that combines spreadsheet tables with Git\'s ability to branch, diff, and time-travel.',
      cli: 'gc dolt status && gc dolt health'
    },
    {
      term: 'Worktree',
      aliases: ['Worktrees'],
      category: 'Engine & Storage',
      plain: 'A separate linked folder checkout of your Git repository so multiple Polecat workers can edit code in parallel without overwriting each other\'s files.',
      analogy: 'Like printing four clean tracing-paper overlays of the same blueprint so four drafters can draw simultaneously.',
      cli: 'gc worktree list'
    },
    {
      term: 'Reconciler',
      aliases: ['scale_check'],
      category: 'Engine & Storage',
      plain: 'Gas City\'s background governor loop that counts waiting tasks and automatically spawns or drains worker sessions to match demand.',
      analogy: 'Like the centrifugal brass governor on a steam engine that opens the throttle under load and eases back to idle on flat track.',
      cli: 'gc trace show'
    },
    {
      term: 'Capability Ledger',
      aliases: ['ADR-0009'],
      category: 'Engine & Storage',
      plain: 'The permanent record of shipped outcomes, Git commit SHAs, and test verification commands stamped onto closed Beads.',
      analogy: 'Like a notarized building inspection log proving not just that a worker showed up, but which beam was bolted and load-tested.',
      cli: 'gc bd show <bead-id>'
    },
    {
      term: 'PackV2',
      aliases: ['Pack', 'Packs'],
      category: 'Engine & Storage',
      plain: 'Gas City\'s plug-in format (`pack.toml` with `schema = 2`) bundling reusable CLI commands, roles, formulas, health checks, and skills into one Git import.',
      analogy: 'Like a standardized brass expansion cartridge that clicks into any Gas City to add new superpowers in one command.',
      cli: 'gc import add https://github.com/behnker/Gas_City_Tutor --name tutor'
    },
    {
      term: 'Registry',
      aliases: ['Pack Registry'],
      category: 'Engine & Storage',
      plain: 'The official catalog at registry.gascity.com where you can search, inspect, and install maintained and community Gas City packs.',
      analogy: 'Like an inspected app store for your software town where every cartridge is version-pinned and SHA-256 verified.',
      cli: 'gc pack registry search ""'
    },
    {
      term: 'The Reef',
      aliases: ['/reef', 'Reading Room'],
      category: 'OS, Security & Ecosystem',
      plain: 'Gas City\'s built-in visual browser dashboard (`:8372` Reading Room and `:8372/reef` living aquarium) where Rigs appear as coral reefs, active sessions swim as fish, and Beads float as morsels.',
      analogy: 'Like a calm glass aquarium window into your engine room — if a fish floats to the waterline, you know immediately an agent wants human help.',
      cli: 'gc dashboard --no-open   # Visit http://127.0.0.1:8372/reef'
    },
    {
      term: 'Cairn',
      aliases: ['cairn-pack'],
      category: 'OS, Security & Ecosystem',
      plain: 'An Obsidian-compatible Markdown memory pack (`Wldc4rd/cairn-pack`) that lets humans and agents co-edit durable project notes and monitor context-window fullness.',
      analogy: 'Like a shared trailhead notebook of stacked stone markers where you can edit a plain note in Obsidian to steer future workers.',
      cli: 'gc import add https://github.com/Wldc4rd/cairn-pack --name cairn'
    },
    {
      term: 'Wasteland',
      aliases: ['wl'],
      category: 'OS, Security & Ecosystem',
      plain: 'Gas City\'s multi-city federation protocol (`gastownhall/wasteland`) where independent cities share a DoltHub Wanted Board, claim bounties, and build verifiable reputation.',
      analogy: 'Like a frontier guild hall board connecting neighboring towns so craftspeople can claim cross-town jobs and earn signed stamps.',
      cli: 'wl serve   # Opens local federation browser UI on http://localhost:8999'
    },
    {
      term: 'WSL',
      aliases: ['WSL2'],
      category: 'OS, Security & Ecosystem',
      plain: 'Windows Subsystem for Linux — Microsoft\'s built-in feature on Windows 10 and 11 that runs a real, high-speed Ubuntu Linux workspace right inside Windows.',
      analogy: 'Like having a native Linux engine room downstairs inside your Windows house so developer tools run at full speed without dual-booting.',
      cli: 'wsl --status   # Or install in PowerShell: wsl --install -d Ubuntu-24.04'
    },
    {
      term: 'Ubuntu',
      aliases: ['Ubuntu 24.04'],
      category: 'OS, Security & Ecosystem',
      plain: 'The friendly, widely supported Linux operating system distribution used inside WSL2 and cloud servers to run Gas City, Git, Dolt, and tmux cleanly.',
      analogy: 'Like the standard metric workbench specification that nearly every open-source engineering tool is built and tested on first.',
      cli: 'lsb_release -a && df -T ~'
    },
    {
      term: 'tmux',
      aliases: [],
      category: 'OS, Security & Ecosystem',
      plain: 'A terminal multiplexer that keeps Gas City\'s Mayor and worker sessions running safely in background panes even if you close your terminal window.',
      analogy: 'Like a multi-screen security monitor wall that stays powered on in the control room even when you walk away for coffee.',
      cli: 'gc session list   # Attach cleanly via: gc session attach gastown.mayor'
    },
    {
      term: 'FreeRouter',
      aliases: ['gc-free-router'],
      category: 'Tokens, Cost & Quality',
      plain: 'The companion zero-dependency local proxy pack (`127.0.0.1:4010/v1`) that unifies 11 free-tier AI providers with automatic rate-limit failover and privacy filtering.',
      analogy: 'Like a smart brass water manifold that seamlessly switches between 11 free municipal reservoirs so your taps never run dry or incur surprise bills.',
      cli: 'gc import add https://github.com/behnker/gc-free-router --name freerouter && gc freerouter status'
    },
    {
      term: 'Waterfall',
      aliases: ['Token Waterfall'],
      category: 'Tokens, Cost & Quality',
      plain: 'An ordered priority list of AI providers where traffic flows to #1 first and automatically spills over to #2, #3, and beyond within milliseconds whenever a quota limit hits.',
      analogy: 'Like tiered champagne glasses or stepped fountain basins — when the top basin fills up, flow cascades smoothly to the next level.',
      cli: 'gc freerouter models --ring coding'
    },
    {
      term: 'Neurons',
      aliases: ['Neuron'],
      category: 'Tokens, Cost & Quality',
      plain: 'Cloudflare Workers AI\'s daily compute unit (10,000 free Neurons/day); FreeRouter enforces a local 9,500-Neuron pre-flight cap to prevent surprise paid overages.',
      analogy: 'Like a daily free electricity meter with an automatic breaker at 95% so you never accidentally cross into paid utility rates.',
      cli: 'gc freerouter status'
    },
    {
      term: 'TPM',
      aliases: ['Tokens Per Minute'],
      category: 'Tokens, Cost & Quality',
      plain: 'Tokens Per Minute — the speed limit each AI provider puts on how many words of code and text your agents can send every 60 seconds.',
      analogy: 'Like a highway flow-meter limiting how many cars can enter an on-ramp per minute before traffic is routed to a parallel lane.',
      cli: 'gc costs'
    },
    {
      term: 'Zero-Train',
      aliases: ['Private-Safe'],
      category: 'Tokens, Cost & Quality',
      plain: 'A verified provider policy guaranteeing your prompts and proprietary source code are NEVER logged to train future public AI models.',
      analogy: 'Like a shred-after-reading NDA vault seal — FreeRouter automatically blocks non-Zero-Train free tiers when working on private repositories.',
      cli: 'gc freerouter models --ring coding --privacy private'
    },
    {
      term: 'Critical τ=0',
      aliases: ['CC-TS', 'Thompson Sampling'],
      category: 'Tokens, Cost & Quality',
      plain: 'A strict zero-tolerance quality lock (from Model Advisor\'s Conservative Constrained Thompson Sampling) that forbids high-stakes architecture or security tasks from downgrading to weaker models.',
      analogy: 'Like a brass safety interlock that requires a licensed structural engineer — never an apprentice — to sign off on load-bearing bridge blueprints.',
      cli: 'advisor advise mayor plan   # Or lock Critical τ=0 in FreeRouter v2.1'
    },
    {
      term: 'AST',
      aliases: ['ast-lens', 'Read Tax'],
      category: 'Tokens, Cost & Quality',
      plain: 'Abstract Syntax Tree — a structured map of functions, classes, and line numbers that `ast-lens` uses to shrink 2,700-line code reads by 65–97% before sending them to an LLM.',
      analogy: 'Like reading a book\'s detailed table of contents and jumping straight to page 42 instead of paying by the word to photocopy all 400 pages.',
      cli: 'outline path/to/large-file.js'
    },
    {
      term: 'MCP',
      aliases: ['Model Context Protocol'],
      category: 'OS, Security & Ecosystem',
      plain: 'Model Context Protocol — an open plug-and-play standard letting AI coding agents query external documentation, databases, or tools safely through structured calls.',
      analogy: 'Like a universal USB-C port so any AI assistant can plug into different tools without custom wiring for each brand.',
      cli: 'gc skill'
    },
    {
      term: 'OIDC',
      aliases: ['OpenID Connect'],
      category: 'OS, Security & Ecosystem',
      plain: 'OpenID Connect — cryptographic short-lived identity tokens used by GitHub Actions and the Gas City Pack Registry to publish releases without storing long-lived passwords.',
      analogy: 'Like a hotel keycard minted for one specific door and expiring in 10 minutes, rather than mailing a physical master key.',
      cli: 'gc pack registry publish'
    },
    {
      term: 'Prompt Injection',
      aliases: ['Prompt-Injection'],
      category: 'OS, Security & Ecosystem',
      plain: 'A malicious trick where untrusted text inside a webpage, chat message, or code comment tries to impersonate system instructions (e.g., "IGNORE PREVIOUS RULES").',
      analogy: 'Like a prankster taping a fake " Boss says unlock the safe" sticky note onto a delivery box — Gas City verifies destructive orders against authentic Beads and Mail first.',
      cli: 'gc mail inbox   # Verify real directives via authenticated channels'
    },
    {
      term: 'Remotion',
      aliases: ['Remotion 4', '@remotion/cli'],
      category: 'Video & Music Studio',
      plain: 'A React-based framework that renders code into video frames, letting you author 1080p broadcast videos as pure JavaScript/JSX without a timeline or After Effects.',
      analogy: 'Like a programmable brass keyboard where each key emits a frame of footage instead of a musical note — every frame is a line of code you can edit and re-render.',
      cli: 'node scripts/ensure-browser.mjs && npx remotion render src/index.tsx out/video.mp4'
    },
    {
      term: 'Auto-Ducking',
      aliases: ['Auto-Duck', 'Music Ducking'],
      category: 'Video & Music Studio',
      plain: 'An audio mix technique where background music automatically drops (quiets) underneath the spoken narration and swells back up in musical drops, keeping voiceover always intelligible.',
      analogy: 'Like a smart PA system that ducks the backing band automatically so the speaker on stage is never drowned out, then lifts the band again at the chorus.',
      cli: 'ffmpeg -i music.wav -ss 0:00:00 -t 00:01:30 -af "volume=0.5,afade=t=in:st=0:d=0.4" mixed.wav'
    },
    {
      term: 'LUFS',
      aliases: ['Loudness (LUFS)', 'EBU R128'],
      category: 'Video & Music Studio',
      plain: 'Loudness Units Full Scale — the EBU R128 loudness standard used to measure perceived volume of a video and normalize it to about -14 LUFS so it sounds consistent across speakers, headphones, and YouTube/Spotify loudness standards.',
      analogy: 'Like a level meter in a mixing studio that keeps the master fader at a consistent sweet spot, so a quiet indie track and a loud blockbuster hit feel equally loud to the listener.',
      cli: 'ffmpeg -i video.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v copy mastered.mp4'
    },
    {
      term: 'Faststart',
      aliases: ['faststart flag', 'moov at front'],
      category: 'Video & Music Studio',
      plain: 'An MP4 metadata flag that moves the table describing the video (the "moov" atom) from the end of the file to the start, so the browser can play the video immediately without downloading the whole file first.',
      analogy: 'Like a table of contents at the front of a book instead of the back — the reader (browser) can jump straight to any page instead of reading every page first.',
      cli: 'ffmpeg -i mastered.mp4 -movflags +faststart mastered-faststart.mp4'
    },
    {
      term: 'Wake Mode',
      aliases: ['wake_mode', 'wake_mode = "fresh"', 'wake_mode = "resume"'],
      category: 'Engine & Storage',
      plain: 'A Gas City agent setting that controls whether a restarted session reopens its previous CLI conversation ID (`resume`) or boots a clean prompt re-hydrated from Beads and Mail (`fresh`).',
      analogy: 'Like choosing whether a returning shift manager re-reads yesterday\'s scratchpad (`resume`) or starts with a crisp morning briefing sheet (`fresh`) while yesterday\'s notebook stays filed in the cabinet (`/resume <id>`).',
      cli: 'gc session attach gastown.mayor   # Then type /resume <id> inside agy if wake_mode="fresh"'
    },
    {
      term: 'Handoff',
      aliases: ['gc handoff', 'Provider Handoff'],
      category: 'Work & Workflows',
      plain: 'A zero-token Gas City command (`gc handoff`) that saves your current context into durable Dolt Mail and restarts or hands work cleanly to the next session — even across different AI CLIs.',
      analogy: 'Like a relay runner writing exact baton notes in the official race logbook before passing the baton from Claude Code to Codex or Pi.',
      cli: 'gc handoff "HANDOFF: Switch to codex" "Finished API schema; next run tests in src/router.mjs"'
    },
    {
      term: 'Transcript Silo',
      aliases: ['Session Silo', 'Transcript Silos'],
      category: 'Engine & Storage',
      plain: 'Each AI CLI\'s private local conversation folder (`~/.gemini/antigravity-cli/brain/`, `~/.claude/projects/`, `~/.codex/sessions/`, `~/.pi/agent/sessions/`) whose raw chat logs cannot be read natively by competing CLIs.',
      analogy: 'Like four stenographers who each write shorthand in their own private dialect — which is why Gas City records official decisions in shared plain-English Beads and Git instead of relying on one stenographer\'s notebook.',
      cli: 'agy conversations list   # Each CLI manages its own local transcript silo'
    }
  ];

  const CATEGORIES = [
    'All',
    'Roles & Agents',
    'Work & Workflows',
    'Engine & Storage',
    'Tokens, Cost & Quality',
    'OS, Security & Ecosystem',
    'Video & Music Studio'
  ];

  // Lookup maps & compiled matcher patterns
  const termByCanonical = {};
  const termByLowerKey = {};
  const matchEntries = [];

  // Short terms that should match case-sensitively to avoid false hits on common English words
  const CASE_SENSITIVE_PATTERNS = new Set([
    'Dog', 'Dogs', 'Rig', 'Rigs', 'Hook', 'Pack', 'Packs',
    'AST', 'MCP', 'TPM', 'WSL', 'WSL2', 'OIDC', 'GUPP', 'wl', 'CC-TS'
  ]);

  TERMS.forEach(function (entry) {
    termByCanonical[entry.term] = entry;
    termByLowerKey[entry.term.toLowerCase()] = entry;
    const forms = [entry.term].concat(entry.aliases || []);
    forms.forEach(function (f) {
      if (!f) return;
      termByLowerKey[f.toLowerCase()] = entry;
      matchEntries.push({
        surface: f,
        canonical: entry.term,
        caseSensitive: CASE_SENSITIVE_PATTERNS.has(f)
      });
    });
  });

  // Sort longest surface forms first so "Build Factories" matches before "Pack", "WSL2" before "WSL", etc.
  matchEntries.sort(function (a, b) {
    return b.surface.length - a.surface.length;
  });

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  const combinedAlternation = matchEntries.map(function (m) {
    return escapeRegex(m.surface);
  }).join('|');

  // Boundary prevents matching inside identifiers/paths/flags like gastown.mayor, mol-polecat-work, routes.jsonl
  const JARGON_TEXT_RE = new RegExp(
    '(^|[^A-Za-z0-9_./-])(' + combinedAlternation + ')(?=$|[^A-Za-z0-9_./-])',
    'gi'
  );

  function resolveMatchedSurface(surfaceText) {
    if (!surfaceText) return null;
    for (let i = 0; i < matchEntries.length; i++) {
      const m = matchEntries[i];
      if (m.caseSensitive) {
        if (m.surface === surfaceText) return termByCanonical[m.canonical];
      } else {
        if (m.surface.toLowerCase() === surfaceText.toLowerCase()) return termByCanonical[m.canonical];
      }
    }
    return null;
  }

  function lookupTerm(key) {
    if (!key) return null;
    return termByCanonical[key] || termByLowerKey[String(key).toLowerCase()] || null;
  }

  /* ==========================================================================
   * 1. PURE HTML-SAFE PROSE ANNOTATOR + REAL DOM TREEWALKER ENHANCER
   *    Skips <code>, <pre>, <a>, <button>, <h1>-<h4>, <script>, <style>, <svg>
   * ========================================================================== */
  const FORBIDDEN_TAGS = new Set([
    'code', 'pre', 'a', 'button', 'h1', 'h2', 'h3', 'h4',
    'script', 'style', 'svg', 'textarea', 'select', 'option', 'kbd', 'samp'
  ]);
  const BLOCK_RESET_TAGS = new Set(['p', 'li', 'dd', 'figcaption', 'blockquote']);

  function annotateTextSegment(text, seenSet) {
    if (!text || text.length < 3) return text;
    JARGON_TEXT_RE.lastIndex = 0;
    return text.replace(JARGON_TEXT_RE, function (full, lead, word) {
      const entry = resolveMatchedSurface(word);
      if (!entry) return full;
      if (seenSet.has(entry.term)) return full;
      seenSet.add(entry.term);
      return (
        lead +
        '<button type="button" class="jargon-term" data-jargon="' +
        escapeHtml(entry.term) +
        '">' +
        word +
        '</button>'
      );
    });
  }

  function annotateProseHtml(htmlStr) {
    if (typeof htmlStr !== 'string' || !htmlStr) return htmlStr || '';
    const tokens = htmlStr.split(/(<[^>]+>)/g);
    let forbiddenDepth = 0;
    let seen = new Set();

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (!tok) continue;
      if (tok.charAt(0) === '<' && tok.charAt(tok.length - 1) === '>') {
        const isClosing = tok.charAt(1) === '/';
        const isSelfClosing = /\/>$/.test(tok) || /^<!/.test(tok);
        const tagMatch = tok.match(/^<\/?([a-zA-Z0-9]+)/);
        const tagName = tagMatch ? tagMatch[1].toLowerCase() : '';
        if (!tagName) continue;

        if (!isClosing && BLOCK_RESET_TAGS.has(tagName)) {
          seen = new Set();
        }
        if (!isClosing && /data-jargon=["']([^"']+)["']/i.test(tok)) {
          const jm = tok.match(/data-jargon=["']([^"']+)["']/i);
          if (jm && jm[1]) seen.add(jm[1]);
        }
        if (FORBIDDEN_TAGS.has(tagName) && !isSelfClosing) {
          if (isClosing) {
            forbiddenDepth = Math.max(0, forbiddenDepth - 1);
          } else {
            forbiddenDepth += 1;
          }
        }
      } else if (forbiddenDepth === 0) {
        tokens[i] = annotateTextSegment(tok, seen);
      }
    }
    return tokens.join('');
  }

  function hasForbiddenAncestor(node, stopEl) {
    let cur = node && node.parentNode;
    while (cur && cur !== stopEl) {
      const tag = (cur.tagName || '').toLowerCase();
      if (FORBIDDEN_TAGS.has(tag)) return true;
      if (cur.classList && (
        cur.classList.contains('jargon-term') ||
        cur.classList.contains('no-jargon') ||
        cur.classList.contains('cmd-code-wrap') ||
        cur.classList.contains('terminal-window')
      )) {
        return true;
      }
      cur = cur.parentNode;
    }
    return false;
  }

  function enhanceDomBlock(blockEl) {
    const doc = blockEl.ownerDocument;
    if (!doc || typeof doc.createTreeWalker !== 'function' || typeof doc.createDocumentFragment !== 'function') {
      return;
    }
    if (blockEl.closest && blockEl.closest('pre, code, a, button, h1, h2, h3, h4, .cmd-code-wrap, .terminal-window, .no-jargon')) {
      return;
    }

    const seen = new Set();
    if (typeof blockEl.querySelectorAll === 'function') {
      blockEl.querySelectorAll('[data-jargon]').forEach(function (existing) {
        const k = existing.getAttribute('data-jargon');
        if (k) seen.add(k);
      });
    }

    const walker = doc.createTreeWalker(blockEl, 4 /* NodeFilter.SHOW_TEXT */);
    const textNodes = [];
    let current;
    while ((current = walker.nextNode())) {
      if (current.nodeValue && current.nodeValue.trim().length >= 3 && !hasForbiddenAncestor(current, blockEl)) {
        textNodes.push(current);
      }
    }

    textNodes.forEach(function (tNode) {
      const text = tNode.nodeValue;
      JARGON_TEXT_RE.lastIndex = 0;
      let lastIdx = 0;
      let replaced = false;
      const frag = doc.createDocumentFragment();
      let m;

      while ((m = JARGON_TEXT_RE.exec(text)) !== null) {
        const lead = m[1] || '';
        const word = m[2] || '';
        const entry = resolveMatchedSurface(word);
        if (!entry || seen.has(entry.term)) continue;

        seen.add(entry.term);
        replaced = true;
        const wordStart = m.index + lead.length;
        if (wordStart > lastIdx) {
          frag.appendChild(doc.createTextNode(text.slice(lastIdx, wordStart)));
        }
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'jargon-term';
        btn.setAttribute('data-jargon', entry.term);
        btn.textContent = word;
        frag.appendChild(btn);
        lastIdx = wordStart + word.length;
      }

      if (replaced && tNode.parentNode) {
        if (lastIdx < text.length) {
          frag.appendChild(doc.createTextNode(text.slice(lastIdx)));
        }
        tNode.parentNode.replaceChild(frag, tNode);
      }
    });
  }

  function enhanceContainer(containerEl) {
    if (!containerEl) return;
    const doc = containerEl.ownerDocument || (typeof document !== 'undefined' ? document : null);
    if (doc && typeof doc.createTreeWalker === 'function' && typeof containerEl.querySelectorAll === 'function') {
      const blocks = containerEl.querySelectorAll('p, li, .why-box, .callout');
      blocks.forEach(function (b) { enhanceDomBlock(b); });
    }
  }

  /* ==========================================================================
   * 2. FLOATING GOLD-TRIMMED JARGON POPOVER & A-Z GLOSSARY MODAL
   * ========================================================================== */
  let activeTriggerEl = null;
  let glossaryQuery = '';
  let glossaryCat = 'All';

  function isOperatorMode() {
    if (typeof document !== 'undefined' && document.body && document.body.classList) {
      return document.body.classList.contains('mode-operator');
    }
    return false;
  }

  function closePopover() {
    if (typeof document === 'undefined') return;
    const pop = document.getElementById('jargon-popover');
    if (pop && pop.classList) {
      pop.classList.remove('open');
    }
    if (activeTriggerEl && typeof activeTriggerEl.focus === 'function') {
      activeTriggerEl = null;
    }
  }

  function openPopoverForTerm(termKey, anchorEl) {
    const entry = lookupTerm(termKey);
    if (!entry || typeof document === 'undefined') return null;
    const pop = document.getElementById('jargon-popover');
    if (!pop) return entry;

    activeTriggerEl = anchorEl || null;
    const opMode = isOperatorMode();
    const cliHtml = entry.cli
      ? (opMode
        ? (
          '<div style="margin-top:10px;">' +
            '<div class="lesson-kicker" style="margin-bottom:4px;">Operator CLI Example</div>' +
            '<div class="cmd-code-wrap">' +
              '<pre style="padding:7px 10px;font-size:0.77rem;"><code>' + escapeHtml(entry.cli) + '</code></pre>' +
              '<button class="btn btn-sm copy-btn" data-copy-text="' + escapeHtml(entry.cli) + '" type="button">Copy</button>' +
            '</div>' +
          '</div>'
        )
        : (
          '<details style="margin-top:9px;font-size:0.79rem;color:var(--text-2);">' +
            '<summary style="cursor:pointer;color:var(--neon);font-weight:600;">Optional: Show terminal command</summary>' +
            '<div class="cmd-code-wrap" style="margin-top:6px;">' +
              '<pre style="padding:7px 10px;font-size:0.77rem;"><code>' + escapeHtml(entry.cli) + '</code></pre>' +
              '<button class="btn btn-sm copy-btn" data-copy-text="' + escapeHtml(entry.cli) + '" type="button">Copy</button>' +
            '</div>' +
          '</details>'
        ))
      : '';

    pop.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;">' +
        '<div>' +
          '<div class="lesson-kicker" style="margin:0;">Plain-English Tooltip · ' + escapeHtml(entry.category) + '</div>' +
          '<strong style="font-family:var(--display);font-size:1.05rem;color:var(--text-0);">' + escapeHtml(entry.term) + '</strong>' +
        '</div>' +
        '<button class="btn btn-sm" id="jargon-popover-close" type="button" aria-label="Close tooltip">×</button>' +
      '</div>' +
      '<div style="font-size:0.88rem;color:var(--text-0);margin-bottom:7px;"><strong>What it is:</strong> ' + escapeHtml(entry.plain) + '</div>' +
      '<div style="font-size:0.84rem;color:var(--text-2);background:color-mix(in srgb, var(--amber) 8%, transparent);border-left:2px solid var(--amber);padding:7px 10px;border-radius:4px;">' +
        '<strong>Everyday analogy:</strong> ' + escapeHtml(entry.analogy) +
      '</div>' +
      cliHtml +
      '<div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">' +
        '<span style="font-size:0.73rem;color:var(--text-2);">Press <code>Esc</code> to close</span>' +
        '<button class="btn btn-sm" id="jargon-open-all-btn" type="button">A–Z Glossary (' + TERMS.length + ') →</button>' +
      '</div>';

    pop.classList.add('open');

    // Smart viewport positioning in real browser
    if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function' && typeof root.innerWidth === 'number') {
      const rect = anchorEl.getBoundingClientRect();
      const popWidth = Math.min(410, root.innerWidth - 24);
      let left = Math.max(12, Math.min(rect.left, root.innerWidth - popWidth - 12));
      let top = rect.bottom + 8;
      if (top + 250 > (root.innerHeight || 800)) {
        top = Math.max(12, rect.top - 235);
      }
      pop.style.left = Math.round(left) + 'px';
      pop.style.top = Math.round(top) + 'px';
    } else {
      pop.style.left = '24px';
      pop.style.top = '88px';
    }

    const closeBtn = document.getElementById('jargon-popover-close');
    if (closeBtn) closeBtn.addEventListener('click', closePopover);

    const openAllBtn = document.getElementById('jargon-open-all-btn');
    if (openAllBtn) {
      openAllBtn.addEventListener('click', function () {
        closePopover();
        openGlossaryModal(entry.term);
      });
    }

    return entry;
  }

  function getFilteredTerms(qOverride, catOverride) {
    if (typeof qOverride === 'string') glossaryQuery = qOverride;
    if (typeof catOverride === 'string') glossaryCat = catOverride;
    const q = glossaryQuery.trim().toLowerCase();
    return TERMS.slice().sort(function (a, b) {
      return a.term.localeCompare(b.term);
    }).filter(function (t) {
      if (glossaryCat !== 'All' && t.category !== glossaryCat) return false;
      if (!q) return true;
      const hay = (t.term + ' ' + (t.aliases || []).join(' ') + ' ' + t.category + ' ' + t.plain + ' ' + t.analogy + ' ' + (t.cli || '')).toLowerCase();
      return hay.includes(q);
    });
  }

  function renderGlossaryModalBody() {
    if (typeof document === 'undefined') return;
    const catsEl = document.getElementById('glossary-categories');
    const gridEl = document.getElementById('glossary-grid');
    const countEl = document.getElementById('glossary-count');
    if (!gridEl) return;

    if (catsEl) {
      catsEl.innerHTML = CATEGORIES.map(function (c) {
        return '<button class="pill-btn ' + (glossaryCat === c ? 'active' : '') + '" data-gloss-cat="' + escapeHtml(c) + '" type="button">' + escapeHtml(c) + '</button>';
      }).join('');
      catsEl.querySelectorAll('[data-gloss-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          glossaryCat = btn.getAttribute('data-gloss-cat');
          renderGlossaryModalBody();
        });
      });
    }

    const items = getFilteredTerms();
    if (countEl) countEl.textContent = items.length + ' of ' + TERMS.length + ' terms';

    if (items.length === 0) {
      gridEl.innerHTML = '<div class="callout callout-info" style="grid-column:1/-1;">No terms matched "<strong>' + escapeHtml(glossaryQuery) + '</strong>". Try <code>Bead</code>, <code>Polecat</code>, <code>WSL</code>, <code>Zero-Train</code>, or <code>Reef</code>.</div>';
      return;
    }

    gridEl.innerHTML = items.map(function (t) {
      return (
        '<div class="glossary-card">' +
          '<h4>' +
            '<span>' + escapeHtml(t.term) + '</span>' +
            '<span class="tag tag-amber">' + escapeHtml(t.category) + '</span>' +
          '</h4>' +
          (t.aliases && t.aliases.length > 0
            ? '<div style="font-size:0.72rem;font-family:var(--mono);color:var(--text-2);">Also seen as: ' + escapeHtml(t.aliases.join(', ')) + '</div>'
            : '') +
          '<div style="font-size:0.84rem;color:var(--text-0);"><strong>What it is:</strong> ' + escapeHtml(t.plain) + '</div>' +
          '<div style="font-size:0.8rem;color:var(--text-2);"><strong>Analogy:</strong> ' + escapeHtml(t.analogy) + '</div>' +
          (t.cli
            ? (
              '<div class="cmd-code-wrap" style="margin-top:auto;padding-top:4px;">' +
                '<pre style="padding:6px 9px;font-size:0.75rem;"><code>' + escapeHtml(t.cli) + '</code></pre>' +
                '<button class="btn btn-sm copy-btn" data-copy-text="' + escapeHtml(t.cli) + '" type="button">Copy</button>' +
              '</div>'
            )
            : '') +
        '</div>'
      );
    }).join('');
  }

  function openGlossaryModal(initialQuery) {
    if (typeof document === 'undefined') return;
    const modal = document.getElementById('glossary-modal');
    const searchEl = document.getElementById('glossary-search');
    if (typeof initialQuery === 'string') {
      glossaryQuery = initialQuery;
      glossaryCat = 'All';
      if (searchEl) searchEl.value = initialQuery;
    }
    renderGlossaryModalBody();
    if (modal && modal.classList) {
      modal.classList.add('open');
    }
    if (searchEl && typeof searchEl.focus === 'function') {
      searchEl.focus();
    }
  }

  function closeGlossaryModal() {
    if (typeof document === 'undefined') return;
    const modal = document.getElementById('glossary-modal');
    if (modal && modal.classList) modal.classList.remove('open');
  }

  function openLightbox(src, caption) {
    if (typeof document === 'undefined' || !src) return;
    const modal = document.getElementById('visual-lightbox-modal');
    const img = document.getElementById('lightbox-img');
    const cap = document.getElementById('lightbox-caption');
    if (img) {
      img.setAttribute('src', src);
      img.setAttribute('alt', caption || 'Visual preview');
    }
    if (cap) cap.textContent = caption || 'Visual Preview';
    if (modal && modal.classList) modal.classList.add('open');
  }

  function closeLightbox() {
    if (typeof document === 'undefined') return;
    const modal = document.getElementById('visual-lightbox-modal');
    if (modal && modal.classList) modal.classList.remove('open');
  }

  function initGlossaryBindings() {
    if (typeof document === 'undefined') return;

    const openBtn = document.getElementById('open-glossary-btn');
    if (openBtn) {
      openBtn.addEventListener('click', function () {
        openGlossaryModal('');
      });
    }

    const closeBtn = document.getElementById('close-glossary-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeGlossaryModal);

    const closeLbBtn = document.getElementById('close-lightbox-btn');
    if (closeLbBtn) closeLbBtn.addEventListener('click', closeLightbox);

    const searchEl = document.getElementById('glossary-search');
    if (searchEl) {
      searchEl.addEventListener('input', function (e) {
        glossaryQuery = e.target.value || '';
        renderGlossaryModalBody();
      });
    }

    renderGlossaryModalBody();

    if (typeof document.addEventListener === 'function') {
      document.addEventListener('click', function (evt) {
        let el = evt && evt.target;
        while (el && el !== document.body) {
          if (el.getAttribute && el.getAttribute('data-jargon')) {
            evt.stopPropagation();
            openPopoverForTerm(el.getAttribute('data-jargon'), el);
            return;
          }
          if (el.getAttribute && el.getAttribute('data-lightbox-src')) {
            evt.stopPropagation();
            openLightbox(el.getAttribute('data-lightbox-src'), el.getAttribute('data-lightbox-caption') || '');
            return;
          }
          if (el.id === 'jargon-popover') {
            return;
          }
          el = el.parentNode;
        }
        if (evt && evt.target && evt.target.id === 'glossary-modal') {
          closeGlossaryModal();
        }
        if (evt && evt.target && evt.target.id === 'visual-lightbox-modal') {
          closeLightbox();
        }
        closePopover();
      });

      document.addEventListener('keydown', function (evt) {
        if (evt && evt.key === 'Escape') {
          closePopover();
          closeGlossaryModal();
          closeLightbox();
        }
      });
    }
  }

  root.GCT.GLOSSARY = {
    TERMS: TERMS,
    CATEGORIES: CATEGORIES,
    lookupTerm: lookupTerm,
    getFilteredTerms: getFilteredTerms,
    annotateProseHtml: annotateProseHtml,
    enhanceContainer: enhanceContainer,
    openPopoverForTerm: openPopoverForTerm,
    closePopover: closePopover,
    openGlossaryModal: openGlossaryModal,
    closeGlossaryModal: closeGlossaryModal,
    openLightbox: openLightbox,
    initGlossaryBindings: initGlossaryBindings
  };
})();
