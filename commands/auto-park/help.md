Inspect active non-HQ rigs across the city and automatically suspend idle rigs (`0` `in_progress` and `0` `ready` beads) so dormant projects burn zero background patrol tokens or wisps.

Usage:
  gc tutor auto-park [--apply | --dry-run] [--keep RIG] [--json]

Flags:
  --dry-run      Safe preview (default): report which unsuspended non-HQ rigs are idle without mutating state
  --apply        Suspend every idle non-HQ rig (`gc rig suspend <rig>`)
  --keep RIG     Exclude a specific active rig (e.g. `--keep hello-world`) from auto-parking (repeatable or comma-separated)
  --json         Emit machine-readable JSON audit/action output
  -h, --help     Show this help message

Examples:
  gc tutor auto-park
  gc tutor auto-park --apply
  gc tutor auto-park --apply --keep hello-world --json
