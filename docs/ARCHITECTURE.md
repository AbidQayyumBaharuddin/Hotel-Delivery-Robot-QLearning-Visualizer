# Architecture

All application code lives in [index.html](../index.html). The first script is a pure engine. Node tests extract the same script. The second script extends CONFIG with presentation settings. The last script owns interaction and rendering.

| Area | Entry points | Responsibility |
| --- | --- | --- |
| Environment | `states`, `transition` | Legal actions, successor, terminal flags and reward |
| Q-learning | `train`, `decide`, `update` | Seeded sampling, visit counts, value changes and history |
| Planning | `solve`, `evaluate` | Synchronous Value Iteration and paired test episodes |
| Rendering | `buildFloor`, `pose`, `paint` | Cached floor, motion, transient objects and overlays |
| Interaction | `setup`, `prepare`, `advance`, `panel` | Playback, eight phases, table and log |
| Analytics | `setupResults`, `plot`, `inspect` | Prefix averages, cursor and state slices |

## Data flow

A blob worker receives a seed and executes the inline engine. It reports progress every 2,000 episodes. Results include per-episode observations, nine snapshots of estimates and counts, and a journal of slot indices and new values. Seeking clones the closest earlier snapshot and applies only the intervening changes. The journal uses ten bytes per action in typed arrays, excluding allocation overhead. A training run stays in memory until the seed changes or the page closes.

Replay starts a new delivery at the selected training level. It is a reproducible sample from a copy, not a recording of the training trajectory. Phase 7 writes the pending change once. The final checkpoint remains immutable. The greedy mode reads a fresh copy with updates disabled. Reset restarts the current trial and Next episode selects the next trial seed.

The renderer projects the materials and props onto a cached floor. A second offscreen canvas keeps the current floor and overlays together. The visible canvas blits that layer before drawing the trail, courier and events. A separate experiment probability feeds the policy benchmark and demo. Replay always uses the training probability. The random draws for the model are independent of animation timing and obstacle appearance. The comparison strip computes both entire paths in advance so a longer route remains inspectable after the learned robot stops.

## Validation

`node --test` runs the pure model suite. [Contributor instructions](../CONTRIBUTING.md) cover the offline browser checks and image capture. The published site contains only the standalone page.
