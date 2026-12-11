/* Space Explorer body file: Deimos, the smaller, outer moon of Mars. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'deimos',
    name: 'Deimos',
    type: 'moon',
    parent: 'mars',
    sunDistanceKm: null,
    /* NASA fact sheet: mean orbital distance from the centre of Mars */
    orbitKm: 23459,
    solidSurface: true,
    facts: {
      /* Deimos is not round. NASA gives 15 by 12 by 11 km; the middle figure is used as its width for drawing.
         (The fact sheet's three radii, 7.8, 6.0 and 5.1 km, give almost the same sizes.) */
      diameter:    { value: 12, unit: 'km', text: 'About 15 km long, 12 km wide and 11 km tall. It is a small, lumpy shape, not a ball, and only about half the size of Phobos.' },
      /* NASA gives no gravity figure for Deimos, in m/s² or compared with Earth */
      gravity:     { value: null, unit: null, text: 'Extremely weak. NASA gives no figure for Deimos, but it is even smaller than Phobos, where the pull is only about one thousandth of Earth\'s.' },
      day:         { value: null, unit: null, text: 'It spins once every 30 hours, exactly as long as it takes to go round Mars, so it always keeps the same face towards the planet.' },
      year:        { value: null, unit: null, text: 'It goes round Mars once every 30 hours (1.26 Earth days), much more slowly than Phobos. It travels round the Sun with Mars every 687 Earth days.' },
      /* The NASA pages read give no temperature for Deimos */
      temperature: { value: null, unit: '°C', text: 'NASA\'s pages give no temperature figure for Deimos. It has no air to spread warmth around.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'A small, dark, reddish lump covered in craters. It looks smoother than Phobos because a thick blanket of dust, perhaps 100 metres deep, has partly filled its craters in. Its biggest crater is only about 2.3 km wide, and it has none of the grooves and ridges seen on Phobos.' },
      missions:    { value: null, unit: null, text: 'Asaph Hall discovered Deimos on 11 August 1877, six days before he found Phobos. Its name means dread. NASA\'s Mars Reconnaissance Orbiter took sharp colour pictures of it on 21 February 2009.' }
    },
    look: {
      base: '#94857A', shade: '#2C2724',
      features: [
        /* The only two named features on Deimos: names, centres and sizes from the IAU Gazetteer of Planetary Nomenclature
           (Swift 12.5 N, 358.2 W; Voltaire 22.0 N, 3.5 W). West longitudes are converted to negative numbers. */
        { kind: 'craters', colour: '#756A62', amount: 0.5, spots: [
          { name: 'Voltaire', lon: -3.5, lat: 22, diameterKm: 1.9, colour: '#695E57' },
          { name: 'Swift', lon: 1.8, lat: 12.5, diameterKm: 1 }
        ] },
        /* small unnamed craters, partly filled with dust: scattered at random as faint texture */
        { kind: 'craters', colour: '#877A70', amount: 0.6 }
      ]
    },
    atmosphere: {
      summary: 'None at all. Deimos is far too small for its gravity to hold on to any air, so there is no wind, no weather and no sound, and the sky is always black.',
      layers: []
    },
    /* The dive comes down over Voltaire, the larger of the two named craters (IAU centre 22 N, 3.5 W). Nothing has landed on Deimos. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Voltaire, the largest named crater on Deimos', lookAt: { lon: -3.5, lat: 22 } },
    /* Where it is on any date, for the map. The pole of the orbit is JPL's (mean orbital elements table);
       angleDeg and degPerDay are fitted to JPL Horizons positions by tools/space/make-moon-orbits.js. */
    orbit: { epochJd: 2461385.5, angleDeg: 153.51, degPerDay: 285.161810, poleRaDeg: 316.6, poleDecDeg: 53.5 },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html',
      'https://science.nasa.gov/mars/moons/deimos/',
      'https://science.nasa.gov/mars/moons/facts/',
      'https://planetarynames.wr.usgs.gov/Feature/6431',
      'https://planetarynames.wr.usgs.gov/Feature/5789'
    ]
  });
})();
