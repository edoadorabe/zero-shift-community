# Reproduce a shift

In the browser select **Разбор смены**, paste a code and click **Посмотреть**. Move the slider to inspect each completed hour. This view does not replace the active save. Loading a replay pauses the game. A game already underway before v0.2.0 can continue, but its decisions cannot be reconstructed. Start a new shift to record from hour zero.

## Use in another project

Copy sim.js and replay.js together. No DOM, packages or account required. From the project root, run Node.js and paste this example.

~~~js
const replay = require('./replay.js');
const states = replay.read('ZS1-' + '2111'.repeat(18));
console.table(states.map(s => ({
  hour: s.hour, food: s.stock[2], temperature: s.temp
})));
~~~

The last row must report hour 18, zero food and 7°C. This result is an example of a loss, not an engine failure.

Each block after ZS1- encodes counts for generator, mine, greenhouse and the heat setting before a tick. The first three digits are 0–3 with sum at most 5. Heat is 0–2. One to 48 blocks are allowed. The engine rejects decisions after a terminal state. The format does not record taps between ticks, browser details or timing. Codes can be created by hand and cannot establish how many people played. If core rules change, preserve the ZS1 decoder or introduce a different prefix.

## Expedition mode (ZS2)

Use the separate frontier.js module alongside sim.js. ZS1 remains available through replay.js for classic saves.

~~~js
const F = require('./frontier.js');
let s = F.start(42);
s = F.assign(s, 3, 0);
s = F.send(s, 1);
s = F.step(s);
console.log(F.read(s.replay).at(-1).left); // 2 km
~~~

ZS2- is followed by a four-digit weather seed, a hyphen and up to 48 eight-digit blocks. Each block contains five worker locations (0 idle, 1–3 production, 4 away), heat, a cumulative buildings bitmask and destination (0 none, 1 depot, 2 station). The engine reconstructs construction costs, travel and return cargo. The replay covers completed hours. A JSON save also captures actions since the last tick.
