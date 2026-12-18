# Level 2 environment

[Floor diagram and immediate rewards](../README.md#floor)

Rows run north to south. Columns run west to east. Coordinates start at A1 and end at E5. The renderer projects a grid displacement of (x, y) to (94(x − y), 47(x + y)) before scaling. Walls and furniture have no effect on movement.

## Graph

- Each of rows 2 and 4 has four horizontal links. No other row has horizontal links.
- A, B, D and E have four vertical links each. C has only C1–C2 and C4–C5.
- C3 is missing. Eight horizontal and eighteen vertical links give 26 undirected edges.
- A5 charges, B3 dispenses parcels and D3 is an ordinary passage with a decorative lift. D1 serves R204 and E5 serves R209.

## State and masks

Number the 24 cells in row-major order, skipping C3. Encode High, Medium and Low as 0, 1 and 2. An occupied tray is 1. R204 is 0 and R209 is 1.

```text
s = ((cell × 3 + battery) × 2 + tray) × 2 + room
```

The 288 indices range from 0 to 287. Terminal outcomes have no decision index. The robot starts at A5 with High battery and an empty tray. A fair draw chooses the room.

Moves use only outgoing links. Wait is universal. Pick up needs an empty tray at B3, drop off needs a full tray at the assigned room, and charge is available at A5. Counting all combinations gives 624 directed moves, 288 waits, 6 pickups, 6 drop-offs and 12 charges. Some combinations can be unreachable from the start under a particular policy.

## A single transition

For every legal move, 0.20 of the probability stays put, 0.60 moves without drain and 0.20 moves with drain. Only the last branch can deplete a Low battery. There is no collision penalty. Each action costs one unit. Wait adds −1 and depletion adds −20. End the episode on delivery, depletion or the 200th action, with delivery and depletion taking priority over timeout.

## Assumptions to verify against the original implementation

The original simulation code was unavailable. Charge is assumed to restore High in one action. A correct drop-off adds **+9** to the universal **−1** for a net **+8**. The separate Junction J illustration has an arrival value of 9. This does not establish the original simulator's drop-off convention. The benchmark and learner here use identical rewards.

The grey training and evaluation figures are fixed reference measurements. They never enter learning, policy evaluation or chart aggregates. Different rewards, random seeds and tie decisions can produce different results.
