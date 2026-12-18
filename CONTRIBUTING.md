# Contributing

Start with [the environment](docs/ENVIRONMENT.md) and [the architecture](docs/ARCHITECTURE.md). Keep the shipped page self-contained. No package installation is needed to use it.

## Run checks

With Node.js 22 or newer, run from the root.

```sh
node scripts/privacy-scan.mjs --history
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

## Commit privacy

In **GitHub Settings → Emails**, enable **Keep my email addresses private** and **Block command line pushes that expose my email**. Copy the noreply address GitHub provides. Set it only for this clone.

```sh
git config --local user.email "YOUR_GITHUB_NOREPLY_ADDRESS"
node scripts/privacy-scan.mjs --history
```

Replace the placeholder before running the first command. Keep personal details out of commit messages, tags and screenshots. Review all frames of a new animation. If the scanner flags an identity, stop before pushing. A new commit cannot erase an address in an older commit.

The check scans tracked files, including common encoded forms. It permits only the GitHub users noreply domain and the two reserved example domains listed in the script. The history option checks fetched commit identities, messages and taggers. A full history and binary asset review is still required before publication.

## Private development

The maintainer can use `bash scripts/publish.sh` while the project is private. It checks the existing destination and privacy, then pushes only `main`. Use a feature branch and pull request for normal contributions.

## Pages

The [workflow](.github/workflows/pages.yml) tests the app and stages only `index.html`. Anyone who can load the demo can read its source. Repository visibility stays under the owner’s control.

When the repository is eligible, select **Settings → Pages → Build and deployment → Source → GitHub Actions**. To deploy for the first time, select **Actions → Pages → Run workflow → main**. Later pushes to main deploy when Pages is enabled.
