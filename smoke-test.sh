#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

echo "==> Gas_City_Tutor v3.2 Smoke Test"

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
  "js/glossary.js"
  "js/curriculum.js"
  "js/ecosystem.js"
  "js/playbooks.js"
  "js/field-guide.js"
  "js/simulators.js"
  "js/terminal-sandbox.js"
  "js/case-studies.js"
  "js/reference-data.js"
  "js/app.js"
  "assets/gas-city-characters.jpg"
  "assets/gas-city-lexicon.jpg"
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

# A client must not be named in this public repo or on the site. Only the SHA-256
# of the lowercased name is kept here, so this check does not name it either.
node - <<'NODE_EOF'
const fs = require('fs');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const LENGTH = 6;
const SHA256 = 'b80816ae9f6a1450ac46f808a93b43be7323f636dce59b2edd1357e93be03b75';
const PUBLISHED = ['index.html', 'llms.txt', '_headers', 'css', 'js', 'assets', 'gcds'];

const seen = new Map();
const banned = word => {
  if (!seen.has(word)) seen.set(word, crypto.createHash('sha256').update(word).digest('hex') === SHA256);
  return seen.get(word);
};
// Every run of LENGTH letters, so the name is also found inside a longer word.
const find = text => {
  for (const m of text.toLowerCase().matchAll(new RegExp(`(?=([a-z]{${LENGTH}}))`, 'g'))) {
    if (banned(m[1])) return m.index;
  }
  return -1;
};
// CI logs are public too: never print the name back.
const mask = s => {
  for (let at = find(s); at !== -1; at = find(s)) s = `${s.slice(0, at)}***${s.slice(at + LENGTH)}`;
  return s;
};
const walk = p => {
  if (!fs.existsSync(p)) return [];
  return fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap(n => walk(`${p}/${n}`)) : [p];
};

const files = new Set(PUBLISHED.flatMap(walk));
try {
  execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    .split('\0').filter(Boolean).forEach(f => files.add(f));
} catch (_) {
  console.log('NOTE: not a git checkout, so only the published files are checked for a banned name');
}

const hits = [];
for (const file of files) {
  if (find(file) !== -1) hits.push(`${mask(file)} (file name)`);
  if (!fs.existsSync(file)) continue;
  const text = fs.readFileSync(file, 'latin1');
  const at = find(text);
  if (at !== -1) hits.push(`${mask(file)}:${text.slice(0, at).split('\n').length}`);
}
if (hits.length) {
  console.error(`FAIL: a client name that must not be published appears in:\n  ${hits.join('\n  ')}`);
  process.exit(1);
}
console.log(`PASS: no banned client name in ${files.size} tracked and published files`);
NODE_EOF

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
  "js/glossary.js"
  "js/curriculum.js"
  "js/ecosystem.js"
  "js/playbooks.js"
  "js/field-guide.js"
  "js/simulators.js"
  "js/terminal-sandbox.js"
  "js/case-studies.js"
  "js/reference-data.js"
  "js/app.js"
  "assets/gas-city-characters.jpg"
  "assets/gas-city-lexicon.jpg"
  "assets/community/reef-diorama.svg"
  "assets/community/gascity-registry-18-packs.svg"
  "gcds/fonts.css"
  "gcds/tokens.css"
  "gcds/base.css"
  "gcds/components.css"
  "gcds/icons.svg"
  "gcds/theme.js"
)

for f in "${HTTP_CHECK_FILES[@]}"; do
  HTTP_CODE="$(curl -fsS -o /dev/null -w '%{http_code}' "http://127.0.0.1:${PORT}/${f}")"
  if [ "$HTTP_CODE" != "200" ]; then
    echo "FAIL: HTTP ${HTTP_CODE} for http://127.0.0.1:${PORT}/${f}" >&2
    exit 1
  fi
done
echo "PASS: Served index.html, /llms.txt, css/styles.css, all 11 modular JS files, and visual assets over HTTP 200"

node - "$ROOT_DIR" <<'NODE_EOF'
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const rootDir = process.argv[2];
const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(rootDir, 'css/styles.css'), 'utf8');
const packToml = fs.readFileSync(path.join(rootDir, 'pack.toml'), 'utf8');
const wranglerToml = fs.readFileSync(path.join(rootDir, 'wrangler.toml'), 'utf8');
const workflowYml = fs.readFileSync(path.join(rootDir, '.github/workflows/ci-and-deploy.yml'), 'utf8');

assert(/version\s*=\s*"3\.2\.0"/.test(packToml), 'pack.toml must declare version = "3.2.0"');
assert(html.includes('v3.2'), 'index.html header badge must reflect v3.2');

