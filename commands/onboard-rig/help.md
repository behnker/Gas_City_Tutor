Onboard a local directory or remote Git repository as a governed Gas City rig (`--start-suspended`, unique `--prefix`, `.git/info/exclude` runtime hygiene, pre-commit secret/runtime guard, and privacy-matched provider guidance).

Usage:
  gc tutor onboard-rig <path-or-git-url> [--name NAME] [--prefix PREFIX] [--private|--public] [--projects-dir DIR] [--dry-run]

Flags:
  --name NAME          Explicit rig name (default: derived from directory or Git URL basename)
  --prefix PREFIX      Explicit short bead prefix (default: auto-derived unique prefix)
  --private            Mark repository confidential/private (recommends `freerouter-private` zero-training ring)
  --public             Mark repository open-source/public (recommends `freerouter-coding` / `freerouter-patrol`)
  --projects-dir DIR   Parent clone directory when given a Git URL (default: `$HOME/projects`)
  --dry-run            Preview resolved paths, unique prefix, git hooks, and `city.toml` guidance without mutating disk or city
  -h, --help           Show this help message

Examples:
  gc tutor onboard-rig ~/projects/billing-api --private --dry-run
  gc tutor onboard-rig https://github.com/behnker/gc-free-router.git --public
  gc tutor onboard-rig ~/projects/new-service --name new-service --prefix ns --private
