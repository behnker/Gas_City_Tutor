#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

echo "==> Gas_City_Tutor v2 Smoke Test"

REQUIRED_FILES=(
  "index.html"
  "llms.txt"
  "pack.toml"
  "_headers"
  "wrangler.toml"
  ".github/workflows/ci-and-deploy.yml"
  "commands/serve/run.sh"
  "commands/serve/help.md"
  "commands/guide/run.sh"
  "commands/guide/help.md"
  "commands/test/run.sh"
  "commands/test/help.md"
  "commands/govern/run.sh"
  "commands/govern/help.md"
  "commands/onboard-rig/run.sh"
  "commands/onboard-rig/help.md"
  "commands/auto-park/run.sh"
  "commands/auto-park/help.md"
  "doctor/rig-governance/run.sh"
  "doctor/rig-governance/doctor.toml"
  "template-fragments/rig-governance.template.md"
  "skills/best-practices/SKILL.md"
  "skills/rig-governance/SKILL.md"
  "css/styles.css"
  "js/utils.js"
  "js/curriculum.js"
  "js/playbooks.js"
  "js/field-guide.js"
  "js/simulators.js"
  "js/terminal-sandbox.js"
  "js/case-studies.js"
  "js/reference-data.js"
  "js/app.js"
)

for f in "${REQUIRED_FILES[@]}"; do
  if [ ! -f "$f" ]; then
    echo "FAIL: required file '$f' not found" >&2
    exit 1
  fi
done