// 1. Steampunk-Glassmorphic CSS tokens, Staging & External Script Security Check
assert(!/<script[^>]+src=["']https?:\/\//i.test(html), 'index.html must not load external scripts');
assert(!/<link[^>]+href=["']https?:\/\/[^"']+["'][^>]*>/i.test(html), 'index.html must not contain external <link> resources');
assert(!/@import\s+url\(["']?https?:\/\//i.test(css), 'styles.css must not @import external CSS');
const gcdsCss = fs.readFileSync(path.join(rootDir, 'gcds/tokens.css'), 'utf8');
['--gc-navy-900', '--gc-navy-880', '--gc-navy-820', '--gc-gold-300', '--gc-gold-400', '--gc-gold-600', '--gc-gradient-gold', '--gc-product-beads'].forEach(tok => {
  assert(gcdsCss.includes(tok), `gcds/tokens.css missing required GCDS token: ${tok}`);
});
assert(gcdsCss.includes('[data-theme="light"]'), 'gcds/tokens.css missing Daylight Paper light theme block');
['--bg-0: var(--gc-surface-page)', '--neon: var(--gc-text-link)', '--amber: var(--gc-accent)', '--carbon: var(--gc-product-recall-text)', '--hydrogen: var(--gc-success)', '--danger: var(--gc-danger)', '.glass-panel', 'backdrop-filter: blur(14px)'].forEach(tok => {
  assert(css.includes(tok), `css/styles.css missing required alias/selector: ${tok}`);
});
['gcds/fonts.css', 'gcds/tokens.css', 'gcds/base.css', 'gcds/components.css'].forEach(href => {
  assert(html.includes(href), `index.html must link ${href}`);
});
assert(/cp -r index\.html llms\.txt _headers css js assets gcds \.cloudflare-dist\//.test(wranglerToml), 'wrangler.toml must stage assets into .cloudflare-dist/');
assert(/cp -r index\.html llms\.txt _headers css js assets gcds _site\//.test(workflowYml), 'ci-and-deploy.yml must stage assets into _site/');
console.log('PASS: GCDS-synced CSS, Daylight Paper theme, self-hosted fonts, and Cloudflare/Pages asset staging verified');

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
    _listeners: {},
    addEventListener(evt, fn) { (this._listeners[evt] = this._listeners[evt] || []).push(fn); },
    execCommand() { return true; }
  };
  document.documentElement = makeElement('html', 'html', document);
  document.body = makeElement('body', 'body', document);

  const tabNames = ['lessons', 'ecosystem', 'playbooks', 'case-studies', 'simulators', 'terminal', 'field-guide', 'cli', 'quiz', 'labs'];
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
    'mode-beginner-btn', 'mode-operator-btn', 'unlock-operator-tabs-btn',
    'theme-toggle-btn', 'open-glossary-btn', 'close-glossary-btn',
    'jargon-popover', 'glossary-modal', 'glossary-search', 'glossary-categories', 'glossary-grid', 'glossary-count',
    'visual-lightbox-modal', 'lightbox-img', 'lightbox-caption', 'close-lightbox-btn',
    'pill-lessons', 'pill-missions', 'pill-quiz', 'pill-labs',
    'badge-lessons', 'badge-ecosystem', 'badge-playbooks', 'badge-case-studies', 'badge-simulators', 'badge-terminal',
    'badge-field-guide', 'badge-cli', 'badge-quiz', 'badge-labs',
    'overall-pct', 'overall-fill', 'overall-detail',
    'brass-conveyor-mount', 'track-strip', 'lesson-sidebar', 'lesson-content',
    'ecosystem-root', 'playbooks-root', 'case-studies-root', 'simulators-root', 'terminal-root', 'field-guide-root',
    'builder-template', 'builder-rig', 'builder-agent', 'builder-formula', 'builder-task',
    'builder-output', 'builder-copy-btn',
    'cli-search', 'cli-count-label', 'cli-categories', 'cli-grid',
    'quiz-score-pill', 'quiz-retake-btn', 'quiz-dots', 'quiz-body', 'quiz-summary',
    'labs-container', 'reset-progress-btn', 'share-link-btn', 'toast',
    'hero-start-zero', 'hero-open-ecosystem', 'hero-open-wizard', 'hero-open-cases', 'hero-open-terminal', 'hero-open-simulators'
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
    console,
    addEventListener: () => {}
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

// 4. Verify 4 Progressive Tracks & 16 Zero-to-Mastery Lessons
assert.strictEqual(app.api.TRACKS.length, 4, `Expected 4 learning tracks, got ${app.api.TRACKS.length}`);
assert.strictEqual(app.api.LESSONS.length, 16, `Expected 16 lessons, got ${app.api.LESSONS.length}`);
const lessonIds = Array.from(app.api.LESSONS, l => l.id);
['welcome', 'quickstart', 'agents', 'cities', 'rigs', 'beads', 'formulas', 'convoys', 'research-automation', 'comms', 'dolt-ops', 'free-token-economics', 'multi-repo-governance', 'video-music-studio', 'session-recovery-continuity'].forEach(reqId => {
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

// Verify Lesson 15 (video-music-studio) & Lesson 16 (session-recovery-continuity)
const videoLesson = app.api.LESSONS.find(l => l.id === 'video-music-studio');
assert(videoLesson && videoLesson.summary.includes('Remotion') && videoLesson.summary.includes('script-review.mjs') && videoLesson.summary.includes('lantern-reel-showcase.example'), 'Lesson 15 must cover Remotion, script-review.mjs, and lantern-reel-showcase.example');
const recoveryLesson = app.api.LESSONS.find(l => l.id === 'session-recovery-continuity');
assert(recoveryLesson && recoveryLesson.summary.includes('gc session attach') && recoveryLesson.summary.includes('/resume') && recoveryLesson.summary.includes('Claude Code') && recoveryLesson.summary.includes('Codex') && recoveryLesson.summary.includes('Pi'), 'Lesson 16 must cover gc session attach, /resume, Claude Code, Codex, and Pi');

// Verify Lesson 13 (free-token-economics) & Lesson 14 (multi-repo-governance) & Lesson 15 (video-music-studio)
const freeLesson = app.api.LESSONS.find(l => l.id === 'free-token-economics');
assert(freeLesson && freeLesson.summary.includes('gc-free-router') && freeLesson.summary.includes('9,500') && freeLesson.summary.includes('cf-aig-authorization'), 'Lesson 13 must cover gc-free-router, 9,500-Neuron watermark, and cf-aig-authorization');
const govLesson = app.api.LESSONS.find(l => l.id === 'multi-repo-governance');
assert(govLesson && govLesson.summary.includes('2+1 Terminal') && govLesson.summary.includes('gc tutor govern --enable') && govLesson.summary.includes('gc tutor onboard-rig'), 'Lesson 14 must cover 2+1 Terminal Pattern, gc tutor govern --enable, and gc tutor onboard-rig');

// Verify every lesson widget (including Lesson 14 3-tab widget & Lesson 15 3-tab widget) mounts cleanly without error
for (const lesson of app.api.LESSONS) {
  const mount = app.document.createElement('div');
  app.GCT.CURRICULUM.renderLessonWidget(mount, lesson, app.api.appApi);
  assert(mount.innerHTML.trim().length > 20, `Lesson widget for ${lesson.id} rendered empty output`);
}
const videoMount = app.document.createElement('div');
app.GCT.CURRICULUM.renderLessonWidget(videoMount, videoLesson, app.api.appApi);
const videoTabs = videoMount._childrenBySel && videoMount._childrenBySel['[data-w15-tab]'];
assert(videoTabs && videoTabs.length === 3, 'Lesson 15 widget must render all 3 interactive tabs');
videoTabs[1].click();
assert(videoMount.innerHTML.includes('neon-launch') && videoMount.innerHTML.includes('steampunk-glass') && videoMount.innerHTML.includes('aurora-zen') && videoMount.innerHTML.includes('daylight-editorial') && videoMount.innerHTML.includes('executive-minimal'), 'Lesson 15 Tab 2 must render all 5 theme templates');
videoTabs[2].click();
assert(videoMount.innerHTML.includes('script-review.mjs') && videoMount.innerHTML.includes('publish-cloudflare-pages.sh'), 'Lesson 15 Tab 3 must render copyable setup & render commands');


const govMount = app.document.createElement('div');
app.GCT.CURRICULUM.renderLessonWidget(govMount, govLesson, app.api.appApi);
const govTabs = govMount._childrenBySel && govMount._childrenBySel['[data-w14-tab]'];
assert(govTabs && govTabs.length === 3, 'Lesson 14 widget must render all 3 interactive tabs');

govTabs[1].click();
assert(govMount.innerHTML.includes('--start-suspended') && govMount.innerHTML.includes('.git/info/exclude'), 'Lesson 14 Tab 2 must render 5-Step Multi-Repo Rig Lifecycle');
govTabs[2].click();
assert(govMount.innerHTML.includes('gc import add https://github.com/behnker/Gas_City_Tutor --name tutor') && govMount.innerHTML.includes('gc tutor govern --enable'), 'Lesson 14 Tab 3 must render gc tutor govern bundle configurator');

const recMount = app.document.createElement('div');
app.GCT.CURRICULUM.renderLessonWidget(recMount, recoveryLesson, app.api.appApi);
const recTabs = recMount._childrenBySel && recMount._childrenBySel['[data-w16-tab]'];
assert(recTabs && recTabs.length === 3, 'Lesson 16 widget must render all 3 interactive tabs');
assert(recMount.innerHTML.includes('gc session attach gastown.mayor'), 'Lesson 16 Tab 1 must render tmux reattach command');
recTabs[1].click();
assert(recMount.innerHTML.includes('Claude Code (claude)') && recMount.innerHTML.includes('OpenAI Codex (codex)') && recMount.innerHTML.includes('Pi Coding Agent (pi)'), 'Lesson 16 Tab 2 must render CLI Transcript Silo selector across agy, Claude, Codex, Pi & Kilo');
recTabs[2].click();
assert(recMount.innerHTML.includes('gc handoff') && recMount.innerHTML.includes('gc session reset gastown.mayor'), 'Lesson 16 Tab 3 must render cross-provider handoff & reset ritual');
console.log('PASS: 4 tracks, 16 Zero-to-Mastery lessons, roles, tiers, formulas, and all 16 interactive widgets verified');

// 5. Verify Playbook Wizard (6 missions + multi-repo-governance), Case Studies (7 showcases) & Field Guide (22 cards)
assert(app.api.PLAYBOOKS && Array.isArray(app.api.PLAYBOOKS.MISSIONS), 'PLAYBOOKS.MISSIONS must be exposed');
assert(app.api.PLAYBOOKS.MISSIONS.length >= 7, 'Expected at least 7 Playbook Wizard missions (including video-music-studio)');
assert(app.api.PLAYBOOKS.MISSIONS.some(m => m.id === 'free-token-stack'), 'Missing free-token-stack playbook mission');
assert(app.api.PLAYBOOKS.MISSIONS.some(m => m.id === 'multi-repo-governance'), 'Missing multi-repo-governance playbook mission');
assert(app.api.PLAYBOOKS.MISSIONS.some(m => m.id === 'video-music-studio'), 'Missing video-music-studio playbook mission');
const freePlan = app.api.PLAYBOOKS.generatePlaybookPlan({ missionId: 'free-token-stack', rigName: 'Gas_City_Tutor' });
['gc import add https://github.com/behnker/gc-free-router --name freerouter', 'save-cloudflare-key', 'gc freerouter add-key', 'gc freerouter status', 'freerouter-coding', 'freerouter-patrol'].forEach(token => {
  assert(freePlan.script.includes(token), `free-token-stack playbook script missing expected command/provider: ${token}`);
});
const govPlan = app.api.PLAYBOOKS.generatePlaybookPlan({ missionId: 'multi-repo-governance', rigName: 'billing-api' });
['gc tutor govern --enable', 'gc tutor onboard-rig', 'gc tutor auto-park --apply'].forEach(token => {
  assert(govPlan.script.includes(token), `multi-repo-governance playbook script missing expected command: ${token}`);
});
const videoPlan = app.api.PLAYBOOKS.generatePlaybookPlan({ missionId: 'video-music-studio', rigName: 'showcase' });
['remotion render', 'script-review.mjs', 'publish-cloudflare-pages.sh', '-14 LUFS', 'faststart', 'lantern-reel-showcase.example'].forEach(token => {
  assert(videoPlan.script.includes(token), `video-music-studio playbook script missing expected command/token: ${token}`);
});
assert(app.byId['playbooks-root'].innerHTML.length > 100, 'Playbook Wizard must render into #playbooks-root');

assert(app.api.FIELD_GUIDE && Array.isArray(app.api.FIELD_GUIDE.ITEMS), 'FIELD_GUIDE.ITEMS must be exposed');
assert(app.api.FIELD_GUIDE.ITEMS.length >= 23, `Expected >= 23 DO/DONT Field Guide cards, got ${app.api.FIELD_GUIDE.ITEMS.length}`);
assert(app.api.FIELD_GUIDE.ITEMS.some(it => it.id === 'cross-provider-handoff-and-session-recovery' && it.doCode.includes('gc handoff')), 'Field Guide must include Cross-Provider Handoff & Session Recovery DO/DONT card');
assert(app.api.FIELD_GUIDE.ITEMS.some(it => it.id === 'cloudflare-neuron-watermark-and-gateway-headers' && it.doCode.includes('cf-aig-authorization') && it.summary.includes('9,500')), 'Field Guide must include Cloudflare 9,500-Neuron watermark & cf-aig-authorization DO/DONT card');
assert(app.api.FIELD_GUIDE.ITEMS.some(it => it.id === 'multi-repo-mayor-prefix-and-2-plus-1-terminals' && it.summary.includes('2+1 Terminal')), 'Field Guide must include Multi-Repo Mayor Prefix Decomposition & 2+1 Terminals card');
assert(app.api.FIELD_GUIDE.ITEMS.some(it => it.id === 'zero-prompt-auto-governance-packv2' && it.doCode.includes('gc tutor govern --enable') && it.doCode.includes('gc tutor onboard-rig')), 'Field Guide must include Zero-Prompt Auto-Governance card');
assert(app.byId['field-guide-root'].innerHTML.length > 100, 'Field Guide must render into #field-guide-root');

assert(app.api.CASE_STUDIES && Array.isArray(app.api.CASE_STUDIES.STUDIES), 'CASE_STUDIES.STUDIES must be exposed');
assert(app.api.CASE_STUDIES.STUDIES.length >= 8, `Expected >= 8 Case Studies, got ${app.api.CASE_STUDIES.STUDIES.length}`);
assert(app.api.CASE_STUDIES.STUDIES.some(s => s.id === 'gc-free-router-10-vendor-waterfall'), 'Case Studies must include Case Study #7 for gc-free-router 10-vendor waterfall');
assert(app.api.CASE_STUDIES.STUDIES.some(s => s.id === 'lantern-reel-video-showcase'), 'Case Studies must include Case Study #8 (lantern-reel-video-showcase)');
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
assert(app.api.CLI_COMMANDS.length >= 88, `Expected >= 88 CLI commands, got ${app.api.CLI_COMMANDS.length}`);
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
assert(app.api.GUIDED_LABS.length >= 7, `Expected >= 7 guided labs, got ${app.api.GUIDED_LABS.length}`);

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

reloaded.api.applyHashRoute('#ecosystem');
assert.strictEqual(reloaded.api.getState().activeTab, 'ecosystem', '#ecosystem hash must switch to ecosystem tab');
assert.strictEqual(reloaded.api.buildCurrentHash(), '#ecosystem', 'buildCurrentHash() should reflect #ecosystem');

reloaded.api.applyHashRoute('#tab=cli');
assert.strictEqual(reloaded.api.getState().activeTab, 'cli', '#tab=cli hash must switch to cli tab');

reloaded.api.applyHashRoute('#tab=ecosystem');
assert.strictEqual(reloaded.api.getState().activeTab, 'ecosystem', '#tab=ecosystem hash must switch to ecosystem tab');
console.log('PASS: Shareable #hash URL deep-linking (#case-studies, #ecosystem, #tab=cli, #tab=ecosystem, #lesson=beads, #cli=converge, #quiz=5) verified');

// 10. Verify v3.1 Beginner/Operator Mode, Daylight Paper Theme, 36+ Jargon Glossary, Visuals & Ecosystem, Brass Conveyor & Micro-Practices
const freshStorage = createMockStorage();
const freshV3 = bootApp(freshStorage);
assert.strictEqual(freshV3.api.getState().experienceMode, 'beginner', 'Brand-new users must default to experienceMode="beginner"');
assert.strictEqual(freshV3.api.getState().activeTrackId, 'foundations', 'Brand-new Beginner Mode must default activeTrackId to "foundations"');
assert(freshV3.document.body.classList.contains('mode-beginner'), 'document.body must carry mode-beginner class on initial load');
assert(freshV3.byId['track-strip'].innerHTML.includes('data-track-jump="all"'), '#track-strip must expose the "All 16 Lessons" track filter chip');

freshV3.byId['mode-operator-btn'].click();
assert.strictEqual(freshV3.api.getState().experienceMode, 'operator', 'Clicking #mode-operator-btn must switch to operator mode');
assert(freshV3.document.body.classList.contains('mode-operator'), 'document.body must carry mode-operator class in Operator Mode');

// gcds/theme.js listens on document for clicks inside .gc-theme-toggle
assert(/<button class="[^"]*gc-theme-toggle[^"]*" id="theme-toggle-btn"/.test(html), '#theme-toggle-btn must be a .gc-theme-toggle');
const toggleClick = { target: { closest: sel => (sel === '.gc-theme-toggle' ? freshV3.byId['theme-toggle-btn'] : null) } };
freshV3.document._listeners.click.forEach(fn => fn(toggleClick));
assert.strictEqual(freshV3.api.getTheme(), 'light', 'Clicking #theme-toggle-btn must toggle Daylight Paper light theme');
assert.strictEqual(freshV3.document.documentElement.dataset.theme, 'light', 'html[data-theme="light"] must be set');
assert.strictEqual(freshStorage.getItem('gascity:theme'), 'light', 'The theme choice must be saved under gascity:theme, the key every Gas City tool uses');
const savedLight = bootApp(createMockStorage({ 'gascity:theme': 'light' }));
assert.strictEqual(savedLight.document.documentElement.dataset.theme, 'light', 'A saved gascity:theme=light must be applied on load');

// Verify Glossary (36+ required terms + inline jargon tooltips + code-block purity)
assert(freshV3.api.GLOSSARY && Array.isArray(freshV3.api.GLOSSARY.TERMS), 'GLOSSARY.TERMS must be exposed');
assert(freshV3.api.GLOSSARY.TERMS.length >= 47, `Expected >= 47 glossary terms, got ${freshV3.api.GLOSSARY.TERMS.length}`);
[
  'Mayor', 'Polecat', 'Witness', 'Refinery', 'Deacon', 'Dog',
  'Rig', 'Bead', 'Wisp', 'Sling', 'Convoy', 'Formula', 'Molecule', 'Hook',
  'Dolt', 'Worktree', 'PackV2', 'Registry', 'WSL', 'Ubuntu', 'tmux',
  'FreeRouter', 'Waterfall', 'Neurons', 'TPM', 'Zero-Train', 'Critical τ=0',
  'The Reef', 'Cairn', 'Wasteland', 'Human Gate', 'Build Factory',
  'AST', 'MCP', 'OIDC', 'Prompt Injection', 'Remotion', 'Auto-Ducking', 'LUFS', 'Faststart',
  'Wake Mode', 'Handoff', 'Transcript Silo'
].forEach(term => {
  const entry = freshV3.api.GLOSSARY.lookupTerm(term);
  assert(entry && entry.plain && entry.analogy, `Missing required glossary term or plain/analogy fields: ${term}`);
});

const annotatedSample = freshV3.api.GLOSSARY.annotateProseHtml('<p>The Mayor dispatches a Polecat with <code>gc sling Polecat Bead</code>.</p>');
assert(annotatedSample.includes('class="jargon-term" data-jargon="Mayor"'), 'Prose outside <code> must wrap Mayor as .jargon-term');
assert(annotatedSample.includes('<code>gc sling Polecat Bead</code>'), '<code> blocks must remain 100% untouched by jargon wrapping');
['lesson-content', 'ecosystem-root', 'case-studies-root', 'field-guide-root'].forEach(cid => {
  assert(freshV3.byId[cid].innerHTML.includes('class="jargon-term"'), `#${cid} must render inline clickable .jargon-term tooltips`);
});
freshV3.api.GLOSSARY.openPopoverForTerm('Bead');
assert(freshV3.byId['jargon-popover'].innerHTML.includes('What it is:') && freshV3.byId['jargon-popover'].innerHTML.includes('Everyday analogy:'), '#jargon-popover must render plain-English definition and analogy');

// Verify Brass Conveyor, OS Setup Picker & 15 Inline 30-Second Micro-Practices
['1. You', '2. The Mayor', '3. Polecat Helper', '4. Refinery Gate', '5. Dog Sweeps Wisps'].forEach(stageLabel => {
  assert(freshV3.byId['brass-conveyor-mount'].innerHTML.includes(stageLabel), `Brass Conveyor strip missing stage: ${stageLabel}`);
});
assert.strictEqual(Object.keys(freshV3.api.MICRO_PRACTICES || {}).length, 16, 'All 16 lessons must define a 30-second Inline Micro-Practice');
assert(freshV3.byId['lesson-content'].innerHTML.includes('id="lesson-micro-practice"'), 'Every rendered lesson must include #lesson-micro-practice');
const qsLesson = freshV3.api.LESSONS.find(l => l.id === 'quickstart');
const qsMount = freshV3.document.createElement('div');
freshV3.GCT.CURRICULUM.renderLessonWidget(qsMount, qsLesson, freshV3.api.appApi);
assert(qsMount.innerHTML.includes('Windows 10/11 (Ubuntu WSL2)') && qsMount.innerHTML.includes('Mac (Homebrew)') && qsMount.innerHTML.includes('$0 Browser Tour'), 'Track 1 quickstart widget must render Windows/Ubuntu, Mac, and $0 Browser Tour OS picker');

// Verify Visuals & Ecosystem Showcase (4 categories + 18 Official Registry Packs + license hygiene)
assert(freshV3.api.ECOSYSTEM && Array.isArray(freshV3.api.ECOSYSTEM.RESOURCES) && Array.isArray(freshV3.api.ECOSYSTEM.REGISTRY_PACKS), 'ECOSYSTEM must expose RESOURCES and REGISTRY_PACKS');
assert.strictEqual(freshV3.api.ECOSYSTEM.REGISTRY_PACKS.length, 18, `Expected all 18 official registry.gascity.com packs, got ${freshV3.api.ECOSYSTEM.REGISTRY_PACKS.length}`);
['https://demo.b9s.osen.co/', 'https://jsgerman-oss.github.io/blackrim-personas/', 'https://registry.gascity.com/', 'gc pack registry search', 'gc pack registry publish'].forEach(tok => {
  assert(freshV3.byId['ecosystem-root'].innerHTML.includes(tok), `#ecosystem-root missing expected ecosystem highlight: ${tok}`);
});

// Verify every assets/... image referenced in index.html & js/*.js exists on disk and is non-empty, and zero beadstui / beads-turbo files exist in assets/
const assetCheckSources = ['index.html', ...fs.readdirSync(path.join(rootDir, 'js')).filter(f => f.endsWith('.js')).map(f => path.join('js', f))];
const referencedAssets = new Set();
const assetRe = /\bassets\/[A-Za-z0-9_./-]+\.(?:jpg|jpeg|png|svg|webp|gif)\b/g;
for (const rel of assetCheckSources) {
  const txt = fs.readFileSync(path.join(rootDir, rel), 'utf8');
  let am;
  while ((am = assetRe.exec(txt)) !== null) {
    referencedAssets.add(am[0]);
  }
}
assert(referencedAssets.size >= 17, `Expected >= 17 referenced visual assets across HTML/JS, found ${referencedAssets.size}`);
for (const assetRel of referencedAssets) {
  const fullAssetPath = path.join(rootDir, assetRel);
  assert(fs.existsSync(fullAssetPath), `Referenced asset missing on disk: ${assetRel}`);
  const st = fs.statSync(fullAssetPath);
  assert(st.isFile() && st.size > 0, `Referenced asset is empty: ${assetRel}`);
}
function walkAssets(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    assert(!/beadstui|beads-turbo/i.test(ent.name), `License hygiene violation: non-MIT asset found under assets/: ${p}`);
    if (ent.isDirectory()) walkAssets(p);
  }
}
walkAssets(path.join(rootDir, 'assets'));

// Verify external https:// URL syntax across HTML, JS, README.md, llms.txt & pack.toml
const urlScanFiles = ['index.html', 'README.md', 'llms.txt', 'pack.toml', ...fs.readdirSync(path.join(rootDir, 'js')).filter(f => f.endsWith('.js')).map(f => path.join('js', f))];
const urlRe = /https:\/\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=%-]+/g;
let checkedUrlCount = 0;
for (const rel of urlScanFiles) {
  const txt = fs.readFileSync(path.join(rootDir, rel), 'utf8');
  const matches = txt.match(urlRe) || [];
  for (const rawUrl of matches) {
    const cleanUrl = rawUrl.replace(/[.,;:)'>"\]]+$/, '');
    if (cleanUrl.includes('<') || cleanUrl.includes('${') || cleanUrl.includes('...')) continue;
    const parsed = new URL(cleanUrl);
    assert(parsed.protocol === 'https:' && parsed.hostname.includes('.'), `Malformed URL in ${rel}: ${cleanUrl}`);
    checkedUrlCount += 1;
  }
}
assert(checkedUrlCount >= 30, `Expected >= 30 validated external URLs, checked ${checkedUrlCount}`);
console.log(`PASS: v3.2 Beginner/Operator Mode, Daylight Paper theme, ${freshV3.api.GLOSSARY.TERMS.length}-term Glossary, 16 Micro-Practices, ${referencedAssets.size} verified disk assets, 18 Registry packs, and ${checkedUrlCount} validated URLs`);

// 11. Gold is focal: a selection is a line or a tint, and a pane has at most one filled gold button
const goldFill = /background(-color|-image)?\s*:[^;]*var\(--(gc-cta|gc-gradient-gold|gc-gold|gc-accent\)|amber\))/;
for (const [, selector, body] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  if (!/\.active|\.selected|aria-selected|aria-pressed/.test(selector) || /::(before|after)/.test(selector)) continue;
  assert(!goldFill.test(body), `A selected state must not be filled gold: ${selector.trim()}`);
}
const goldCount = markup => (markup.match(/\bbtn-primary\b/g) || []).length;
// The lesson card's one gold button is in js/app.js, so the widgets inside the card have none.
assert.strictEqual(goldCount(fs.readFileSync(path.join(rootDir, 'js/curriculum.js'), 'utf8')), 0, 'Lesson widgets sit in the lesson card and must not add a second gold button');
for (const lesson of freshV3.api.LESSONS) {
  freshV3.api.applyHashRoute(`#lesson=${lesson.id}`);
  const n = goldCount(freshV3.byId['lesson-content'].innerHTML);
  assert(n <= 1, `Lesson ${lesson.id}: ${n} gold buttons in the lesson card`);
}
const simTabs = app.byId['simulators-root']._childrenBySel['[data-sim-subtab]'];
simTabs.forEach((tab, i) => {
  tab.click();
  const n = goldCount(app.byId['sim-active-body'].innerHTML);
  assert(n <= 1, `Simulator ${i + 1}: ${n} gold buttons in one pane`);
});
console.log('PASS: Selected states are not filled gold; lesson cards and simulators have at most one gold button');

// 12. gct-hdg review: the fixes that no test noticed when put back (F2), and red only for warnings
const fx = bootApp(createMockStorage());

// One gold button in every case study
const csRoot = fx.byId['case-studies-root'];
assert(goldCount(csRoot.innerHTML) <= 1, 'Case study page has more than one gold button');
const studyButtons = csRoot._childrenBySel['[data-study-id]'];
assert(studyButtons && studyButtons.length === fx.api.CASE_STUDIES.STUDIES.length, 'Every case study must be selectable');
studyButtons.forEach(btn => {
  btn.click();
  const n = goldCount(fx.byId['cs-inspector'].innerHTML);
  assert(n === 1, `Case study ${btn.getAttribute('data-study-id')}: ${n} gold buttons, expected 1`);
});

// A task that only waits is neutral
const fxSims = fx.byId['simulators-root']._childrenBySel['[data-sim-subtab]'];
fxSims[1].click();
const waiting = [...fx.byId['sim-active-body'].innerHTML.matchAll(/<span class="([^"]*)">(?:<svg(?:(?!<\/svg>).)*<\/svg>)?BLOCKED \(/g)];
assert(waiting.length > 0, 'Dependency graph must show waiting tasks');
waiting.forEach(w => assert.strictEqual(w[1], 'tag', `A waiting task must be neutral, got class "${w[1]}"`));

// No sideways scrolling: the suite has no browser, so check that each of the three fixes is in place
const curriculumJs = fs.readFileSync(path.join(rootDir, 'js/curriculum.js'), 'utf8');
assert(curriculumJs.includes("overflow-wrap:anywhere;\">routes.jsonl"), 'Lesson 5: the long route line must wrap (scrolls sideways at 480)');
assert(curriculumJs.includes('display:grid;grid-template-columns:minmax(0,1fr);gap:10px;'), 'Lesson 15: the command column must be able to shrink (scrolls sideways at 480)');
fxSims[4].click();
const sim5 = () => fx.byId['sim-active-body'].innerHTML;
assert.strictEqual((sim5().match(/<div class="mini-card" style="[^"]*overflow-wrap:anywhere;">/g) || []).length, 11, 'Simulator 5: all 11 provider cards must wrap long text (scrolls sideways at 1280)');

// Red is only for warnings: a protection that works and a low saving are not red
const setSelect = (id, value) => { const el = fx.byId[id]; el.value = value; el.dispatchEvent('change'); };
setSelect('wf-privacy-mode', 'private');
assert(sim5().includes('BLOCKED BY PRIVATE GUARD'), 'Simulator 5 private mode must show blocked providers');
assert(!/tag-danger|callout-danger|var\(--danger\)/.test(sim5()), 'Simulator 5: private-safe labels and blocked providers must not be red');
fx.byId['sim-active-body']._childrenBySel['[data-wf-preset]'].find(b => b.getAttribute('data-wf-preset') === 'keyless').click();
[['wf-patrols', '24x7'], ['wf-research', 'heavy'], ['wf-features', 'large'], ['wf-architecture', 'intensive']].forEach(([id, v]) => setSelect(id, v));
const saved = sim5().match(/<span class="tag ([^"]*)">Paid Quota Saved: (\d+)%/);
assert(saved && Number(saved[2]) < 25, 'Test setup: expected a saving under 25%');
assert.strictEqual(saved[1], 'tag-neon', 'A low "Paid Quota Saved" is not a warning');
const secMount = fx.document.createElement('div');
fx.GCT.CURRICULUM.renderLessonWidget(secMount, fx.api.LESSONS.find(l => l.id === 'security-wsl'), fx.api.appApi);
assert(secMount.innerHTML.includes('<span class="tag tag-neon">Zero-Trust Prompt Stream</span>'), '"Zero-Trust Prompt Stream" is not a warning');

// Contrast of 4.5:1 in both themes, worked out from the tokens and our CSS
const tokens = fs.readFileSync(path.join(rootDir, 'gcds/tokens.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const plainCss = css.replace(/\/\*[\s\S]*?\*\//g, '');
const declarations = text => Object.fromEntries([...text.matchAll(/([\w-]+)\s*:\s*([^;]+);/g)].map(d => [d[1], d[2].trim()]));
const block = (text, selector) => {
  const found = text.match(new RegExp(`(?:^|\\n)${selector.replace(/[.[\]"=]/g, '\\$&')}\\s*\\{([^}]*)\\}`));
  return found ? declarations(found[1] + ';') : null;
};
const aliases = declarations([...plainCss.matchAll(/:root,\s*\[data-theme\]\s*\{([^}]*)\}/g)].map(m => m[1]).join(''));
for (const theme of ['dark', 'light']) {
  const vars = Object.assign({}, block(tokens, `[data-theme="${theme}"]`), aliases);
  // returns [r, g, b, alpha]
  const colour = value => {
    value = value.trim();
    let m;
    if ((m = value.match(/^var\((--[\w-]+)\)$/))) { assert(vars[m[1]], `Contrast test: ${m[1]} is not defined in the ${theme} theme`); return colour(vars[m[1]]); }
    if ((m = value.match(/^#([0-9a-f]{6})$/i))) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)).concat(1);
    if ((m = value.match(/^rgba?\(([^)]*)\)$/))) { const n = m[1].split(',').map(Number); return [n[0], n[1], n[2], n.length > 3 ? n[3] : 1]; }
    if (value === 'transparent') return [0, 0, 0, 0];
    if ((m = value.match(/^color-mix\(in srgb, (.+?) (\d+)%, (.+)\)$/))) {
      const a = colour(m[1]), b = colour(m[3]), p = Number(m[2]) / 100;
      const alpha = a[3] * p + b[3] * (1 - p);
      return [0, 1, 2].map(i => (a[i] * a[3] * p + b[i] * b[3] * (1 - p)) / (alpha || 1)).concat(alpha);
    }
    throw new Error(`Contrast test cannot read the colour "${value}"`);
  };
  const over = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const luminance = c => c.slice(0, 3).map(v => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (fg, bg) => { const [a, b] = [luminance(over(fg, bg)), luminance(bg)].sort((x, y) => y - x); return (a + 0.05) / (b + 0.05); };
  const stops = gradient => gradient.match(/rgba?\([^)]*\)|var\(--[\w-]+\)|#[0-9a-f]{6}/gi);

  // Labels with their own solid tint, so the card behind them does not matter
  for (const selector of ['.tag-warning', '.tag-carbon', '.copy-btn.copied']) {
    const rule = block(plainCss, selector);
    const bg = colour(rule.background);
    assert.strictEqual(bg[3], 1, `${selector} needs a solid background, or its contrast depends on the card behind it`);
    const r = ratio(colour(rule.color), bg);
    assert(r >= 4.5, `${selector} in the ${theme} theme: contrast ${r.toFixed(2)}, needs 4.5`);
  }

  // A jargon word in the why box, on the lightest or darkest part of the lesson card
  let card = [colour('var(--gc-surface-page)')];
  vars['--gc-glass-bg'].split(/(?=linear-gradient\()/).reverse().forEach(layer => {
    card = card.flatMap(under => stops(layer).map(s => over(colour(s), under)));
  });
  const word = block(plainCss, '.jargon-term');
  const inBox = block(plainCss, '.why-box .jargon-term') || {};
  const whyBox = card.flatMap(under => stops(block(plainCss, '.why-box').background).map(s => over(colour(s), under)));
  const worst = Math.min(...whyBox.map(under => ratio(colour(word.color), over(colour(inBox.background || word.background), under))));
  assert(worst >= 4.5, `Jargon word in the why box, ${theme} theme: contrast ${worst.toFixed(2)}, needs 4.5`);
}
console.log('PASS: One gold button per case study, waiting tasks neutral, scroll fixes in place, red only for warnings, label and jargon contrast >= 4.5');

console.log('ALL GAS_CITY_TUTOR V3.2 SMOKE TESTS PASSED');
NODE_EOF

# The synced gcds/ is unedited and our own CSS keeps to tokens. The checker's remote-url and inline
# findings are left to gct-jau / gct-5o5.
node --input-type=module -e '
  const { check } = await import(process.cwd() + "/gcds/check.mjs");
  const bad = check().problems.filter(p => ["integrity", "raw-colour", "gold-cta", "allow-list"].includes(p.rule));
  for (const p of bad) console.error(`FAIL: [${p.rule}] ${p.file}:${p.line ?? ""} ${p.message}`);
  process.exit(bad.length ? 1 : 0);
'
echo "PASS: gcds/ matches its manifest; no raw colour in CSS and no pane with two gold CTAs"

# The local Dropzone page serves its design-system files and nothing outside them
DZ_CITY="$(mktemp -d)"
DZ_PORT="$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1]); s.close()')"
node dropzone/server.mjs --port "$DZ_PORT" --city "$DZ_CITY" --gallery-dir "$DZ_CITY/none" >/dev/null 2>&1 &
DZ_PID=$!
dz_fail() { echo "FAIL: Dropzone $1" >&2; kill "$DZ_PID" 2>/dev/null || true; rm -rf "$DZ_CITY"; exit 1; }
for _ in $(seq 1 30); do
  curl -fsS "http://127.0.0.1:${DZ_PORT}/setup.html" >/dev/null 2>&1 && break
  sleep 0.1
done
for f in setup.html dropzone-assets/dropzone.css dropzone-assets/dropzone.js dropzone-assets/gcds/tokens.css dropzone-assets/gcds/theme.js; do
  curl -fsS -o /dev/null "http://127.0.0.1:${DZ_PORT}/${f}" || dz_fail "did not serve /${f}"
done
DZ_CODE="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${DZ_PORT}/dropzone-assets/gcds/%2e%2e%2fsmoke-test.sh")"
[ "$DZ_CODE" = "404" ] || dz_fail "answered ${DZ_CODE} to a path outside gcds/"
DZ_CODE="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${DZ_PORT}/screening-room")"
[ "$DZ_CODE" = "404" ] || dz_fail "answered ${DZ_CODE} for a screening room that is not set"
kill "$DZ_PID" 2>/dev/null || true
wait "$DZ_PID" 2>/dev/null || true

# The optional settings: a gallery at "/", an audio folder, one named screening room; none reaches a neighbour folder
mkdir -p "$DZ_CITY/private-renders/demo" "$DZ_CITY/gallery" "$DZ_CITY/gallery-private"
echo room > "$DZ_CITY/private-renders/demo/demo.html"
echo gallery > "$DZ_CITY/gallery/index.html"
echo neighbour > "$DZ_CITY/gallery-private/note.txt"
GC_GALLERY_FALLBACK_DIR="$DZ_CITY/gallery" GC_DROPZONE_AUDIO_DIR="$DZ_CITY/audio" GC_DROPZONE_SCREENING_ROOM=demo \
  node dropzone/server.mjs --port "$DZ_PORT" --city "$DZ_CITY" >/dev/null 2>&1 &
DZ_PID=$!
for _ in $(seq 1 30); do
  curl -fsS "http://127.0.0.1:${DZ_PORT}/setup.html" >/dev/null 2>&1 && break
  sleep 0.1
done
for pair in screening-room=room demo.html=room =gallery; do
  [ "$(curl -s "http://127.0.0.1:${DZ_PORT}/${pair%%=*}")" = "${pair#*=}" ] || dz_fail "did not serve the ${pair#*=} at /${pair%%=*}"
done
DZ_CODE="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${DZ_PORT}/..%2fgallery-private%2fnote.txt")"
[ "$DZ_CODE" = "404" ] || dz_fail "answered ${DZ_CODE} to a folder next to the gallery"
curl -fsS -o /dev/null --data-binary tune "http://127.0.0.1:${DZ_PORT}/upload-audio?name=../../tune.mp3" || dz_fail "refused an audio upload"
[ "$(cat "$DZ_CITY/audio/tune.mp3" 2>/dev/null)" = "tune" ] || dz_fail "did not save audio in the set folder"
kill "$DZ_PID" 2>/dev/null || true
wait "$DZ_PID" 2>/dev/null || true
rm -rf "$DZ_CITY"
echo "PASS: Dropzone page and its design-system assets served; optional settings work; no path escape"

# 10. Guard against stale/placeholder 404 GitHub or pages.dev links across the Tutor
if grep -rnE '(github\.com/gastownhall/Gas_City_Tutor|github\.com/acme/|github\.com/behnker/oss-|gas-city-tutor\.pages\.dev/llms\.txt)' \
  index.html llms.txt README.md pack.toml js/ skills/ commands/; then
  echo "FAIL: Found stale or 404 example URL in Gas_City_Tutor" >&2
  exit 1
fi
echo "PASS: Zero stale or 404 example GitHub URLs across all Tutor modules"
