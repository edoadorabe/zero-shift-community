# Zero Shift · Community Edition

**Post 01 • v0.1.0 • @edoadorable** · [Русская инструкция](docs/PLAY.md)

Five workers. Three rooms. A blizzard in sixteen hours. Keep the lights on, feed the crew and hold the shelter above freezing for two days.

<img src="docs/shift.png" width="360" alt="Post 01 with two workers in power, one in the mine and two in the greenhouse">

## Play locally

Download the source, extract it and open index.html in a modern browser. No packages, network requests or accounts are needed. For a stable save location, run `python3 -m http.server 8080 --bind 127.0.0.1` from this folder and visit http://127.0.0.1:8080/. Storage is browser-specific and may be restricted for local files.

The interface is in Russian. Press + to assign the spare worker. Use − to release someone before moving them. Each room holds three workers. Press **+1 час** for a single hour or **Старт** for real-time play. Heat levels are off, eco and maximum. Production drops by 25% below 12°C. Keep all stocks and temperature above zero through hour 48.

## Development

- sim.js defines hourly transitions and the six weather periods.
- game.js handles controls, inline SVG scenes and saves under zero-shift.community.1.
- Run `node tests/check.cjs` to check assignment limits, cold production, defeat, victory and terminal state behavior.
- For balance changes, include a reproducible 48-hour winning run. For layout issues, include browser, viewport and steps.
- Proposed next steps include English controls, a weather scenario editor and save export.

This standalone scenario uses its own code and graphics. The full Zero Shift campaign and its assets are outside this repository.
