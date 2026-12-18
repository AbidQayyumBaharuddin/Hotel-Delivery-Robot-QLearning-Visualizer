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

## Release maintenance

The owner can run `bash scripts/publish.sh` from the tagged release checkout with GitHub CLI authenticated for repository and workflow access. The script targets the named public repository and checks its state before pushing. Never put credentials in the source or issue tracker.
