#!/usr/bin/env bash
# Run with: npm run update:substack (from the repo root, on your own computer).
# Substack refuses requests from GitHub's servers, so this runs locally.
# Saves the latest Moral Revolution posts and, if they changed, publishes them:
# it commits sites/laura/src/_data/substack.json to main and pushes, and Netlify rebuilds Laura's site.
set -euo pipefail

DATA="sites/laura/src/_data/substack.json"

if [ "$(git rev-parse --abbrev-ref HEAD)" != "main" ]; then
  echo "Switch to the main branch first: git checkout main"
  exit 1
fi
if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "There are unsaved changes in this folder. Ask Luca before updating."
  exit 1
fi

git pull --quiet --ff-only

output="$(node scripts/fetch-substack.mjs 2>&1)"
echo "$output"
if grep -q "could not update" <<<"$output"; then
  echo "Substack could not be read. Nothing was published. Try again later."
  exit 1
fi

if git diff --quiet -- "$DATA"; then
  echo "No new posts: nothing to publish."
  exit 0
fi

git add -- "$DATA"
git commit --quiet -m "Update latest Substack posts"
git push --quiet origin main
echo "Published. Laura's site will show the new posts in a few minutes."
