#!/usr/bin/env bash
# gc tutor onboard-rig — Governed multi-repo rig onboarding for Gas City.
# Invoked as:
#   gc tutor onboard-rig <path-or-git-url> [--name NAME] [--prefix PREFIX] [--private|--public] [--projects-dir DIR] [--dry-run]

set -euo pipefail

TARGET=""
NAME=""
PREFIX=""
PRIVACY_MODE="auto"
PROJECTS_DIR="${PROJECTS_DIR:-$HOME/projects}"
DRY_RUN=0
EXPLICIT_CITY=""

usage() {
  cat <<'EOF'
Usage: gc tutor onboard-rig <path-or-git-url> [--name NAME] [--prefix PREFIX] [--private|--public] [--projects-dir DIR] [--dry-run]

Onboards a new or existing Git repository as a governed Gas City rig:
  1. Clones Git URLs into ${PROJECTS_DIR:-$HOME/projects}/<name> (or creates/initializes local path with `git init -b main`)
  2. Auto-derives a collision-free short `--prefix` across city.toml & .beads/routes.jsonl
  3. Registers the rig dormant-by-default: `gc rig add <path> --name <name> --prefix <prefix> --include gastown --start-suspended`
  4. Appends `.beads/`, `.gc/`, `.agents/`, `.claude/`, `.gitignore` idempotently to `.git/info/exclude`
  5. Installs an executable `.git/hooks/pre-commit` guard blocking runtime state & raw API keys (gsk_, cfut_, sk-or-, nvapi-, AIzaSy)
  6. Detects repo privacy (--private, --public, or `gh repo view --json isPrivate`) and prints privacy-matched provider bindings

Options:
  --name NAME          Explicit rig name (default: directory or URL basename)
  --prefix PREFIX      Explicit short bead ID prefix (default: auto-derived unique prefix)
  --private            Force private-repo zero-training provider profile (`freerouter-private`)
  --public             Force public/OSS provider profile (`freerouter-coding` + `freerouter-patrol`)
  --projects-dir DIR   Target parent directory when cloning a Git URL (default: ~/projects)
  --city DIR           Explicit Gas City root directory (default: $GC_CITY or walk up to city.toml)
  --dry-run, -n        Safe preview without mutating disk or city state
  -h, --help           Show this help message
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    -h|--help)
      usage
      exit 0
      ;;
    --dry-run|-n)
      DRY_RUN=1
      shift
      ;;
    --private)
      PRIVACY_MODE="private"
      shift
      ;;
    --public)
      PRIVACY_MODE="public"
      shift
      ;;
    --name)
      [ "$#" -ge 2 ] || { echo "error: --name requires a value" >&2; exit 2; }
      NAME="$2"
      shift 2
      ;;
    --name=*)
      NAME="${1#--name=}"
      shift
      ;;
    --prefix)
      [ "$#" -ge 2 ] || { echo "error: --prefix requires a value" >&2; exit 2; }
      PREFIX="$2"
      shift 2
      ;;
    --prefix=*)
      PREFIX="${1#--prefix=}"
      shift
      ;;
    --projects-dir)
      [ "$#" -ge 2 ] || { echo "error: --projects-dir requires a DIR argument" >&2; exit 2; }
      PROJECTS_DIR="$2"
      shift 2
      ;;
    --projects-dir=*)
      PROJECTS_DIR="${1#--projects-dir=}"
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
    -*)
      echo "error: unknown flag '$1'" >&2
      usage >&2
      exit 2
      ;;
    *)
      if [ -z "$TARGET" ]; then
        TARGET="$1"
      else
        echo "error: unexpected positional argument '$1'" >&2
        usage >&2
        exit 2
      fi
      shift
      ;;
  esac
done

if [ -z "$TARGET" ]; then
  echo "error: missing required <path-or-git-url> argument" >&2
  usage >&2
  exit 2
fi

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

IS_GIT_URL=0
case "$TARGET" in
  http://*|https://*|git@*|ssh://*|*.git)
    IS_GIT_URL=1
    ;;
