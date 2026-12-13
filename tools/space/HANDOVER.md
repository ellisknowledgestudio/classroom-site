# Space Explorer: status and how to add a body

Design: `tools/space/DESIGN.md`. Engine plan: `tools/space/plans/2026-11-26-space-explorer-engine.md`.
Map and direct travel (11 December 2026): design `tools/space/plans/2026-12-11-map-direct-travel-design.md`, plan `tools/space/plans/2026-12-11-map-direct-travel.md`.
Everything under `tools/` is kept out of the live site by the deploy workflow.

## Live

- Earth (`space/assets/bodies/earth.js`)
- the Moon (`space/assets/bodies/moon.js`)
- Venus (`space/assets/bodies/venus.js`)
- Mercury (`space/assets/bodies/mercury.js`)
- the Sun (`space/assets/bodies/sun.js`)
- Mars (`space/assets/bodies/mars.js`)
- Phobos (`space/assets/bodies/phobos.js`)
- Deimos (`space/assets/bodies/deimos.js`)
- Ceres (`space/assets/bodies/ceres.js`)
- Jupiter (`space/assets/bodies/jupiter.js`)
- Io (`space/assets/bodies/io.js`)
- Europa (`space/assets/bodies/europa.js`)
- Ganymede (`space/assets/bodies/ganymede.js`)
- Callisto (`space/assets/bodies/callisto.js`)

## Next, in order

