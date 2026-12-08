# Space Explorer: status and how to add a body

Design: `tools/space/DESIGN.md`. Engine plan: `tools/space/plans/2026-11-26-space-explorer-engine.md`.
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

## Next, in order

1. The asteroid belt (a region, not a body: plan with James first, see known gaps)
2. Jupiter, then Io, Europa, Ganymede, Callisto
3. Saturn, then Titan and Enceladus
4. Uranus
5. Neptune, then Triton
6. Pluto, then Charon
7. Kuiper belt, heliopause, Oort Cloud
8. Interstellar space and the galaxy: plan this stage when 7 is done

Which smaller moons count as significant is decided when the route reaches their planet.
A body too big for one run (the Sun, Jupiter) is built across days on a branch and only joins the page when complete.

## How to add a body

1. Look up its figures on NASA: the planetary fact sheet at `https://nssdc.gsfc.nasa.gov/planetary/factsheet/` first, then `science.nasa.gov`.
2. Create `space/assets/bodies/<id>.js`, copying `earth.js` (has air) or `moon.js` (no air). The schema is documented at the top of `space/assets/space-engine.js`.
3. Add its `<script src="/space/assets/bodies/<id>.js"></script>` line to `space/explorer/index.html`, with the other bodies and before `space-draw.js`.
4. Run `node --test tools/space/tests/*.test.js`. Every test must pass.
5. Open `/space/explorer/?body=<id>` in a browser and check orbit, the zip from its neighbour, the dive and the fact file.
6. Update the Space Explorer card text in `space/index.html` if it names the worlds.
7. Move the body from "Next" to "Live" in this file, commit, and open a pull request for James to merge.

No engine, drawing or UI code changes are needed to add a body. If one seems needed, stop and say so in the pull request.

## Printable pack links

Each world's Tes (£2) and TPT ($2) pack is linked from a "Printable pack" box under the route buttons. The links live in `space/assets/packs.js`, keyed by body id; a world with no entry shows no box. The URLs come from the "## Listed" section of the world's row in the Notion Classroom Companion Packs database. Add the TPT URL as soon as the pack is listed; add the Tes URL only once the Tes page is live (`https://www.tes.com/teaching-resource/<slug>-<resource id>` loads with a Buy now button). `tools/space/tests/packs.test.js` checks every entry.

## Rules

- Every number a visitor sees comes from a body file, and every number in a body file comes from a page in its `sources`. No NASA figure means `null`, never a guess. The dials leave out a reading that is `null`.
- Figures that Planet Explorer (`space/solar-system/index.html`) also shows must match it: diameter, distance from the Sun, average temperature.
- `sunDistanceKm` (Sun and planets) and `orbitKm` (moons) are NASA averages. The screen calls a moon-to-its-planet trip an "average distance" and any other trip the "distance between their orbits" (about the closest the two worlds get). Never label a planet-to-planet figure as an average.
- British spelling. Fact text is written for ages 7 to 14.
- No backticks (template literals) in any page or script.
- No images and no libraries. A body's appearance comes only from its `look`.
- **Every body with a solid surface is drawn from its real map.** This is enforced by a test. Give its features real `shapes` (outlines as longitude, latitude pairs) or real `spots` (`{name, lon, lat, diameterKm}` for seas, craters, volcanoes, basins), taken from the IAU Gazetteer of Planetary Nomenclature (planetarynames.wr.usgs.gov) or NASA. Earth uses `shapes` from Natural Earth via `tools/space/make-earth-land.py`; the Moon uses `spots` for its seas and 21 named craters. A feature with neither is scattered at random and should only be used as fine texture (small unnamed craters).
- Every solid body also needs `descent.lookAt` (longitude, latitude): a real, named place the dive comes down over, preferably a landing site. The dive draws the same map on the ground. Name the place in `descent.endLabel`.
- A long, thin spot can take `heightKm` (north-south size) as well as `diameterKm` (east-west). If a second dimension is your own estimate, say so in a comment, as `moon.js` does.
- Worlds with no solid surface (gas giants, the Sun) have no map test, but use `spots` for real storms such as Jupiter's Great Red Spot. Real cloud belts at true latitudes are not supported yet: add that to the drawing code, with James's agreement, before Jupiter.

## Known gaps to improve when a NASA figure is found

