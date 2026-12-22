/* Space Explorer body file: Umbriel, the darkest of the big moons of Uranus. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'umbriel',
    name: 'Umbriel',
    type: 'moon',
    parent: 'uranus',
    sunDistanceKm: null,
    /* NASA Uranian satellite fact sheet: semi-major axis, 266.00 thousand km */
    orbitKm: 266000,
    solidSurface: true,
    facts: {
      /* NASA's Uranian satellite fact sheet gives a radius of 584.7 km; science.nasa.gov's table of moons gives 1,169.4 km across
         (its Umbriel page says about 1,200 km). */
      diameter:    { value: 1169, unit: 'km', text: 'About 1,169 km across: about a third as wide as our Moon, and almost exactly the same size as Ariel.' },
      /* NASA's pages read give no gravity figure for Umbriel */
      gravity:     { value: null, unit: null, text: 'Weak, because Umbriel is much smaller than our Moon. NASA\'s pages give no figure.' },
      day:         { value: null, unit: null, text: 'It spins once every 4.14 Earth days, the same time it takes to go round Uranus, so it always keeps the same face towards the planet, as our Moon does to Earth.' },
      year:        { value: null, unit: null, text: 'It goes round Uranus once every 4.14 Earth days. It travels round the Sun with Uranus about every 84 Earth years.' },
      /* NASA's pages read give no temperature figure for Umbriel */
      temperature: { value: null, unit: null, text: 'Extremely cold, because it is so far from the Sun. NASA\'s pages give no figure for Umbriel.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'The darkest of Uranus\'s five big moons: it bounces back only 16% of the light that hits it. Its old surface is covered in large craters, and nobody knows what made it so dark. Its strangest feature is a bright ring about 140 km across, which may be frost lying in a crater.' },
      missions:    { value: null, unit: null, text: 'William Lassell discovered Umbriel on 24 October 1851, on the same night as Ariel. It is named after a gloomy spirit in Alexander Pope\'s poem The Rape of the Lock. Only one spacecraft has visited: Voyager 2 photographed it on 24 January 1986 from 557,000 km away.' }
    },
    look: {
      base: '#6E6C6B', shade: '#1C1B1B',
      features: [
        /* Names, centres and sizes of every feature below are from the IAU Gazetteer of Planetary Nomenclature
           (planetarynames.wr.usgs.gov, its list of all features on Umbriel: planetocentric, east-positive, 0 to 360;
           here longitudes run from -180 to 180). Voyager 2 flew past in January 1986, when only the southern half
           was in sunlight, so every named feature is in the south. */
        /* all 13 named features are impact craters */
        { kind: 'craters', colour: '#565453', amount: 0.4, spots: [
          { name: 'Alberich', lon: 42.2, lat: -33.6, diameterKm: 52 },
          { name: 'Fin', lon: 44.3, lat: -37.4, diameterKm: 43 },
          { name: 'Gob', lon: 27.8, lat: -12.7, diameterKm: 88 },
          { name: 'Kanaloa', lon: -14.3, lat: -10.8, diameterKm: 86 },
          { name: 'Malingee', lon: 13.9, lat: -22.9, diameterKm: 164 },
          { name: 'Minepa', lon: 8.2, lat: -42.7, diameterKm: 58 },
          { name: 'Peri', lon: 4.3, lat: -9.2, diameterKm: 61 },
          { name: 'Setibos', lon: -13.7, lat: -30.8, diameterKm: 50 },
          { name: 'Skynd', lon: -28.3, lat: -1.8, diameterKm: 72 },
          { name: 'Vuver', lon: -48.4, lat: -4.7, diameterKm: 98 },
          { name: 'Wokolo', lon: 1.8, lat: -30, diameterKm: 208 },
          { name: 'Wunda', lon: -86.4, lat: -7.9, diameterKm: 131 },
          { name: 'Zlyden', lon: -33.8, lat: -23.3, diameterKm: 44 }
        ] },
        /* fine random texture, standing for the many unnamed craters */
        { kind: 'craters', colour: '#5E5C5B', amount: 0.3 }
      ]
    },
    atmosphere: {
      /* NASA's pages read mention no air around Umbriel, so there are no layers. */
      summary: 'No air. Umbriel is a ball of ice and rock with nothing to breathe and nothing to slow a spaceship down.',
      layers: []
    },
    /* The dive comes down over Wokolo (IAU centre 30 S, 1.8 E), the largest named crater. Nothing has landed on Umbriel. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Wokolo, the largest named crater on Umbriel. Nothing has ever landed on Umbriel', lookAt: { lon: 1.8, lat: -30 } },
    /* Where it is on any date, for the map. JPL's mean orbital elements table gives no pole for its orbit, so the pole,
       angleDeg and degPerDay are all worked out from JPL Horizons positions by tools/space/make-moon-orbits.js
       (see the note on the moons of Uranus there). */
    orbit: { epochJd: 2461385.5, angleDeg: 79.68, degPerDay: 86.868701, poleRaDeg: 77.39, poleDecDeg: 15.18 },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/uraniansatfact.html',
      'https://science.nasa.gov/uranus/moons/facts/',
      'https://science.nasa.gov/uranus/moons/',
      'https://science.nasa.gov/uranus/moons/umbriel/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=95_Umbriel'
    ]
  });
})();
