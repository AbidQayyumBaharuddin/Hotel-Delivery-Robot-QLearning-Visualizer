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

Set `CHROMIUM_PATH` to use a locally installed Chromium executable. The scripts load the HTML with networking disabled. Inspect the regenerated images under `docs/assets` before committing.

## Send a change

Use a feature branch. Include an automated test for a behavior change, check both themes and test the keyboard controls. Record visible changes under Unreleased in [CHANGELOG.md](CHANGELOG.md). Use a Conventional Commit subject with a body explaining why. Open a pull request against `main` and follow the [code of conduct](CODE_OF_CONDUCT.md).

## Private development

The current `scripts/publish.sh` syncs committed changes on `main` to the private GitHub repository owned by `AbidQayyumBaharuddin`. Use the complete private archive in a fresh folder. A previous checkout, including the original v1.0.0 tag, contains the old public publisher. Do not run that version.

With Git, Node.js, and the GitHub CLI installed, run these commands from the private project root.

```sh
gh auth login --hostname github.com --web --scopes repo,workflow
bash scripts/publish.sh
```

After the first sync, commit each iteration and rerun the same script. It checks the destination and visibility before pushing and stops if Pages is enabled or privacy cannot be verified. It does not upload tags, create releases, or change a repository's visibility.

CI stays enabled. The Pages workflow is stored in `docs/pages.yml.disabled` outside GitHub Actions. A future public launch requires a separate decision about visibility and deployment.
