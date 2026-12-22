/* Space Explorer body file: Titania, the largest moon of Uranus. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'titania',
    name: 'Titania',
    type: 'moon',
    parent: 'uranus',
    sunDistanceKm: null,
    /* NASA Uranian satellite fact sheet: semi-major axis, 436.30 thousand km */
    orbitKm: 436300,
    solidSurface: true,
    facts: {
      /* NASA's Uranian satellite fact sheet gives a radius of 788.9 km; science.nasa.gov's table of moons gives 1,577.8 km across
         (its Titania page says about 1,600 km). */
      diameter:    { value: 1578, unit: 'km', text: 'About 1,578 km across: the largest moon of Uranus, but still less than half as wide as our Moon.' },
      /* NASA's pages read give no gravity figure for Titania */
      gravity:     { value: null, unit: null, text: 'Weak, because Titania is smaller than our Moon. NASA\'s pages give no figure.' },
      day:         { value: null, unit: null, text: 'It spins once every 8.71 Earth days, the same time it takes to go round Uranus, so it always keeps the same face towards the planet, as our Moon does to Earth.' },
      year:        { value: null, unit: null, text: 'It goes round Uranus once every 8.71 Earth days. It travels round the Sun with Uranus about every 84 Earth years.' },
      /* NASA's pages read give no temperature figure for Titania */
      temperature: { value: null, unit: null, text: 'Extremely cold, because it is so far from the Sun. NASA\'s pages give no figure for Titania.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'A grey ball of ice and rock, marked by craters and by enormous valleys where its crust has been pulled apart. The biggest set of valleys, Messina Chasmata, stretches for nearly 1,500 km. Bright material on the valley walls that face the Sun may be frost. Its largest named crater, Gertrude, is 326 km across.' },
      missions:    { value: null, unit: null, text: 'William Herschel discovered Titania on 11 January 1787, on the same night as Oberon. It is named after the queen of the fairies in Shakespeare\'s play A Midsummer Night\'s Dream. Only one spacecraft has visited: Voyager 2 photographed it on 24 January 1986 and found signs that the moon was once active inside.' }
    },
    look: {
      base: '#A9A39C', shade: '#2A2826',
      features: [
        /* Names, centres and sizes of every feature below are from the IAU Gazetteer of Planetary Nomenclature
           (planetarynames.wr.usgs.gov, its list of all features on Titania: planetocentric, east-positive, 0 to 360;
           here longitudes run from -180 to 180). Voyager 2 flew past in January 1986, when only the southern half
           was in sunlight, so every named feature is in the south. */
        /* the great valleys (chasmata). The gazetteer gives each one's centre and length but not the direction it runs, and the drawing code
           can only draw a long spot east-west, so each is drawn east-west through its real centre with its real length:
           the direction is not real. heightKm (how wide it is drawn, 50 km) is our own estimate. */
        { kind: 'land', colour: '#7C7670', amount: 0.4, spots: [
          { name: 'Belmont Chasma', lon: 32.6, lat: -8.5, diameterKm: 258, heightKm: 50 },
          { name: 'Messina Chasmata', lon: -25, lat: -33.3, diameterKm: 1492, heightKm: 50 }
        ] },
        /* the one named cliff (rupes), drawn in the same way, 30 km wide (our own estimate) */
        { kind: 'land', colour: '#8A847E', amount: 0.4, spots: [
          { name: 'Rousillon Rupes', lon: 26.5, lat: -14.7, diameterKm: 402, heightKm: 30 }
        ] },
        /* named impact craters */
        { kind: 'craters', colour: '#8B857F', amount: 0.3, spots: [
          { name: 'Adriana', lon: 3.9, lat: -20.1, diameterKm: 50 },
          { name: 'Bona', lon: -8.8, lat: -55.8, diameterKm: 51 },
          { name: 'Calphurnia', lon: -68.6, lat: -42.4, diameterKm: 100 },
          { name: 'Elinor', lon: -26.4, lat: -44.8, diameterKm: 74 },
          { name: 'Gertrude', lon: -72.9, lat: -15.8, diameterKm: 326 },
          { name: 'Imogen', lon: -38.8, lat: -23.8, diameterKm: 28 },
          { name: 'Iras', lon: -21.2, lat: -19.2, diameterKm: 33 },
          { name: 'Jessica', lon: -74.1, lat: -55.3, diameterKm: 64 },
          { name: 'Katherine', lon: -28.1, lat: -51.2, diameterKm: 75 },
          { name: 'Lucetta', lon: -82.9, lat: -14.7, diameterKm: 58 },
          { name: 'Marina', lon: -44, lat: -15.5, diameterKm: 40 },
          { name: 'Mopsa', lon: -57.8, lat: -11.9, diameterKm: 101 },
          { name: 'Phrynia', lon: -50.8, lat: -24.3, diameterKm: 35 },
          { name: 'Ursula', lon: 45.2, lat: -12.4, diameterKm: 135 },
          { name: 'Valeria', lon: 4.2, lat: -34.5, diameterKm: 59 }
        ] }
      ]
    },
    atmosphere: {
      /* NASA's pages read mention no air around Titania, so there are no layers. */
      summary: 'No air. Titania is a ball of ice and rock with nothing to breathe and nothing to slow a spaceship down.',
      layers: []
    },
    /* The dive comes down over Messina Chasmata (IAU centre 33.3 S, 335 E = -25). Nothing has landed on Titania. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Messina Chasmata, the great valleys of Titania. Nothing has ever landed on Titania', lookAt: { lon: -25, lat: -33.3 } },
    /* Where it is on any date, for the map. JPL's mean orbital elements table gives no pole for its orbit, so the pole,
       angleDeg and degPerDay are all worked out from JPL Horizons positions by tools/space/make-moon-orbits.js
       (see the note on the moons of Uranus there). */
    orbit: { epochJd: 2461385.5, angleDeg: 35.05, degPerDay: 41.351464, poleRaDeg: 77.31, poleDecDeg: 15.14 },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/uraniansatfact.html',
      'https://science.nasa.gov/uranus/moons/facts/',
      'https://science.nasa.gov/uranus/moons/',
      'https://science.nasa.gov/uranus/moons/titania/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=96_Titania'
    ]
  });
})();
