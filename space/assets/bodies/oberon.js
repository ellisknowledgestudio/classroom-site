/* Space Explorer body file: Oberon, the outermost big moon of Uranus, old and heavily cratered. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'oberon',
    name: 'Oberon',
    type: 'moon',
    parent: 'uranus',
    sunDistanceKm: null,
    /* NASA Uranian satellite fact sheet: semi-major axis, 583.50 thousand km */
    orbitKm: 583500,
    solidSurface: true,
    facts: {
      /* NASA's Uranian satellite fact sheet gives a radius of 761.4 km; science.nasa.gov's table of moons gives 1,522.8 km across. */
      diameter:    { value: 1523, unit: 'km', text: 'About 1,523 km across: the second largest moon of Uranus, and less than half as wide as our Moon.' },
      /* NASA's pages read give no gravity figure for Oberon */
      gravity:     { value: null, unit: null, text: 'Weak, because Oberon is smaller than our Moon. NASA\'s pages give no figure.' },
      day:         { value: null, unit: null, text: 'It spins once every 13.46 Earth days, the same time it takes to go round Uranus, so it always keeps the same face towards the planet, as our Moon does to Earth.' },
      year:        { value: null, unit: null, text: 'It goes round Uranus once every 13.46 Earth days. It travels round the Sun with Uranus about every 84 Earth years.' },
      /* NASA's pages read give no temperature figure for Oberon */
      temperature: { value: null, unit: null, text: 'Extremely cold, because it is so far from the Sun. NASA\'s pages give no figure for Oberon.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'An old, heavily cratered world, rather like Umbriel. Many of its craters have a mysterious dark material on their floors. It has at least one large mountain, about 6 km high, and a long valley called Mommur Chasma, 537 km long. Oberon is made of about half ice and half rock.' },
      missions:    { value: null, unit: null, text: 'William Herschel discovered Oberon on 11 January 1787, on the same night as Titania. It is named after the king of the fairies in Shakespeare\'s play A Midsummer Night\'s Dream. Little was known about it until Voyager 2 flew past in January 1986, and nothing has visited since.' }
    },
    look: {
      base: '#9A9088', shade: '#272422',
      features: [
        /* Names, centres and sizes of every feature below are from the IAU Gazetteer of Planetary Nomenclature
           (planetarynames.wr.usgs.gov, its list of all features on Oberon: planetocentric, east-positive, 0 to 360;
           here longitudes run from -180 to 180). Voyager 2 flew past in January 1986, when only the southern half
           was in sunlight, so every named feature is in the south. */
        /* the one named valley (chasma). The gazetteer gives each one's centre and length but not the direction it runs, and the drawing code
           can only draw a long spot east-west, so each is drawn east-west through its real centre with its real length:
           the direction is not real. heightKm (how wide it is drawn, 40 km) is our own estimate. */
        { kind: 'land', colour: '#6F665F', amount: 0.4, spots: [
          { name: 'Mommur Chasma', lon: -36.5, lat: -16.3, diameterKm: 537, heightKm: 40 }
        ] },
        /* named impact craters, drawn dark for the dark material NASA says lies on many crater floors */
        { kind: 'craters', colour: '#5F5852', amount: 0.4, spots: [
          { name: 'Antony', lon: 65.4, lat: -27.5, diameterKm: 47 },
          { name: 'Caesar', lon: 61.1, lat: -26.6, diameterKm: 76 },
          { name: 'Coriolanus', lon: -14.8, lat: -11.4, diameterKm: 120 },
          { name: 'Falstaff', lon: 19, lat: -22.1, diameterKm: 124 },
          { name: 'Hamlet', lon: 44.4, lat: -46.1, diameterKm: 206 },
          { name: 'Lear', lon: 31.5, lat: -5.4, diameterKm: 126 },
          { name: 'Macbeth', lon: 112.5, lat: -58.4, diameterKm: 203 },
          { name: 'Othello', lon: 42.9, lat: -66, diameterKm: 114 },
          { name: 'Romeo', lon: 89.4, lat: -28.7, diameterKm: 159 }
        ] },
        /* fine random texture, standing for the many unnamed craters */
        { kind: 'craters', colour: '#877E77', amount: 0.3 }
      ]
    },
    atmosphere: {
      /* NASA's pages read mention no air around Oberon, so there are no layers. */
      summary: 'No air. Oberon is a ball of ice and rock with nothing to breathe and nothing to slow a spaceship down.',
      layers: []
    },
    /* The dive comes down over Hamlet (IAU centre 46.1 S, 44.4 E), the largest named crater. Nothing has landed on Oberon. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Hamlet, the largest named crater on Oberon. Nothing has ever landed on Oberon', lookAt: { lon: 44.4, lat: -46.1 } },
    /* Where it is on any date, for the map. JPL's mean orbital elements table gives no pole for its orbit, so the pole,
       angleDeg and degPerDay are all worked out from JPL Horizons positions by tools/space/make-moon-orbits.js
       (see the note on the moons of Uranus there). */
    orbit: { epochJd: 2461385.5, angleDeg: 317.34, degPerDay: 26.739574, poleRaDeg: 77.39, poleDecDeg: 15 },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/uraniansatfact.html',
      'https://science.nasa.gov/uranus/moons/facts/',
      'https://science.nasa.gov/uranus/moons/',
      'https://science.nasa.gov/uranus/moons/oberon/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=97_Oberon'
    ]
  });
})();
