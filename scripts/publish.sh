#!/usr/bin/env bash
# Private development only. Run from the complete project with GitHub CLI installed.
set -euo pipefail
cd "$(dirname "$0")/.."
export GH_HOST=github.com
repo=AbidQayyumBaharuddin/Hotel-Delivery-Robot-QLearning-Visualizer
url="https://github.com/$repo.git"
fail() { printf '%s\n' "$*" >&2; exit 1; }

for tool in gh git node; do
  command -v "$tool" >/dev/null || fail "Install $tool first."
done
[[ -d .git ]] || fail 'Run this command from a current Git checkout.'
[[ $(git branch --show-current) == main ]] || fail 'Check out main first.'
[[ -z $(git status --porcelain) ]] || fail 'Commit your changes before syncing.'
[[ $(gh api user --jq .login) == "${repo%/*}" ]] ||
  fail "Sign in as ${repo%/*} with gh auth login --hostname github.com --scopes repo,workflow."
node scripts/privacy-scan.mjs --history
node --test

check_origin() {
  [[ $(git remote get-url --all origin) == "$url" &&
     $(git remote get-url --push --all origin) == "$url" ]] ||
    fail 'Unexpected origin. No push attempted.'
}
check_private() {
  local confirmed
  confirmed=$(gh api "repos/$repo" --jq 'select(.private == true and .visibility == "private") | .full_name') ||
    fail 'GitHub could not verify repository privacy.'
  [[ $confirmed == "$repo" ]] ||
    fail 'Requires the exact private repository.'
}
# Push only the current main branch in one operation. When enabled, Pages publishes the standalone HTML.
check_origin
check_private
git -c credential.helper= -c 'credential.https://github.com.helper=!gh auth git-credential' \
  -c push.followTags=false -c remote.origin.mirror=false push -u origin refs/heads/main:refs/heads/main
check_private
printf 'Synced private main at https://github.com/%s\nWhen enabled, GitHub Pages publishes index.html.\n' "$repo"
