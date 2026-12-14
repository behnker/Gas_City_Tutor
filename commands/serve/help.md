Serve the zero-dependency interactive Gas_City_Tutor web workbench over local HTTP.

Usage:
  gc tutor serve [--port PORT] [--host HOST] [--hash HASH] [--open] [--print-url]

Flags:
  --port PORT      Port to bind (default: 8080)
  --host HOST      Host interface to bind (default: 127.0.0.1)
  --hash HASH      Deep-link directly to a workbench tab or lesson (e.g. playbooks, #case-studies, lesson=beads)
  --open           Launch the URL in the default browser across WSL2, Linux, or macOS (no-op if headless)
  --print-url      Print the resolved pack directory and target URL and exit 0 (alias: --dry-run)

Examples:
  gc tutor serve
  gc tutor serve --port 9000 --open
  gc tutor serve --hash playbooks --open
  gc tutor serve --hash "#lesson=formulas" --print-url

Environment variables honored:
  GC_PACK_DIR      Absolute path to the Gas_City_Tutor pack root (auto-resolved if unset)
