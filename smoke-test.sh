#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

echo "==> Gas_City_Tutor Smoke Test"

if [ ! -f "index.html" ]; then
  echo "FAIL: index.html not found" >&2
  exit 1
fi

# Pick an ephemeral free port via python3
PORT="$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1]); s.close()')"
SERVER_LOG="$(mktemp)"

cleanup() {
  if [ -n "${SERVER_PID:-}" ] && kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -f "$SERVER_LOG"
}
trap cleanup EXIT

python3 -m http.server "$PORT" --bind 127.0.0.1 >"$SERVER_LOG" 2>&1 &
SERVER_PID=$!

# Wait for HTTP server readiness
READY=0
for _ in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:${PORT}/index.html" >/dev/null 2>&1; then
    READY=1
    break
  fi
  sleep 0.1
done

if [ "$READY" -ne 1 ]; then
  echo "FAIL: local HTTP server did not start on port ${PORT}" >&2
  cat "$SERVER_LOG" >&2
  exit 1
fi

BODY="$(curl -fsS "http://127.0.0.1:${PORT}/index.html")"
echo "PASS: Served index.html over HTTP 200 (${#BODY} bytes)"

# Run structural, zero-dependency, JS runtime, and localStorage persistence assertions via Node.js
node - "$ROOT_DIR/index.html" <<'NODE_EOF'
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const htmlPath = process.argv[2];
const html = fs.readFileSync(htmlPath, 'utf8');

