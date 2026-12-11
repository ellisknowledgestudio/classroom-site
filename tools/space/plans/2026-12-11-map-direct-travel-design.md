# Space Explorer: live map and direct travel (design approved by James, 11 December 2026)

## Intent

James wants a map in Space Explorer that shows where every world is right now (Phobos at its present spot on its orbit round Mars, Io at its present spot round Jupiter), that opens out as you go deeper, and that lets the visitor pick any world and fly straight to it (Mercury to Jupiter, Phobos to Io) instead of hopping one neighbour at a time. If real positions had not been possible, a moon at roughly the right distance from its planet would have been acceptable; real positions are possible, so that is what is built.

## Goals

- Every live world sits on the map where it really is on today's date, to within a degree or two.
- One map that zooms from the whole solar system down to a planet's own moons, at true scale.
- Tap any world, see the distance today and the journey time, and fly there in one hop.
- A new world appears on the map as soon as its body file carries an `orbit`, with no map code changes.

## Non-goals and anti-goals

- No free flight and no mapping of empty space: the map is a chooser, the journey is still a zip.
- The neighbour buttons and their figures do not change, so the printed packs still match the site.
- Never a position that is a guess: a body with no `orbit` is left off the map and listed as "not on the map yet".
- Never a planet-to-planet figure labelled as an average (existing rule).

## Approaches

1. **Positions worked out in the browser from orbit figures in each body file (chosen).** Planets use NASA/JPL's Keplerian elements for approximate positions (valid 1800 to 2050); moons and Ceres use figures fitted to JPL Horizons. Small, no network calls, works offline, and fits the "one data file per body" rule.
2. A table of positions fetched from JPL Horizons each night. Exact, but adds a nightly job that can fail and a data file that goes stale; rejected.
3. Schematic map with evenly spaced orbits and no real positions. Simplest, but it is the fallback James only wanted if real positions were impossible.

## How it works

- **Body files** gain an optional `orbit` (schema at the top of `space-engine.js`). Planets and dwarf planets: six elements, each `[value at epoch, change per century]`, in the J2000 ecliptic frame. Moons: an angle round the orbit at an epoch, degrees per day, and the pole of the orbit plane; the Moon also has an eccentricity and perigee.
- **Engine** (pure): `julianDay`, `positionKm`, `offsetKm`, `orbitPathKm`, `distanceTodayKm`, `destinations`.
- **Map** is a fifth state, `map`, in the same window. It looks down on the solar system from above its north side. It follows a focus world and a radius in km; changing either animates smoothly (a jump when reduced motion is set). Discs are true size once they are big enough to see, otherwise a small dot. Orbits are drawn as real ellipses. A scale bar and today's date are shown. The ship marks where you are; a dashed line runs to the chosen world.
- **Choosing**: tap a world on the map, or press its name in the list under the map (the list is what makes it work by keyboard, and for tiny targets). "Zoom in" appears for a planet with moons; choosing a moon zooms to its planet. "Fly to" starts the zip.
- **Figures on a direct trip**: "Distance today" (straight line between the two worlds now) with the journey time worked from it, and "Distance between their orbits" alongside. A moon and its own planet still show the average distance.
- `?body=` links, the dive, the fact file and the pack box are unchanged.

## Left to the builder

Colours, label placement, zoom limits and animation timing, within the existing look.
