# How the robot learns

## An episode

```text
Initialize Q and visit counts N to zero
For episode e from 1 to 100000
  Start at A5 with a random destination
  For t from 1 to 200
    Find legal actions and choose uniformly among the best ties
    Draw u uniformly from [0, 1)
    If u < ε(e), replace the choice with a uniformly random legal action
    Apply the action, observing reward r and the next state s′
    Increment N(s,a)
    α = max(0.02, N(s,a)^−0.6)
    future = 0 if terminal, otherwise max over legal actions of Q(s′,a′)
    target = r + 0.9 × future
    Q(s,a) = Q(s,a) + α × (target − Q(s,a))
    Stop if terminal, otherwise continue from s′
```

Exploration ε falls linearly from 1 on episode 1 to 0.05 on episode 50,000. It stays there. The target uses the highest legal value even if the next real action will be exploratory. This is called **off-policy learning**. The learning rate has a positive floor, so estimates can keep fluctuating.

A blocked move can bootstrap from the current state. A final move at the time limit has no future term. Invalid array slots are ignored in every maximum. Overlays use the first maximizing action to keep arrows stable when tied. Playback and training randomize ties.

## Junction J

This teaching example has a fixed downstream arrival value of 9 and α = 0.5. Visit Q₃, Q₂, Q₁ in that order. For each, use −1 + 0.9 × the downstream estimate as the target. The first Q₁ target is 7.1, so its new value is 3.55. In the second episode Q₂ moves from −0.5 to −0.5 + 0.5 × (−1 + 0.9 × 3.55 + 0.5) = 0.8475.

| Episode | Q₃ | Q₂ | Q₁ |
| --- | ---: | ---: | ---: |
| 1 | −0.50 | −0.50 | 3.55 |
| 2 | −0.98 | 0.85 | 5.33 |
| 3 | −0.61 | 2.32 | 6.21 |

Only the displayed values round to hundredths, with half ties rounded away from zero.

## Optimal benchmark

For each state and valid action, enumerate the outcomes in [the environment](ENVIRONMENT.md). Sum each outcome probability multiplied by its reward plus γ times its next value. Use the largest sum for the new state value. All states use the preceding sweep. Stop when the largest absolute change is below 10⁻¹⁰.

This solves the stationary discounted problem. The 200-action cap applies to sampled training and testing episodes. An exact finite-horizon policy would require time remaining in the state. With default settings, the optimal start values are about −5.86909 and −7.02253. Maximizing discounted reward can favor shorter, riskier routes.

## Measurement

Training charts average the latest 2,000 completed episodes, or the available prefix for earlier points. Total reward is the simple sum. Test return discounts the reward at action t by 0.9^(t−1). The two policies face matching random draws by destination, episode and step, including steps where one policy chooses a non-move. Every test episode has its own random stream so unequal lengths do not misalign the next pair.

Changing drain recalculates the optimal policy and evaluates both policies under the new dynamics. Q-learning retains its original training. The deterministic demonstration affects only playback.