// 1. Zero external dependencies check
assert(!/<script[^>]+src=["']https?:\/\//i.test(html), 'index.html must not load external scripts');
assert(!/<link[^>]+href=["']https?:\/\//i.test(html), 'index.html must not load external stylesheets');
console.log('PASS: Zero external CDN/script/stylesheet dependencies');

// 2. Extract inline script
const match = html.match(/<script>([\s\S]*?)<\/script>/);
assert(match && match[1], 'Could not locate inline <script> in index.html');
const scriptSrc = match[1];

// 3. Minimal mock DOM + localStorage harness to verify runtime initialization & persistence
function makeClassList() {
  const set = new Set();
  return {
    add: (...cls) => cls.forEach(c => set.add(c)),
    remove: (...cls) => cls.forEach(c => set.delete(c)),
    toggle: (c, force) => {
      if (force === undefined) {
        if (set.has(c)) { set.delete(c); return false; }
        set.add(c); return true;
      }
      if (force) set.add(c); else set.delete(c);
      return !!force;
    },
    contains: c => set.has(c)
  };
}

function makeElement(id = '', tag = 'div') {
  const listeners = {};
  const attrs = {};
  const el = {
    id,
    tagName: tag.toUpperCase(),
    value: '',
    checked: false,
    _innerHTML: '',
    textContent: '',
    style: {},
    classList: makeClassList(),
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return attrs[k] ?? null; },
    addEventListener(evt, fn) {
      listeners[evt] = listeners[evt] || [];
      listeners[evt].push(fn);
    },
    dispatchEvent(evtName, extra = {}) {
      const fns = listeners[evtName] || [];
      fns.forEach(fn => fn(Object.assign({ currentTarget: el, target: el }, extra)));
    },
    click() { this.dispatchEvent('click'); },
    select() {},
    appendChild() {},
    removeChild() {},
    querySelectorAll(sel) {
      // Minimal attribute matcher for interactive rendered buttons in tests
      const results = [];
      const attrMatch = sel.match(/^\[([a-z0-9_-]+)\]$/i);
      if (attrMatch && el._innerHTML) {
        const attrName = attrMatch[1];
        const re = new RegExp(`${attrName}="([^"]+)"`, 'g');
        let m;
        while ((m = re.exec(el._innerHTML)) !== null) {
          const child = makeElement('', 'button');
          child.setAttribute(attrName, m[1]);
          results.push(child);
        }
        el._childrenBySel = el._childrenBySel || {};
        el._childrenBySel[sel] = results;
      }
      return results;
    }
  };
  Object.defineProperty(el, 'innerHTML', {
    get() { return el._innerHTML; },
    set(val) { el._innerHTML = String(val); }
  });
  return el;
}

function createMockStorage(initial = {}) {
  const store = Object.assign({}, initial);
  return {
    _store: store,
    getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
    setItem(k, v) { store[k] = String(v); },
    removeItem(k) { delete store[k]; },
    clear() { Object.keys(store).forEach(k => delete store[k]); }
  };
}

function bootApp(storage) {
  const byId = {};
  const knownIds = [
    'pill-lessons', 'pill-quiz', 'pill-labs',
    'badge-lessons', 'badge-cli', 'badge-quiz', 'badge-labs',
    'overall-pct', 'overall-fill', 'overall-detail',
    'lesson-sidebar', 'lesson-content',
    'builder-template', 'builder-rig', 'builder-agent', 'builder-formula', 'builder-task',
    'builder-output', 'builder-copy-btn',
    'cli-search', 'cli-count-label', 'cli-categories', 'cli-grid',
    'quiz-score-pill', 'quiz-retake-btn', 'quiz-dots', 'quiz-body', 'quiz-summary',
    'labs-container', 'reset-progress-btn', 'toast',
    'toggle-lesson-done', 'lesson-copy-cmd', 'lesson-prev', 'lesson-next',
    'quiz-prev', 'quiz-next'
  ];
  knownIds.forEach(id => { byId[id] = makeElement(id); });
  byId['builder-template'].value = 'sling-formula';
  byId['builder-rig'].value = 'Gas_City_Tutor';
  byId['builder-agent'].value = 'agy-neon';
  byId['builder-formula'].value = 'mol-do-work';
  byId['builder-task'].value = 'Verify smoke test';

  const navTabs = ['lessons', 'cli', 'quiz', 'labs'].map(t => {
    const el = makeElement('', 'button');
    el.setAttribute('data-tab', t);
    return el;
  });
  const viewPanels = ['lessons', 'cli', 'quiz', 'labs'].map(t => makeElement(`panel-${t}`, 'section'));

  const document = {
    readyState: 'complete',
    body: makeElement('body', 'body'),
    createElement: tag => makeElement('', tag),
    getElementById(id) {
      if (!byId[id]) byId[id] = makeElement(id);
      return byId[id];
    },
    querySelectorAll(sel) {
      if (sel === '.nav-tab') return navTabs;
      if (sel === '.view-panel') return viewPanels;
      return [];
    },
    addEventListener() {},
    execCommand() { return true; }
  };

  let copiedText = null;
  const windowObj = {
    localStorage: storage,
    navigator: {
      clipboard: {
        writeText(t) {
          copiedText = t;
          return Promise.resolve();
        }
      }
    }
  };
  windowObj.window = windowObj;
  windowObj.document = document;
  windowObj.setTimeout = () => 1;
  windowObj.clearTimeout = () => {};
  windowObj.console = console;

  const ctx = vm.createContext(windowObj);
  vm.runInContext(scriptSrc, ctx, { filename: 'index.html' });

  return {
    api: windowObj.__GAS_CITY_TUTOR__,
    byId,
    getCopiedText: () => copiedText
  };
}

const storage = createMockStorage();
const app = bootApp(storage);
assert(app.api, 'Test handle __GAS_CITY_TUTOR__ should be attached');

// 4. Verify all 7 required concept lessons & domain terms
const lessonIds = Array.from(app.api.LESSONS, l => l.id);
assert.deepStrictEqual(lessonIds, ['cities', 'rigs', 'agents', 'beads', 'formulas', 'convoys', 'comms']);

const agentsLesson = app.api.LESSONS.find(l => l.id === 'agents');
const roleNames = Array.from(agentsLesson.roles, r => r.name);
['Mayor', 'Deacon', 'Boot', 'Witness', 'Polecat', 'Refinery', 'Dogs'].forEach(r => {
  assert(roleNames.includes(r), `Missing role: ${r}`);
});
const tierLabels = Array.from(agentsLesson.tiers, t => t.label);
assert.deepStrictEqual(tierLabels, ['Carbon', 'Neon', 'Hydrogen']);

const formulasLesson = app.api.LESSONS.find(l => l.id === 'formulas');
assert.deepStrictEqual(
  Array.from(formulasLesson.formulas, f => f.id),
  ['mol-do-work', 'mol-polecat-commit', 'mol-polecat-work']
);
console.log('PASS: All 7 concept lessons, 7 roles, Carbon/Neon/Hydrogen tiers, and 3 formulas verified');

// 5. Verify searchable CLI cheat sheet & copy buttons
assert(app.api.CLI_COMMANDS.length >= 20, 'Expected at least 20 CLI commands');
const hookMatches = app.api.getFilteredCommands('hook', 'All');
assert(hookMatches.some(c => c.cmd.includes('gc hook --claim --drain-ack --json')), 'Search for "hook" should match gc hook');
const wslMatches = app.api.getFilteredCommands('agy-gc', 'All');
assert(wslMatches.length >= 1, 'Search for "agy-gc" should match WSL2 setup commands');
assert(app.byId['cli-grid'].innerHTML.includes('data-copy-cmd='), 'CLI cheat sheet must render copy buttons');

// Workflow builder verification
const snippet = app.api.buildWorkflowSnippet();
assert(snippet.includes('gc sling Gas_City_Tutor/agy-neon') && snippet.includes('--on mol-do-work'), 'Workflow builder should generate sling formula command');
console.log(`PASS: CLI cheat sheet (${app.api.CLI_COMMANDS.length} commands), search filter, copy buttons, and workflow builder verified`);

// 6. Verify 6-question scenario quiz & localStorage persistence across reloads
assert.strictEqual(app.api.QUIZ_QUESTIONS.length, 6, 'Quiz must have exactly 6 scenario questions');

// Simulate completing lesson 1 and answering all 6 quiz questions correctly
app.byId['toggle-lesson-done'].click();
for (let i = 0; i < 6; i++) {
  const q = app.api.QUIZ_QUESTIONS[i];
  const optButtons = app.byId['quiz-body']._childrenBySel['[data-quiz-opt]'];
  assert(optButtons && optButtons.length === 4, `Question ${i + 1} should render 4 options`);
  optButtons[q.correct].click();
  if (i < 5) {
    app.byId['quiz-next'].click();
  }
}

const persistedRaw = storage.getItem(app.api.STORAGE_KEY);
assert(persistedRaw, 'State must be saved to localStorage');
const persisted = JSON.parse(persistedRaw);
assert.strictEqual(persisted.quizBestScore, 6, 'Best quiz score 6/6 must persist in localStorage');
assert(persisted.completedLessons.includes('cities'), 'Completed lessons must persist in localStorage');

// Reboot app against the SAME localStorage to verify reload hydration
const reloaded = bootApp(storage);
assert.strictEqual(reloaded.api.getState().quizBestScore, 6, 'Reloaded app must restore quizBestScore=6 from localStorage');
assert(reloaded.api.getState().completedLessons.includes('cities'), 'Reloaded app must restore completedLessons from localStorage');
console.log('PASS: 6-question quiz scoring & localStorage persistence across reload verified');

console.log('ALL SMOKE TESTS PASSED');
NODE_EOF
