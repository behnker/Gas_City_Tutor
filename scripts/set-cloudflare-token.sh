#!/usr/bin/env bash
# scripts/set-cloudflare-token.sh
# Links GitHub Actions (behnker/Gas_City_Tutor) -> Cloudflare (gas-city-tutor)
# via CLI by validating a Cloudflare API token, saving CLOUDFLARE_API_TOKEN +
# CLOUDFLARE_ACCOUNT_ID as GitHub Actions repository secrets, and triggering a
# verified deployment run.

set -euo pipefail

REPO="${GCT_GITHUB_REPO:-behnker/Gas_City_Tutor}"
ACCOUNT_ID="${CLOUDFLARE_ACCOUNT_ID:-}"
GH_BIN="$(command -v gh || echo "$HOME/.local/bin/gh")"

if [ ! -x "$GH_BIN" ]; then
  echo "ERROR: gh CLI not found. Install gh or check ~/.local/bin/gh." >&2
  exit 1
fi

if [ -z "$ACCOUNT_ID" ] && [ -t 0 ]; then
  read -r -p "Cloudflare account ID (dashboard -> Workers & Pages -> Account details): " ACCOUNT_ID
fi
ACCOUNT_ID="$(printf '%s' "$ACCOUNT_ID" | tr -d '[:space:]')"
if ! [[ "$ACCOUNT_ID" =~ ^[0-9a-f]{32}$ ]]; then
  echo "ERROR: Set CLOUDFLARE_ACCOUNT_ID to your own account ID (32 characters, 0-9 and a-f)." >&2
  exit 1
fi

TOKEN="${1:-${CLOUDFLARE_API_TOKEN:-}}"
if [ -z "$TOKEN" ]; then
  echo "==> Link GitHub ($REPO) -> Cloudflare Workers/Pages (gas-city-tutor)"
  echo ""
  echo "1. Open: https://dash.cloudflare.com/profile/api-tokens"
  echo "2. Click 'Create Token' -> Use template 'Edit Cloudflare Workers'"
  echo "   (Select your account -> Continue to summary -> Create Token)"
  echo ""
  printf "3. Paste your Cloudflare API Token (input hidden) and press Enter: "
  read -r -s TOKEN
  echo ""
fi

TOKEN="$(printf '%s' "$TOKEN" | tr -d '[:space:]')"
if [ -z "$TOKEN" ]; then
  echo "ERROR: Empty token provided." >&2
  exit 1
fi

echo "==> Verifying token against Cloudflare API..."
VERIFY_JSON="$(curl -fsS https://api.cloudflare.com/client/v4/user/tokens/verify \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json")"

if ! printf '%s' "$VERIFY_JSON" | grep -q '"success":true'; then
  echo "ERROR: Cloudflare token verification failed:" >&2
  printf '%s\n' "$VERIFY_JSON" >&2
  exit 1
fi
echo "PASS: Cloudflare API token verified active."

echo "==> Saving CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN secrets on ${REPO}..."
printf '%s' "$ACCOUNT_ID" | "$GH_BIN" secret set CLOUDFLARE_ACCOUNT_ID --repo "$REPO"
printf '%s' "$TOKEN" | "$GH_BIN" secret set CLOUDFLARE_API_TOKEN --repo "$REPO"

echo "==> Triggering CI & Deploy workflow on ${REPO}..."
"$GH_BIN" workflow run ci-and-deploy.yml --repo "$REPO" --ref main

echo ""
echo "SUCCESS! Every git push to main and every Polecat feature branch/PR on ${REPO}"
echo "will now run smoke-test.sh and deploy automatically to Cloudflare!"
echo "Watch live runs with: gh run list --repo ${REPO}"