esac

if [ -z "$NAME" ]; then
  base="${TARGET%/}"
  base="${base##*/}"
  base="${base##*:}"
  base="${base%.git}"
  NAME="$(printf '%s' "$base" | sed -E 's/[^A-Za-z0-9._-]+/-/g; s/^-+//; s/-+$//')"
  [ -n "$NAME" ] || NAME="new-rig"
fi

if [ "$IS_GIT_URL" -eq 1 ]; then
  REPO_PATH="${PROJECTS_DIR%/}/${NAME}"
else
  case "$TARGET" in
    \~/*) REPO_PATH="$HOME/${TARGET#\~/}" ;;
    /*)   REPO_PATH="$TARGET" ;;
    *)    REPO_PATH="$PWD/$TARGET" ;;
  esac
fi

# Auto-derive unique short prefix if not explicitly supplied
if [ -z "$PREFIX" ]; then
  PREFIX="$(python3 - "$NAME" "${CITY_DIR:-}" <<'PY'
import json, os, re, sys

name = sys.argv[1]
city_dir = sys.argv[2]
used = {"gc", "hq", "bd"}

if city_dir:
    city_toml = os.path.join(city_dir, "city.toml")
    if os.path.isfile(city_toml):
        with open(city_toml, "r", encoding="utf-8", errors="ignore") as fh:
            for m in re.finditer(r'^\s*prefix\s*=\s*"([^"]+)"', fh.read(), flags=re.M):
                used.add(m.group(1).strip().lower())
    routes_path = os.path.join(city_dir, ".beads", "routes.jsonl")
    if os.path.isfile(routes_path):
        with open(routes_path, "r", encoding="utf-8", errors="ignore") as fh:
            for line in fh:
                line = line.strip()
                if not line:
                    continue
                try:
                    obj = json.loads(line)
                    if obj.get("prefix"):
                        used.add(str(obj["prefix"]).strip().lower())
                except Exception:
                    pass

parts = [p for p in re.split(r"[^A-Za-z0-9]+", name) if p]
alnum = re.sub(r"[^a-z0-9]", "", name.lower()) or "rig"
candidates = []
if len(parts) >= 2:
    initials = "".join(p[0].lower() for p in parts)[:4]
    if len(initials) >= 2:
        candidates.append(initials)
    candidates.append((parts[0][:2] + parts[1][:1]).lower())
candidates.extend([alnum[:3], alnum[:2], alnum[:4]])
for idx in range(2, 50):
    candidates.append(f"{alnum[:2]}{idx}")

chosen = "rg1"
for c in candidates:
    c = re.sub(r"[^a-z0-9]", "", c)
    if len(c) >= 2 and c not in used:
        chosen = c
        break
print(chosen)
PY
)"
fi

extract_github_slug() {
  local url="$1"
  case "$url" in
    *github.com[:/]*)
      printf '%s\n' "$url" | sed -E 's#^.*github\.com[:/]([^/]+/[^/.]+)(\.git)?$#\1#'
      ;;
    *)
      printf '%s\n' ""
      ;;
  esac
}

DETECTED_PRIVACY="$PRIVACY_MODE"
PRIVACY_SOURCE="explicit flag (--${PRIVACY_MODE})"
if [ "$DETECTED_PRIVACY" = "auto" ]; then
  REMOTE_URL=""
  if [ "$IS_GIT_URL" -eq 1 ]; then
    REMOTE_URL="$TARGET"
  elif [ -d "$REPO_PATH/.git" ]; then
    REMOTE_URL="$(git -C "$REPO_PATH" remote get-url origin 2>/dev/null || true)"
  fi
  GH_SLUG="$(extract_github_slug "$REMOTE_URL")"
  if [ -n "$GH_SLUG" ] && command -v gh >/dev/null 2>&1; then
    IS_PRIV="$(gh repo view "$GH_SLUG" --json isPrivate -q .isPrivate 2>/dev/null || true)"
    if [ "$IS_PRIV" = "true" ]; then
      DETECTED_PRIVACY="private"
      PRIVACY_SOURCE="gh repo view ${GH_SLUG} (isPrivate=true)"
    elif [ "$IS_PRIV" = "false" ]; then
      DETECTED_PRIVACY="public"
      PRIVACY_SOURCE="gh repo view ${GH_SLUG} (isPrivate=false)"
    fi
  fi
  if [ "$DETECTED_PRIVACY" = "auto" ]; then
    DETECTED_PRIVACY="private"
    PRIVACY_SOURCE="fail-safe default (pass --public for OSS repos)"
  fi
fi

if [ "$DETECTED_PRIVACY" = "private" ]; then
  POLECAT_RING="freerouter-private"
  WITNESS_RING="freerouter-private"
  RING_NOTE="Strict zero-training private-safe ring (Cloudflare <=9,500 Neurons, Groq, NVIDIA NIM, keyless OVHcloud EU; or agy-neon)"
else
  POLECAT_RING="freerouter-coding"
  WITNESS_RING="freerouter-patrol"
  RING_NOTE="Full 11-provider $0 OSS waterfall (freerouter-coding for Polecats, freerouter-patrol for Witness)"
fi

CITY_ARGS=()
if [ -n "$CITY_DIR" ]; then
  CITY_ARGS=(--city "$CITY_DIR")
fi

install_exclude_and_hook() {
  local repo="$1"
  local info_dir="$repo/.git/info"
  local exclude_file="$info_dir/exclude"
  local hooks_dir="$repo/.git/hooks"
  local hook_file="$hooks_dir/pre-commit"

  mkdir -p "$info_dir" "$hooks_dir"
  touch "$exclude_file"

  for pat in ".beads/" ".gc/" ".agents/" ".claude/" ".gitignore"; do
    if ! grep -qxF "$pat" "$exclude_file" 2>/dev/null; then
      printf '%s\n' "$pat" >> "$exclude_file"
    fi
  done

  local marker_begin="# BEGIN GAS_CITY_TUTOR_RIG_GOVERNANCE_GUARD"
  if [ ! -f "$hook_file" ]; then
    printf '#!/bin/sh\n' > "$hook_file"
  fi

  if ! grep -qF "$marker_begin" "$hook_file" 2>/dev/null; then
    cat <<'HOOK_EOF' >> "$hook_file"

# BEGIN GAS_CITY_TUTOR_RIG_GOVERNANCE_GUARD
# Blocks accidental staging of Gas City runtime metadata or raw API secret tokens.
staged_runtime="$(git diff --cached --name-only | grep -E '^(\.beads|\.gc|\.agents|\.claude)(/|$)' || true)"
if [ -n "$staged_runtime" ]; then
  echo "ERROR [rig-governance]: Refusing to commit Gas City runtime paths:" >&2
  echo "$staged_runtime" | sed 's/^/  - /' >&2
  echo "Unstage with: git reset HEAD -- .beads .gc .agents .claude" >&2
  exit 1
fi

leaked_keys="$(git diff --cached -U0 | grep -E '^\+[^+]' | grep -Eo '(gsk_|cfut_|sk-or-|nvapi-|AIzaSy)[A-Za-z0-9_-]{12,}' | head -n 5 || true)"
if [ -n "$leaked_keys" ]; then
  echo "ERROR [rig-governance]: Potential raw API key detected in staged diff (gsk_/cfut_/sk-or-/nvapi-/AIzaSy)!" >&2
  echo "Store keys in 0600 ~/.config/kilo/.env via 'gc freerouter add-key' instead." >&2
  exit 1
fi
# END GAS_CITY_TUTOR_RIG_GOVERNANCE_GUARD
HOOK_EOF
  fi
  chmod +x "$hook_file"
}

echo "==> Gas_City_Tutor Automated Rig Onboarding $( [ "$DRY_RUN" -eq 1 ] && printf '[DRY-RUN]' || printf '[APPLY]' )"
echo "  Target Input:    $TARGET"
echo "  Resolved Path:   $REPO_PATH"
echo "  Rig Name:        $NAME"
echo "  Unique Prefix:   $PREFIX"
echo "  City Directory:  ${CITY_DIR:-(auto-discover via gc)}"
echo "  Privacy Profile: $DETECTED_PRIVACY ($PRIVACY_SOURCE)"
echo "  Provider Ring:   Polecat -> $POLECAT_RING | Witness -> $WITNESS_RING"
echo "                   ($RING_NOTE)"
echo ""

if [ "$DRY_RUN" -eq 1 ]; then
  echo "[DRY-RUN] Steps that will execute without --dry-run:"
  if [ "$IS_GIT_URL" -eq 1 ]; then
    echo "  1. git clone \"$TARGET\" \"$REPO_PATH\" (if not already cloned)"
  else
    echo "  1. mkdir -p \"$REPO_PATH\" && git init -b main (if not yet a git repository)"
  fi
  echo "  2. gc rig add \"$REPO_PATH\" --name \"$NAME\" --prefix \"$PREFIX\" --include gastown --start-suspended"
  echo "  3. Append idempotently to \"$REPO_PATH/.git/info/exclude\": .beads/ .gc/ .agents/ .claude/ .gitignore"
  echo "  4. Install executable \"$REPO_PATH/.git/hooks/pre-commit\" runtime & API-key guard (gsk_, cfut_, sk-or-, nvapi-, AIzaSy)"
  echo "  5. Recommended city.toml privacy-matched provider patch:"
  cat <<EOF

[[patches.agent]]
dir = "$NAME"
name = "gastown.polecat"
provider = "$POLECAT_RING"

[[patches.agent]]
dir = "$NAME"
name = "gastown.witness"
provider = "$WITNESS_RING"
EOF
  exit 0
fi

# Step 1: Clone or initialize Git repo
if [ "$IS_GIT_URL" -eq 1 ]; then
  mkdir -p "$PROJECTS_DIR"
  if [ -d "$REPO_PATH/.git" ]; then
    echo "  [1/4] Existing Git clone found at $REPO_PATH"
  else
    echo "  [1/4] Cloning $TARGET -> $REPO_PATH"
    git clone "$TARGET" "$REPO_PATH"
  fi
else
  mkdir -p "$REPO_PATH"
  if [ -d "$REPO_PATH/.git" ]; then
    echo "  [1/4] Existing Git repository found at $REPO_PATH"
  else
    echo "  [1/4] Initializing Git repository (main) at $REPO_PATH"
    git -C "$REPO_PATH" init -b main >/dev/null
  fi
fi

# Step 2: Install .git/info/exclude & pre-commit secret/runtime guard first
echo "  [2/4] Configuring .git/info/exclude & executable .git/hooks/pre-commit guard"
install_exclude_and_hook "$REPO_PATH"

# Step 3: Register rig dormant-by-default via gc rig add
if command -v gc >/dev/null 2>&1; then
  echo "  [3/4] Registering rig dormant-by-default (--start-suspended, prefix=$PREFIX)"
  gc rig add "$REPO_PATH" --name "$NAME" --prefix "$PREFIX" --include gastown --start-suspended "${CITY_ARGS[@]}"
else
  echo "  [3/4] WARNING: 'gc' binary not found in PATH; skipped 'gc rig add' (git exclusions & pre-commit hook installed)." >&2
fi

# Step 4: Print privacy-matched provider patch & wake-dispatch-park lifecycle
echo "  [4/4] Recommended privacy-matched provider bindings for ${CITY_DIR:-~/gas-city}/city.toml:"
cat <<EOF

[[patches.agent]]
dir = "$NAME"
name = "gastown.polecat"
provider = "$POLECAT_RING"

[[patches.agent]]
dir = "$NAME"
name = "gastown.witness"
provider = "$WITNESS_RING"

# Wake -> Dispatch -> Park lifecycle:
#   gc rig resume $NAME
#   gc sling $NAME/gastown.polecat "Task..." --on mol-polecat-work
#   gc tutor auto-park --apply
EOF
