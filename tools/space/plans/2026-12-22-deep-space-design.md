# Space Explorer: beyond the Solar System (design)

Agreed with James in a chat session on 22 December 2026. Status: design, awaiting his approval. Nothing is built yet.

## Why

Space Explorer now runs from the Sun to the Oort Cloud. James wants the journey to carry on to the stars and beyond, so that a child aged 7 to 14 gets a true sense of how far away and how strange the rest of the universe is, in the same "you are the spaceship" style.

## Goals

- 24 new stops beyond the Oort Cloud: different kinds of star, planets round other stars, supernovas and what they leave, nebulae, black holes, other galaxies, and the edge of what we can see.
- At each stop a child can: arrive and look out of the cockpit window at the object; read the dials (what it is, how far away in light-years, how long its light takes to reach us, how long the trip takes at the chosen ship speed); open the fact file.
- A way to find and choose the far stops that shows the scale: a distance ladder first, then two star maps.
- The same honesty as the rest of the page: every figure from a named source, "not known" where there is none, and a plain label wherever the picture is an artist's impression.

## Non-goals

- **No dives.** No stop beyond the Solar System has a dive, and no new dives are added anywhere.
- **No printable packs.** These stops get no pack, no entry in `packs.js`, and must not appear under "## Live" in `HANDOVER.md` (the pack task builds a pack for everything listed there).
- No real maps of surfaces: none exist.
- No "today" positions for the far stops: they do not move on any timescale a child would see.
- A map of the neighbouring galaxies (possible later; it adds the least).
- Tidying the outer regions' dials ("0 km · 0 seconds", "15000 billion km"). That is a separate small job; see "Left to the builder" for the one place it overlaps.

## Anti-goals (it has failed if...)

- any existing world or region looks or behaves differently;
- a child could take an artist's impression for a real photograph or map;
- a figure is shown that is not on a page in the stop's `sources`;
- the page is slow on a tablet.

## The 24 stops

Distances here are rough and from memory, only to fix the order. Each is replaced by the source's own figure when the stop is built. `id` is the file name.

| Kind | id | Stop | Why it is there |
|---|---|---|---|
| star | `proxima-centauri` | Proxima Centauri | the nearest star; a small red dwarf (about 4.2 light-years) |
| star | `alpha-centauri` | Alpha Centauri A and B | a pair of Sun-like stars (about 4.4) |
| star | `sirius` | Sirius | the brightest star in our sky, with a white dwarf companion (about 8.6) |
| star | `trappist-1` | TRAPPIST-1 | a tiny cool star with seven rocky planets (about 40) |
| star | `betelgeuse` | Betelgeuse | a red supergiant that will one day explode (several hundred) |
| star | `rigel` | Rigel | a blue supergiant (about 860) |
| planet | `proxima-b` | Proxima b | the nearest known planet beyond the Solar System; goes round Proxima Centauri |
| planet | `trappist-1e` | TRAPPIST-1e | a rocky planet where water could be liquid; goes round TRAPPIST-1 |
| planet | `51-pegasi-b` | 51 Pegasi b | the first planet found round a Sun-like star (about 50) |
| planet | `hd-189733-b` | HD 189733 b | a scorching blue giant planet (about 64) |
| planet | `kepler-186f` | Kepler-186f | the first Earth-sized planet found in a habitable zone (about 500) |
| nebula | `helix-nebula` | the Helix Nebula | what a Sun-like star leaves behind when it dies (about 650) |
| nebula | `orion-nebula` | the Orion Nebula | where new stars are being born (about 1,300) |
| supernova | `crab-nebula` | the Crab Nebula | the remains of an explosion seen in 1054, with a pulsar inside (about 6,500) |
| supernova | `cassiopeia-a` | Cassiopeia A | a young remnant, about 340 years old (about 11,000) |
| supernova | `supernova-1987a` | Supernova 1987A | the closest supernova seen in modern times (about 168,000) |
| black hole | `cygnus-x-1` | Cygnus X-1 | the first black hole ever identified (about 7,000) |
| black hole | `sagittarius-a` | Sagittarius A* | the giant black hole at the centre of our galaxy (about 26,000) |
| black hole | `m87-black-hole` | the black hole in M87 | the first black hole ever photographed (about 55 million) |
| galaxy | `large-magellanic-cloud` | the Large Magellanic Cloud | a small neighbour galaxy (about 160,000) |
| galaxy | `andromeda` | the Andromeda Galaxy | the nearest big galaxy (about 2.5 million) |
| galaxy | `whirlpool-galaxy` | the Whirlpool Galaxy | a classic face-on spiral (about 30 million) |
| galaxy | `most-distant-galaxy` | the most distant galaxy Webb has seen | its light set out over 13 billion years ago; the builder names whichever galaxy NASA's pages give as the record when it is built |
| edge | `edge-of-sight` | the edge of what we can see | the oldest light in the universe; the last stop, with nothing beyond it |

