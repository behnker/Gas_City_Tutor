Query the Gas_City_Tutor operational field guide and llms.txt reference directly from the terminal.

Usage:
  gc tutor guide [topic-or-search-term] [--list]

Flags:
  --list, -l       List all "## " section headings in llms.txt (or built-in fallback summary)
  -h, --help       Show command usage

Examples:
  gc tutor guide
  gc tutor guide --list
  gc tutor guide formulas
  gc tutor guide do-dont
  gc tutor guide orders
  gc tutor guide converge
  gc tutor guide tiers
  gc tutor guide dolt
  gc tutor guide hook

Environment variables honored:
  GC_PACK_DIR      Absolute path to the Gas_City_Tutor pack root (auto-resolved if unset)