1. Saturn, then Titan and Enceladus (stop first: Saturn's rings need real radii, to be agreed with James)
2. Uranus
3. Neptune, then Triton
4. Pluto, then Charon
5. Kuiper belt, heliopause, Oort Cloud (regions: need the region type below)
6. Interstellar space and the galaxy: plan this stage when 5 is done

The asteroid belt is not in this list: it waits for the region type (see "Agreed designs") and is slotted in between Mars and Jupiter when that is built. The nightly run skips it and does not stop for it.

Which smaller moons count as significant is decided when the route reaches their planet.
A body too big for one run (the Sun, Jupiter) is built across days on a branch and only joins the page when complete.

## Agreed designs (James, 8 December 2026)

### Cloud belts for worlds with no solid surface (BUILT: supported since the "real cloud belts" pull request)

- A `bands` feature may carry real, named belts, as craters carry real `spots`:
  `{ kind: 'bands', colour: '#C9A27A', amount: 0.5, belts: [ { name: 'North Equatorial Belt', latTop: 18, latBottom: 7, colour: '#9C6B4A' } ] }`
  Latitudes are degrees, north positive, `latTop` greater than `latBottom`. `colour` on a belt is optional and falls back to the feature's colour.
- In orbit each belt is drawn as a stripe at its true latitude, curved to the globe, in place of the random stripes. A `bands` feature without `belts` keeps today's random stripes.
- In the dive, the view falls through the belt at `descent.lookAt`, and the dials name that belt. The dive ends at a stated depth, not a surface, with an honest `descent.endLabel` (for example the depth a real probe reached).
- Storms such as the Great Red Spot stay as `spots`, drawn on top of the belts.
- `validate` checks belts (name, numbers in range, top above bottom). Add a test, mirroring the real-map test: every planet with `solidSurface: false` must have named belts, and each belt's latitudes must come from a page in `sources`. The Sun (a star) is exempt.
- Belt latitudes come from NASA where NASA gives figures. Where it gives none, a second published source may be used (James agreed), listed in `sources` and named in a comment, as with the Ceres crater centres.
- Rings are unchanged for now and are revisited at Saturn.
- This is one pull request (drawing code, engine validation, schema comment, tests, this file) with no new body. Jupiter follows in the next run.
- How it was built: put `belts` on the `bands` feature and any storms as `spots` on that same `bands` feature (they are drawn on top of the belts, in orbit and in the dive). The globe is seen from over its equator, so in orbit each belt is a level stripe cut off by the edge of the disc; in the dive the cloud tops are tipped as the ground is for solid worlds, so the belts curve away to the horizon. The belt at `descent.lookAt` is named on the "What happens here" dial ("You are falling through the ..."), after the layer note, because the page code was not changed; `SpaceEngine.descentReadout` also returns it as `belt`. If `lookAt` sits in a gap between belts, no belt is named, so list the light zones as belts too (with their own colours) if the dive comes down in one. Tests are in `tools/space/tests/belts.test.js`.

### Regions: the asteroid belt, Kuiper belt, heliopause, Oort Cloud (not built yet)

- A new kind of stop, `type: 'region'`, with its own short schema: name, inner and outer edge in km from the Sun, fact file, sources and a simple look.
- The view is a fly-through scene, not an orbit view: sparse drifting rocks against the stars with the Sun small in the distance. Keep it sparse: the real belt is mostly empty space.
- Dials: where you are, how wide the region is, distance from the Sun. No dive.
- The asteroid belt sits on the route between Mars and Jupiter. Ceres stays its own stop on the main route, as it is now.
- This touches the engine, the drawing code and the page, so it is built in a chat session with James, not by the nightly run.

## How to add a body

1. Look up its figures on NASA: the planetary fact sheet at `https://nssdc.gsfc.nasa.gov/planetary/factsheet/` first, then `science.nasa.gov`.
2. Create `space/assets/bodies/<id>.js`, copying `earth.js` (has air) or `moon.js` (no air). The schema is documented at the top of `space/assets/space-engine.js`.
3. Add its `<script src="/space/assets/bodies/<id>.js"></script>` line to `space/explorer/index.html`, with the other bodies and before `space-draw.js`.
4. Give it an `orbit`, so that it appears on the map where it really is (see "The map" below). A body with no `orbit` is left off the map, and a test fails.
5. Run `node --test tools/space/tests/*.test.js`. Every test must pass.
6. Open `/space/explorer/?body=<id>` in a browser and check orbit, the zip from its neighbour, the dive and the fact file. Then open `/space/explorer/?body=<id>&map=1` and check it is on the map (a moon: choose it in the list and the map zooms in on its planet).
7. Update the Space Explorer card text in `space/index.html` if it names the worlds.
8. Move the body from "Next" to "Live" in this file, commit, and open a pull request for James to merge.

No engine, drawing or UI code changes are needed to add a body. If one seems needed, stop and say so in the pull request.

## The map: where each world is today

"Open the map" shows every world where it really is on today's date, seen from above the Sun's north pole. It zooms from the whole solar system down to one planet's moons, and any world can be chosen (on the map or in the list under it) and flown to in one hop. `/space/explorer/?map=1` opens straight on the map.

- A body is on the map only if its file has an `orbit`. The schema is at the top of `space/assets/space-engine.js` under "WHERE A BODY IS NOW". No map, drawing or page code changes when a body is added.
- **A planet**: copy its two rows from Table 1 of `https://ssd.jpl.nasa.gov/planets/approx_pos.html` (each figure becomes `[value, change per century]`, `epochJd: 2451545.0`) and add that page to `sources`. Saturn, Uranus and Neptune are in that table.
- **A moon**: follow the steps at the top of `tools/space/make-moon-orbits.js`. It fits the moon's angle and speed to positions from JPL Horizons and prints the `orbit` line. Callisto is already worked out there: run it and copy its line. Add `https://ssd.jpl.nasa.gov/horizons/` and `https://ssd.jpl.nasa.gov/sats/elem/` to `sources`.
- **A dwarf planet or other small body** (Pluto, as Ceres): Horizons osculating elements, turned into the planet form as the comment in `ceres.js` shows. Pluto's elements are also on the approx_pos page.
- Horizons cannot be reached from the shell. Fetch it as a web page (one request at a time; it is rate-limited).
- Add two Horizons positions for the new body to `SUN_CENTRED` or `HELD_OUT` in `tools/space/tests/orbits.test.js`; a test fails until you do. Planets must come within half a degree, moons within 3 degrees.
- **Distances.** The neighbour buttons are unchanged: an average for a moon and its own planet, otherwise the distance between the orbits. These match the printed packs. A trip chosen on the map shows "Distance today" (the straight line between the two worlds now) with the journey time worked from it, and the distance between their orbits beside it. A moon and its own planet always show the average.
- How good the positions are: planets within about a tenth of a degree until 2050 (JPL's own figure); Phobos, Deimos and the big moons of Jupiter within about a degree; the Moon within about 2 degrees (the Sun's pull makes it wander); Ceres within about a degree for a few years, so refresh its figures from Horizons every few years.
- Regions (asteroid belt, Kuiper belt and so on) are not on the map yet; draw them as shaded rings when the region type is built.

## Printable pack links

Each world's Tes (£2) and TPT ($2) pack is linked from a "Printable pack" box under the route buttons. The links live in `space/assets/packs.js`, keyed by body id; a world with no entry shows no box. The URLs come from the "## Listed" section of the world's row in the Notion Classroom Companion Packs database. Add the TPT URL as soon as the pack is listed; add the Tes URL only once the Tes page is live (`https://www.tes.com/teaching-resource/<slug>-<resource id>` loads with a Buy now button). `tools/space/tests/packs.test.js` checks every entry.

## Rules

- Every number a visitor sees comes from a body file, and every number in a body file comes from a page in its `sources`. No NASA figure means `null`, never a guess. The dials leave out a reading that is `null`.
- Figures that Planet Explorer (`space/solar-system/index.html`) also shows must match it: diameter, distance from the Sun, average temperature.
- `sunDistanceKm` (Sun and planets) and `orbitKm` (moons) are NASA averages. The screen calls a moon-to-its-planet trip an "average distance" and any other trip the "distance between their orbits" (about the closest the two worlds get). Never label a planet-to-planet figure as an average.
- British spelling. Fact text is written for ages 7 to 14.
- No backticks (template literals) in any page or script.
- No images and no libraries. A body's appearance comes only from its `look`.
- **Earth's coastlines are shared with the History globe.** `earth.js` has no outlines of its own: it reads `/history/assets/land.js` (Natural Earth 1:50m, built by `tools/history/make-land.py`), which the page loads just before it. Land that wraps right round the back of the globe is filled by the even-odd rule in `outlines()`; without that the sea is painted green.
- **The Moon's seas are real outlines.** `space/assets/moon-seas.js` is built by `python3 tools/space/make-moon-seas.py path/to/GeoUnits` from the USGS Unified Geologic Map of the Moon (2020, public domain): its lava units merged into one dark layer. The page loads it just before `moon.js`. The named seas stay in the file as `places` and are drawn as ovals only if the outlines fail to load. USGS publishes the same kind of map for Mars, Mercury, Io, Europa, Ganymede and others (astrogeology.usgs.gov), so other worlds can follow this pattern.
- **Keeping detailed maps fast on tablets (in `space-draw.js`).** In orbit the real map is painted into a saved picture (`mapLayer()`) and only repainted once the globe has turned by about a pixel. `outlines()` works out each point's direction once (no sines or cosines per frame), leaves out points closer than half a pixel, and fills real outlines of one colour as a single path. Real outlines (`shapes`) on one feature must therefore not overlap each other. The dive still paints its map every frame.
- **Every body with a solid surface is drawn from its real map.** This is enforced by a test. Give its features real `shapes` (outlines as longitude, latitude pairs) or real `spots` (`{name, lon, lat, diameterKm}` for seas, craters, volcanoes, basins), taken from the IAU Gazetteer of Planetary Nomenclature (planetarynames.wr.usgs.gov) or NASA. Earth uses `shapes` from Natural Earth, shared with the History globe (see above); the Moon uses `spots` for its seas and 21 named craters. A feature with neither is scattered at random and should only be used as fine texture (small unnamed craters).
- Every solid body also needs `descent.lookAt` (longitude, latitude): a real, named place the dive comes down over, preferably a landing site. The dive draws the same map on the ground. Name the place in `descent.endLabel`.
- A long, thin spot can take `heightKm` (north-south size) as well as `diameterKm` (east-west). If a second dimension is your own estimate, say so in a comment, as `moon.js` does.
- **Every planet with no solid surface is drawn with its real, named cloud belts** (`belts` on its `bands` feature, at true latitudes) and needs `descent.lookAt`. This is enforced by a test; the Sun (a star) is exempt. Use `spots` on the `bands` feature for real storms such as Jupiter's Great Red Spot. See "Agreed designs".

## Known gaps to improve when a NASA figure is found

- Earth: temperature at the top of the stratosphere and inside the thermosphere, pressure above 50 km, and wind speeds by layer are `null`.
- Venus: NASA gives air figures only for the surface and for about 50 km up, so there are two layers split at 50 km; the 100 km top is just where the dive starts. Temperature and pressure in the upper layer, the heights of the cloud decks and a single figure for 50 km are `null`. The dive comes down at Maxwell Montes because no Venera landing coordinates could be read from a NASA page; move `descent.lookAt` to a landing site when one is found. The drawing code cannot hide the ground completely under cloud, so in orbit the radar-mapped highlands show faintly through.
- Mercury: Lugus Planitia and Mearcair Planitia are left off the map because their IAU sizes could not be read reliably; add them when confirmed. There is no landing site, so the dive comes down at MESSENGER's 2015 impact point. NASA's mission pages read so far give no MESSENGER orbit dates or BepiColombo arrival date, so the fact file leaves them out.
- Mars: the air figures come from NASA Glenn's two-zone model (split at 7 km), which states no upper limit, so temperature and pressure at the 100 km top of the dive are `null`, as is a single wind figure (Viking winds are in the layer note). The model's ground pressure (6.99 mb) is a little above the fact sheet's average (6.36 mb). The average temperature is -65 °C to match Planet Explorer and NASA Space Place; the Mars fact sheet's own page says about -59 °C. The IAU gazetteer site could not be read from the scheduled run, so map coordinates were read from Wikipedia's lists of IAU values; its list of terrae prints west longitudes with an E, and they are converted as west. Vastitas Borealis is left off the map because no size could be read. NASA's press kit gives Perseverance's landing site only as about 18 N, 77 degrees longitude, so the dive aims at the centre of Jezero Crater.
- Phobos: it is really a lumpy potato shape (NASA: 27 by 22 by 18 km), but the drawing code can only draw a round globe, so it is drawn round with the middle figure, 22 km, as its width. NASA gives its gravity only as about one thousandth of Earth's, so the gravity value is `null`. Nothing has landed there, so the dive comes down at Stickney crater. The IAU gazetteer site could not be read from the scheduled run, so the 20 named features were read from Fourmilab's copy of the IAU list (dated 2018). The NASA pages read do not mention the planned MMX mission, so the fact file leaves it out.
- Deimos: it is really a lumpy shape (NASA: 15 by 12 by 11 km), drawn round with the middle figure, 12 km, as its width. NASA gives no gravity or temperature figure for it, so both are `null`. The IAU gazetteer names only two features, the craters Swift and Voltaire (read from the gazetteer's own feature pages this time), so the rest of the globe is random fine texture. Nothing has landed there, so the dive comes down at Voltaire. NASA says the largest crater is about 2.3 km wide; the IAU size for Voltaire, 1.9 km, is what is drawn.
- Ceres: NASA's fact pages give no surface temperature and give gravity only as 0.028 times Earth's, so both values are `null`. The diameter is the Dawn press kit's average, about 950 km (the fact sheet gives 965 x 961 x 891 km; `science.nasa.gov` gives a 476 km radius). The IAU gazetteer's full list for Ceres could not be read from the scheduled run (only single feature pages), so the map has 16 named features: sizes from NASA/JPL Dawn image pages or IAU feature pages, and the centres of Kerwan, Yalode, Urvara and Dantu from a table in Astronomy & Astrophysics 642, A74. Add more craters (Ezinu, Ernutet, Hanami Planum and others) when the gazetteer list can be read. Nothing has landed there, so the dive comes down at Cerealia Facula in Occator Crater. The NASA pages read give no end date for Dawn, so the fact file leaves it out.
- Jupiter: NASA's pages name the belts and zones but give no latitudes, so the edges of the 11 belts and zones are the jet-stream latitudes in the British Astronomical Association Jupiter Section's table (`P2_Jetstreams.pdf`, Voyager 1979 column); where it prints a range (NEBs, STBn) one value inside the range is used, and the South South Temperate Belt is drawn as far as the next jet. The polar regions are left plain. No page read gives the Great Red Spot's latitude as a figure or its height in km: it is drawn round, 16,350 km wide (NASA/JPL, 2017), just south of the South Equatorial Belt's edge, which is where The Planetary Society says it sits; its longitude is a drawing choice because the storm drifts. Replace these with NASA figures if found. The dive follows the Galileo probe (6.5 N, 4.4 W) and heights are measured up from where its radio failed, about 180 km below where it met the atmosphere, at 22.7 atmospheres. NASA's pages give temperatures only for pressure levels (-108 °C at 1 bar, -161 °C at 0.1 bar), not for heights, so the temperature and pressure dials are `null` during the dive and the figures are in the layer note; there is one layer because no cloud-deck heights could be read. The NASA pages read give no dates for Pioneer, Voyager 2, Cassini, New Horizons or JUICE, so the fact file leaves them out. The rings are not drawn (rings are revisited at Saturn).
- Io: the IAU gazetteer site could not be read from the scheduled run, so the 85 named features (all 10 regions, 36 mountains and plateaus 150 km long or more, 39 volcanic craters) were read from Wikipedia's lists of IAU values; west longitudes are converted to negative numbers. Mountains are drawn round, with their IAU length as the width. Pele, Prometheus and the other eruption centres have no IAU size, so they are not drawn as spots of their own, and Pele's red ring is not drawn. NASA's pages read give no figures for Io's thin sulphur dioxide air, so there are no layers and the dive dial says "No air here"; the summary explains the thin air. They also give no hottest-volcano temperature, no count of volcanoes beyond "hundreds", and no dates for Voyager, Galileo or Juno flybys of Io, so the fact file leaves them out. Nothing has landed there, so the dive comes down at Loki Patera.
- Europa: the IAU gazetteer site could not be read from the scheduled run, so the 76 regions, chaos areas, dark spots, mesas, ringed features, craters, flexus and fossae were read from Wikipedia's lists of IAU values. Wikipedia's list of lineae (the long cracks) gives no coordinates, so the 30 lineae drawn are those in Johnston's Archive's copy of the USGS list of 30 July 2001, with that date's centres and lengths; the 15 named since are left off. No page read gives the direction a linea, flexus or fossa runs, and the drawing code can only draw a long spot east-west, so each is drawn east-west through its real centre with its real length, 25 km wide (our own estimate): the directions are not real. Replace them with real outlines (`shapes`, for example from the USGS map of Europa) when they can be read. The regions are drawn as faint round patches because no page read says which are dark and which are bright. NASA's pages read give no figures for Europa's thin oxygen air, so there are no layers and the dive dial says "No air here". They also give no discovery date on the Europa page, no Juno flyby distance and no launch or arrival date for Europa Clipper, so the fact file leaves them out. The fact sheet gives a 3,122 km diameter and a 3.6 day orbit; `science.nasa.gov` gives 3,100 km and 3.5 days (85.2 hours is 3.55 days). Nothing has landed there, so the dive comes down at Conamara Chaos. The test of the list of destinations in `orbits.test.js` counts the live worlds, so its list and count go up by one with each new body.
- Ganymede: the IAU gazetteer site could not be read from the scheduled run, so the 195 named features (all 6 dark regions, 35 sulci, 13 faculae, 3 fossae, 4 catenae, 6 paterae and 128 craters) were read from Wikiwand's copy of Wikipedia's lists of IAU values; west longitudes are converted to negative numbers. The IAU size of a dark region is its longest distance across, so drawn round the regions overlap and cover more than the real 40 per cent; the bright sulci are drawn on top. No page read gives the direction a sulcus, fossa or catena runs, and the drawing code can only draw a long spot east-west, so each is drawn east-west through its real centre with its real length (sulci 150 km wide, fossae and catenae 25 km wide, our own estimates): the directions are not real. Replace the regions and sulci with real outlines (`shapes`, for example from the USGS global geologic map of Ganymede, SIM 3237) when they can be read. NASA's pages read give no figures for Ganymede's thin oxygen air, so there are no layers and the dive dial says "No air here". NASA gives daytime temperatures only in Fahrenheit and kelvin (90 to 160 K); the fact file turns them into °C. The pages give no count of Galileo's flybys, no year for Hubble's findings and no launch or arrival date for JUICE, so the fact file leaves them out. The fact sheet gives a 5,262 km diameter; `science.nasa.gov` says about 5,260 km. Nothing has landed there, so the dive comes down at the bright crater Tros.
- Callisto: the IAU gazetteer site could not be read from the scheduled run, so the 153 named features (all 4 large ringed features, Kol Facula, 8 catenae and 140 craters; the crater Vili is left off because the list prints its longitude as 215.9 W, which cannot be right as printed: add it when the IAU page can be read) were read from Wikipedia's lists of IAU values (Wikiwand's copies came back without their tables this time); west longitudes are converted to negative numbers. The ringed features are drawn as plain round patches as wide as their IAU size (Valhalla 3,000 km): the rings themselves are not drawn, because the drawing code has no ring shape for a surface. No page read gives the direction a catena runs, so each is drawn east-west through its real centre with its real length, 25 km wide (our own estimate): the directions are not real. The fact sheet page read this time (`joviansatfact.html`) gives a mean radius of 2,410.3 km, so the diameter is 4,821 km; JPL's Galileo fact sheet says 4,806 km. NASA gives gravity only as 0.127 times Earth's and no average temperature (only 168 K where the Sun is overhead and 126 K just under the ground at the equator, turned into °C in the fact file), so both values are `null`. NASA's pages read give no figures for Callisto's thin carbon dioxide air, so there are no layers and the dive dial says "No air here". NASA's exploration page for Callisto could not be read, so the fact file has no Voyager, Juno or JUICE details and no flyby distances. Nothing has landed there, so the dive comes down at the centre of Valhalla.
- The speed slider's spacecraft and their sources are in `SPEEDS` at the top of `space-engine.js`.
- The Sun: `space-draw.js` now skips the night-side shading on the globe when `type` is `star` (tested in `sun.test.js`). The dive into a star also gets brighter as you fall, not darker like other worlds with no solid surface (James agreed this on 1 December 2026). Sunspots are not drawn, because they come and go and have no fixed map; the globe has only random fine texture. NASA gives no pressure for the top of the chromosphere and no wind figure, so those are `null`. The fact sheet's thicknesses (photosphere about 500 km, chromosphere about 2,500 km) set the layers; `science.nasa.gov` says the photosphere is about 400 km thick.
- The asteroid belt, Kuiper belt, heliopause and Oort Cloud are regions, not bodies, and the body schema cannot describe them yet. The design is agreed (see "Agreed designs") but not built.
- `validate` does not yet check that `look.features[].amount` is between 0 and 1 or that colours are hex. Keep amounts between 0 and 1 and colours as `#rrggbb`.
- In reduced-motion mode the dive steps from layer floor to layer floor, so it never shows a reading part-way through a layer.
