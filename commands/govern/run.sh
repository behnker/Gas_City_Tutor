#!/usr/bin/env bash
# gc tutor govern — Audit or apply the 4-Point City Auto-Governance Tune-Up.
# Invoked as:
#   gc tutor govern [--status | --enable | --dry-run] [--city DIR]

set -euo pipefail

PACK_DIR="${GC_PACK_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
MODE="status"
EXPLICIT_CITY=""

usage() {
  cat <<'EOF'
Usage: gc tutor govern [--status | --enable | --dry-run] [--city DIR]

Audits or applies the 4-Point City Auto-Governance Tune-Up to your Gas City:
  1. Installs/updates $CITY_DIR/template-fragments/rig-governance.template.md and adds
     "rig-governance" to [agent_defaults] append_fragments in city.toml
  2. Ensures [beads.policies.order_tracking] delete_after_close = "1h" in city.toml
  3. Ensures [maintenance.dolt] enabled = true in city.toml
  4. Ensures every registered rig has .beads/, .gc/, .agents/, .claude/ in .git/info/exclude
     plus an executable .git/hooks/pre-commit runtime & API-key guard

Options:
  --status       Audit current city governance posture without changes (default)
  --dry-run, -n  Preview exact updates `--enable` would make
  --enable       Apply all 4 governance controls idempotently (validates city.toml via tomllib)
  --city DIR     Explicit Gas City root directory (default: $GC_CITY or walk up to city.toml)
  -h, --help     Show this help message
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    -h|--help)
      usage
      exit 0
      ;;
    --status)
      MODE="status"
      shift
      ;;
    --enable)
      MODE="enable"
      shift
      ;;
    --dry-run|-n)
      MODE="dry-run"
      shift
      ;;
    --city)
      [ "$#" -ge 2 ] || { echo "error: --city requires a DIR argument" >&2; exit 2; }
      EXPLICIT_CITY="$2"
      shift 2
      ;;
    --city=*)
      EXPLICIT_CITY="${1#--city=}"
      shift
      ;;
    *)
      echo "error: unknown argument '$1'" >&2
      usage >&2
      exit 2
      ;;
  esac
done

discover_city_dir() {
  if [ -n "$EXPLICIT_CITY" ] && [ -f "$EXPLICIT_CITY/city.toml" ]; then
    (cd "$EXPLICIT_CITY" && pwd)
    return 0
  fi
  if [ -n "${GC_CITY:-}" ] && [ -f "${GC_CITY}/city.toml" ]; then
    (cd "${GC_CITY}" && pwd)
    return 0
  fi
  local cur="$PWD"
  while [ "$cur" != "/" ]; do
    if [ -f "$cur/city.toml" ]; then
      printf '%s\n' "$cur"
      return 0
    fi
    cur="$(dirname "$cur")"
  done
  if [ -f "$HOME/gas-city/city.toml" ]; then
    (cd "$HOME/gas-city" && pwd)
    return 0
  fi
  printf '%s\n' ""
}

CITY_DIR="$(discover_city_dir)"
if [ -z "$CITY_DIR" ]; then
  echo "error: could not locate Gas City root (city.toml). Run inside a city, set GC_CITY, or pass --city <dir>." >&2
  exit 1
fi

SRC_FRAGMENT="$PACK_DIR/template-fragments/rig-governance.template.md"
if [ ! -f "$SRC_FRAGMENT" ]; then
  echo "error: pack template fragment missing at $SRC_FRAGMENT" >&2
  exit 1
fi

python3 - "$PACK_DIR" "$CITY_DIR" "$MODE" <<'PY'
import json, os, re, shutil, stat, subprocess, sys, tomllib

pack_dir, city_dir, mode = sys.argv[1], sys.argv[2], sys.argv[3]
src_frag = os.path.join(pack_dir, "template-fragments", "rig-governance.template.md")
dst_frag_dir = os.path.join(city_dir, "template-fragments")
dst_frag = os.path.join(dst_frag_dir, "rig-governance.template.md")
city_toml_path = os.path.join(city_dir, "city.toml")

with open(src_frag, "r", encoding="utf-8") as fh:
    src_frag_text = fh.read()

with open(city_toml_path, "r", encoding="utf-8") as fh:
    orig_toml = fh.read()

parsed = tomllib.loads(orig_toml)

