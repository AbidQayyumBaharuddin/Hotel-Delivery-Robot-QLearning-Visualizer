![LEARN beside the boutique hotel floor and robot at the charging dock](docs/assets/banner.png)

# Indoor Delivery Robot · Q-Learning Visualizer

[![Version 1.3.0](https://img.shields.io/badge/release-v1.3.0-111111?style=flat-square&labelColor=111111)](https://github.com/AbidQayyumBaharuddin/Hotel-Delivery-Robot-QLearning-Visualizer/releases/tag/v1.3.0)
[![MIT License](https://img.shields.io/badge/license-MIT-111111?style=flat-square&labelColor=111111)](LICENSE)
[![Browser HTML](https://img.shields.io/badge/browser-HTML-111111?style=flat-square&labelColor=111111)](index.html)

Watch a hotel robot learn to collect a parcel, find the right door and avoid running out of charge. Pause on a single decision to see how a reward changes its next move.

[Open the live demo](https://abidqayyumbaharuddin.github.io/Hotel-Delivery-Robot-QLearning-Visualizer/) · [Download the standalone HTML](https://github.com/AbidQayyumBaharuddin/Hotel-Delivery-Robot-QLearning-Visualizer/releases/download/v1.3.0/index.html) · [Quick start](#start) · [Results](#results) · [Model](docs/ENVIRONMENT.md) · [Changelog](CHANGELOG.md)

The simulation runs fully offline. Fonts load from Fontshare and fall back to system sans.

## Visual design

The Swiss typography and monochrome controls keep the current decision readable beside a cutaway hotel. Brass-edged ivory runners trace the legal routes. A hatched sign identifies room 209 and a solid plaque marks room 204.

![Diamond-tufted oxblood walls, walnut parquet, an open atrium and a white-topped robot](docs/assets/scene.png)

Set `CONFIG.SCENE.velvet` to `'oxblood'` (default), `'emerald'` or `'midnight'` in [index.html](index.html) and reload. The fabric setting changes the walls and ottoman. `CONFIG.WORD` sets the [five-layer title](docs/assets/hero.png).

## See it in action

Start with [Learning Replay](https://abidqayyumbaharuddin.github.io/Hotel-Delivery-Robot-QLearning-Visualizer/#replay). Open **Explore**, choose checkpoint **1** and press **Play**. Compare the robot’s choices with episode **100,000**. **Next phase** pauses at each decision. Select an outlined phase to review it.

The **Now deciding** card follows three stages. The robot decides, acts and learns. **Simple** explains each change in words. **Detailed** shows the draws, visit counts and arithmetic.

![The same update in Simple and Detailed](docs/assets/levels.png)

![Episode 50,000 with the estimate changing after one action](docs/assets/replay.png)

In [Greedy Policy Demo](https://abidqayyumbaharuddin.github.io/Hotel-Delivery-Robot-QLearning-Visualizer/#demo), open **Explore**, enable **Deterministic route** and choose **R204** to reproduce this trip.

![The courier picks up a black gift box and takes it to room 204](docs/assets/delivery.gif)

| Follow the trained policy | Inspect values and arrows |
| --- | --- |
| ![Greedy delivery after picking up the parcel](docs/assets/greedy.png) | ![Node values and best actions for the selected state](docs/assets/overlays.png) |

<details>
<summary>Compare the trained robot and the optimal policy</summary>

![Paired route strips with the Value Iteration ghost](docs/assets/paired.png)

</details>

<a id="about"></a>
## What is this?

A robot has one parcel to collect and one hotel room to find. Each action uses time, and the battery can run out before the robot gets there. By trying thousands of deliveries, it learns which choices tend to pay off.

### How the robot thinks in 60 seconds

A **state** describes where the robot is, how much battery remains, whether it has a parcel and where it is going. A **Q-value** estimates the future reward of taking an action there. The best known action is called **greedy**.

```mermaid
flowchart LR
  A["1 · Observe state"] --> B["2 · Score legal actions"]
  B --> C["3 · Explore or use the best score"]
  C --> D["4 · Act"]
  D --> E["5 · Check traffic and battery"]
  E --> F["6 · Add up reward"]
  F --> G["7 · Update one Q-value"]
  G --> H["8 · Check the next state"]
  H -->|Continue| A
  H -->|Finished| I["Delivery summary"]
```

<details>
<summary>Try the arithmetic for one blocked move</summary>

```text
target = reward + γ × best next Q
new Q  = old Q + α × (target − old Q)
```

Suppose a blocked move leaves the best next score at −4. The reward is −1, so the target is −1 + 0.9 × (−4) = −4.6. With a learning rate α of 0.02 and an old score of −5, the new score becomes −5 + 0.02 × 0.4 = −4.992. A terminal transition has zero future value.

</details>

<a id="floor"></a>
## The hotel floor

```text
        A       B       C       D       E
  1    A1      B1      C1     R204     E1
        │       │       │       │       │
  2    A2 ──── B2 ──── C2 ──── D2 ──── E2
        │       │               │       │
  3    A3     Store   VOID    Lift     E3
        │       │               │       │
  4    A4 ──── B4 ──── C4 ──── D4 ──── E4
        │       │       │       │       │
  5   Dock     B5      C5      D5     R209
```

| Action | Where and when | Immediate reward |
| --- | --- | --- |
| Move north, east, south or west | Along a line. 80% clear, then 25% chance of losing one level | −1 including a safety stop, −21 on depletion |
| Pick up | B3 with an empty tray | −1 |
| Drop off | Requested room with parcel | +8 including the +9 bonus |
| Charge | A5 restores High | −1 |
| Wait | Any pad | −2 |

Trips start at A5. Each room is equally likely. Delivery, depletion or 200 actions end the trip.

<a id="features"></a>
## Features

- Isometric hotel with an open atrium, animated doors and traffic stops
- Seeded, in-browser Q-learning over 288 states and 936 valid state-action pairs
- Eight visible phase labels, one active explanation and a collapsible step log
- **Layers** for heat, arrows, visits and pad addresses. **Settings** for the seed, guide and hint
- **Explore** for checkpoints, routes and the estimate inspector
- Switchable training curves and a replay timeline covering 100,000 episodes
- A [three-move example](https://abidqayyumbaharuddin.github.io/Hotel-Delivery-Robot-QLearning-Visualizer/#td) showing how a reward changes earlier decisions
- A [two-second border animation](docs/assets/button.png) confined to the start link, with a static reduced-motion treatment
- Value Iteration, an optimal benchmark computed from the known probabilities
- A battery experiment with paired tests for both rooms
- One offline HTML file with no runtime dependencies

<a id="results"></a>
## Results

[Open Training results](https://abidqayyumbaharuddin.github.io/Hotel-Delivery-Robot-QLearning-Visualizer/#results) to see the live seed and the latest moving averages. Click the curve or focus it and use the arrow keys to choose an episode. **Watch it learn** takes you back to Learning Replay at that episode.

[![The light simulator gives way to charcoal training results, then the light Method section](docs/assets/results.png)](docs/assets/results.gif)

[Watch the page scroll from Simulator through Results to Method](docs/assets/results.gif).

**Success over 20,000 tests per room and policy.** The browser columns use seed 2123. The reference columns describe a separate training and evaluation run. The policies can agree on these trials while differing in other states.

| Room | Browser Q-learning | Browser optimal | Reference Q-learning | Reference optimal |
| --- | ---: | ---: | ---: | ---: |
| R204 | 82.94% | 82.94% | 82.9% | 82.9% |
| R209 | 82.36% | 82.36% | 76.1% | 83.0% |

The robot optimizes **discounted return**, which gives less weight to rewards further in the future. A safer detour can improve success while its extra steps reduce return. Try **0.10** under **Method** and return to **Results**. Optimal delivery success averages about 97% across rooms.

[Inspect the training curves and policy table at episode 50,000](docs/assets/curves.png).

<a id="start"></a>
## Quick start

Open the downloaded `index.html` in a modern browser. Training runs locally. The default seed is `2123`.

For Git identity and contribution checks, see [Commit privacy](CONTRIBUTING.md#commit-privacy). To serve a local checkout, run the following commands from its root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost on port 8000](http://localhost:8000/).

| Key | Action |
| --- | --- |
| Space | Play or pause |
| → | Complete one action |
| Shift + → | Advance one phase |
| Q / E | Rotate the floor 90° left or right |
| Home / End, arrows, Page Up / Page Down | With the chart focused, jump to either end or move by one or 1,000 episodes |
| R | Reset the current trial |
| 1, 2, 3, 4, 5 | 0.5×, 1×, 2×, 4×, Turbo |

**Tips** · Click a pad to inspect it. Longer bars indicate better estimates, even when all values are negative. Choose **Follow robot** to restore the live view. Use **Deterministic route** for a clean path, then switch it off to see traffic.

<a id="custom"></a>
## Customise it

Edit these fields inside `CONFIG` in [index.html](index.html) and reload. For example, this experiment halves the training time spent reducing exploration and makes drain less likely.

```js
const experiment = {
  gamma: 0.9, epsilonStart: 1, epsilonEnd: 0.05, anneal: 25000,
  stepCost: -1, DELIVERY_REWARD: 9, depletion: -20,
  success: 0.8, drain: 0.1
};
```

Copy the field values into the existing object. Preserve the other keys. The grey reference data always describes the original settings.

<a id="architecture"></a>
## How it works

```mermaid
flowchart LR
  M[Hotel model] --> W[Worker training]
  M --> V[Value Iteration]
  W --> S[Snapshots and history]
  S --> P[Playback controller]
  V --> P
  P --> C[Canvas and decision panel]
  S --> T[Training curves]
```

Read [architecture](docs/ARCHITECTURE.md), [environment](docs/ENVIRONMENT.md), [algorithm](docs/ALGORITHM.md) and [design decisions](docs/DECISIONS.md).

<a id="limits"></a>
## Project background and limitations

This standalone simulation explores what a small lookup table can learn under uncertainty. It handles one request at a time on an idealised floor. Traffic is independent on every move. The robot cannot see a blockage in advance. The reward bonus and full recharge are documented modelling assumptions. Results vary with the seed.

<a id="roadmap"></a>
## Roadmap

- [ ] [Compare SARSA with Q-learning](https://github.com/AbidQayyumBaharuddin/Hotel-Delivery-Robot-QLearning-Visualizer/issues?q=is%3Aissue+SARSA)
- [ ] [Try a second dock](https://github.com/AbidQayyumBaharuddin/Hotel-Delivery-Robot-QLearning-Visualizer/issues?q=is%3Aissue+dock)
- [ ] [Model lift traffic](https://github.com/AbidQayyumBaharuddin/Hotel-Delivery-Robot-QLearning-Visualizer/issues?q=is%3Aissue+traffic)
- [ ] [Handle multiple deliveries](https://github.com/AbidQayyumBaharuddin/Hotel-Delivery-Robot-QLearning-Visualizer/issues?q=is%3Aissue+multiple)
- [ ] [Test a Deep Q-Network on larger floors](https://github.com/AbidQayyumBaharuddin/Hotel-Delivery-Robot-QLearning-Visualizer/issues?q=is%3Aissue+network)

<a id="contribute"></a>
## Contributing

See [the contributor guide](CONTRIBUTING.md), [code of conduct](CODE_OF_CONDUCT.md), [security policy](SECURITY.md) and [changelog](CHANGELOG.md).

### License

[MIT](LICENSE)

### Author

[AbidQayyumBaharuddin](https://github.com/AbidQayyumBaharuddin)

### Acknowledgements and references

- Watkins, C. J. C. H. and Dayan, P. (1992). [Q-learning](https://doi.org/10.1007/BF00992698). Machine Learning, 8, 279–292.
- Sutton, R. S. and Barto, A. G. (2018). [Reinforcement Learning: An Introduction](https://mitpress.mit.edu/9780262039246/reinforcement-learning/), 2nd edition. MIT Press.
