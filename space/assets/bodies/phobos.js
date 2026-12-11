/* Space Explorer body file: Phobos, the larger moon of Mars. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'phobos',
    name: 'Phobos',
    type: 'moon',
    parent: 'mars',
    sunDistanceKm: null,
    /* NASA fact sheet: mean orbital distance from the centre of Mars */
    orbitKm: 9378,
    solidSurface: true,
    facts: {
      /* Phobos is not round. NASA gives 27 by 22 by 18 km; the middle figure is used as its width for drawing.
         (The fact sheet's three radii, 13.0, 11.4 and 9.1 km, give almost the same sizes.) */
      diameter:    { value: 22, unit: 'km', text: 'About 27 km long, 22 km wide and 18 km tall. It is a lumpy potato shape, not a ball, and small enough to fit inside a big city.' },
      /* NASA gives no figure in m/s², only the comparison with Earth */
      gravity:     { value: null, unit: null, text: 'Only about one thousandth of Earth\'s. A person who weighs 68 kilograms on Earth would weigh only about 68 grams here.' },
      day:         { value: null, unit: null, text: 'It spins once every 7 hours 39 minutes, exactly as long as it takes to go round Mars, so it always keeps the same face towards the planet.' },
      year:        { value: null, unit: null, text: 'It races round Mars once every 7 hours 39 minutes, three times in one Martian day. It travels round the Sun with Mars every 687 Earth days.' },
      temperature: { value: null, unit: '°C', text: 'From about -4 °C in sunlight down to about -112 °C in shadow. Its fine dust cannot hold on to heat.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'A dark, lumpy lump of rock, one of the darkest things in the Solar System. It is covered in craters, dust and loose boulders. One giant crater, Stickney, is about 9 km wide, nearly half as wide as the whole moon.' },
      missions:    { value: null, unit: null, text: 'Asaph Hall discovered Phobos on 17 August 1877. NASA\'s Mariner 9 took the first close look from orbit round Mars in 1971. Mars Global Surveyor and the Mars Reconnaissance Orbiter have photographed it since.' }
    },
    look: {
      base: '#8D8279', shade: '#2B2725',
      features: [
        /* Every named feature on Phobos: names, centres and sizes from the IAU Gazetteer of Planetary Nomenclature,
           as reproduced in the list named in sources. West longitudes are converted to negative numbers. */
        /* the two named regions, a touch paler and smoother than the rest */
        { kind: 'land', colour: '#9A8F85', amount: 0.2, spots: [
          { name: 'Laputa Regio', lon: 95, lat: 0, diameterKm: 14 },
          { name: 'Lagado Planitia', lon: 129, lat: 19, diameterKm: 4 }
        ] },
        /* Kepler Dorsum, a long ridge. 15 km is the IAU length; the 2 km width is an estimate for drawing only. */
        { kind: 'land', colour: '#A69B90', amount: 0.2, spots: [
          { name: 'Kepler Dorsum', lon: 4, lat: -45, diameterKm: 15, heightKm: 2 }
        ] },
        /* all 17 named craters at their real positions and sizes; Limtoc lies inside Stickney */
        { kind: 'craters', colour: '#6F665F', amount: 0.5, spots: [
          { name: 'Stickney', lon: -49, lat: 1, diameterKm: 9, colour: '#655C56' },
          { name: 'Limtoc', lon: -54, lat: -11, diameterKm: 2, colour: '#4E4743' },
          { name: 'Gulliver', lon: -163, lat: 62, diameterKm: 5.5 },
          { name: 'Hall', lon: 150, lat: -80, diameterKm: 5.4 },
          { name: 'Drunlo', lon: -92, lat: 36.5, diameterKm: 4.2 },
          { name: 'Clustril', lon: -91, lat: 60, diameterKm: 3.4 },
          { name: 'Reldresal', lon: -39, lat: 41, diameterKm: 2.9 },
          { name: 'Grildrig', lon: 165, lat: 81, diameterKm: 2.6 },
          { name: 'Todd', lon: -153, lat: -9, diameterKm: 2.6 },
          { name: 'Roche', lon: 177, lat: 53, diameterKm: 2.3 },
          { name: 'D\'Arrest', lon: -179, lat: -39, diameterKm: 2.1 },
          { name: 'Shklovsky', lon: 112, lat: 24, diameterKm: 2 },
          { name: 'Opik', lon: 63, lat: -7, diameterKm: 2 },
          { name: 'Sharpless', lon: -154, lat: -27.5, diameterKm: 1.8 },
          { name: 'Wendell', lon: -132, lat: -1, diameterKm: 1.7 },
          { name: 'Flimnap', lon: 10, lat: 60, diameterKm: 1.5 },
          { name: 'Skyresh', lon: 40, lat: 52.5, diameterKm: 1.5 }
        ] },
        /* countless small unnamed craters: scattered at random as texture */
        { kind: 'craters', colour: '#766D66', amount: 0.9 }
      ]
    },
    atmosphere: {
      summary: 'None at all. Phobos is far too small for its gravity to hold on to any air, so there is no wind, no weather and no sound, and the sky is always black.',
      layers: []
    },
    /* The dive comes down over Stickney, the most prominent feature (IAU centre 1 N, 49 W). Nothing has landed on Phobos. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Stickney, the giant crater on Phobos', lookAt: { lon: -49, lat: 1 } },
    /* Where it is on any date, for the map. The pole of the orbit is JPL's (mean orbital elements table);
       angleDeg and degPerDay are fitted to JPL Horizons positions by tools/space/make-moon-orbits.js. */
    orbit: { epochJd: 2461385.5, angleDeg: 51.94, degPerDay: 1128.844279, poleRaDeg: 317.7, poleDecDeg: 52.9 },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html',
      'https://science.nasa.gov/mars/moons/phobos/',
      'https://science.nasa.gov/mars/moons/facts/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=21_Phobos',
      'https://fourmilab.ch/earthview/features/PHOBOS_nomenclature.html'
    ]
  });
})();
