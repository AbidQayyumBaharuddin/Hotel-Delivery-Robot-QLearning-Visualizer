#!/usr/bin/env bash
# Private development only. Run from the complete project with GitHub CLI installed.
set -euo pipefail
cd "$(dirname "$0")/.."
export GH_HOST=github.com
repo=AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer
url="https://github.com/$repo.git"
fail() { printf '%s\n' "$*" >&2; exit 1; }

for tool in gh git node; do
  command -v "$tool" >/dev/null || fail "Install $tool first."
done
[[ -d .git ]] || fail 'Extract the entire private project archive, including .git.'
[[ $(git branch --show-current) == main ]] || fail 'Check out main first.'
[[ -z $(git status --porcelain) ]] || fail 'Commit your changes before syncing.'
[[ ! -e .github/workflows/pages.yml && ! -e .github/workflows/pages.yaml ]] ||
  fail 'Pages workflow detected. Use the complete private project archive.'
[[ $(gh api user --jq .login) == "${repo%/*}" ]] ||
  fail "Sign in as ${repo%/*} with gh auth login --hostname github.com --scopes repo,workflow."
node --test

check_origin() {
  [[ $(git remote get-url --all origin) == "$url" &&
     $(git remote get-url --push --all origin) == "$url" ]] ||
    fail 'Unexpected origin. No push attempted.'
}
check_private() {
  local confirmed
  confirmed=$(gh api "repos/$repo" --jq 'select(.private == true and .visibility == "private" and .has_pages == false) | .full_name') ||
    fail 'GitHub could not verify repository privacy.'
  [[ $confirmed == "$repo" ]] ||
    fail 'Requires the exact private repository with GitHub Pages disabled.'
}
if git remote get-url origin >/dev/null 2>&1; then
  check_origin
else
  if gh api "repos/$repo" --silent 2>/dev/null; then
    check_private
    [[ $(gh api "repos/$repo/branches?per_page=1" --jq length) == 0 ]] ||
      fail 'A nonempty repository already exists. Use its original checkout.'
  else
    gh repo create "$repo" --private \
      --description 'Interactive isometric visualization of a Q-Learning hotel delivery robot: watch every decision, reward and Q-update.'
    check_private
  fi
  git remote add origin "$url"
fi

# Push only the current main branch in one operation. Historical workflows stay inactive.
check_origin
check_private
git -c credential.helper= -c 'credential.https://github.com.helper=!gh auth git-credential' \
  -c push.followTags=false -c remote.origin.mirror=false push -u origin refs/heads/main:refs/heads/main
check_private
printf 'Synced private main at https://github.com/%s\nGitHub Pages remains off.\n' "$repo"
