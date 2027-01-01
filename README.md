# Zero Shift · Community Edition

**Post 01 · v0.4.0 · @edoadorabe** · [Русская инструкция](docs/PLAY.md) · [Replay API](docs/REPLAY.md)

Five workers, three production rooms, 48 hours. A cold front is coming. How long can you keep the shelter warm without running out of food?

| Shelter | Replay inspector |
|---|---|
| <img src="docs/en.png" width="270" alt="Crew and stock levels in the shelter"> | <img src="docs/replay.png" width="270" alt="Replaying a loss at hour 18"> |

## Play

Extract the source and open index.html in a modern browser. For consistent local saves use a fixed address. Run `python3 -m http.server 8080 --bind 127.0.0.1` from this folder and visit http://127.0.0.1:8080/. No build step or external packages required.

Select **EN** or **RU** in the header. Switching language pauses the clock and preserves progress. Assign one spare worker with +. Release a worker with − to move them to another room. Press **+1 hour** for a single hour or **Start** for continuous play. Heat levels are off, eco and maximum. Production drops by 25% below 12°C. Keep all stocks and temperature above zero through hour 48.

## Explore the surface

Open **Crew** and free Tim, the scout. With Asya idle you can send them to the tunnel depot via **Scout**. Two workers leave until they return. The team moves at 2 km/h or 1 km/h in storms and ice. Tim cuts the route by 2 km. The weather schedule is seeded, so a replay experiences exactly the same delays.

**Build** adds a turbine, crusher or hydroponics room. Each costs 8 power and 6 coal and contributes 0.5 units per hour before cold penalties. Check **Stats** for expedition cargo, hours of bad weather, minimum temperature and four achievements for this shift.

<img src="docs/scout.png" width="270" alt="Selecting a supply run">

## Transfer a shift

Choose **Save files → Export JSON** to download the current game. On the other device choose **Save files**, select the JSON file and review the hour, temperature and supplies. **Replace shift** overwrites the active slot. Export that slot first if you need both. Saves stay on the device unless you move them. Language and playback speed are local preferences.

The game reads existing v0.1–v0.3 browser saves at the same origin. Older runs without a history remain playable. Start a fresh run for a full replay. Portable saves use the zero-shift/post-01 format, version 1 for Classic or 2 for new games (up to 16 KiB).

## Investigate a run

Open **Review shift** and choose **Copy code**. Paste the result in a [playtest report](https://github.com/edoadorabe/zero-shift-community/issues/new?template=playtest.md) with the in-game hour, expected and actual behavior. Anyone with the same rules can replay the decisions. There is no automatic upload. The slider lets you compare the hour before a shortage with the hour after it.

## Contribute

Run `node tests/check.cjs` to test simulation and replays. The browser and Node share sim.js, frontier.js and replay.js. See [the format and example](docs/REPLAY.md) for a small headless simulation. When fixing a simulation bug, add a failing replay case, change the code, and check that older recordings still work. For UI changes test narrow screens and keyboard controls.

This standalone scenario uses its own code and graphics. The full Zero Shift campaign and its assets are outside this repository.