# Check 1: template fragment file + append_fragments
frag_file_ok = os.path.isfile(dst_frag) and open(dst_frag, "r", encoding="utf-8").read() == src_frag_text
append_frags = parsed.get("agent_defaults", {}).get("append_fragments", [])
frag_toml_ok = isinstance(append_frags, list) and "rig-governance" in append_frags
pt1_ok = frag_file_ok and frag_toml_ok

# Check 2: [beads.policies.order_tracking] delete_after_close = "1h"
order_ttl = parsed.get("beads", {}).get("policies", {}).get("order_tracking", {}).get("delete_after_close")
pt2_ok = bool(order_ttl)

# Check 3: [maintenance.dolt] enabled = true
dolt_maint = parsed.get("maintenance", {}).get("dolt", {}).get("enabled")
pt3_ok = dolt_maint is True

# Discover all registered non-HQ rig paths
rig_entries = []
seen_paths = set()

if shutil.which("gc"):
    proc = subprocess.run(
        ["gc", "rig", "list", "--json", "--city", city_dir],
        capture_output=True,
        text=True,
    )
    if proc.returncode == 0 and proc.stdout.strip():
        try:
            rdata = json.loads(proc.stdout)
            for r in rdata.get("rigs", []):
                if r.get("hq"):
                    continue
                rpath = os.path.abspath(r.get("path", ""))
                if rpath and rpath not in seen_paths:
                    seen_paths.add(rpath)
                    rig_entries.append((r.get("name") or os.path.basename(rpath), rpath))
        except Exception:
            pass

routes_file = os.path.join(city_dir, ".beads", "routes.jsonl")
if os.path.isfile(routes_file):
    with open(routes_file, "r", encoding="utf-8", errors="ignore") as fh:
        for line in fh:
            line = line.strip()
            if not line:
                continue
            try:
                obj = json.loads(line)
                rel = obj.get("path", "")
                if not rel or rel == ".":
                    continue
                rpath = os.path.abspath(os.path.join(city_dir, rel))
                if rpath != os.path.abspath(city_dir) and rpath not in seen_paths:
                    seen_paths.add(rpath)
                    rig_entries.append((os.path.basename(rpath), rpath))
            except Exception:
                pass

REQUIRED_EXCLUDES = [".beads/", ".gc/", ".agents/", ".claude/"]
MARKER_BEGIN = "# BEGIN GAS_CITY_TUTOR_RIG_GOVERNANCE_GUARD"
HOOK_SNIPPET = """
# BEGIN GAS_CITY_TUTOR_RIG_GOVERNANCE_GUARD
# Blocks accidental staging of Gas City runtime metadata or raw API secret tokens.
staged_runtime="$(git diff --cached --name-only | grep -E '^(\\.beads|\\.gc|\\.agents|\\.claude)(/|$)' || true)"
if [ -n "$staged_runtime" ]; then
  echo "ERROR [rig-governance]: Refusing to commit Gas City runtime paths:" >&2
  echo "$staged_runtime" | sed 's/^/  - /' >&2
  echo "Unstage with: git reset HEAD -- .beads .gc .agents .claude" >&2
  exit 1
fi

leaked_keys="$(git diff --cached -U0 | grep -E '^\\+[^+]' | grep -Eo '(gsk_|cfut_|sk-or-|nvapi-|AIzaSy)[A-Za-z0-9_-]{12,}' | head -n 5 || true)"
if [ -n "$leaked_keys" ]; then
  echo "ERROR [rig-governance]: Potential raw API key detected in staged diff (gsk_/cfut_/sk-or-/nvapi-/AIzaSy)!" >&2
  echo "Store keys in 0600 ~/.config/kilo/.env via 'gc freerouter add-key' instead." >&2
  exit 1
fi
# END GAS_CITY_TUTOR_RIG_GOVERNANCE_GUARD
"""

def inspect_rig(rpath):
    git_dir = os.path.join(rpath, ".git")
    if not os.path.isdir(git_dir):
        return True, "non-git directory (skipped git guard)"
    exc_file = os.path.join(git_dir, "info", "exclude")
    exc_lines = set()
    if os.path.isfile(exc_file):
        with open(exc_file, "r", encoding="utf-8", errors="ignore") as fh:
            exc_lines = {ln.strip() for ln in fh}
    missing_exc = [p for p in REQUIRED_EXCLUDES if p not in exc_lines]
    hook_file = os.path.join(git_dir, "hooks", "pre-commit")
    hook_ok = False
    if os.path.isfile(hook_file) and os.access(hook_file, os.X_OK):
        with open(hook_file, "r", encoding="utf-8", errors="ignore") as fh:
            hook_ok = MARKER_BEGIN in fh.read()
    ok = (len(missing_exc) == 0) and hook_ok
    details = []
    if missing_exc:
        details.append("missing exclude: " + " ".join(missing_exc))
    if not hook_ok:
        details.append("missing pre-commit guard")
    return ok, (", ".join(details) if details else "exclude + pre-commit guard active")

