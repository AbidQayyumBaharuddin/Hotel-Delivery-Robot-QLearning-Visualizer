<div align="center">
  <img src="docs/assets/delivery.gif" width="720" alt="The robot leaves the dock, collects a parcel at the store and delivers it to room 204.">
  <h1>Indoor Delivery Robot · Q-Learning Visualizer</h1>
  <p>Follow a hotel robot from its first random turn to a delivery, one decision at a time.</p>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-53d8c2"></a>
  <a href="https://abidqayyumbaharuddin.github.io/Indoor-Delivery-Robot-QLearning-Visualizer/"><img alt="Live demo on GitHub Pages" src="https://img.shields.io/badge/live_demo-Pages-48cbb3"></a>
  <a href="https://github.com/AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer/actions/workflows/pages.yml"><img alt="Pages deployment status" src="https://img.shields.io/github/actions/workflow/status/AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer/pages.yml?label=Pages"></a>
  <a href="https://github.com/AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer/actions/workflows/ci.yml"><img alt="CI status" src="https://img.shields.io/github/actions/workflow/status/AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer/ci.yml?label=CI"></a>
  <a href="https://github.com/AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer"></a>
  <img alt="GitHub stars" src="https://img.shields.io/github/stars/AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer">
  <img alt="Made with JavaScript" src="https://img.shields.io/badge/made_with-JavaScript-fadc59">
  <img alt="No runtime dependencies" src="https://img.shields.io/badge/dependencies-none-98acff">
  <p><a href="https://abidqayyumbaharuddin.github.io/Indoor-Delivery-Robot-QLearning-Visualizer/"><img alt="Open the live demo" src="https://img.shields.io/badge/Open_the_Live_Demo_%E2%86%92-126759?style=for-the-badge"></a></p>
</div>

<details>
<summary>Contents</summary>

[See it in action](#watch) · [What is this?](#about) · [Floor](#floor) · [Features](#features) · [Results](#results) · [Quick start](#start) · [Customise](#custom) · [How it works](#architecture) · [Limitations](#limits) · [Roadmap](#roadmap) · [Contribute](#contribute)

</details>

<a id="watch"></a>
## 🎬 See it in action

Select checkpoint **1**, press **Play**, then try **100,000**. Look for a change in how often the robot waits at the dock.

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/light.png">
  <img src="docs/assets/replay.png" alt="Replay at episode 50,000 with the update equation, learning curves and Q-table inspector">
</picture>

| Follow the trained policy | Inspect values and arrows |
| --- | --- |
| ![Greedy delivery after collecting the parcel](docs/assets/greedy.png) | ![Node values and best actions for one battery, parcel and room combination](docs/assets/overlays.png) |

<details>
<summary>Compare the trained robot and the optimal ghost</summary>

![Paired routes with a violet ghost and test results for both rooms](docs/assets/paired.png)

</details>

<a id="about"></a>
## 🤖 What is this?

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
## 🏨 The hotel floor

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
## 🧰 Features

- 🏨 Isometric hotel with an open atrium, animated doors and traffic stops
- 🧠 Seeded, in-browser Q-learning over 288 states and 936 valid state-action pairs
- 🔎 Eight phases, a state selector, a step log and the Junction J walkthrough
- 📈 Two live learning curves and replay from any of 100,000 episodes
- 👻 Value Iteration, an optimal benchmark computed from the known probabilities
- 🔋 A battery experiment with paired tests for both rooms
- 📦 One offline HTML file with no runtime dependencies

<a id="results"></a>
## 📈 Results

**Success over 20,000 tests per room and policy.** The browser columns use seed 2123. The reference columns describe a separate training and evaluation run. The policies can agree on these trials while differing in other states.

| Room | Browser Q-learning | Browser optimal | Reference Q-learning | Reference optimal |
| --- | ---: | ---: | ---: | ---: |
| R204 | 82.94% | 82.94% | 82.9% | 82.9% |
| R209 | 82.36% | 82.36% | 76.1% | 83.0% |

The robot optimizes **discounted return**, which gives less weight to rewards further in the future. A safer detour can improve success while its extra steps reduce return. Try **0.10** in the battery experiment. Optimal delivery success averages about 97% across rooms.

![The 2,000-episode average reward and delivery rate rise as exploration falls](docs/assets/curves.png)

<a id="start"></a>
## 🚀 Quick start

1. [Open the live demo](https://abidqayyumbaharuddin.github.io/Indoor-Delivery-Robot-QLearning-Visualizer/).
2. For offline use, download [index.html](https://github.com/AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer/releases/latest/download/index.html) and double-click it in a modern browser.
3. To work on the source, clone the repository and serve it locally.

```sh
git clone https://github.com/AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer.git
cd Indoor-Delivery-Robot-QLearning-Visualizer
python3 -m http.server 8000
```

Open [localhost on port 8000](http://localhost:8000/).

| Key | Action |
| --- | --- |
| Space | Play or pause |
| → | Complete one action |
| Shift + → | Advance one phase |
| R | Reset the current trial |
| 1, 2, 3, 4, 5 | 0.5×, 1×, 2×, 4×, Turbo |

**Tips** · Click a pad to inspect it. The bar lengths show magnitude, so compare the signed numbers when values are negative. Choose **Follow robot** to restore the live view. Use **Deterministic route** for a clean path, then switch it off to see traffic.

<a id="custom"></a>
## 🔧 Customise it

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
## ⚙️ How it works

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
## 🧭 Project background and limitations

This standalone simulation explores what a small lookup table can learn under uncertainty. It handles one request at a time on an idealised floor. Traffic is independent on every move. The robot cannot see a blockage in advance. The reward bonus and full recharge are documented modelling assumptions. Results vary with the seed.

<a id="roadmap"></a>
## 🗺️ Roadmap

- [ ] [Compare SARSA with Q-learning](https://github.com/AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer/issues?q=is%3Aissue+SARSA)
- [ ] [Try a second dock](https://github.com/AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer/issues?q=is%3Aissue+dock)
- [ ] [Model lift traffic](https://github.com/AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer/issues?q=is%3Aissue+traffic)
- [ ] [Handle multiple deliveries](https://github.com/AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer/issues?q=is%3Aissue+multiple)
- [ ] [Test a Deep Q-Network on larger floors](https://github.com/AbidQayyumBaharuddin/Indoor-Delivery-Robot-QLearning-Visualizer/issues?q=is%3Aissue+network)

<a id="contribute"></a>
## 🤝 Contributing

See [the contributor guide](CONTRIBUTING.md), [code of conduct](CODE_OF_CONDUCT.md), [security policy](SECURITY.md) and [changelog](CHANGELOG.md).

### License

[MIT](LICENSE)

### Authors

[AbidQayyumBaharuddin](https://github.com/AbidQayyumBaharuddin)

### Acknowledgements and references

- Watkins, C. J. C. H. and Dayan, P. (1992). [Q-learning](https://doi.org/10.1007/BF00992698). Machine Learning, 8, 279–292.
- Sutton, R. S. and Barto, A. G. (2018). [Reinforcement Learning: An Introduction](https://mitpress.mit.edu/9780262039246/reinforcement-learning/), 2nd edition. MIT Press.
