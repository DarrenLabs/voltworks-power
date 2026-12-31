# VoltWorks Power

<p align="center">
  <img src="docs/assets/voltworks-power-hero.webp" alt="VoltWorks Power banner">
</p>

Live site: https://voltworks-power.pages.dev/. `index.html` is the home page: one 3D transformer bay tied to its single-line diagram. The calculators live in `calculators.html`; old `index.html#sec-...` links redirect there.

Plant Walk: `plant-walk/` is the full-screen 3D substation, a fictional 150/20 kV yard with four lines, three transformers and a double busbar. It has X-Ray routes, real switching with interlocks, a fault to trip, drawings and a tour. `plant-walk/?enter` plays the opening first and `?tour` starts the tour. `kit.js` holds materials and builders, `site.js` the plant layout, `world.js` the renderer, `app.js` the behaviour. Older versions stay as `walk5-legacy.html` and `walk6-legacy.html`; their old addresses redirect. Asset credits are in `ASSET-CREDITS.md`.

**Calculators:** `calculators.html` has two views. *Whole system* is a single-line drawing: click a part, change it, and every cable, breaker, voltage and fault level updates. Failed checks come with a one-click fix. Designs are saved on the device, can be undone, shared as a link, printed, or exported as CSV. *Single answers* covers one question at a time and opens directly from `#cable`, `#transformer`, `#fault`, `#line`, `#motor`, `#pf`, `#withstand` and `#arc`.

- `assets/calc/engine.js`: all the maths, no page access
- `assets/calc/app.js`, `calc.css`: the page
- `tests/engine.test.js`: run with `node tests/engine.test.js`

The older page stays as `calculators-legacy.html`, with its load-flow tables, free drawing and substation map. Its notes are in [docs/calculators-legacy.md](docs/calculators-legacy.md).

## Method

- Fault level: IEC 60909, voltage factor 1.10, grid and transformer impedance. Motor contribution and the transformer correction factor are left out.
- Cables: must carry the breaker current, stay inside the voltage drop limit, and survive a fault until it clears (IEC 60364). Ratings are typical values, so check the maker's table.
- Arc flash: IEEE 1584-2018, with the same model as the older page.
- Voltages under load: repeated sweeps of the radial network until they settle.

Results are design aids and need review by a licensed engineer.

## Design system

`assets/site/site.css` holds the colours and type for the home page and calculators. `theme.js` is the shared light/dark switch, `sheet.js` the sample bay data and drawing, `bay.js` the home page model and `home.js` its behaviour. Type is DM Sans, self-hosted (SIL OFL). Lime marks the selection. Amber means caution and red means danger.

## Support

VoltWorks Power is maintained by Darren Labs. Use [GitHub Issues](https://github.com/DarthSandD/voltworks-power/issues) for bugs and feature requests. For Darren Labs projects and contact routes, see [darrenlabs.pages.dev](https://darrenlabs.pages.dev/).