rig_statuses = []
for rname, rpath in rig_entries:
    ok, detail = inspect_rig(rpath)
    rig_statuses.append((rname, rpath, ok, detail))

pt4_ok = all(item[2] for item in rig_statuses)

def build_updated_toml(text, data):
    out = text
    # 1. Ensure "rig-governance" in [agent_defaults] append_fragments
    cur_frags = data.get("agent_defaults", {}).get("append_fragments", [])
    if not (isinstance(cur_frags, list) and "rig-governance" in cur_frags):
        m_sec = re.search(r"(?m)^\[agent_defaults\]\s*$", out)
        if m_sec:
            sec_start = m_sec.end()
            next_sec = re.search(r"(?m)^\[", out[sec_start:])
            sec_end = sec_start + next_sec.start() if next_sec else len(out)
            sec_body = out[sec_start:sec_end]
            m_af = re.search(r"(append_fragments\s*=\s*\[)([^\]]*)(\])", sec_body, flags=re.S)
            if m_af:
                inner = m_af.group(2).rstrip()
                sep = ", " if inner.strip() and not inner.strip().endswith(",") else ""
                new_af = f'{m_af.group(1)}{inner}{sep}"rig-governance"{m_af.group(3)}'
                sec_body = sec_body[:m_af.start()] + new_af + sec_body[m_af.end():]
            else:
                sec_body = '\nappend_fragments = ["rig-governance"]' + sec_body
            out = out[:sec_start] + sec_body + out[sec_end:]
        else:
            insert_block = '[agent_defaults]\nappend_fragments = ["rig-governance"]\n\n'
            m_first_arr = re.search(r"(?m)^\[\[", out)
            if m_first_arr:
                out = out[:m_first_arr.start()] + insert_block + out[m_first_arr.start():]
            else:
                out = out.rstrip() + "\n\n" + insert_block

    # Helper to insert a table cleanly before [[patches.agent]] or [[rigs]]
    def insert_table_block(cur_text, block_str):
        m_anchor = re.search(r"(?m)^\[\[(patches|rigs)", cur_text)
        if m_anchor:
            return cur_text[:m_anchor.start()] + block_str + "\n" + cur_text[m_anchor.start():]
        return cur_text.rstrip() + "\n\n" + block_str + "\n"

    # 2. Ensure [beads.policies.order_tracking] delete_after_close = "1h"
    if not data.get("beads", {}).get("policies", {}).get("order_tracking", {}).get("delete_after_close"):
        if re.search(r"(?m)^\[beads\.policies\.order_tracking\]\s*$", out):
            out = re.sub(
                r"(?m)^(\[beads\.policies\.order_tracking\]\s*)$",
                r'\1\ndelete_after_close = "1h"',
                out,
                count=1,
            )
        else:
            out = insert_table_block(out, '[beads.policies.order_tracking]\ndelete_after_close = "1h"\n')

    # 3. Ensure [maintenance.dolt] enabled = true
    if data.get("maintenance", {}).get("dolt", {}).get("enabled") is not True:
        if re.search(r"(?m)^\[maintenance\.dolt\]\s*$", out):
            m_md = re.search(r"(?m)^\[maintenance\.dolt\]\s*$", out)
            s_start = m_md.end()
            n_sec = re.search(r"(?m)^\[", out[s_start:])
            s_end = s_start + n_sec.start() if n_sec else len(out)
            s_body = out[s_start:s_end]
            if re.search(r"(?m)^\s*enabled\s*=", s_body):
                s_body = re.sub(r"(?m)^\s*enabled\s*=.*$", "enabled = true", s_body, count=1)
            else:
                s_body = "\nenabled = true" + s_body
            out = out[:s_start] + s_body + out[s_end:]
        else:
            out = insert_table_block(out, "[maintenance.dolt]\nenabled = true\n")

    # Verify generated TOML parses cleanly before returning
    verified = tomllib.loads(out)
    assert "rig-governance" in verified.get("agent_defaults", {}).get("append_fragments", [])
    assert verified.get("beads", {}).get("policies", {}).get("order_tracking", {}).get("delete_after_close")
    assert verified.get("maintenance", {}).get("dolt", {}).get("enabled") is True
    return out

