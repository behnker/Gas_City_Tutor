Audit or apply the 4-Point City Auto-Governance Tune-Up (`rig-governance` prompt fragment, 1-hour order-tracking wisp TTL, automated Dolt GC maintenance, and per-rig `.git/info/exclude` + pre-commit runtime/secret guards).

Usage:
  gc tutor govern [--status | --enable | --dry-run] [--city DIR]

Flags:
  --status       Read-only audit of all 4 city auto-governance controls (default)
  --dry-run      Preview exact changes `--enable` would apply without mutating disk
  --enable       Idempotently apply all 4 governance controls to `$CITY_DIR` and registered rigs
  --city DIR     Explicit Gas City root directory (default: `$GC_CITY` or walk up to `city.toml`)
  -h, --help     Show this help message

The 4-Point City Auto-Governance Tune-Up:
  1. Installs `$CITY_DIR/template-fragments/rig-governance.template.md` and ensures `"rig-governance"` is in `[agent_defaults] append_fragments` in `city.toml`.
  2. Ensures `[beads.policies.order_tracking] delete_after_close = "1h"` in `city.toml`.
  3. Ensures `[maintenance.dolt] enabled = true` in `city.toml`.
  4. Ensures every registered rig path has `.beads/`, `.gc/`, `.agents/`, `.claude/` in `.git/info/exclude` + an executable `.git/hooks/pre-commit` runtime/secret guard.

Examples:
  gc tutor govern
  gc tutor govern --dry-run
  gc tutor govern --enable
