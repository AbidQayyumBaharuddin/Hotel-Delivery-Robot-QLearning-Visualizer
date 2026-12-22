# Design decisions

## 001 · One portable page

The app should work from a download with the network disconnected. Inline scripts, vector paths and system fonts avoid a build step. A browser must support Canvas 2D, typed arrays and blob workers.

## 002 · Reuse one transition function

The planner, trainer, evaluation worker and player share action masks and outcome logic. This keeps the benchmark comparable to the learned policy and makes the transition tests meaningful across all modes.

## 003 · Keep training immutable

Snapshots plus a journal trade memory for fast random access. A playback lesson can change its own estimates while keeping later lessons reproducible.

## 004 · Use paired trials

Two independent test sets can exaggerate small differences. Sharing random numbers reduces this noise. A translucent ghost shows simultaneous positions while complete route strips preserve details when trip lengths differ.

## 005 · Separate measurements from reference values

The report's measurements are displayed for comparison. They are never substituted into a simulation. See [model assumptions](ENVIRONMENT.md#assumptions-to-verify-against-the-original-implementation).

## 006 · A Swiss interface around an upholstered hotel

The same screen must explain one decision and show a full route. A twelve-column grid puts the scene beside eight numbered phases. The active row reverses ink and paper. Tabular figures keep the columns stable. The single signal colour marks events such as low battery and negative TD errors. A label, sign or change of shape carries the same meaning.

Small secondary text uses `#5c5c5c` on light surfaces for contrast. The lighter greys belong to decoration, including the four decorative echoes behind the selectable title. Invalid moves retain readable text with a pale strike. The single Fontshare stylesheet requests Clash Display and Satoshi with swap. When only Clash arrives, the browser requests the three Satoshi weights from Fontshare’s CDN. When the stylesheet is unavailable the browser uses Helvetica Neue, Helvetica or Arial. No font file is distributed.

Ivory runners separate the route and its overlays from walnut parquet. The projection maps flat velvet textures onto two wall orientations. The renderer caches the weave, parquet, upholstery, static props and composed floor. Playback reuses the floor until a viewport, camera, font or overlay change requires a redraw. The trail, moving parts and traffic are drawn last so the robot stays visible.

Change `CONFIG.SCENE.velvet` to `oxblood`, `emerald` or `midnight` to replace the fabric palette. These settings live outside the engine script. A rotation changes the view and inverse pointer transform while preserving node IDs, legal actions and random draws.

## 007 · Keep personal contact details out of public history

Git stores author and committer addresses separately from source files. A merge can therefore disclose a personal address even when its entire file tree passes inspection. The release repository starts from history cleaned with a GitHub noreply identity. Only the main branch and the cleaned release tag were imported. The original repository and backup remain private.

Use a repository-local noreply identity for commits, merges and annotated tags. The privacy check reports file and line locations without the matching content. CI checks tracked files and fetched Git identities before tests. The Pages workflow repeats the check before staging the HTML. Review screenshots, generated assets, historical file contents and GitHub metadata separately before changing visibility.

Public contact goes through GitHub Issues. Security reports go through private vulnerability reporting. Fork contributions run with read-only permissions. Deployment and release permissions are confined to their respective workflows.

## 008 · Progressive disclosure and saying each thing once

The floor shows motion. The status line holds the current state, the caption describes what happened and the card explains why. The rail stays visible so reviewing a decision never loses its place. The controller keeps the original eight estimates and visit counts for the current step. Revisiting Evaluate after Update therefore shows the evidence available at decision time without performing another update.

Seven playback controls stay below the scene, counting the speed selector as one control. Explore is the eighth group. It holds the timeline or destination settings alongside routes and the inspector. Mode and explanation selectors remain visible for navigation. Settings contains the guide. Storage is optional and only remembers the hint and explanation preference.

## 009 · Fit the decision cycle in one screen

The sticky card reserves space for its header, the three groups of ticks and a 44-pixel log row. Only Detailed can scroll its phase body. On narrow screens the card follows playback in normal flow. The fit check exercises every phase in both levels at seven sizes and also opens Why in Simple. It verifies the rail, the viewport bounds and the scroll position.

## 010 · Limit ambient motion to the start link

A two-second conic gradient repaints a small ring inside the black pill. Visibility and intersection observers pause rotation when the page or link is hidden. Reduced motion keeps a fixed angle. A static ring covers older browsers and system colors replace the glow in forced colors. Paused playback redraws the floor only when the view changes.

## 011 · Scope the Results palette to one section

The light Simulator and Method sections share controls, tables and typography with Results. Repeating their styles for a second palette would make it easy to miss a state such as a pressed button or a new SVG label. The Results section sets `color-scheme: dark` and redefines the inherited colour tokens in `.surface-dark`. SVG marks use those tokens or `currentColor`. Change `--results-bg` to adjust the band independently of the footer. Each section keeps its content in the same inner grid wrapper as the navigation.

Use `--ink` and `--ink-2` for text, including ticks, report values and small labels. Reserve `--mute` and `--mute-2` for decoration or large text that passes contrast on its actual background. Check contrast after tile opacity is applied. Essential graphics and WCAG large text need at least 3:1, and smaller text needs 4.5:1. The replay link uses `--ink-2` on hover because `--mute-2` against charcoal gives only 2.49:1. Its underline can use the darker grey.

Compare the [previous layout](assets/results-v1.2.png) with the [charcoal section](assets/results.png).
