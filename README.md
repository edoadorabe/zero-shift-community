# Zero Shift · Community Edition

**Post 01 · v0.2.0 · @edoadorabe** · [Русская инструкция](docs/PLAY.md) · [Replay API](docs/REPLAY.md)

Five workers, three rooms, 48 hours. A cold front is coming. How long can you keep the shelter warm without running out of food?

| Shelter | Replay inspector |
|---|---|
| <img src="docs/shift.png" width="270" alt="Crew and stock levels in the shelter"> | <img src="docs/replay.png" width="270" alt="Replaying a loss at hour 18"> |

## Play

Extract the source and open index.html in a modern browser. For consistent local saves use a fixed address. Run `python3 -m http.server 8080 --bind 127.0.0.1` from this folder and visit http://127.0.0.1:8080/. No build step or external packages required.

The game UI is Russian. Assign one spare worker with +. Release a worker with − to move them to another room. Press **+1 час** for a single hour or **Старт** for continuous play. Heat levels are off, eco and maximum. Production drops by 25% below 12°C. Keep all stocks and temperature above zero through hour 48.

## Investigate a run

Open **Разбор смены** and choose **Копировать код**. Paste the result in a [playtest report](https://github.com/edoadorabe/zero-shift-community/issues/new?template=playtest.md) with the in-game hour, expected and actual behavior. Anyone with the same rules can replay the decisions. There is no automatic upload. The slider lets you compare the hour before a shortage with the hour after it.

## Contribute

Run `node tests/check.cjs` to test simulation and replays. The browser and Node share sim.js and replay.js. See [the format and example](docs/REPLAY.md) for a small headless simulation. When fixing a simulation bug, add a failing replay case, change the code, and check that older recordings still work. For UI changes test narrow screens and keyboard controls.

This standalone scenario uses its own code and graphics. The full Zero Shift campaign and its assets are outside this repository.