## Approaches considered

- **A. One new kind of stop, with a drawing for each kind of object. CHOSEN (James, 22 December 2026).** A "deep-space stop" type alongside worlds and regions; each stop is one data file that says what kind it is; the drawing code has one scene per kind. The journey carries straight on from the Oort Cloud, existing worlds are untouched, and after the first pull request every stop is a data file only. This is how the regions were added, and it worked.
- **B. Reuse the existing world types** (stars like the Sun, planets like Neptune). Less new drawing code, but those types carry rules these stops cannot meet (a real map, real cloud belts, a dive, a pack). Dropped: it works against what James decided.
- **C. A separate "Deep Space Explorer" page.** No risk to the existing page, but it breaks the single journey from Earth outward and duplicates the ship, dials and fact file. Dropped.

## What James decided

1. Candidates are anything of interest in the known universe: supernovas, black holes, known planets, different types of star, other galaxies. All 24 stops in the table above are required, including the three added at Claude's suggestion (Orion Nebula, Helix Nebula, the edge of what we can see).
2. Arrive and look; dials; fact file. Agreed as described under "Goals".
3. No dives, here or anywhere new.
4. No packs for these stops.
5. Finding the stops: the distance ladder first, with every stop on it; then two star maps (the nearby stars; our galaxy from above) added on top. Each stop's file records its place in the sky from the start, so nothing is revisited for the maps.
6. Approach A, delivered in this order: (1) the new stop type, the ladder and Proxima Centauri as one pull request, with screenshots so he can judge the look; (2) the other 23 stops as data files, in batches by kind, each a pull request he merges; (3) the two star maps as a final pull request.

## The design

### The stop type

