/* Space Explorer body file: Miranda, the small moon of Uranus with a patchwork face and giant cliffs. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'miranda',
    name: 'Miranda',
    type: 'moon',
    parent: 'uranus',
    sunDistanceKm: null,
    /* NASA Uranian satellite fact sheet: semi-major axis, 129.90 thousand km */
    orbitKm: 129900,
    solidSurface: true,
    facts: {
      /* NASA's Uranian satellite fact sheet gives radii of 240 x 234.2 x 232.9 km; science.nasa.gov's table of moons gives 471.6 km across
         (its Miranda page says about 500 km). */
      diameter:    { value: 472, unit: 'km', text: 'About 472 km across: the smallest of Uranus\'s five big moons, and only about one-seventh as wide as our Moon.' },
      /* NASA's pages read give no gravity figure for Miranda */
      gravity:     { value: null, unit: null, text: 'Very weak, because Miranda is so small. NASA\'s pages give no figure, but they say a rock dropped from the top of its highest cliff would take a full 10 minutes to reach the bottom.' },
      day:         { value: null, unit: null, text: 'It spins once every 34 hours, the same time it takes to go round Uranus, so it always keeps the same face towards the planet, as our Moon does to Earth.' },
      year:        { value: null, unit: null, text: 'It goes round Uranus once every 34 hours. It travels round the Sun with Uranus about every 84 Earth years.' },
      /* NASA's pages read give no temperature figure for Miranda */
      temperature: { value: null, unit: null, text: 'Extremely cold, because it is so far from the Sun. NASA\'s pages give no figure for Miranda.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'A jumbled, patchwork world: one of the strangest landscapes in the solar system. It has three huge oval patches of grooves and ridges called coronae (Arden, Elsinore and Inverness), which are found nowhere else. Between them are old, cratered plains, and giant cliffs and canyons as much as 12 times as deep as the Grand Canyon on Earth. Miranda is made of roughly equal amounts of water ice and rock.' },
      missions:    { value: null, unit: null, text: 'Gerard Kuiper discovered Miranda on 16 February 1948, in photographs taken at the McDonald Observatory in Texas. It is named after the daughter of Prospero in Shakespeare\'s play The Tempest. Only one spacecraft has visited: Voyager 2 photographed it on 24 January 1986.' }
    },
    look: {
      base: '#B9B6B2', shade: '#2E2C2B',
      features: [
        /* Names, centres and sizes of every feature below are from the IAU Gazetteer of Planetary Nomenclature
           (planetarynames.wr.usgs.gov, its list of all features on Miranda: planetocentric, east-positive, 0 to 360;
           here longitudes run from -180 to 180). Voyager 2 flew past in January 1986, when only the southern half
           was in sunlight, so every named feature is in the south. */
        /* the four named regions of old, cratered ground, drawn as faint round patches as wide as their IAU size */
        { kind: 'land', colour: '#9E9A96', amount: 0.3, spots: [
          { name: 'Dunsinane Regio', lon: 11.9, lat: -31.5, diameterKm: 244 },
          { name: 'Ephesus Regio', lon: -110, lat: -15, diameterKm: 225 },
          { name: 'Mantua Regio', lon: -179.8, lat: -39.6, diameterKm: 399 },
          { name: 'Sicilia Regio', lon: -42.8, lat: -30, diameterKm: 174 }
        ] },
        /* the three coronae, drawn round, as wide as their IAU size (they are really oval or box-shaped, and the bright
           chevron of Inverness Corona is not drawn) */
        { kind: 'land', colour: '#D4D1CC', amount: 0.5, spots: [
          { name: 'Arden Corona', lon: 73.7, lat: -29.1, diameterKm: 318 },
          { name: 'Elsinore Corona', lon: -102.9, lat: -24.8, diameterKm: 323 },
          { name: 'Inverness Corona', lon: -34.3, lat: -66.9, diameterKm: 234 }
        ] },
        /* the two great cliffs (rupes) and two grooves (sulci). The gazetteer gives each one's centre and length but not the direction it runs, and the drawing code
           can only draw a long spot east-west, so each is drawn east-west through its real centre with its real length:
           the direction is not real. heightKm (how wide it is drawn, 20 km) is our own estimate. */
        { kind: 'land', colour: '#7F7B78', amount: 0.4, spots: [
          { name: 'Argier Rupes', lon: -37.2, lat: -43.2, diameterKm: 141, heightKm: 20 },
          { name: 'Verona Rupes', lon: -12.2, lat: -18.3, diameterKm: 116, heightKm: 20 },
          { name: 'Naples Sulcus', lon: -100, lat: -32, diameterKm: 260, heightKm: 20 },
          { name: 'Syracusa Sulcus', lon: -67, lat: -15, diameterKm: 40, heightKm: 20 }
        ] },
        /* named impact craters */
        { kind: 'craters', colour: '#8F8B87', amount: 0.3, spots: [
          { name: 'Alonso', lon: -7.4, lat: -44, diameterKm: 25 },
          { name: 'Ferdinand', lon: -157.9, lat: -34.8, diameterKm: 17 },
          { name: 'Francisco', lon: -124, lat: -73.2, diameterKm: 14 },
          { name: 'Gonzalo', lon: 77, lat: -11.4, diameterKm: 11 },
          { name: 'Prospero', lon: -30.1, lat: -32.9, diameterKm: 21 },
          { name: 'Stephano', lon: -125.9, lat: -41.1, diameterKm: 16 },
          { name: 'Trinculo', lon: 163.4, lat: -63.7, diameterKm: 11 }
        ] }
      ]
    },
    atmosphere: {
      /* NASA's pages read mention no air around Miranda, so there are no layers. */
      summary: 'No air. Miranda is a ball of ice and rock with nothing to breathe and nothing to slow a spaceship down.',
      layers: []
    },
    /* The dive comes down over Verona Rupes (IAU centre 18.3 S, 347.8 E = -12.2), one of Miranda's great cliffs. Nothing has landed on Miranda. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Verona Rupes, a giant cliff on Miranda. Nothing has ever landed on Miranda', lookAt: { lon: -12.2, lat: -18.3 } },
    /* Where it is on any date, for the map. JPL's mean orbital elements table gives no pole for its orbit, so the pole,
       angleDeg and degPerDay are all worked out from JPL Horizons positions by tools/space/make-moon-orbits.js
       (see the note on the moons of Uranus there).
       Miranda's orbit is tipped 4.4 degrees to the plane of the other big moons and swings round it every 17.787 years (JPL's
       table), so it has a swing; degPerDay is measured from the swinging crossing point, which is why it is a little more than
       360 / 1.413479. */
    orbit: { epochJd: 2461385.5, angleDeg: 17.34, degPerDay: 254.745724, poleRaDeg: 77.31, poleDecDeg: 15.14, swing: { tiltDeg: 4.4, nodeDeg: 270.3, nodeDegPerDay: -0.055413 } },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/uraniansatfact.html',
      'https://science.nasa.gov/uranus/moons/facts/',
      'https://science.nasa.gov/uranus/moons/',
      'https://science.nasa.gov/uranus/moons/miranda/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=98_Miranda'
    ]
  });
})();