- Earth: temperature at the top of the stratosphere and inside the thermosphere, pressure above 50 km, and wind speeds by layer are `null`.
- Venus: NASA gives air figures only for the surface and for about 50 km up, so there are two layers split at 50 km; the 100 km top is just where the dive starts. Temperature and pressure in the upper layer, the heights of the cloud decks and a single figure for 50 km are `null`. The dive comes down at Maxwell Montes because no Venera landing coordinates could be read from a NASA page; move `descent.lookAt` to a landing site when one is found. The drawing code cannot hide the ground completely under cloud, so in orbit the radar-mapped highlands show faintly through.
- Mercury: Lugus Planitia and Mearcair Planitia are left off the map because their IAU sizes could not be read reliably; add them when confirmed. There is no landing site, so the dive comes down at MESSENGER's 2015 impact point. NASA's mission pages read so far give no MESSENGER orbit dates or BepiColombo arrival date, so the fact file leaves them out.
- Mars: the air figures come from NASA Glenn's two-zone model (split at 7 km), which states no upper limit, so temperature and pressure at the 100 km top of the dive are `null`, as is a single wind figure (Viking winds are in the layer note). The model's ground pressure (6.99 mb) is a little above the fact sheet's average (6.36 mb). The average temperature is -65 °C to match Planet Explorer and NASA Space Place; the Mars fact sheet's own page says about -59 °C. The IAU gazetteer site could not be read from the scheduled run, so map coordinates were read from Wikipedia's lists of IAU values; its list of terrae prints west longitudes with an E, and they are converted as west. Vastitas Borealis is left off the map because no size could be read. NASA's press kit gives Perseverance's landing site only as about 18 N, 77 degrees longitude, so the dive aims at the centre of Jezero Crater.
- Phobos: it is really a lumpy potato shape (NASA: 27 by 22 by 18 km), but the drawing code can only draw a round globe, so it is drawn round with the middle figure, 22 km, as its width. NASA gives its gravity only as about one thousandth of Earth's, so the gravity value is `null`. Nothing has landed there, so the dive comes down at Stickney crater. The IAU gazetteer site could not be read from the scheduled run, so the 20 named features were read from Fourmilab's copy of the IAU list (dated 2018). The NASA pages read do not mention the planned MMX mission, so the fact file leaves it out.
- Deimos: it is really a lumpy shape (NASA: 15 by 12 by 11 km), drawn round with the middle figure, 12 km, as its width. NASA gives no gravity or temperature figure for it, so both are `null`. The IAU gazetteer names only two features, the craters Swift and Voltaire (read from the gazetteer's own feature pages this time), so the rest of the globe is random fine texture. Nothing has landed there, so the dive comes down at Voltaire. NASA says the largest crater is about 2.3 km wide; the IAU size for Voltaire, 1.9 km, is what is drawn.
- Ceres: NASA's fact pages give no surface temperature and give gravity only as 0.028 times Earth's, so both values are `null`. The diameter is the Dawn press kit's average, about 950 km (the fact sheet gives 965 x 961 x 891 km; `science.nasa.gov` gives a 476 km radius). The IAU gazetteer's full list for Ceres could not be read from the scheduled run (only single feature pages), so the map has 16 named features: sizes from NASA/JPL Dawn image pages or IAU feature pages, and the centres of Kerwan, Yalode, Urvara and Dantu from a table in Astronomy & Astrophysics 642, A74. Add more craters (Ezinu, Ernutet, Hanami Planum and others) when the gazetteer list can be read. Nothing has landed there, so the dive comes down at Cerealia Facula in Occator Crater. The NASA pages read give no end date for Dawn, so the fact file leaves it out.
- The speed slider's spacecraft and their sources are in `SPEEDS` at the top of `space-engine.js`.
- The Sun: `space-draw.js` now skips the night-side shading on the globe when `type` is `star` (tested in `sun.test.js`). The dive into a star also gets brighter as you fall, not darker like other worlds with no solid surface (James agreed this on 1 December 2026). Sunspots are not drawn, because they come and go and have no fixed map; the globe has only random fine texture. NASA gives no pressure for the top of the chromosphere and no wind figure, so those are `null`. The fact sheet's thicknesses (photosphere about 500 km, chromosphere about 2,500 km) set the layers; `science.nasa.gov` says the photosphere is about 400 km thick.
- Before stage 7: the asteroid belt, Kuiper belt, heliopause and Oort Cloud are regions, not bodies, and the body schema cannot describe them yet. Plan that with James first.
- `validate` does not yet check that `look.features[].amount` is between 0 and 1 or that colours are hex. Keep amounts between 0 and 1 and colours as `#rrggbb`.
- In reduced-motion mode the dive steps from layer floor to layer floor, so it never shows a reading part-way through a layer.
