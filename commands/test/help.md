Run the Gas_City_Tutor PackV2 linter check and automated HTTP + Node.js VM smoke test suite.

Usage:
  gc tutor test

Behavior:
  1. Runs `gc lint <PACK_DIR>` if `gc` is available in PATH.
  2. Executes `bash <PACK_DIR>/smoke-test.sh` to validate all modular JS files, local HTTP asset serving, interactive curriculum widgets, Playbook Wizard, Case Studies, Field Guide, Simulators, Terminal Sandbox, CLI reference, Mastery Quiz, and localStorage persistence.

Environment variables honored:
  GC_PACK_DIR      Absolute path to the Gas_City_Tutor pack root (auto-resolved if unset)
