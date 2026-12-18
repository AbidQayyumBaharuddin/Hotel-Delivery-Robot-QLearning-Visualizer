# Design decisions

## 001 · One portable page

The app should work from a download with the network disconnected. Inline scripts, vector paths and system fonts avoid a build step. A browser must support Canvas 2D, typed arrays and blob workers.

## 002 · Reuse one transition function

The planner, trainer, evaluation worker and player share action masks and outcome logic. This keeps the benchmark comparable to the learned policy and makes the transition tests meaningful across all modes.

## 003 · Keep training immutable

Snapshots plus a journal trade memory for fast random access. A playback lesson can change its own estimates while keeping later lessons reproducible.

## 004 · Use paired trials

Two independent test sets can exaggerate small differences. Sharing random numbers reduces this noise. A violet ghost shows simultaneous positions while complete route strips preserve details when trip lengths differ.

## 005 · Separate measurements from reference values

The report's measurements are displayed for comparison. They are never substituted into a simulation. See [model assumptions](ENVIRONMENT.md#assumptions-to-verify-against-the-original-implementation).
