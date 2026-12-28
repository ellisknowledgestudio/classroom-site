/* Space Explorer deep-space stop: HD 189733 b. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'hd-189733-b',
    name: 'HD 189733 b',
    type: 'deep-space',
    kind: 'planet',
    /* "a planet orbiting another star 63 light-years away" (NASA, "NASA's Hubble Finds a True Blue Planet",
       11 July 2013) and "63 light-years (19 parsecs)" (the fast facts on Hubble's page for the artist's view). */
    distanceLy: 63,
    /* Its place in the sky, as printed in the fast facts on NASA's Hubble page "Artist's View of Extrasolar
       Planet HD 189733b (Annotated)" (SIMBAD could not be fetched when this was built): R.A. 20h 00m 43s.70,
       Dec. +22 42 39.07, turned into degrees (our own arithmetic). */
    sky: { raDeg: 300.18208, decDeg: 22.71085 },
    /* Its star, HD 189733, is not a stop, so the planet is a stop in its own right. */
    parent: null,
    facts: [
      { label: 'What it is', text: 'A giant planet, a little heavier than Jupiter, that goes round a star in the constellation Vulpecula, the Little Fox. Its real colour has been measured: a deep cobalt blue.' },
      { label: 'How far away', text: 'About 63 light-years. The light from its star takes 63 years to reach us.' },
      { label: 'What it looks like', text: 'Deep blue, though nobody has seen it as more than a point of light. In 2013 the Hubble Space Telescope measured the colour of the light before, during and after the planet slipped behind its star. The change in colour while the planet was hidden showed what colour the planet itself is. The ball in the window is an artist\'s impression painted in that colour.' },
      { label: 'Why it is blue', text: 'Not because of oceans. Scientists think the blue comes from a hazy, scorching atmosphere with high clouds full of tiny specks of glass, which scatter blue light more than red.' },
      { label: 'Deadly weather', text: 'It may look like a friendly blue world, but the daytime side is nearly 1,100 degrees Celsius, the winds howl at 7,000 km an hour or more, and it possibly rains glass, sideways.' },
      { label: 'Its year', text: 'Only 2.2 days. The planet is just 4.7 million km from its star, and one side always faces the star while the other is always dark.' },
      { label: 'How it was found', text: 'It was discovered in 2005, from the tiny wobble that its gravity gives its star.' },
      { label: 'Solid surface', text: 'None that anyone knows of. A gas giant like Jupiter has no ground to stand on.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take 63 years.' }
    ],
    /* The colour is real: Hubble "measured the actual visible-light color of the planet, which is deep blue"
       (NASA, 11 July 2013), and NASA calls it "cobalt blue". The exact tint, the plain ball and its size in
       the window are drawing choices, so the picture is still an impression. starColour is a pale orange for
       a star NASA's catalogue calls K-type: a drawing choice. */
    look: { picture: 'impression', pictureCredit: null, colour: '#1F4FB5', size: 0.27, starColour: '#FFCF99' },
    sources: [
      'https://science.nasa.gov/missions/hubble/nasas-hubble-finds-a-true-blue-planet/',
      'https://science.nasa.gov/exoplanet-catalog/hd-189733-b/',
      'https://www.nasa.gov/image-article/rains-of-terror-exoplanet-hd-189733b/',
      'https://science.nasa.gov/asset/hubble/artists-view-of-extrasolar-planet-hd-189733b-annotated/'
    ]
  });
}());
