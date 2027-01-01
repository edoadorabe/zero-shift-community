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