- `type: 'deep-space'`, one file per stop in `space/assets/deep/<id>.js`, registered with `SpaceEngine.register`, with its own short schema documented at the top of `space-engine.js` and checked by `validate`. (Claude's call: a folder of its own, as regions have, because several tests count the files in `bodies/` as worlds.)
- Kept apart from bodies and regions in the engine, as regions are: `all()` stays the worlds, `regions()` the regions, and a new list holds the deep-space stops; `get`, `route`, `neighbours` and `destinations` know all three.
- Schema, in outline (field names are the builder's to settle):
  - `id`, `name`, `type: 'deep-space'`;
  - `kind`: one of `star`, `planet`, `nebula`, `supernova`, `black-hole`, `galaxy`, `edge`;
  - `distanceLy`: distance from the Sun in light-years, from a page in `sources`; `null` if no source gives one;
  - `lightYears` text is derived, not stored: "its light takes N years to reach us" is the same number as `distanceLy` for everything inside and near our galaxy. For the most distant galaxy and the edge of sight, the expanding universe makes "how far" and "how long the light took" different numbers, so those two files give `lightTravelYears` (how long ago the light set out) from NASA and say in the fact file, in plain words, why there is no simple distance. `distanceLy` may be `null` for them;
  - `sky: {raDeg, decDeg}`: where it is in the sky, from SIMBAD (`https://simbad.cds.unistra.fr/`), listed in `sources`. `null` for the edge of sight, which is in every direction;
  - `parent`: for a planet, the id of its star's stop when that star is a stop (`proxima-b`, `trappist-1e`), with `orbitKm` from NASA; otherwise `null` and the planet is a stop in its own right, with its star described in the fact file;
  - `facts`: a list of `{label, text}` rows, at least three, as regions have;
  - `look`: what the scene needs for its kind (see "The scenes"), plus `picture: 'impression'` or `'from-image'` (see "Honesty");
  - `sources`: at least one `nasa.gov` page.
- **Place on the route:** after the Oort Cloud, in order of distance. The "Away from the Sun" and "Towards the Sun" buttons walk through them in that order. A planet with a `parent` is visited from its star with a "Visit ..." button, as a moon is from its planet. The last stop is the edge of sight; the most distant galaxy comes just before it.

### Distances and journey times

- Dials and buttons show light-years for these stops, not km. The engine converts with one constant, the km in a light-year, taken from a NASA page and cited beside the constant.
- **To or from the Solar System** (any world or region to a far stop): the stop's `distanceLy`, labelled "Distance from the Sun". Nothing in the Solar System is far enough from the Sun to change the figure.
- **Between two far stops:** the real straight-line distance, worked out from the two distances and the angle between their sky positions. Labelled as a distance between them. If either has no `distanceLy` or no `sky`, the dial shows the distance from the Sun of the one you are flying to and says so.
- **A planet and its own star:** `orbitKm`, in km, labelled an average distance, as for a moon.
- **Which figure, and how exact (Claude's call):** where the source gives one headline distance, use it; where it gives a range, use the middle, give the range in the fact file and note it under "Known gaps". A distance worked out between two far stops is our own arithmetic, as the distances between orbits are today, so it is allowed; it is shown rounded to two significant figures with "about" (for example "about 600 light-years"), never to the light-year.
- **The two stops with no simple distance** (`most-distant-galaxy`, `edge-of-sight`) (Claude's proposal, for James to confirm): they show no distance and no trip time. The distance dial reads "Its light set out N billion years ago", and the trip dial reads "Nobody can give a simple distance: space has stretched while the light was travelling", with the fact file explaining it for a child. You can still fly there. The light-travel time is never used as if it were a distance.
- Journey time uses the existing ship speeds, which already go up to light speed. The existing duration wording must cope with very long times (thousands, millions and billions of years) in words a child can read.

### The dials at a far stop

"You are at", "Type" (Star, Planet round another star, Nebula, Supernova remains, Black hole, Galaxy, The edge of what we can see), "Distance from the Sun" in light-years, "Its light takes" (the time to reach us), then the ship speed and trip buttons as now. No Dive button. The fact file shows those and then the stop's own rows.

### The scenes

`SpaceDraw` gets one scene per kind, drawn from `look`, with the stars behind and the ship's hull as on a journey. No images and no libraries. Each is painted into a saved picture once and reused, so tablets stay fast; with reduced motion nothing moves.

- **star:** a glowing disc whose colour comes from its temperature class and whose size on screen comes from `look` (a supergiant fills more of the window than a red dwarf); `look.companions` draws a second star (Alpha Centauri B, Sirius B as a small white dot).
- **planet:** a disc lit from one side by its star, in a stated colour, with its star in the distance. Always an impression.
- **nebula** and **supernova:** soft cloud shapes in two or three stated colours (a ring for the Helix, a tangle for the Crab, a shell for Cassiopeia A), placed from the stop's id so it looks the same on every visit; `look.pulsar` adds the bright point in the middle.
- **black-hole:** a dark disc with a bright ring of hot gas round it; `look.disc` adds a tilted disc and `look.companion` the star it feeds on (Cygnus X-1).
- **galaxy:** a swirl of faint points: `look.shape` is `spiral`, `irregular` or `smudge` (the most distant galaxy is a tiny red smudge, which is what Webb sees).
- **edge:** a faint mottled glow across the whole sky, with no object.

On a journey to a far stop no globe grows; the object fades in near the end, as a region's rocks do.

### Honesty

- Every figure comes from a page in `sources`. NASA first (`science.nasa.gov`, the Exoplanet Catalog, the Hubble, Webb and Chandra pages). No NASA figure means `null` and "not known", never a guess. Sky positions come from SIMBAD because NASA rarely prints them (the same arrangement as the Jupiter belt latitudes from a second source).
- Every scene carries a caption in the window. `picture: 'impression'` shows "Artist's impression: nobody has seen this close up". `picture: 'from-image'` is only for a stop whose shape and colours are taken from a named telescope picture in `sources`, and shows "Drawn from a picture by ..." (for example the Event Horizon Telescope picture of M87's black hole, Hubble's Crab Nebula). It is still a drawing, and the caption says "drawn".
- A test enforces it: every far stop has a `picture` value, and `from-image` needs a matching page in `sources`.

### Finding the stops: the distance ladder (pull request 1)

- Zooming the map out past its widest Solar System view turns it into the ladder; zooming in returns to the map. `?map=1` and the existing views are unchanged.
- The ladder is a straight ruler on which each step is ten times further than the last, with the Sun and the Oort Cloud at its near end. Its scale is **how long the light takes to reach us**, from one year to the oldest light there is. For everything in and near our galaxy that is the same number as the distance in light-years, and the ruler says so; it also gives the two furthest stops an honest place without inventing a distance for them. Each stop is a dot at its real distance with its name; tap a dot, or the stop's name in the list under the map, to choose it, then "Fly to ..." as now.
- Stops at nearly the same distance (the Crab Nebula and Cygnus X-1) must not have overlapping labels: stagger them above and below the ruler. A stop with neither `distanceLy` nor `lightTravelYears` is named at the far end with an honest label.
- The list under the map groups the far stops by kind, after the worlds and regions.
- The ladder shows how far, not which direction, and says so in one line.

### Finding the stops: the two star maps (final pull request)

- From the ladder, "See it as a map" at the two scales where a map works:
  - **the nearby stars**, out to about a thousand light-years, the Sun in the middle, each stop in its true direction and at its true distance, seen from above the plane of our galaxy;
  - **our galaxy from above**, with "You are here", the centre of the galaxy, and the stops inside it. The picture of the galaxy is an artist's impression (nobody has seen it from outside) and is labelled so; its size and the Sun's distance from the centre come from NASA.
- Positions are worked out from `sky` and `distanceLy`. Stops outside our galaxy are listed at the edge of the galaxy map with their distance, not drawn at a made-up place.
- The detail of these two maps is designed when pull request 1 and the stops are live, with screenshots of the ladder to go on. This document fixes only what they are and what data they need.

### Tests and the handover file

- A new `tools/space/tests/deep-space.test.js`: the schema; every file registers and is loaded by the page; the route order; the distance rules above; the ladder's places and taps; the honesty rule; with no deep-space files loaded, the route, the map and every existing test behave exactly as before. An existing test may change only where it counts or lists the stops.
- `HANDOVER.md` "Next, in order" (Claude's call): pull request 1 lists the 23 remaining stops under a separate heading, "## Deep-space stops waiting", with a line saying they are not to be built by a scheduled run until James says who builds them. "Next, in order" keeps a single line pointing at that heading.
- `HANDOVER.md`: a new heading "## Live deep-space stops" (not "## Live"), "How to add a deep-space stop", this design under "Agreed designs" with how it was built, and each stop's known gaps.
- The Space Explorer card in `space/index.html` and the help text on the page mention the new stops.

### Delivery

| Pull request | What | Notes |
|---|---|---|
| 1 | the stop type, the seven scenes, the ladder, Proxima Centauri | engine, drawing and page code; James judges the look from screenshots |
| 2 | the other five stars | data files only from here on |
| 3 | the five planets | |
| 4 | the two nebulae and three supernovas | |
| 5 | the three black holes | |
| 6 | the four galaxies and the edge of sight | |
| 7 | the two star maps | drawing and page code; designed in detail first |

All seven scenes are built in pull request 1 even though only the star scene has a real stop yet, so that batches 2 to 6 are data only; the other six scenes are shown in the pull request's screenshots using throwaway test data. The rules for every pull request are the ones in force now: a branch and a pull request, never a push to main, James merges, British English, no backticks, no images, no libraries.

Whether batches 2 to 6 are built in chat sessions or by the scheduled task is James's choice when pull request 1 is merged. The scheduled task is not changed by this design.

## Left to the builder

- Field names and the exact schema; how the engine holds the third list.
- The look of each scene, within "The scenes" above; colours are drawing choices and are said to be so in comments.
- How long durations are worded.
- How the ladder is laid out on a narrow screen.
- The outer regions' "15000 billion km": if the light-year work adds a larger unit to the distance wording anyway, the Oort Cloud's dial may use it; otherwise leave it.
- Batch order within a kind.
