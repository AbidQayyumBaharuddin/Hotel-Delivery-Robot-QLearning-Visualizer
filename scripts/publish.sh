#!/usr/bin/env bash
# Run inside the extracted Git checkout after gh auth login --scopes repo,workflow.
set -euo pipefail
cd "$(dirname "$0")/.."
repo=AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer
owner=${repo%/*}
url="https://github.com/$repo"
home=https://abidqayyumbaharuddin.github.io/Indoor-Delivery-Robot-QLearning-Visualizer/
tag=v1.0.0
description='Interactive isometric visualization of a Q-Learning hotel delivery robot: watch every decision, reward and Q-update.'
fail() { printf '%s\n' "$*" >&2; exit 1; }
for command in gh git node curl; do
  command -v "$command" >/dev/null || fail "Install $command first."
done
[[ -d .git ]] || fail 'Extract the entire project archive including the hidden .git directory.'
[[ $(git branch --show-current) == main ]] || fail 'Check out main before publishing.'
[[ -z $(git status --porcelain) ]] || fail 'Publish from the clean release checkout.'
head=$(git rev-parse HEAD)
[[ $(git rev-parse "$tag^{commit}") == "$head" ]] || fail "HEAD must match $tag."
node --test
[[ $(gh api user --jq .login) == "$owner" ]] || fail "Use gh auth login --hostname github.com --scopes repo,workflow as $owner."
remote=$(git remote get-url origin 2>/dev/null || true)
[[ -z $remote || $remote == "$url.git" ]] || fail "Unexpected origin, expected $url.git."
# Restrict the credential helper to these Git invocations. Never store a token here.
git_remote() { git -c credential.helper= -c 'credential.https://github.com.helper=!gh auth git-credential' "$@"; }
if gh api "repos/$repo" --silent 2>/dev/null; then
  [[ $(gh api "repos/$repo" --jq .visibility) == public ]] || fail 'Existing repository is not public.'
  [[ $remote == "$url.git" ]] || fail 'A repository with this name already exists. Refusing to adopt it.'
else
  gh repo create "$repo" --public --description "$description"
fi
if [[ -z $remote ]]; then git remote add origin "$url.git"; fi
remote_head=$(git_remote ls-remote origin refs/heads/main | cut -f1)
if [[ -n $remote_head ]]; then
  git merge-base --is-ancestor "$remote_head" "$head" || fail 'Remote history differs. No changes pushed.'
elif [[ -n $(git_remote ls-remote --heads origin) ]]; then
  fail 'An existing remote has other branches but no main. Check origin.'
fi
# Publish each historical milestone as a fast-forward, including on a resumed run.
pending=main
if [[ -n $remote_head ]]; then pending="$remote_head..main"; fi
for commit in $(git rev-list --reverse "$pending"); do
  # Configure Pages before the first commit containing its deployment workflow.
  if git cat-file -e "$commit:.github/workflows/pages.yml" 2>/dev/null; then break; fi
  git_remote push origin "$commit:refs/heads/main"
done
gh repo edit "$repo" --default-branch main --enable-issues --enable-discussions --homepage "$home" \
  --add-topic reinforcement-learning,q-learning,visualization,isometric,robotics,education,javascript,canvas,markov-decision-process,value-iteration
if ! gh api "repos/$repo/pages" --silent 2>/dev/null; then
  gh api --method POST "repos/$repo/pages" -f build_type=workflow --silent
elif [[ $(gh api "repos/$repo/pages" --jq .build_type) != workflow ]]; then
  gh api --method PUT "repos/$repo/pages" -f build_type=workflow --silent
fi
remote_head=$(git_remote ls-remote origin refs/heads/main | cut -f1)
for commit in $(git rev-list --reverse "$remote_head..main"); do
  git_remote push origin "$commit:refs/heads/main"
done
git_remote push -u origin main
# Watch the release commit specifically, never a successful run from an earlier push.
verify_run() {
  local workflow=$1 run attempt
  for attempt in {1..30}; do
    run=$(gh run list -R "$repo" --commit "$head" --branch main -w "$workflow" --limit 1 --json databaseId --jq '.[0].databaseId // empty' 2>/dev/null || true)
    [[ -n $run ]] && break
    if [[ $attempt == 10 ]]; then gh workflow run "$workflow" -R "$repo" --ref main; fi
    sleep 4
  done
  [[ -n $run ]] || fail "No $workflow run found. Check $url/actions."
  gh run watch "$run" -R "$repo" --exit-status || fail "Fix or rerun $url/actions/runs/$run before rerunning this script."
}
verify_run ci.yml
verify_run pages.yml
live=$(gh api "repos/$repo/pages" --jq .html_url)
for attempt in {1..20}; do
  if curl -fsSL --max-time 20 "$live" | cmp -s - index.html; then break; fi
  [[ $attempt != 20 ]] || fail "The page at $live does not yet match index.html. Retry after propagation."
  sleep 5
done
git_remote push origin "refs/tags/$tag"
if ! gh release view "$tag" -R "$repo" >/dev/null 2>&1; then
  gh release create "$tag" index.html -R "$repo" --verify-tag --generate-notes \
    --title "$tag · Indoor Delivery Robot" \
    --notes 'Watch a delivery in eight decision phases, replay 100,000 episodes and compare the learned policy with Value Iteration. Download index.html for offline use.'
elif ! gh release view "$tag" -R "$repo" --json assets --jq '.assets[].name' | grep -Fxq index.html; then
  gh release upload "$tag" index.html -R "$repo"
fi
for title in 'Compare SARSA with Q-learning' 'Try a second dock' 'Model lift traffic' 'Handle multiple deliveries' 'Test a Deep Q-Network on larger floors'; do
  if ! gh issue list -R "$repo" --state all --limit 1000 --json title --jq '.[].title' | grep -Fxq "$title"; then
    gh issue create -R "$repo" --title "$title" --body "Roadmap experiment — $title. Compare success, discounted return and steps against the v1.0.0 baseline with paired seeds. Document any model changes and add a regression test."
  fi
done
if ! gh api "repos/$repo/branches/main/protection" --silent 2>/dev/null; then
  gh api --method PUT "repos/$repo/branches/main/protection" --silent --input - <<'JSON' || echo 'Branch protection unavailable. Check repository administration permissions.' >&2
{"required_status_checks":{"strict":false,"contexts":["Verify"]},"enforce_admins":false,"required_pull_request_reviews":null,"restrictions":null}
JSON
fi
printf 'Repository  %s\nDemo        %s\nRelease     %s/releases/tag/%s\n' "$url" "$live" "$url" "$tag"
