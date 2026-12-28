/* Space Explorer deep-space stop: Proxima b. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'proxima-b',
    name: 'Proxima b',
    type: 'deep-space',
    kind: 'planet',
    /* The same figure as its star, Proxima Centauri (see proxima-centauri.js): NASA's Exoplanet Travel Bureau
       page for the planet says "Only 4.2 light-years from Earth". */
    distanceLy: 4.24,
    /* Its star's place in the sky, copied from proxima-centauri.js (the Hipparcos position, J2000, on the
       ARICNS page of the Astronomisches Rechen-Institut, Heidelberg). */
    sky: { raDeg: 217.42896, decDeg: -62.67947 },
    parent: 'proxima-centauri',
    /* NASA's Exoplanet Catalog prints "Orbital Radius: 0.04848 AU" in its table (and 0.04856 AU in the
       sentence above it). 0.04848 x 149,597,870.7 km is 7.25 million km (our own arithmetic); the other
       figure gives 7.26 million. */
    orbitKm: 7250000,
    facts: [
      { label: 'What it is', text: 'The nearest known planet beyond our Solar System. Proxima b goes round Proxima Centauri, the closest star to the Sun. Its discovery was announced in 2016.' },
      { label: 'How far away', text: 'About 4.2 light-years, the same as its star. Its star\'s light takes a little over four years to reach us.' },
      { label: 'What it looks like', text: 'Nobody knows. No telescope has ever taken a picture of Proxima b: it is far too small and too close to the glare of its star. The grey ball in the window is only an artist\'s impression. Scientists do not yet know whether it even has air round it.' },
      { label: 'How big it is', text: 'It is a little heavier than Earth: NASA\'s catalogue gives just over 1 Earth mass, and the first measurement said at least 1.3. Its size has never been measured, only estimated.' },
      { label: 'Its year', text: 'Only 11.2 days. Proxima b is about 7 million km from its star, far closer than Mercury is to our Sun, so it races round. The star is so small and cool that the planet is not roasted.' },
      { label: 'Day and night', text: 'The planet probably keeps one face turned to its star all the time, as the Moon does to Earth. If so, one side always has day and the other always has night, and along the line between them it would always be twilight.' },
      { label: 'Could there be water?', text: 'It lies in what scientists call the habitable zone: the band round a star where it is the right temperature for water to be liquid on a planet\'s surface. That does not mean there is any water, or any life. Proxima Centauri often erupts with flares, and the planet is blasted with radiation that could make it a very hard place for living things.' },
      { label: 'How it was found', text: 'Nobody saw the planet itself. A team led by Guillem Anglada-Escud\u00e9 of Queen Mary University of London used a 3.6-metre telescope at La Silla in Chile to watch the star wobble very slightly, to and fro, as the planet\'s gravity tugged on it.' },
      { label: 'Solid surface', text: 'Not known. NASA\'s catalogue lists it as a "super Earth", but nobody has seen it or measured what it is made of.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take more than four years.' }
    ],
    /* Nobody has seen the planet: the plain grey and its size in the window are drawing choices, so that no
       sea, cloud or colour is claimed. starColour is the tint used for Proxima Centauri. */
    look: { picture: 'impression', pictureCredit: null, colour: '#8A8580', size: 0.16, starColour: '#F08A4B' },
    sources: [
      'https://science.nasa.gov/exoplanet-catalog/proxima-centauri-b/',
      'https://science.nasa.gov/universe/exoplanets/eso-discovers-earth-size-planet-in-habitable-zone-of-nearest-star/',
      'https://science.nasa.gov/exoplanets/immersive/exoplanet-travel-bureau/proxima-centauri-b/',
      'https://wwwadd.zah.uni-heidelberg.de/aricns/cnspages/4c01140.htm'
    ]
  });
}());
