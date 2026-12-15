#!/usr/bin/env bash
# gc tutor auto-park — Safe idle-rig detector & auto-suspender for multi-repo Gas Cities.
# Invoked as:
#   gc tutor auto-park [--apply | --dry-run] [--keep RIG] [--json]

set -euo pipefail

APPLY=0
JSON_OUT=0
KEEP_LIST=""
EXPLICIT_CITY=""

usage() {
  cat <<'EOF'
Usage: gc tutor auto-park [--apply | --dry-run] [--keep RIG] [--json]

Audits registered non-HQ rigs via `gc rig list` and checks active demand via:
  - `gc bd list --rig <rig> --status in_progress --json`
  - `gc bd ready --rig <rig> --json`

Defaults to `--dry-run` (100% read-only preview). Pass `--apply` to run
`gc rig suspend <rig>` on unsuspended non-HQ rigs with 0 in_progress and 0 ready beads.

Options:
  --dry-run, -n   Preview idle rigs without suspending (default)
  --apply         Execute `gc rig suspend <rig>` on idle non-HQ rigs
  --keep RIG      Keep named rig(s) awake even if idle (e.g. `--keep hello-world`)
  --city DIR      Explicit Gas City root directory (default: $GC_CITY or walk up to city.toml)
  --json          Output structured JSON report
  -h, --help      Show this help message
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    -h|--help)
      usage
      exit 0
      ;;
    --apply)
      APPLY=1
      shift
      ;;
    --dry-run|-n)
      APPLY=0
      shift
      ;;
    --json)
      JSON_OUT=1
      shift
      ;;
    --keep)
      [ "$#" -ge 2 ] || { echo "error: --keep requires a rig name" >&2; exit 2; }
      KEEP_LIST="${KEEP_LIST},${2}"
      shift 2
      ;;
    --keep=*)
      KEEP_LIST="${KEEP_LIST},${1#--keep=}"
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
  if [ "$JSON_OUT" -eq 1 ]; then
    printf '{"ok":false,"error":"city.toml not found from PWD or GC_CITY"}\n'
  else
    echo "error: could not locate Gas City root (city.toml). Set GC_CITY or pass --city <dir>." >&2
  fi
  exit 1
fi

if ! command -v gc >/dev/null 2>&1; then
  if [ "$JSON_OUT" -eq 1 ]; then
    printf '{"ok":false,"error":"gc binary not found in PATH"}\n'
  else
    echo "error: 'gc' binary not found in PATH" >&2
  fi
  exit 1
fi

python3 - "$CITY_DIR" "$APPLY" "$JSON_OUT" "$KEEP_LIST" <<'PY'
import json, subprocess, sys

city_dir = sys.argv[1]
apply_mode = sys.argv[2] == "1"
json_out = sys.argv[3] == "1"
keep_set = {x.strip().lower() for x in sys.argv[4].split(",") if x.strip()}

def run_gc(args):
    proc = subprocess.run(
        ["gc", *args, "--city", city_dir],
        capture_output=True,
        text=True,
    )
    return proc.returncode, proc.stdout.strip(), proc.stderr.strip()

rc, out, err = run_gc(["rig", "list", "--json"])
if rc != 0:
    msg = err or out or "gc rig list --json failed"
    if json_out:
        print(json.dumps({"ok": False, "city_path": city_dir, "error": msg}))
    else:
        print(f"error: {msg}", file=sys.stderr)
    sys.exit(1)

data = json.loads(out)
rigs = data.get("rigs", [])

def count_json_items(raw):
    if not raw:
        return 0
    try:
        parsed = json.loads(raw)
        if isinstance(parsed, list):
            return len(parsed)
        if isinstance(parsed, dict):
            for k in ("issues", "beads", "items"):
                if isinstance(parsed.get(k), list):
                    return len(parsed[k])
    except Exception:
        pass
    return 0

results = []
idle_candidates = 0
parked_count = 0

for rig in rigs:
    name = rig.get("name", "")
    is_hq = bool(rig.get("hq", False))
    suspended = bool(rig.get("suspended", False))
    prefix = rig.get("prefix", "")
    if is_hq:
        results.append({
            "name": name,
            "prefix": prefix,
            "hq": True,
            "suspended": suspended,
            "in_progress": 0,
            "ready": 0,
            "action": "skip_hq",
        })
        continue

    if suspended:
        results.append({
            "name": name,
            "prefix": prefix,
            "hq": False,
            "suspended": True,
            "in_progress": 0,
            "ready": 0,
            "action": "already_suspended",
        })
        continue

    if name.lower() in keep_set or prefix.lower() in keep_set:
        results.append({
            "name": name,
            "prefix": prefix,
            "hq": False,
            "suspended": False,
            "in_progress": 0,
            "ready": 0,
            "action": "kept",
        })
        continue

    _, ip_out, _ = run_gc(["bd", "list", "--rig", name, "--status", "in_progress", "--json"])
    _, rd_out, _ = run_gc(["bd", "ready", "--rig", name, "--json"])
    in_prog = count_json_items(ip_out)
    ready = count_json_items(rd_out)

    if in_prog == 0 and ready == 0:
        idle_candidates += 1
        if apply_mode:
            s_rc, s_out, s_err = run_gc(["rig", "suspend", name])
            if s_rc == 0:
                parked_count += 1
                action = "parked"
            else:
                action = f"suspend_failed: {s_err or s_out}"
        else:
            action = "would_park"
    else:
        action = "active_work"

    results.append({
        "name": name,
        "prefix": prefix,
        "hq": False,
        "suspended": action == "parked",
        "in_progress": in_prog,
        "ready": ready,
        "action": action,
    })

summary = {
    "ok": True,
    "mode": "apply" if apply_mode else "dry-run",
    "city_path": city_dir,
    "idle_rigs_found": idle_candidates,
    "parked_count": parked_count,
    "rigs": results,
}

if json_out:
    print(json.dumps(summary, indent=2))
else:
    mode_tag = "[APPLY]" if apply_mode else "[DRY-RUN]"
    print(f"==> gc tutor auto-park {mode_tag} · City: {city_dir}")
    for r in results:
        act = r["action"]
        nm = f"{r['name']} [{r['prefix']}]"
        if act == "skip_hq":
            print(f"  • {nm:<28} HQ rig (always awake)")
        elif act == "already_suspended":
            print(f"  • {nm:<28} ALREADY SUSPENDED (0 patrol tokens)")
        elif act == "kept":
            print(f"  • {nm:<28} KEPT AWAKE (--keep)")
        elif act == "active_work":
            print(f"  • {nm:<28} ACTIVE ({r['in_progress']} in_progress, {r['ready']} ready) -> keep awake")
        elif act == "would_park":
            print(f"  • {nm:<28} IDLE (0 in_progress, 0 ready) -> would run: gc rig suspend {r['name']}")
        elif act == "parked":
            print(f"  ✓ {nm:<28} PARKED via `gc rig suspend {r['name']}` (0 idle burn)")
        else:
            print(f"  ! {nm:<28} {act}")
    if not apply_mode and idle_candidates > 0:
        print(f"\nTip: Pass `--apply` (`gc tutor auto-park --apply`) to suspend {idle_candidates} idle rig(s).")
PY
