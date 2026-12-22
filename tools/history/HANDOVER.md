# History Through Time: status and how to add pins

Plan: the "History Through Time globe" section of the classroom site expansion plan (Claude Docs, 9 December 2026).
Everything under `tools/` is kept out of the live site by the deploy workflow.

## Built (stage 1: the foundation)

- `history/assets/globe.js`: the shared globe. Earth on a 2D canvas, drag to spin (mouse, touch, arrow keys),
  tap to find a pin, glowing pins, zoom (buttons, pinch, + and - keys, up to 8 times), dotted trails, and a
  list of every pin under a tap when several are too close to tell apart. Drawing follows `outlines()` in `space/assets/space-draw.js`.
  The Space Explorer does not use this file, but it does share `land.js` (below).
- `history/assets/land.js`: coastlines from Natural Earth 1:50m land (public domain), built by
  `python3 tools/history/make-land.py ne_50m_land.geojson`. The Space Explorer's Earth draws from this same
  file (its page loads `/history/assets/land.js` before `earth.js`), so do not move or rename it without
  changing `space/explorer/index.html` and `space/assets/bodies/earth.js` too. No outline may cross the 180 degree line (a test checks it).
- `history/assets/history-engine.js`: the six eras, the slider-to-year sum, pin brightness, and `validate()`.
- `history/assets/history-ui.js` and `history.css`: slider, play button, era buttons, pin card, pin list, `?demo`.
- `history/assets/pins.json`: 141 pins, every era written (10 December 2026): Ancient world 20, Classical 23,
  Medieval 22, Exploration and empires 26, Revolutions 21, Modern world 29 (to 2026).
  James fact-checked all 141 on 10 December 2026 in the sheet "History globe pins: fact-check" and
  corrected 18; those corrections are in the file. Five corrected summaries run to 83 to 91 words.
- `history/assets/trails.json`: fourteen trails. Eight are voyages, marches or roads with a `route` (points
  along the way that are not pins); a route trail may have just one pin (Columbus, Zheng He, Hannibal).
  The routes are approximate.
- The timeline ends at `LAST_YEAR` in `history-engine.js` (2026). Move it on each January and add a pin or
  two for the year just gone. The Artemis II pin (April 2026) was checked against NASA's pages; every other
  pin is from Claude's own knowledge.
- `history/through-time/index.html` (the tool) and `history/index.html` (the hub, one card).

## Not done yet

- The History card on the homepage and the nav pill: add them when James says to go live
  (the nav reads the homepage cards, so `python3 tools/site_nav.py` picks History up by itself).
- `sitemap.xml` entries for `/history/` and `/history/through-time/`.
- Agreed depth (James, 10 December 2026): about 20 pins per era, the same everywhere, with pins in at least
  four regions of the world (tests check both). The Classical era has no Oceania pin: nothing there is
  dated well enough.
- Listing the six era packs on Tes and TPT, then linking each from the tool (as `space/assets/packs.js`
  does for the Space Explorer).

## The era packs

One A4 pack per era, 13 to 16 pages plus cover and terms of use, built from `pins.json` and `trails.json`
so the facts always match the globe:

    node tools/history/packs/render.js covers OUT
    python3 tools/history/packs/make-packs.py OUT FONTS
    node tools/history/packs/render.js pdf OUT

`OUT` must be a folder outside the repo: the packs are paid products and this repo is public. `FONTS` is a
`node_modules` folder holding `@fontsource/baloo-2` and `@fontsource/nunito-sans`. Re-save each PDF with
pypdf before uploading to TPT (see the Space Explorer notes in Notion). Worksheets and the quiz are made
from the pins by fixed rules with a fixed shuffle per era, so a pack only changes when its pins change.
Rebuild the packs after any change to the pins.

## A drawing bug found and fixed here (10 December 2026)

When the globe faced a spot whose exact opposite side is on land (for example the Strait of Magellan, opposite
Siberia), that continent wraps right round the back, its outline ran the whole way round the edge of the disc,
and the sea was painted green. `drawLand()` in `globe.js` now checks for this and fills the other side.
`outlines()` in `space/assets/space-draw.js` had the same bug (the whole Earth turned green whenever the Pacific
faced the visitor) and was given the same fix when the Space Explorer moved to these coastlines.

## Adding pins

0. The first tag of a pin is its region: `europe`, `asia`, `africa`, `americas`, `oceania`, `antarctica` or `oceans`.
1. Add entries to `history/assets/pins.json`, with `"next": null`, and any new trail to `trails.json`.
   Then run `node tools/history/set-next.js`: it fills in every "What happened next" link by one rule
   (next pin on the trail, or else next in the same region, or else next in time).
   The rest of this step: Fields are described at the top of `history-engine.js`.
   Summaries are 60 to 80 words (the check allows up to 95 for a corrected pin). Keep pins in date order
   in the file, by month within a year. BC years are negative (`-2560`). A pin's year must sit inside its era.
2. Run `node --test tools/history/tests/*.test.js`. It checks every pin: era, year, place on the globe,
   word count and that each `next` exists and is later in time.
   Then run `python3 tools/history/globe_lang.py sync`: it keeps the Spanish, French and Greek copies
   (`history/assets/<lang>/pins.json` and `trails.json`) in step. New or reworded cards need translating:
   `globe_lang.py todo <lang>` lists them and `globe_lang.py apply <lang> <file>` adds them.
   Only edit the words in those copies. Years, map places and `next` links always come from the English file.
3. James checks every date and place before the pins go live. Keep to well-documented events and avoid
   recent or contested politics.

## Decisions made while building (Claude's calls, open to change)

- Every era has the same width on the slider, so the modern eras are not squeezed into a sliver.
- A pin shows for the whole of its era, brightest at its own year.
- The tool lives at `/history/through-time/`.
- Six sample pins, not five, so every era has one to test with.
- A tap is matched to a pin by turning the tap back into longitude and latitude, then taking the nearest
  pin within about 26 pixels (wider near the edge of the globe, where the surface turns away).
