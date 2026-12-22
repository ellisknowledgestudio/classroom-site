/* Space Explorer body file: Ariel, the brightest of the big moons of Uranus, crossed by great valleys. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'ariel',
    name: 'Ariel',
    type: 'moon',
    parent: 'uranus',
    sunDistanceKm: null,
    /* NASA Uranian satellite fact sheet: semi-major axis, 190.90 thousand km */
    orbitKm: 190900,
    solidSurface: true,
    facts: {
      /* NASA's Uranian satellite fact sheet gives radii of 581.1 x 577.9 x 577.7 km; science.nasa.gov's table of moons gives 1,157.8 km across. */
      diameter:    { value: 1158, unit: 'km', text: 'About 1,158 km across: about a third as wide as our Moon.' },
      /* NASA's pages read give no gravity figure for Ariel */
      gravity:     { value: null, unit: null, text: 'Weak, because Ariel is much smaller than our Moon. NASA\'s pages give no figure.' },
      day:         { value: null, unit: null, text: 'It spins once every 2.52 Earth days, the same time it takes to go round Uranus, so it always keeps the same face towards the planet, as our Moon does to Earth.' },
      year:        { value: null, unit: null, text: 'It goes round Uranus once every 2.52 Earth days. It travels round the Sun with Uranus about every 84 Earth years.' },
      /* NASA's pages read give no temperature figure for Ariel */
      temperature: { value: null, unit: null, text: 'Extremely cold, because it is so far from the Sun. NASA\'s pages give no figure for Ariel.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'The brightest of Uranus\'s five big moons, with what seems to be the youngest surface. It has few large craters and many small ones. Long valleys with steep sides, called chasmata, cut across it and cross each other; the longest, Kachina Chasmata, is 622 km long. Their sides are faults: great cracks in the icy crust. Ariel is made of roughly equal amounts of water ice and rock, and frozen carbon dioxide has been found on it.' },
      missions:    { value: null, unit: null, text: 'William Lassell discovered Ariel on 24 October 1851, on the same night as Umbriel. It is named after a spirit in Shakespeare\'s play The Tempest and in Alexander Pope\'s poem The Rape of the Lock. Only one spacecraft has visited: Voyager 2 flew past in January 1986. Scientists think Ariel has been active more recently than any other big moon of Uranus.' }
    },
    look: {
      base: '#C9C6C1', shade: '#33312F',
      features: [
        /* Names, centres and sizes of every feature below are from the IAU Gazetteer of Planetary Nomenclature
           (planetarynames.wr.usgs.gov, its list of all features on Ariel: planetocentric, east-positive, 0 to 360;
           here longitudes run from -180 to 180). Voyager 2 flew past in January 1986, when only the southern half
           was in sunlight, so every named feature is in the south. */
        /* the great valleys (chasmata). The gazetteer gives each one's centre and length but not the direction it runs, and the drawing code
           can only draw a long spot east-west, so each is drawn east-west through its real centre with its real length:
           the direction is not real. heightKm (how wide it is drawn, 30 km) is our own estimate. */
        { kind: 'land', colour: '#8E8A86', amount: 0.4, spots: [
          { name: 'Brownie Chasma', lon: -22.4, lat: -16, diameterKm: 343, heightKm: 30 },
          { name: 'Kachina Chasmata', lon: -114, lat: -33.7, diameterKm: 622, heightKm: 30 },
          { name: 'Kewpie Chasma', lon: -33.1, lat: -28.3, diameterKm: 467, heightKm: 30 },
          { name: 'Korrigan Chasma', lon: -12.5, lat: -27.6, diameterKm: 365, heightKm: 30 },
          { name: 'Kra Chasma', lon: -5.8, lat: -32.1, diameterKm: 142, heightKm: 30 },
          { name: 'Pixie Chasma', lon: 5.1, lat: -20.4, diameterKm: 278, heightKm: 30 },
          { name: 'Sylph Chasma', lon: -7, lat: -48.6, diameterKm: 349, heightKm: 30 }
        ] },
        /* the two named winding valleys (valles), drawn in the same way, 20 km wide (our own estimate) */
        { kind: 'land', colour: '#A8A4A0', amount: 0.4, spots: [
          { name: 'Leprechaun Vallis', lon: 10.2, lat: -10.4, diameterKm: 328, heightKm: 20 },
          { name: 'Sprite Vallis', lon: -20, lat: -14.9, diameterKm: 305, heightKm: 20 }
        ] },
        /* named impact craters */
        { kind: 'craters', colour: '#A19D99', amount: 0.3, spots: [
          { name: 'Abans', lon: -108.7, lat: -15.5, diameterKm: 20 },
          { name: 'Agape', lon: -23.5, lat: -46.9, diameterKm: 34 },
          { name: 'Ataksak', lon: -135.7, lat: -53.1, diameterKm: 22 },
          { name: 'Befana', lon: 31.9, lat: -17, diameterKm: 21 },
          { name: 'Berylune', lon: -32.1, lat: -22.5, diameterKm: 29 },
          { name: 'Deive', lon: 23, lat: -22.3, diameterKm: 20 },
          { name: 'Djadek', lon: -108.9, lat: -12, diameterKm: 22 },
          { name: 'Domovoy', lon: -20.3, lat: -71.5, diameterKm: 71 },
          { name: 'Finvara', lon: 19, lat: -15.8, diameterKm: 31 },
          { name: 'Gwyn', lon: 22.5, lat: -77.5, diameterKm: 34 },
          { name: 'Huon', lon: 33.7, lat: -37.8, diameterKm: 40 },
          { name: 'Laica', lon: 44.4, lat: -21.3, diameterKm: 30 },
          { name: 'Mab', lon: -7.8, lat: -38.8, diameterKm: 34 },
          { name: 'Melusine', lon: 8.9, lat: -52.9, diameterKm: 50 },
          { name: 'Oonagh', lon: -115.6, lat: -21.9, diameterKm: 39 },
          { name: 'Rima', lon: -99.2, lat: -18.3, diameterKm: 41 },
          { name: 'Yangoor', lon: -80.3, lat: -68.7, diameterKm: 78 }
        ] }
      ]
    },
    atmosphere: {
      /* NASA's pages read mention no air around Ariel, so there are no layers. */
      summary: 'No air. Ariel is a ball of ice and rock with nothing to breathe and nothing to slow a spaceship down.',
      layers: []
    },
    /* The dive comes down over Kachina Chasmata (IAU centre 33.7 S, 246 E = -114), Ariel's longest valley. Nothing has landed on Ariel. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Kachina Chasmata, the longest valley on Ariel. Nothing has ever landed on Ariel', lookAt: { lon: -114, lat: -33.7 } },
    /* Where it is on any date, for the map. JPL's mean orbital elements table gives no pole for its orbit, so the pole,
       angleDeg and degPerDay are all worked out from JPL Horizons positions by tools/space/make-moon-orbits.js
       (see the note on the moons of Uranus there). */
    orbit: { epochJd: 2461385.5, angleDeg: 332.25, degPerDay: 142.835655, poleRaDeg: 77.33, poleDecDeg: 15.18 },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/uraniansatfact.html',
      'https://science.nasa.gov/uranus/moons/facts/',
      'https://science.nasa.gov/uranus/moons/',
      'https://science.nasa.gov/uranus/moons/ariel/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=94_Ariel'
    ]
  });
})();
