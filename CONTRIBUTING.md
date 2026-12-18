# Contributing

Start with [the environment](docs/ENVIRONMENT.md) and [the architecture](docs/ARCHITECTURE.md). Keep the shipped page self-contained. No package installation is needed to use it.

## Run checks

With Node.js 22 or newer, run from the root.

```sh
node --test
npx --yes htmlhint@1.1.4 index.html
```

For the optional browser checks and screenshot refresh, install Playwright locally. The capture script also requires FFmpeg on your path.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node scripts/check-ui.cjs
node scripts/capture.mjs
```

Set `CHROMIUM_PATH` to use a locally installed Chromium executable. The browser test blocks remote fonts. Capture permits only Fontshare requests. Set `CAPTURE_OFFLINE=1` to regenerate with system fonts. Inspect the regenerated images under `docs/assets` before committing.

## Send a change

Use a feature branch. Include an automated test for a behavior change, check all three velvet palettes and test the keyboard controls. Record visible changes under Unreleased in [CHANGELOG.md](CHANGELOG.md). Use a Conventional Commit subject with a body explaining why. Open a pull request against `main` and follow the [code of conduct](CODE_OF_CONDUCT.md).

## Private development

The current `scripts/publish.sh` syncs committed changes on `main` to the private GitHub repository owned by `AbidQayyumBaharuddin`. Use a current checkout. Older publisher scripts can change repository visibility.

With Git, Node.js, and the GitHub CLI installed, run these commands from the private project root.

```sh
gh auth login --hostname github.com --web --scopes repo,workflow
bash scripts/publish.sh
```

The script verifies the destination and repository privacy, then pushes only `main`. It leaves visibility, tags, releases and Pages settings alone.

## Pages

With Pages enabled, the demo can be public even when the repository is private. Anyone who can access it can read the HTML and inline source. The [workflow](.github/workflows/pages.yml) tests the app and stages only `index.html` on pushes to `main` or manual dispatch. The repository, history, release assets and documentation retain their own access controls.

On a plan that supports Pages from a private repository, an owner can select **Settings → Pages → GitHub Actions**. For an initial setup with an authenticated GitHub CLI and Pages administration access, run the following from the checkout.

```sh
repo=AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer
gh api --method POST "repos/$repo/pages" -f build_type=workflow
gh workflow run pages.yml --repo "$repo" --ref main
gh run list --repo "$repo" --workflow pages.yml --limit 1
```

If Pages is already configured for Actions, skip the POST. Check the deployment URL in the successful run.
