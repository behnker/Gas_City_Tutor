#!/usr/bin/env bash
# PackV2 doctor check: rig-governance
# Contract:
#   Exit codes: 0=OK, 1=Warning, 2=Error
#   stdout: first line=summary message, rest=details

set -euo pipefail

PACK_DIR="${GC_PACK_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"

non_exec=()
cmd_count=0
for script in "$PACK_DIR"/commands/*/run.sh; do
  [ -e "$script" ] || continue
  cmd_count=$((cmd_count + 1))
  if [ ! -x "$script" ]; then
    non_exec+=("${script#"$PACK_DIR"/}")
  fi
done

if [ "$cmd_count" -eq 0 ]; then
  echo "no command scripts found in $PACK_DIR/commands/*/run.sh"
  exit 2
fi

if [ "${#non_exec[@]}" -gt 0 ]; then
  echo "${#non_exec[@]} tutor pack command script(s) not executable"
  for s in "${non_exec[@]}"; do
    echo "chmod +x $s"
  done
  exit 2
fi

if [ ! -f "$PACK_DIR/template-fragments/rig-governance.template.md" ]; then
  echo "missing template-fragments/rig-governance.template.md in tutor pack"
  exit 2
fi

CITY_TOML=""
if [ -f "$PWD/city.toml" ]; then
  CITY_TOML="$PWD/city.toml"
fi

if [ -z "$CITY_TOML" ]; then
  echo "all ${cmd_count} tutor pack commands executable and rig-governance fragment ready"
  exit 0
fi

CITY_DIR="$(cd "$(dirname "$CITY_TOML")" && pwd)"

python3 - "$CITY_DIR" "$cmd_count" <<'PY'
import json, os, sys, tomllib

city_dir = sys.argv[1]
cmd_count = int(sys.argv[2])
city_toml = os.path.join(city_dir, "city.toml")

with open(city_toml, "rb") as fh:
    data = tomllib.load(fh)

warnings = []
append_frags = data.get("agent_defaults", {}).get("append_fragments", [])
if not (isinstance(append_frags, list) and "rig-governance" in append_frags):
    warnings.append('missing "rig-governance" in [agent_defaults] append_fragments')

if not os.path.isfile(os.path.join(city_dir, "template-fragments", "rig-governance.template.md")):
    warnings.append("missing template-fragments/rig-governance.template.md in city root")

if not data.get("beads", {}).get("policies", {}).get("order_tracking", {}).get("delete_after_close"):
    warnings.append("missing [beads.policies.order_tracking] delete_after_close = \"1h\"")

if data.get("maintenance", {}).get("dolt", {}).get("enabled") is not True:
    warnings.append("missing [maintenance.dolt] enabled = true")

routes_file = os.path.join(city_dir, ".beads", "routes.jsonl")
checked_rigs = 0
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
                git_dir = os.path.join(rpath, ".git")
                if not os.path.isdir(git_dir):
                    continue
                checked_rigs += 1
                exc_file = os.path.join(git_dir, "info", "exclude")
                exc_lines = set()
                if os.path.isfile(exc_file):
                    with open(exc_file, "r", encoding="utf-8", errors="ignore") as ef:
                        exc_lines = {ln.strip() for ln in ef}
                missing = [p for p in (".beads/", ".gc/", ".agents/", ".claude/") if p not in exc_lines]
                if missing:
                    warnings.append(f"rig {os.path.basename(rpath)} missing .git/info/exclude entries: {' '.join(missing)}")
                hook_file = os.path.join(git_dir, "hooks", "pre-commit")
                hook_ok = (
                    os.path.isfile(hook_file)
                    and os.access(hook_file, os.X_OK)
                    and "BEGIN GAS_CITY_TUTOR_RIG_GOVERNANCE_GUARD" in open(hook_file, "r", encoding="utf-8", errors="ignore").read()
                )
                if not hook_ok:
                    warnings.append(f"rig {os.path.basename(rpath)} missing executable pre-commit runtime/secret guard")
            except Exception:
                pass

if not warnings:
    print(f"rig auto-governance healthy ({cmd_count} pack commands executable, {checked_rigs} rigs & wisp TTL verified)")
    sys.exit(0)

print(f"rig auto-governance advisory: {len(warnings)} item(s) unconfigured")
for w in warnings:
    print(f"  - {w}")
print("Run: gc tutor govern --enable")
sys.exit(1)
PY
