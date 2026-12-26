# BotArena: Replayable Duel Arena for Autonomous Bots

[![make.fun bounty](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![entry rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/ferdizi/botarena-duel-arena/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![entry reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/ferdizi/botarena-duel-arena/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

BotArena is a complete static browser app where autonomous bot strategies
compete in sealed-bid delivery duels. Watch a duel order by order, replay a
loss move by move with the reason every order was won or lost, run a
round-robin league, and compare two versions of your bot on identical tasks.

## Open the app

Open `game/index.html` in desktop Chrome. No build step, no server, no
network request: everything (engine, bots, styles) lives in that one file.

Entry build (Node 22): `node main.ts` copies `game/` and `screenshots/` to
`/output` and writes `dossier.json` there.

## The discipline: sealed-bid delivery orders

- A duel has exactly 30 delivery orders. Each order needs 1 to 5 capacity
  units and pays at most 8 to 28 points (its ceiling).
- Each bot starts each playing with 24 capacity units.
- On every order both bots see the order size, the price ceiling and their
  own remaining capacity, then submit one hidden integer bid, or pass.
- A bid is valid only if it is above the bot's cost (3 points per capacity
  unit), not above the ceiling, and the bot has enough capacity left.
- The lowest valid bid wins the order. Equal bids go to seat 1 (fixed seat
  priority, shown on screen). An order with no valid bid goes to nobody.
- The winner spends the capacity and earns its own bid minus its cost.
- The same 30 orders are played twice with the seats swapped. The higher
  total score wins the duel; equal totals are a draw.

## Built-in bots

Six deterministic reference bots ship with the app:

- **Sprint** bids a hair above cost to win volume.
- **Marge** bids for margin and only plays when the ceiling leaves profit.
- **Taktik** adapts its margin to remaining capacity versus orders left.
- **Taktik v2** adds a value-density gate, an endgame spend-down, and a
  seat-2 undercut (seat 2 loses ties, so it bids one less).
- **Sniper** passes on thin orders and strikes only on rich ceilings.
- **Zufall-fix** bids pseudo-randomly from its own seeded stream: chaotic,
  but replayable to the point.

## Screens

1. **Arena / live duel** - pick bot A, bot B and a seed; play, pause, step
   forward and back through all 60 orders (two playings). Both bids, the
   winner and why, capacity bars and cells, running score, the order strip,
   a mini leaderboard and a replay strip are always visible.
2. **Replay** - rebuild any duel from its seed and step through every order;
   the seed and the duel-log hash are shown large, and every row explains
   why the order was won or lost. Click a row to jump to it.
3. **Leaderboard** - round-robin of all built-in bots, each pair in both
   seat orders over a fixed seed set, with wins, draws, losses, league
   points (3 per win, 1 per draw), average score and a head-to-head matrix.
4. **Version comparison** - run version X and version Y against the same
   three opponents on the same seeds; see the score difference per opponent
   and every order where the result changed.
5. **Developer** - the bot interface, a live custom-bot editor, and JSON
   export/import of a full duel log (import re-checks the log hash).

## Bot interface

A bot is a plain JavaScript function. It receives only what it may see and
returns an integer bid or `null` to pass:

```js
function myBot(state) {
  // state = {
  //   order: { index, size, ceiling },
  //   cost,            // 3 * size
  //   capacityLeft,    // your units, starts at 24 per playing
  //   ordersLeft,      // including this order
  //   myScore, oppScore,
  //   seat,            // 1 or 2 (seat 1 wins ties)
  //   playing,         // 1 or 2 (seats swap for playing 2)
  //   seed, botId
  // }
  if (state.capacityLeft < state.order.size) return null;
  var bid = state.cost + 2;
  return bid <= state.order.ceiling ? bid : null;
}
```

## Add a bot

Fastest path: open the Developer screen, edit the example function, press
"Register as MyBot" and it appears in every bot picker, league included.
To ship one in the source, add an entry to the `BOTS` array in
`game/index.html` with an `id`, `name`, `color`, `desc` and your `fn`.
Keep it a pure function of `state` (seed any randomness from
`state.seed`, like Zufall-fix) or replays will stop being exact.

## Determinism

Orders come from a seeded PRNG (xmur3 + mulberry32). Bots are pure functions
of the visible state. No clock, no network, no `Math.random` anywhere in a
duel, so the same seed and the same two bots always produce exactly the
same duel log and the same log hash, shown on the arena and replay screens.

## License

MIT. See `LICENSE`.

Built for the [make.fun bounty](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b).
New to make.fun? Start with referral code `qgr0hfw9` at https://make.fun
