# History Through Time: status and how to add pins

Plan: the "History Through Time globe" section of the classroom site expansion plan (Claude Docs, 9 December 2026).
Everything under `tools/` is kept out of the live site by the deploy workflow.

## Built (stage 1: the foundation)

- `history/assets/globe.js`: the shared globe. Earth on a 2D canvas, drag to spin (mouse, touch, arrow keys),
  tap to find a pin, glowing pins, zoom (buttons, pinch, + and - keys, up to 8 times), dotted trails, and a
  list of every pin under a tap when several are too close to tell apart. Drawing follows `outlines()` in `space/assets/space-draw.js`.
  The Space Explorer itself is untouched and does not use this file yet.
- `history/assets/land.js`: coastlines, generated from `space/assets/bodies/earth.js` by `node tools/history/make-land.js`.
  A test fails if the two drift apart.
- `history/assets/history-engine.js`: the six eras, the slider-to-year sum, pin brightness, and `validate()`.
- `history/assets/history-ui.js` and `history.css`: slider, play button, era buttons, pin card, pin list, `?demo`.
- `history/assets/pins.json`: 100 pins. Modern world (29, now running to 2026), Revolutions (21), Exploration
  and empires (26) and Medieval (22) are written (10 December 2026). James has approved carrying on but has
  not fact-checked them. Classical and Ancient world still have one SAMPLE pin each.
- `history/assets/trails.json`: eleven trails. Six are voyages or roads with a `route` (points along the way
  that are not pins); a route trail may have just one pin (Columbus, Zheng He). The routes are approximate.
- The timeline ends at `LAST_YEAR` in `history-engine.js` (2026). Move it on each January and add a pin or
  two for the year just gone. The Artemis II pin (April 2026) was checked against NASA's pages; every other
  pin is from Claude's own knowledge.
- `history/through-time/index.html` (the tool) and `history/index.html` (the hub, one card).

## Not done yet

- The History card on the homepage and the nav pill: add them when the first era of real pins is in
  (the nav reads the homepage cards, so `python3 tools/site_nav.py` picks History up by itself).
- `sitemap.xml` entries for `/history/` and `/history/through-time/`.
- Pins for the other five eras, working back in time: Classical next, then Ancient world. About 20 pins per era (agreed with James on 10 December 2026: the same depth everywhere),
  spread across at least five continents (a test checks this), with trails for the big stories
  (Silk Road, Viking voyages, Columbus, Magellan).
- Sharper coastlines. The shared Natural Earth 1:110m outline looks blocky when zoomed right in on a small
  country. A 1:50m outline for the History globe alone would fix it.
- The six era packs and their links.

## A drawing bug found and fixed here (10 December 2026)

When the globe faced a spot whose exact opposite side is on land (for example the Strait of Magellan, opposite
Siberia), that continent wraps right round the back, its outline ran the whole way round the edge of the disc,
and the sea was painted green. `drawLand()` in `globe.js` now checks for this and fills the other side.
`outlines()` in `space/assets/space-draw.js` uses the same method and has NOT been checked or changed: worth a
look if the Space Explorer's Earth is ever shown from an unusual angle.

## Adding pins

0. The first tag of a pin is its region: `europe`, `asia`, `africa`, `americas`, `oceania`, `antarctica` or `oceans`.
1. Add entries to `history/assets/pins.json`, with `"next": null`, and any new trail to `trails.json`.
   Then run `node tools/history/set-next.js`: it fills in every "What happened next" link by one rule
   (next pin on the trail, or else next in the same region, or else next in time).
   The rest of this step: Fields are described at the top of `history-engine.js`.
   Summaries are 60 to 80 words. BC years are negative (`-2560`). A pin's year must sit inside its era.
2. Run `node --test tools/history/tests/*.test.js`. It checks every pin: era, year, place on the globe,
   word count and that each `next` exists and is later in time.
3. James checks every date and place before the pins go live. Keep to well-documented events and avoid
   recent or contested politics.

## Decisions made while building (Claude's calls, open to change)

- Every era has the same width on the slider, so the modern eras are not squeezed into a sliver.
- A pin shows for the whole of its era, brightest at its own year.
- The tool lives at `/history/through-time/`.
- Six sample pins, not five, so every era has one to test with.
- A tap is matched to a pin by turning the tap back into longitude and latitude, then taking the nearest
  pin within about 26 pixels (wider near the edge of the globe, where the surface turns away).
