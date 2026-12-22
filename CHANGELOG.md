# Changelog

This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.3.0] - 2026-12-22

### Changed

- Results uses a full-width charcoal surface between the light Simulator and Method sections. The live seed sits above the heading and **Watch it learn** opens Learning Replay.

### Fixed

- Replaced hard-coded Results text colours with scoped tokens so chart labels, table headings and reference values stay legible.
- Aligned the Results link target with the bottom of the sticky navigation bar.

## [1.2.0] - 2026-12-18

### Added

- Added a dependency-free privacy check for tracked files and Git identities.
- Added Simple and Detailed explanations, an eight-phase rail, a dismissible hint and the Explore drawer.
- Added a rotating light on the hero start link and a one-screen decision check in CI.

### Changed

- Put playback under the scene. Moved overlays to Layers and seed controls to Settings.
- Muted the hotel background, highlighted the destination and switched to one training chart at a time.
- Number states from one through the engine’s state count throughout the interface.

### Removed

- Removed the Three modes section and the always-open decision rows. All modes and phase details remain available.

### Security

- Use GitHub Issues for public contact and private vulnerability reporting for security concerns.
- Run privacy checks in CI, before Pages deployment and during local verification. Findings report locations only.
- Removed the personal address from merge authorship before importing the history. The source repository stays private.
- Excluded local keys and common operating system files. Restricted private sync to an existing, verified destination.

## [1.1.0] - 2026-12-18

### Changed

- Redesigned the visualizer with a Swiss typographic grid, a five-layer title and a monochrome eight-phase decision table.
- Rebuilt the hotel as a boutique wing with cached velvet upholstery, brass, walnut parquet, ivory runners and a glazed atrium. Choose oxblood, emerald or midnight in `CONFIG.SCENE`.
- Connected SVG charts, the success gauge and the epsilon dial to replay. The Method section controls battery experiments for the demo and policy tests.
- Added Q/E camera rotation, mobile magnification, accessible chart seeking and reduced-motion support. Updated the README, captures and design notes.
- Kept the repository private and scoped the optional Pages workflow to the standalone HTML on main.

### Removed

- Removed the light/dark switch and the previous generic hotel scene.

## [1.0.0] - 2026-12-18

### Added

- Initialized the project with common editor settings and exclusions for local files.
- Encode the 24 pads and 26 corridors, action constraints, battery transitions and terminal rewards so every view can share one model.
- Add seeded Q-learning, paired evaluation, Bellman backups and the separate Junction J example for reproducible comparisons.
- Verify connectivity, rewards, TD arithmetic, convergence, reproducibility and clean delivery paths against the inline engine.
- Add the MIT license with the repository owner as copyright holder.
- Draw the hotel slab, patterned corridors, illuminated rooms, furnishings and glass atrium from the same coordinates used by the model.
- Add directional motion, parcel handoff, door animations, battery rings, traffic stops and a comparison robot with a separate visual clock.
- Connect the worker and simulator to the playback controls, Q bars, reward and update arithmetic, narrator, step history and delivery summary.
- Record a compact update journal, plot moving averages against reference values and link heat, policy and visit overlays to the state inspector.
- Pair traffic and battery draws for ghost playback and testing, show full routes and recompute optimal performance when drain changes.
- Animate nine fixed-alpha backups with exact intermediate values and show how arrival affects decisions one episode at a time.
- Generate six offline screenshots and a looping route animation from the live simulation with Playwright and FFmpeg.
- Advance the training cursor at the selected speed, skip rendering in Turbo and maintain a repeatable offline UI test across desktop and tablet sizes.
- Explain the live results, model assumptions and walkthrough, refresh the captures and add contributor, citation and security guidance.
- Define push and pull request checks, a least-privilege Pages deployment, Dependabot updates and structured issue and pull request templates.
- Provide a resumable GitHub CLI publisher that validates ownership and history, pushes milestones, checks CI and Pages, publishes the tagged download and configures the roadmap and main branch.

### Fixed

- Preserve partial motion on pause, extend the safety stop through the traffic draw, and keep the current episode and active phase visible at smaller widths.
- Scale the reward axis for early failures, retain arbitrary checkpoints across modes, protect controls during training and move parcels into the selected door.