if mode == "enable":
    os.makedirs(dst_frag_dir, exist_ok=True)
    if not frag_file_ok:
        with open(dst_frag, "w", encoding="utf-8") as fh:
            fh.write(src_frag_text)
    new_toml = build_updated_toml(orig_toml, parsed)
    if new_toml != orig_toml:
        tmp_toml = city_toml_path + ".govern.tmp"
        with open(tmp_toml, "w", encoding="utf-8") as fh:
            fh.write(new_toml)
        os.replace(tmp_toml, city_toml_path)

    for rname, rpath, ok, _ in rig_statuses:
        git_dir = os.path.join(rpath, ".git")
        if not os.path.isdir(git_dir):
            continue
        info_dir = os.path.join(git_dir, "info")
        hooks_dir = os.path.join(git_dir, "hooks")
        os.makedirs(info_dir, exist_ok=True)
        os.makedirs(hooks_dir, exist_ok=True)
        exc_file = os.path.join(info_dir, "exclude")
        existing = set()
        if os.path.isfile(exc_file):
            with open(exc_file, "r", encoding="utf-8", errors="ignore") as fh:
                existing = {ln.strip() for ln in fh}
        with open(exc_file, "a", encoding="utf-8") as fh:
            for pat in REQUIRED_EXCLUDES:
                if pat not in existing:
                    fh.write(pat + "\n")
        hook_file = os.path.join(hooks_dir, "pre-commit")
        hook_text = ""
        if os.path.isfile(hook_file):
            with open(hook_file, "r", encoding="utf-8", errors="ignore") as fh:
                hook_text = fh.read()
        else:
            hook_text = "#!/bin/sh\n"
        if MARKER_BEGIN not in hook_text:
            with open(hook_file, "w", encoding="utf-8") as fh:
                fh.write(hook_text.rstrip() + "\n" + HOOK_SNIPPET)
        st = os.stat(hook_file)
        os.chmod(hook_file, st.st_mode | stat.S_IXUSR | stat.S_IXGRP | stat.S_IXOTH)

    # Re-evaluate post-enable state
    with open(city_toml_path, "r", encoding="utf-8") as fh:
        post = tomllib.loads(fh.read())
    pt1_ok = os.path.isfile(dst_frag) and "rig-governance" in post.get("agent_defaults", {}).get("append_fragments", [])
    pt2_ok = bool(post.get("beads", {}).get("policies", {}).get("order_tracking", {}).get("delete_after_close"))
    pt3_ok = post.get("maintenance", {}).get("dolt", {}).get("enabled") is True
    rig_statuses = [(n, p, *inspect_rig(p)) for n, p in rig_entries]
    pt4_ok = all(item[2] for item in rig_statuses)

label = {"status": "STATUS AUDIT", "dry-run": "DRY-RUN PREVIEW", "enable": "APPLIED"}[mode]
print(f"==> gc tutor govern [{label}] · City: {city_dir}")
print(f"  [{'✓' if pt1_ok else '!'}] 1. Prompt Fragment:   template-fragments/rig-governance.template.md + append_fragments (\"rig-governance\")")
print(f"  [{'✓' if pt2_ok else '!'}] 2. Order Wisp TTL:    [beads.policies.order_tracking] delete_after_close = \"{order_ttl or '1h'}\"")
print(f"  [{'✓' if pt3_ok else '!'}] 3. Dolt Maintenance:  [maintenance.dolt] enabled = true")
print(f"  [{'✓' if pt4_ok else '!'}] 4. Rig Git Guards:    {sum(1 for x in rig_statuses if x[2])}/{len(rig_statuses)} non-HQ rigs protected (.git/info/exclude + pre-commit)")
for rname, rpath, rok, rdetail in rig_statuses:
    mark = "✓" if rok else "!"
    print(f"        [{mark}] {rname:<20} {rdetail} ({rpath})")

if mode == "dry-run":
    _ = build_updated_toml(orig_toml, parsed)
    print("\n[DRY-RUN] Verified city.toml TOML transform via tomllib (0 files mutated). Run `gc tutor govern --enable` to apply.")
elif mode == "status" and not (pt1_ok and pt2_ok and pt3_ok and pt4_ok):
    print("\nAdvisory: Run `gc tutor govern --enable` (followed by `gc reload --soft`) to activate full auto-governance.")
elif mode == "enable":
    print("\n✓ 4-Point City Auto-Governance Tune-Up active. Run `gc reload --soft` to hot-apply prompt fragments.")
PY
