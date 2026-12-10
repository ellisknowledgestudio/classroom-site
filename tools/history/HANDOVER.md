# History Through Time: status and how to add pins

Plan: the "History Through Time globe" section of the classroom site expansion plan (Claude Docs, 9 December 2026).
Everything under `tools/` is kept out of the live site by the deploy workflow.

## Built (stage 1: the foundation)

- `history/assets/globe.js`: the shared globe. Earth on a 2D canvas, drag to spin (mouse, touch, arrow keys),
  tap to find a pin, glowing pins. Drawing follows `outlines()` in `space/assets/space-draw.js`.
  The Space Explorer itself is untouched and does not use this file yet.
- `history/assets/land.js`: coastlines, generated from `space/assets/bodies/earth.js` by `node tools/history/make-land.js`.
  A test fails if the two drift apart.
- `history/assets/history-engine.js`: the six eras, the slider-to-year sum, pin brightness, and `validate()`.
- `history/assets/history-ui.js` and `history.css`: slider, play button, era buttons, pin card, pin list, `?demo`.
- `history/assets/pins.json`: Modern world has 12 pins (James read them over on 10 December 2026) and Revolutions
  has 11 (written 10 December 2026, waiting for James's fact-check). The other four eras still have one SAMPLE pin each.
- `history/through-time/index.html` (the tool) and `history/index.html` (the hub, one card).

## Not done yet

- The History card on the homepage and the nav pill: add them when the first era of real pins is in
  (the nav reads the homepage cards, so `python3 tools/site_nav.py` picks History up by itself).
- `sitemap.xml` entries for `/history/` and `/history/through-time/`.
- Pins for the other five eras, working back in time: Exploration and empires next, then
  Medieval, Classical, Ancient world. About 10 pins per era, spread across every continent. One era a day.
- "What happened next": a pin points to the next pin in its own region, or, when its region has no later
  pin yet, to the next pin in time. Re-point the older links as each era is filled in.
- Trails (Silk Road, Viking voyages, Columbus, Magellan).
- The six era packs and their links.

## Adding pins

1. Add entries to `history/assets/pins.json`. Fields are described at the top of `history-engine.js`.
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