for jsf in js/*.js; do
  node --check "$jsf"
done
echo "PASS: All modular JS files passed node --check syntax validation"

for shf in commands/serve/run.sh commands/guide/run.sh commands/test/run.sh; do
  if [ ! -x "$shf" ]; then
    echo "FAIL: PackV2 command script '$shf' must be executable" >&2
    exit 1
  fi
  sh -n "$shf"
done

for bashf in commands/govern/run.sh commands/onboard-rig/run.sh commands/auto-park/run.sh doctor/rig-governance/run.sh; do
  if [ ! -x "$bashf" ]; then
    echo "FAIL: PackV2 script '$bashf' must be executable" >&2
    exit 1
  fi
  bash -n "$bashf"
done

# Verify Go template fragment wrapper syntax
if ! grep -q '{{ define "rig-governance" }}' template-fragments/rig-governance.template.md || ! grep -q '{{ end }}' template-fragments/rig-governance.template.md; then
  echo "FAIL: template-fragments/rig-governance.template.md must wrap content in {{ define \"rig-governance\" }} ... {{ end }}" >&2
  exit 1
fi

GOVERN_HELP="$(./commands/govern/run.sh --help)"
case "$GOVERN_HELP" in
  *"4-Point City Auto-Governance Tune-Up"*) ;;
  *) echo "FAIL: commands/govern/run.sh --help missing expected summary" >&2; exit 1 ;;
esac

ONBOARD_PREVIEW="$(./commands/onboard-rig/run.sh /tmp/gct-smoke-rig --name gct-smoke-rig --prefix gsr --private --dry-run)"
case "$ONBOARD_PREVIEW" in
  *"[DRY-RUN]"*"--start-suspended"*"freerouter-private"*) ;;
  *) echo "FAIL: commands/onboard-rig/run.sh --dry-run returned unexpected output: $ONBOARD_PREVIEW" >&2; exit 1 ;;
esac

AUTOPARK_HELP="$(./commands/auto-park/run.sh --help)"
case "$AUTOPARK_HELP" in
  *"gc tutor auto-park"*"--apply"*) ;;
  *) echo "FAIL: commands/auto-park/run.sh --help missing expected summary" >&2; exit 1 ;;
esac

DOCTOR_OUT="$(GC_PACK_DIR="$ROOT_DIR" ./doctor/rig-governance/run.sh)"
case "$DOCTOR_OUT" in
  *"tutor pack commands executable"*) ;;
  *) echo "FAIL: doctor/rig-governance/run.sh returned unexpected summary: $DOCTOR_OUT" >&2; exit 1 ;;
esac

# Isolated mktemp end-to-end test of `govern --enable` + `doctor/rig-governance/run.sh`
TMP_GOV_DIR="$(mktemp -d)"
mkdir -p "$TMP_GOV_DIR/city/.beads" "$TMP_GOV_DIR/sample-rig"
git -C "$TMP_GOV_DIR/sample-rig" init -b main >/dev/null 2>&1
cat <<'TOML_EOF' > "$TMP_GOV_DIR/city/city.toml"
[workspace]
provider = "agy-neon"

[agent_defaults]
append_fragments = ["command-glossary"]
TOML_EOF
printf '{"prefix":"sr","path":"../sample-rig"}\n' > "$TMP_GOV_DIR/city/.beads/routes.jsonl"

set +e
(cd "$TMP_GOV_DIR/city" && GC_PACK_DIR="$ROOT_DIR" "$ROOT_DIR/doctor/rig-governance/run.sh" >/dev/null)
PRE_DOC_RC=$?
set -e
if [ "$PRE_DOC_RC" -ne 1 ]; then
  rm -rf "$TMP_GOV_DIR"
  echo "FAIL: doctor/rig-governance/run.sh expected exit 1 on unconfigured temp city, got $PRE_DOC_RC" >&2
  exit 1
fi

GC_PACK_DIR="$ROOT_DIR" ./commands/govern/run.sh --enable --city "$TMP_GOV_DIR/city" >/dev/null
(cd "$TMP_GOV_DIR/city" && GC_PACK_DIR="$ROOT_DIR" "$ROOT_DIR/doctor/rig-governance/run.sh" >/dev/null)
if [ ! -x "$TMP_GOV_DIR/sample-rig/.git/hooks/pre-commit" ] || ! grep -qxF ".beads/" "$TMP_GOV_DIR/sample-rig/.git/info/exclude"; then
  rm -rf "$TMP_GOV_DIR"
  echo "FAIL: commands/govern/run.sh --enable did not install rig .git/info/exclude + pre-commit hook" >&2
  exit 1
fi
rm -rf "$TMP_GOV_DIR"
echo "PASS: PackV2 governance scripts (govern, onboard-rig, auto-park, doctor/rig-governance) verified end-to-end"

SERVE_PREVIEW="$(./commands/serve/run.sh --print-url --port 9090 --hash case-studies)"
case "$SERVE_PREVIEW" in
  *"http://127.0.0.1:9090/#case-studies"*) ;;
  *) echo "FAIL: commands/serve/run.sh --print-url returned unexpected output: $SERVE_PREVIEW" >&2; exit 1 ;;
esac

GUIDE_SECTIONS="$(./commands/guide/run.sh --list)"
case "$GUIDE_SECTIONS" in
  *"Formulas & Execution Modes"*) ;;
  *) echo "FAIL: commands/guide/run.sh --list missing expected llms.txt sections" >&2; exit 1 ;;
esac

GUIDE_FREEROUTER="$(./commands/guide/run.sh freerouter)"
case "$GUIDE_FREEROUTER" in
  *"gc-free-router"*9,500*) ;;
  *) echo "FAIL: commands/guide/run.sh freerouter missing gc-free-router & 9,500-Neuron docs" >&2; exit 1 ;;
esac

GUIDE_GOV="$(./commands/guide/run.sh governance)"
case "$GUIDE_GOV" in
  *"gc tutor govern"*"onboard-rig"*) ;;
  *) echo "FAIL: commands/guide/run.sh governance missing multi-repo auto-governance docs" >&2; exit 1 ;;
esac

if command -v gc >/dev/null 2>&1; then
  gc lint "$ROOT_DIR" >/dev/null
  echo "PASS: PackV2 validated via gc lint + gc tutor serve/guide/test/govern/onboard-rig/auto-park verified"
else
  echo "PASS: PackV2 command scripts verified (gc binary not in PATH; skipped gc lint)"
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

HTTP_CHECK_FILES=(
  "index.html"
  "llms.txt"
  "css/styles.css"
  "js/utils.js"
  "js/curriculum.js"
  "js/playbooks.js"
  "js/field-guide.js"
  "js/simulators.js"
  "js/terminal-sandbox.js"
  "js/case-studies.js"
  "js/reference-data.js"
  "js/app.js"
)

for f in "${HTTP_CHECK_FILES[@]}"; do
  CONTENT="$(curl -fsS "http://127.0.0.1:${PORT}/${f}")"
  if [ -z "$CONTENT" ]; then
    echo "FAIL: empty response for http://127.0.0.1:${PORT}/${f}" >&2
    exit 1
  fi
done
echo "PASS: Served index.html, /llms.txt, css/styles.css, and all 9 modular JS files over HTTP 200"

node - "$ROOT_DIR" <<'NODE_EOF'
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const rootDir = process.argv[2];
const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(rootDir, 'css/styles.css'), 'utf8');
const packToml = fs.readFileSync(path.join(rootDir, 'pack.toml'), 'utf8');
assert(/version\s*=\s*"2\.4\.0"/.test(packToml), 'pack.toml must declare version = "2.4.0"');
assert(html.includes('v2.4'), 'index.html header badge must reflect v2.4');

// 1. Zero external dependencies check
assert(!/<script[^>]+src=["']https?:\/\//i.test(html), 'index.html must not load external scripts');
assert(!/<link[^>]+href=["']https?:\/\//i.test(html), 'index.html must not load external stylesheets');
assert(!/@import\s+url\(["']?https?:\/\//i.test(css), 'styles.css must not import external fonts/CSS');
console.log('PASS: Zero external CDN/script/stylesheet dependencies');

// 2. Discover local script load order from index.html
const scriptPaths = [];
const scriptRe = /<script[^>]+src=["']([^"']+)["'][^>]*>\s*<\/script>/gi;
let m;
while ((m = scriptRe.exec(html)) !== null) {
  scriptPaths.push(m[1]);
}
assert(scriptPaths.length >= 8, `Expected >= 8 modular script tags in index.html, got ${scriptPaths.length}`);

// 3. Minimal mock DOM + localStorage harness
function makeClassList() {
  const set = new Set();
  return {
    add: (...cls) => cls.forEach(c => c && set.add(c)),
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

function makeElement(id = '', tag = 'div', docRef = null) {
  const listeners = {};
  const attrs = {};
  const el = {
    id,
    tagName: tag.toUpperCase(),
    value: '',
    checked: false,
    disabled: false,
    scrollTop: 0,
    scrollHeight: 0,
    _innerHTML: '',
    textContent: '',
    dataset: {},
    style: {},
    parentNode: null,
    children: [],
    classList: makeClassList(),
    setAttribute(k, v) {
      attrs[k] = String(v);
      if (k.startsWith('data-')) {
        const camel = k.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
        el.dataset[camel] = String(v);
      }
    },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null; },
    hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k); },
    removeAttribute(k) { delete attrs[k]; },
    addEventListener(evt, fn) {
      listeners[evt] = listeners[evt] || [];
      listeners[evt].push(fn);
    },
    dispatchEvent(evtName, extra = {}) {
      const evtObj = typeof evtName === 'string' ? { type: evtName } : evtName;
      const type = evtObj.type;
      const fns = listeners[type] || [];
      fns.forEach(fn => fn(Object.assign({
        currentTarget: el,
        target: el,
        preventDefault() {},
        stopPropagation() {}
      }, evtObj, extra)));
    },
    click() { this.dispatchEvent('click'); },
    focus() {},
    select() {},
    closest(sel) { return null; },
    appendChild(child) {
      if (child && typeof child === 'object') {
        child.parentNode = el;
        el.children.push(child);
      }
      return child;
    },
    removeChild(child) {
      el.children = el.children.filter(c => c !== child);
      return child;
    },
    querySelector(sel) {
      const all = this.querySelectorAll(sel);
      return all.length > 0 ? all[0] : null;
    },
    querySelectorAll(sel) {
      const results = [];
      if (!el._innerHTML) return results;
      const idMatch = sel.match(/^#([a-zA-Z0-9_-]+)$/);
      if (idMatch && docRef) {
        return [docRef.getElementById(idMatch[1])];
      }
      const attrMatch = sel.match(/^\[([a-z0-9_-]+)\]$/i);
      if (attrMatch) {
        const attrName = attrMatch[1];
        const re = new RegExp(`${attrName}=["']([^"']*)["']`, 'g');
        let match;
        while ((match = re.exec(el._innerHTML)) !== null) {
          const child = makeElement('', 'button', docRef);
          child.setAttribute(attrName, match[1]);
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
    set(val) {
      el._innerHTML = String(val);
      // Register any id="..." inside rendered HTML so document.getElementById finds nested mounts
      if (docRef) {
        const idRe = /\bid=["']([a-zA-Z0-9_-]+)["']/g;
        let im;
        while ((im = idRe.exec(el._innerHTML)) !== null) {
          if (!docRef._byId[im[1]]) {
            docRef._byId[im[1]] = makeElement(im[1], 'div', docRef);
          }
        }
      }
    }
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
  const document = {
    _byId: byId,
    readyState: 'complete',
    body: null,
    createElement: tag => makeElement('', tag, document),
    getElementById(id) {
      if (!byId[id]) byId[id] = makeElement(id, 'div', document);
      return byId[id];
    },
    querySelector(sel) {
      if (sel.startsWith('#')) return this.getElementById(sel.slice(1));
      const all = this.querySelectorAll(sel);
      return all[0] || null;
    },
    querySelectorAll(sel) {
      if (sel === '.nav-tab') return navTabs;
      if (sel === '.view-panel') return viewPanels;
      return [];
    },
    addEventListener() {},
    execCommand() { return true; }
  };
  document.body = makeElement('body', 'body', document);

  const tabNames = ['lessons', 'playbooks', 'case-studies', 'simulators', 'terminal', 'field-guide', 'cli', 'quiz', 'labs'];
  const navTabs = tabNames.map(t => {
    const el = makeElement('', 'button', document);
    el.setAttribute('data-tab', t);
    return el;
  });
  const viewPanels = tabNames.map(t => {
    const el = makeElement(`panel-${t}`, 'section', document);
    byId[`panel-${t}`] = el;
    return el;
  });

  [
    'pill-lessons', 'pill-missions', 'pill-quiz', 'pill-labs',
    'badge-lessons', 'badge-playbooks', 'badge-case-studies', 'badge-simulators', 'badge-terminal',
    'badge-field-guide', 'badge-cli', 'badge-quiz', 'badge-labs',
    'overall-pct', 'overall-fill', 'overall-detail',
    'track-strip', 'lesson-sidebar', 'lesson-content',
    'playbooks-root', 'case-studies-root', 'simulators-root', 'terminal-root', 'field-guide-root',
    'builder-template', 'builder-rig', 'builder-agent', 'builder-formula', 'builder-task',
    'builder-output', 'builder-copy-btn',
    'cli-search', 'cli-count-label', 'cli-categories', 'cli-grid',
    'quiz-score-pill', 'quiz-retake-btn', 'quiz-dots', 'quiz-body', 'quiz-summary',
    'labs-container', 'reset-progress-btn', 'toast',
    'hero-start-zero', 'hero-open-wizard', 'hero-open-terminal', 'hero-open-simulators'
  ].forEach(id => document.getElementById(id));

  byId['builder-template'].value = 'sling-formula';
  byId['builder-rig'].value = 'Gas_City_Tutor';
  byId['builder-agent'].value = 'agy-neon';
  byId['builder-formula'].value = 'mol-do-work';
  byId['builder-task'].value = 'Verify smoke test';

  const windowObj = {
    localStorage: storage,
    navigator: {
      clipboard: { writeText() { return Promise.resolve(); } }
    },
    setTimeout: () => 1,
    clearTimeout: () => {},
    console
  };
  windowObj.window = windowObj;
  windowObj.self = windowObj;
  windowObj.globalThis = windowObj;
  windowObj.document = document;

  const ctx = vm.createContext(windowObj);
  for (const relPath of scriptPaths) {
    const fullPath = path.join(rootDir, relPath);
    const code = fs.readFileSync(fullPath, 'utf8');
    vm.runInContext(code, ctx, { filename: relPath });
  }

  return {
    api: windowObj.__GAS_CITY_TUTOR__,
    GCT: windowObj.GCT,
    byId,
    document
  };
}

const storage = createMockStorage();
const app = bootApp(storage);
assert(app.api, 'Test handle __GAS_CITY_TUTOR__ should be attached');

// 4. Verify 4 Progressive Tracks & 14 Zero-to-Mastery Lessons
assert.strictEqual(app.api.TRACKS.length, 4, `Expected 4 learning tracks, got ${app.api.TRACKS.length}`);
assert.strictEqual(app.api.LESSONS.length, 14, `Expected 14 lessons, got ${app.api.LESSONS.length}`);
const lessonIds = Array.from(app.api.LESSONS, l => l.id);
['welcome', 'quickstart', 'agents', 'cities', 'rigs', 'beads', 'formulas', 'convoys', 'research-automation', 'comms', 'dolt-ops', 'free-token-economics', 'multi-repo-governance'].forEach(reqId => {
  assert(lessonIds.includes(reqId), `Missing required lesson id: ${reqId}`);
});

const agentsLesson = app.api.LESSONS.find(l => l.id === 'agents');
const roleNames = Array.from(agentsLesson.roles || [], r => r.name);
['Mayor', 'Deacon', 'Boot', 'Witness', 'Polecat', 'Refinery', 'Dogs'].forEach(r => {
  assert(roleNames.includes(r), `Missing role in agents lesson: ${r}`);
});
const tierLabels = Array.from(agentsLesson.tiers || [], t => t.label);
['Carbon', 'Neon', 'Hydrogen'].forEach(t => {
  assert(tierLabels.includes(t), `Missing Antigravity tier: ${t}`);
});

const formulasLesson = app.api.LESSONS.find(l => l.id === 'formulas');
const formulaIds = Array.from(formulasLesson.formulas || [], f => f.id);
['mol-do-work', 'mol-polecat-commit', 'mol-polecat-work', 'mol-idea-to-plan', 'mol-polecat-report', 'mol-review-quorum'].forEach(fid => {
  assert(formulaIds.includes(fid), `Missing formula in comparator: ${fid}`);
});

// Verify Lesson 13 (free-token-economics) & Lesson 14 (multi-repo-governance)
const freeLesson = app.api.LESSONS.find(l => l.id === 'free-token-economics');
assert(freeLesson && freeLesson.summary.includes('gc-free-router') && freeLesson.summary.includes('9,500') && freeLesson.summary.includes('cf-aig-authorization'), 'Lesson 13 must cover gc-free-router, 9,500-Neuron watermark, and cf-aig-authorization');
const govLesson = app.api.LESSONS.find(l => l.id === 'multi-repo-governance');
assert(govLesson && govLesson.summary.includes('2+1 Terminal') && govLesson.summary.includes('gc tutor govern --enable') && govLesson.summary.includes('gc tutor onboard-rig'), 'Lesson 14 must cover 2+1 Terminal Pattern, gc tutor govern --enable, and gc tutor onboard-rig');

// Verify every lesson widget (including Lesson 14 3-tab widget) mounts cleanly without error
for (const lesson of app.api.LESSONS) {
  const mount = app.document.createElement('div');
  app.GCT.CURRICULUM.renderLessonWidget(mount, lesson, app.api.appApi);
  assert(mount.innerHTML.trim().length > 20, `Lesson widget for ${lesson.id} rendered empty output`);
}
const govMount = app.document.createElement('div');
app.GCT.CURRICULUM.renderLessonWidget(govMount, govLesson, app.api.appApi);
const govTabs = govMount._childrenBySel && govMount._childrenBySel['[data-w14-tab]'];
assert(govTabs && govTabs.length === 3, 'Lesson 14 widget must render all 3 interactive tabs');
govTabs[1].click();
assert(govMount.innerHTML.includes('--start-suspended') && govMount.innerHTML.includes('.git/info/exclude'), 'Lesson 14 Tab 2 must render 5-Step Multi-Repo Rig Lifecycle');
govTabs[2].click();
assert(govMount.innerHTML.includes('gc import add https://github.com/behnker/Gas_City_Tutor --name tutor') && govMount.innerHTML.includes('gc tutor govern --enable'), 'Lesson 14 Tab 3 must render gc tutor govern bundle configurator');
console.log('PASS: 4 tracks, 14 Zero-to-Mastery lessons, roles, tiers, formulas, and all 14 interactive widgets verified');

// 5. Verify Playbook Wizard (6 missions + multi-repo-governance), Case Studies (7 showcases) & Field Guide (22 cards)
assert(app.api.PLAYBOOKS && Array.isArray(app.api.PLAYBOOKS.MISSIONS), 'PLAYBOOKS.MISSIONS must be exposed');
assert(app.api.PLAYBOOKS.MISSIONS.length >= 6, 'Expected at least 6 Playbook Wizard missions (including multi-repo-governance)');
assert(app.api.PLAYBOOKS.MISSIONS.some(m => m.id === 'free-token-stack'), 'Missing free-token-stack playbook mission');
assert(app.api.PLAYBOOKS.MISSIONS.some(m => m.id === 'multi-repo-governance'), 'Missing multi-repo-governance playbook mission');
const freePlan = app.api.PLAYBOOKS.generatePlaybookPlan({ missionId: 'free-token-stack', rigName: 'Gas_City_Tutor' });
['gc import add https://github.com/behnker/gc-free-router --name freerouter', 'save-cloudflare-key', 'gc freerouter add-key', 'gc freerouter status', 'freerouter-coding', 'freerouter-patrol'].forEach(token => {
  assert(freePlan.script.includes(token), `free-token-stack playbook script missing expected command/provider: ${token}`);
});
const govPlan = app.api.PLAYBOOKS.generatePlaybookPlan({ missionId: 'multi-repo-governance', rigName: 'billing-api' });
['gc tutor govern --enable', 'gc tutor onboard-rig', 'gc tutor auto-park --apply'].forEach(token => {
  assert(govPlan.script.includes(token), `multi-repo-governance playbook script missing expected command: ${token}`);
});
assert(app.byId['playbooks-root'].innerHTML.length > 100, 'Playbook Wizard must render into #playbooks-root');

assert(app.api.FIELD_GUIDE && Array.isArray(app.api.FIELD_GUIDE.ITEMS), 'FIELD_GUIDE.ITEMS must be exposed');
assert(app.api.FIELD_GUIDE.ITEMS.length >= 22, `Expected >= 22 DO/DONT Field Guide cards, got ${app.api.FIELD_GUIDE.ITEMS.length}`);
assert(app.api.FIELD_GUIDE.ITEMS.some(it => it.id === 'cloudflare-neuron-watermark-and-gateway-headers' && it.doCode.includes('cf-aig-authorization') && it.summary.includes('9,500')), 'Field Guide must include Cloudflare 9,500-Neuron watermark & cf-aig-authorization DO/DONT card');
assert(app.api.FIELD_GUIDE.ITEMS.some(it => it.id === 'multi-repo-mayor-prefix-and-2-plus-1-terminals' && it.summary.includes('2+1 Terminal')), 'Field Guide must include Multi-Repo Mayor Prefix Decomposition & 2+1 Terminals card');
assert(app.api.FIELD_GUIDE.ITEMS.some(it => it.id === 'zero-prompt-auto-governance-packv2' && it.doCode.includes('gc tutor govern --enable') && it.doCode.includes('gc tutor onboard-rig')), 'Field Guide must include Zero-Prompt Auto-Governance card');
assert(app.byId['field-guide-root'].innerHTML.length > 100, 'Field Guide must render into #field-guide-root');

assert(app.api.CASE_STUDIES && Array.isArray(app.api.CASE_STUDIES.STUDIES), 'CASE_STUDIES.STUDIES must be exposed');
assert(app.api.CASE_STUDIES.STUDIES.length >= 7, `Expected >= 7 Case Studies, got ${app.api.CASE_STUDIES.STUDIES.length}`);
assert(app.api.CASE_STUDIES.STUDIES.some(s => s.id === 'gc-free-router-10-vendor-waterfall'), 'Case Studies must include Case Study #7 for gc-free-router 10-vendor waterfall');
assert(app.byId['case-studies-root'].innerHTML.length > 100, 'Case Studies Showcase must render into #case-studies-root');
console.log(`PASS: Playbook Wizard (${app.api.PLAYBOOKS.MISSIONS.length} missions), Case Studies (${app.api.CASE_STUDIES.STUDIES.length} showcases) & Field Guide (${app.api.FIELD_GUIDE.ITEMS.length} DO/DONT cards) verified`);

// 6. Verify 5 Visual Simulators (including Build-to-Cleanup & 10-Provider Free-Token Waterfall) & Interactive Terminal Sandbox
assert(app.api.SIMULATORS && typeof app.api.SIMULATORS.mountSimulators === 'function', 'SIMULATORS must be exposed');
assert(Array.isArray(app.api.SIMULATORS.END_TO_END_STAGES) && app.api.SIMULATORS.END_TO_END_STAGES.length === 7, 'Expected 7 END_TO_END_STAGES in Build-to-Wisp-Cleanup visual pipeline');
assert(Array.isArray(app.api.SIMULATORS.FREE_TOKEN_PROVIDERS) && app.api.SIMULATORS.FREE_TOKEN_PROVIDERS.length === 11, 'Expected all 11 FREE_TOKEN_PROVIDERS (including OpenRouter) in simulators.js');
const ovhDef = app.api.SIMULATORS.FREE_TOKEN_PROVIDERS.find(p => p.id === 'ovhcloud');
assert(ovhDef && ovhDef.keyless === true && ovhDef.defaultConfigured === true && ovhDef.trainsOnDataLabel === 'No (Private-Safe)', 'OVHcloud AI Endpoints must be keyless, active by default, and No (Private-Safe)');
const orDef = app.api.SIMULATORS.FREE_TOKEN_PROVIDERS.find(p => p.id === 'openrouter');
assert(orDef && orDef.trainsOnDataLabel === 'Yes — Free Tier Logs/Trains (OSS Only)' && Array.isArray(orDef.activeDefaultModels) && orDef.activeDefaultModels.includes('qwen/qwen3-coder:free'), 'OpenRouter must expose :free active default models and Trains on Data? badge');
assert(typeof app.api.SIMULATORS.computeFreeTokenWaterfall === 'function', 'computeFreeTokenWaterfall must be exposed');
const pubWf = app.api.SIMULATORS.computeFreeTokenWaterfall({ privacyMode: 'public', kiloFree: true, cloudflareWorkersAi: true });
const privWf = app.api.SIMULATORS.computeFreeTokenWaterfall({ privacyMode: 'private', kiloFree: true, cloudflareWorkersAi: true });
assert(pubWf.paidQuotaSavedPct > 0 && privWf.privacyGuardActive === true && privWf.kiloRoutingAllowed === false, 'Waterfall simulator must enforce privacy guardrail on private repos');
assert.strictEqual(pubWf.neuronsWatermark, 9500, 'Waterfall simulator must enforce 9,500-Neuron Cloudflare watermark');
assert.strictEqual(pubWf.orderedProviders.length, 11, 'Waterfall simulator must return all 11 ordered providers');
assert(pubWf.importBootstrap.includes('gc import add https://github.com/behnker/gc-free-router --name freerouter') && pubWf.importBootstrap.includes('gc freerouter set-budget') && pubWf.cityToml.includes('freerouter-coding'), 'Waterfall generator must output gc import add + set-budget + freerouter-coding city.toml');

// Verify 429 / 9,500-Neuron instant failover & keyless OVHcloud fallback at $0.00 spend
const codingPrimary = pubWf.activePrimary.id;
const failoverWf = app.api.SIMULATORS.computeFreeTokenWaterfall({
  ring: 'gc-free-coding',
  privacyMode: 'public',
  exhaustedProviders: { [codingPrimary]: true, cloudflare: true }
});
assert(failoverWf.activePrimary && failoverWf.activePrimary.id !== codingPrimary && failoverWf.guaranteedSpendUsd === 0, 'Simulating 429 on primary provider must fail over immediately at $0.00 guaranteed spend');
assert.strictEqual(failoverWf.neuronsUsed, 9500, 'Simulating Cloudflare exhaustion must clamp at 9,500-Neuron pre-flight cap');

const privRingWf = app.api.SIMULATORS.computeFreeTokenWaterfall({ ring: 'gc-free-private' });
assert(privRingWf.privacyGuardActive === true && privRingWf.orderedProviders.filter(p => p.eligible).every(p => p.privacy === 'private-safe'), 'gc-free-private ring must strictly allow only private-safe endpoints');

const keylessOnlyCfg = {};
app.api.SIMULATORS.FREE_TOKEN_PROVIDERS.forEach(p => { keylessOnlyCfg[p.id] = Boolean(p.keyless); });
const keylessWf = app.api.SIMULATORS.computeFreeTokenWaterfall({ configuredProviders: keylessOnlyCfg });
assert(keylessWf.activePrimary && keylessWf.activePrimary.id === 'ovhcloud', 'OVHcloud keyless EU sandbox must serve out-of-the-box when 0 API keys are configured');
assert(app.byId['simulators-root'].innerHTML.length > 100, 'Visual Simulators must render into #simulators-root');
const simSubTabs = app.byId['simulators-root']._childrenBySel && app.byId['simulators-root']._childrenBySel['[data-sim-subtab]'];
assert(simSubTabs && simSubTabs.length === 5, 'Visual Simulators must expose 5 sub-tabs');
simSubTabs[4].click();
assert(
  app.byId['sim-active-body'].innerHTML.includes('OVHcloud AI Endpoints') &&
  app.byId['sim-active-body'].innerHTML.includes('OpenRouter') &&
  app.byId['sim-active-body'].innerHTML.includes('Trains on Your Data?') &&
  app.byId['sim-active-body'].innerHTML.includes('No (Private-Safe)') &&
  app.byId['sim-active-body'].innerHTML.includes('Yes — Free Tier Logs/Trains (OSS Only)') &&
  app.byId['sim-active-body'].innerHTML.includes('gc-free-coding'),
  'Waterfall simulator UI must render all 11 providers, Trains on Your Data? badges & capability rings'
);
const exhaustBtns = app.byId['sim-active-body']._childrenBySel && app.byId['sim-active-body']._childrenBySel['[data-wf-exhaust]'];
assert(exhaustBtns && exhaustBtns.length === 11, 'Waterfall simulator UI must render 11 provider 429/Neuron exhaustion toggles');
exhaustBtns[0].click();
assert(app.byId['sim-active-body'].innerHTML.includes('SKIP'), 'Clicking Simulate 429 on #1 provider must render live failover trace skip');

assert(app.api.TERMINAL && typeof app.api.TERMINAL.createVirtualCity === 'function', 'TERMINAL engine must be exposed');
assert(Array.isArray(app.api.TERMINAL.MISSIONS) && app.api.TERMINAL.MISSIONS.length >= 5, 'Expected >= 5 Terminal Sandbox missions');
assert(app.byId['terminal-root'].innerHTML.length > 100, 'Terminal Sandbox must render into #terminal-root');

const vCity = app.api.TERMINAL.createVirtualCity();
const docRes = app.api.TERMINAL.executeCommand(vCity, 'gc doctor');
assert(docRes && String(docRes.output || '').length > 10, 'Virtual terminal must execute gc doctor');
const createRes = app.api.TERMINAL.executeCommand(vCity, 'gc bd create "Build auth module"');
assert(createRes && String(createRes.output || '').length > 5, 'Virtual terminal must execute gc bd create');
const reportRes = app.api.TERMINAL.executeCommand(vCity, 'gc sling Gas_City_Tutor/gastown.polecat "Audit Dolt queries" --on mol-polecat-report');
assert(reportRes && String(reportRes.output || '').length > 5, 'Virtual terminal must execute gc sling --on mol-polecat-report');
const frStatusRes = app.api.TERMINAL.executeCommand(vCity, 'gc freerouter status');
assert(frStatusRes && frStatusRes.ok && frStatusRes.output.includes('9,500') && frStatusRes.output.includes('OVHcloud'), 'Virtual terminal must support gc freerouter status');
const frModelsRes = app.api.TERMINAL.executeCommand(vCity, 'gc freerouter models --ring coding --privacy private');
assert(frModelsRes && frModelsRes.ok && frModelsRes.output.includes('private-safe') && !frModelsRes.output.includes('gemini-2.5-flash '), 'Virtual terminal must support gc freerouter models with --ring & --privacy filters');
const frBudgetRes = app.api.TERMINAL.executeCommand(vCity, 'gc freerouter set-budget 0');
assert(frBudgetRes && frBudgetRes.ok && frBudgetRes.output.includes('$0.00'), 'Virtual terminal must support gc freerouter set-budget');
const govRes = app.api.TERMINAL.executeCommand(vCity, 'gc tutor govern --enable');
assert(govRes && govRes.ok && govRes.output.includes('rig-governance') && vCity.governanceEnabled === true, 'Virtual terminal must support gc tutor govern --enable');
const onboardRes = app.api.TERMINAL.executeCommand(vCity, 'gc tutor onboard-rig ~/projects/billing-api --private');
assert(onboardRes && onboardRes.ok && onboardRes.output.includes('freerouter-private') && vCity.rigs.some(r => r.name === 'billing-api' && r.suspended === true), 'Virtual terminal must support gc tutor onboard-rig');
const autoParkRes = app.api.TERMINAL.executeCommand(vCity, 'gc tutor auto-park');
assert(autoParkRes && autoParkRes.ok && autoParkRes.output.includes('auto-park'), 'Virtual terminal must support gc tutor auto-park');
console.log(`PASS: 5 Visual Simulators (7-stage Build-to-Cleanup + 11-Vendor FreeRouter Waterfall) & Stateful Virtual Terminal Sandbox (${app.api.TERMINAL.MISSIONS.length} missions + gc tutor govern & gc freerouter) verified`);

// 7. Verify 86+ CLI Cheat Sheet & 11-Pattern Workflow Builder
assert(app.api.CLI_COMMANDS.length >= 86, `Expected >= 86 CLI commands, got ${app.api.CLI_COMMANDS.length}`);
assert(app.api.getFilteredCommands('hook', 'All').some(c => c.cmd.includes('gc hook --claim --drain-ack --json')), 'Search for "hook" must match gc hook');
assert(app.api.getFilteredCommands('wisps', 'All').length >= 1, 'Search for "wisps" must match wisp compaction commands');
assert(app.api.getFilteredCommands('kilo', 'All').length >= 1, 'Search for "kilo" must match Kilo CLI free-tier commands');
assert(app.api.getFilteredCommands('freerouter', 'All').length >= 6, 'Search for "freerouter" must match gc freerouter status/doctor/models/add-key/set-budget/serve CLI cards');
assert(app.api.getFilteredCommands('govern', 'All').some(c => c.cmd.includes('gc tutor govern')), 'Search for "govern" must match gc tutor govern CLI card');
assert(app.api.getFilteredCommands('onboard-rig', 'All').some(c => c.cmd.includes('gc tutor onboard-rig')), 'Search for "onboard-rig" must match gc tutor onboard-rig CLI card');
assert(app.api.getFilteredCommands('auto-park', 'All').some(c => c.cmd.includes('gc tutor auto-park')), 'Search for "auto-park" must match gc tutor auto-park CLI card');
assert(app.api.getFilteredCommands('order', 'All').length >= 1, 'Search for "order" must match automation orders');
assert(app.api.getFilteredCommands('converge', 'All').length >= 1, 'Search for "converge" must match convergence loops');
assert(app.api.getFilteredCommands('agy-gc', 'All').length >= 1, 'Search for "agy-gc" must match WSL2 setup commands');
assert(app.byId['cli-grid'].innerHTML.includes('data-copy-cmd='), 'CLI cheat sheet must render copy buttons');

byIdResetForBuilder: {
  app.byId['builder-template'].value = 'sling-formula';
  app.byId['builder-rig'].value = 'Gas_City_Tutor';
  app.byId['builder-agent'].value = 'agy-neon';
  app.byId['builder-formula'].value = 'mol-do-work';
  const snippet = app.api.buildWorkflowSnippet();
  assert(snippet.includes('Gas_City_Tutor/agy-neon') && snippet.includes('mol-do-work'), 'Workflow builder should generate sling formula snippet');
}
console.log(`PASS: CLI reference (${app.api.CLI_COMMANDS.length} commands), filters, copy buttons, and workflow builder verified`);

// 8. Verify 12-Question Mastery Quiz, Labs & localStorage Persistence across reloads
assert.strictEqual(app.api.QUIZ_QUESTIONS.length, 12, `Expected 12 quiz questions, got ${app.api.QUIZ_QUESTIONS.length}`);
assert(app.api.GUIDED_LABS.length >= 6, `Expected >= 6 guided labs, got ${app.api.GUIDED_LABS.length}`);

app.byId['toggle-lesson-done'].click();
app.api.appApi.completeSandboxMission(app.api.TERMINAL.MISSIONS[0].id);

for (let i = 0; i < app.api.QUIZ_QUESTIONS.length; i++) {
  const q = app.api.QUIZ_QUESTIONS[i];
  assert(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < 4, `Question ${i + 1} invalid correct index`);
  const boundOpts = app.byId['quiz-body']._childrenBySel && app.byId['quiz-body']._childrenBySel['[data-quiz-opt]'];
  assert(boundOpts && boundOpts.length === 4, `Question ${i + 1} should render 4 options`);
  boundOpts[q.correct].click();
  if (i < app.api.QUIZ_QUESTIONS.length - 1) {
    app.byId['quiz-next'].click();
  }
}

const persistedRaw = storage.getItem(app.api.STORAGE_KEY);
assert(persistedRaw, 'State must be saved to localStorage');
const persisted = JSON.parse(persistedRaw);
assert.strictEqual(persisted.quizBestScore, 12, `Expected quizBestScore=12 in localStorage, got ${persisted.quizBestScore}`);
assert(persisted.completedLessons.length >= 1, 'Completed lessons must persist in localStorage');
assert(persisted.completedMissions.length >= 1, 'Completed sandbox missions must persist in localStorage');

const reloaded = bootApp(storage);
assert.strictEqual(reloaded.api.getState().quizBestScore, 12, 'Reloaded app must restore quizBestScore=12');
assert(reloaded.api.getState().completedLessons.length >= 1, 'Reloaded app must restore completedLessons');
assert.strictEqual(reloaded.api.getState().completedMissions.length, 1, 'Reloaded app must restore completedMissions');
console.log('PASS: 12-question Mastery Quiz, Guided Labs, and localStorage persistence across reload verified');

// 9. Verify Shareable #hash Deep-Link Routing & Share Link Button
assert(typeof reloaded.api.parseHashRoute === 'function' && typeof reloaded.api.applyHashRoute === 'function', 'Hash routing API must be exposed');
reloaded.api.applyHashRoute('#case-studies');
assert.strictEqual(reloaded.api.getState().activeTab, 'case-studies', '#case-studies hash must switch to case-studies tab');
assert.strictEqual(reloaded.api.buildCurrentHash(), '#case-studies', 'buildCurrentHash() should reflect #case-studies');

reloaded.api.applyHashRoute('#lesson=beads');
assert.strictEqual(reloaded.api.getState().activeTab, 'lessons', '#lesson=beads hash must switch to lessons tab');
assert.strictEqual(reloaded.api.getState().activeLessonId, 'beads', '#lesson=beads hash must select beads lesson');
assert.strictEqual(reloaded.api.buildCurrentHash(), '#lesson=beads', 'buildCurrentHash() should reflect #lesson=beads');

reloaded.api.applyHashRoute('#cli=converge');
assert.strictEqual(reloaded.api.getState().activeTab, 'cli', '#cli=converge hash must switch to cli tab');

reloaded.api.applyHashRoute('#quiz=5');
assert.strictEqual(reloaded.api.getState().activeTab, 'quiz', '#quiz=5 hash must switch to quiz tab');
assert.strictEqual(reloaded.api.getState().quizCurrent, 4, '#quiz=5 hash must jump to 0-based index 4');
console.log('PASS: Shareable #hash URL deep-linking (#case-studies, #lesson=beads, #cli=converge, #quiz=5) verified');

console.log('ALL GAS_CITY_TUTOR V2 SMOKE TESTS PASSED');
NODE_EOF

# 10. Guard against stale/placeholder 404 GitHub or pages.dev links across the Tutor
if grep -rnE '(github\.com/gastownhall/Gas_City_Tutor|github\.com/acme/|github\.com/behnker/oss-|gas-city-tutor\.pages\.dev/llms\.txt)' \
  index.html llms.txt README.md pack.toml js/ skills/ commands/; then
  echo "FAIL: Found stale or 404 example URL in Gas_City_Tutor" >&2
  exit 1
fi
echo "PASS: Zero stale or 404 example GitHub URLs across all Tutor modules"
