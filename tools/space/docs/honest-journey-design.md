# Space Explorer: honest journey view

Date: 11 Dec 2026. Status: awaiting James's approval.

## Intent

The journey between two worlds is the one part of Space Explorer that does not feel right. Today every trip is the same four seconds of pale streaks rushing out from the centre (`SpaceDraw.zip`). James wants the journey to resemble what that route would really be like, now inside the solar system and later between stars and galaxies, and wants the top of a futuristic ship visible above the traveller.

## Goals

- The view is truthful: stars stay still, the worlds and the Sun do the changing.
- Each route looks like itself: what you pass depends on where you start and finish.
- The traveller feels they are inside a ship.

## Non-goals

- Interstellar and intergalactic backdrops (later, using the same scene).
- A route strip or map inset (option 2, held back).
- Changes to the dials, speed slider or journey-time maths.

## Anti-goals

- Film-style drama that teaches something false: streaking stars, a crowded asteroid belt.
- Anything that stutters on a tablet.

## Approaches considered

1. One honest window view with captions and the ship's hull. **Chosen by James.** Keeps the cockpit feel, light on tablets; distance is felt only through dials and captions.
2. Window plus a route strip along the bottom. Clearer progress, but one more thing on a small screen. Can be added later.
3. Staged journey with tap-through waypoints. Teaches most, but slow and tiresome on repeat trips.

## Design

- **Stars:** the same faint star field as the orbit view, completely still. No streaks, no centre glow.
- **Leaving:** in the first moments the world you are leaving slides out of view as the ship turns to face the destination.
- **Destination:** starts as a dot at the centre and grows to the size it has in the orbit view on arrival.
- **Sun:** when the route heads inward the Sun is in view to one side, drawn at its true apparent size for where the ship is, growing as you approach. Heading outward it is behind you, so the light on the hull dims instead.
- **Captions:** one short line at the bottom when the ship crosses a planet's orbit ("Crossing the orbit of Mars"), worked out from the engine's positions. Trips between a planet and its moon have none.
- **Asteroid belt:** between Mars and Jupiter one or two small distant rocks drift past, with the caption "The asteroid belt. It is almost entirely empty space."
- **Ship hull:** a dark, sleek silhouette of the ship's upper hull along the top edge, with a thin lit rim. Imagined design, not a real craft.
- **Length:** 4 seconds for the shortest hops rising to about 9 seconds for the longest, scaled by distance.
- **Reduced motion:** the existing still screen with the progress bar stays as it is.

## Calls made by Claude (not yet confirmed by James)

- The hull appears during the journey only; orbit and descent views are unchanged for now.
- The departing world is shown turning out of view, since a forward window cannot show what is behind.
- Trip length range of 4 to 9 seconds.
- Caption wording.

## Left to the builder

- Exact hull shape and how the hull dimming is drawn.
- How the distance-to-seconds scaling is curved.
- Checking frame rate on a tablet-sized screen.

## Touches

- `space/assets/space-draw.js`: replace the body of `zip`, add the hull.
- `space/assets/space-ui.js`: pass route details to `zip`, variable `ZIP_SECONDS`, captions, update the "Zipping to" note.
- `space/assets/space-engine.js`: helper for orbits crossed on a route and the Sun's apparent size.
