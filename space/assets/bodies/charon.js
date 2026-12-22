/* Space Explorer body file: Charon, Pluto's giant moon. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'charon',
    name: 'Charon',
    type: 'moon',
    parent: 'pluto',
    sunDistanceKm: null,
    /* NASA Pluto fact sheet, Charon: mean distance from Pluto 19,596 km (science.nasa.gov says 19,640 km) */
    orbitKm: 19596,
    solidSurface: true,
    facts: {
      /* The fact sheet gives a radius of 606 km, so 1,212 km across; science.nasa.gov says 1,214 km. */
      diameter:    { value: 1212, unit: 'km', text: 'About 1,212 km across: half as wide as Pluto. No other known moon is so big compared with the world it goes round, so the pair are sometimes called a double dwarf planet.' },
      gravity:     { value: 0.29, unit: 'm/s²', text: '0.29 m/s², about 3% of Earth\'s pull. A gentle jump would carry you a very long way up.' },
      day:         { value: null, unit: null, text: 'It spins once every 6.4 Earth days (6.3872), exactly the time it takes to go round Pluto. Pluto spins at the same rate too, so the two worlds always keep the same faces turned towards each other. From one side of Pluto, Charon hangs in the same place in the sky and never rises or sets.' },
      year:        { value: null, unit: null, text: 'It goes round Pluto once every 6.4 Earth days, only 19,596 km away. It travels round the Sun with Pluto once every 248 Earth years.' },
      /* NASA's pages read give no temperature for Charon */
      temperature: { value: null, unit: null, text: 'Bitterly cold. NASA\'s pages give no figure for Charon itself, but it shares Pluto\'s far-off corner of the solar system, where Pluto averages about -232 °C.' },
      moons:       { value: 0, unit: null, text: '0. Charon is one of Pluto\'s 5 moons, with little Nix, Hydra, Kerberos and Styx.' },
      looksLike:   { value: null, unit: null, text: 'A grey, cratered ball with a dark reddish cap over its north pole, which is the first thing you notice. That cap is called Neverland Regio. Charon is much less colourful than Pluto. Its biggest named crater, Dorothy, is 261 km across and is named after the girl in The Wizard of Oz. Long canyons called chasmata are named after ships from stories, such as Argo Chasma, and mountains are named after writers and film-makers: Kubrick Mons, Butler Mons and Clarke Montes.' },
      missions:    { value: null, unit: null, text: 'James Christy and Robert Harrington discovered Charon in June 1978 at the U.S. Naval Observatory in Flagstaff, Arizona. They were not even looking for moons. It is named after the ferryman of the dead in Greek myths, and Christy liked the name because it began like his wife\'s name, Charlene. NASA\'s New Horizons spacecraft flew past Pluto and Charon on 14 July 2015 and took the pictures that this map is drawn from.' }
    },
    look: {
      base: '#948F8B', shade: '#262422',
      features: [
        /* The real map of Charon. Names, centres and sizes of every feature below are from the IAU Gazetteer of
           Planetary Nomenclature (planetarynames.wr.usgs.gov, its list of all 15 features on Charon: planetocentric,
           east-positive, 0 to 360, turned here into -180..180). All 15 are drawn. New Horizons saw the side of
           Charon that faces Pluto closely, so the named features are on that side and in the north. */
        /* Neverland Regio at the north pole: NASA describes a "reddish north (top) polar region", and Wikipedia's
           Geography of Charon page says Neverland Regio is the official name of the dark patch once nicknamed
           Mordor Macula. Its red-brown colour here is a drawing choice. */
        { kind: 'land', colour: '#6B463C', amount: 0.5, spots: [
          { name: 'Neverland Regio', lon: 60, lat: 85, diameterKm: 465 }
        ] },
        /* the seven named craters */
        { kind: 'craters', colour: '#6F6B68', amount: 0.4, spots: [
          { name: 'Cora', lon: -8.28, lat: 17.09, diameterKm: 9 },
          { name: 'Dorothy', lon: 40.58, lat: 58.53, diameterKm: 261 },
          { name: 'Nasreddin', lon: -51.4, lat: 25.5, diameterKm: 29.7 },
          { name: 'Nemo', lon: -45.9, lat: -15.7, diameterKm: 44 },
          { name: 'Pirx', lon: -103.7, lat: 55.2, diameterKm: 90 },
          { name: 'Revati', lon: 35.4, lat: 20.7, diameterKm: 40 },
          { name: 'Sadko', lon: -28.8, lat: -16.1, diameterKm: 28 }
        ] },
        /* the mountains, each drawn round and as wide as its IAU size */
        { kind: 'land', colour: '#B5B0AB', amount: 0.3, spots: [
          { name: 'Butler Mons', lon: 38.74, lat: -9.48, diameterKm: 90.6 },
          { name: 'Clarke Montes', lon: 7.05, lat: -5.12, diameterKm: 74.6 },
          { name: 'Kubrick Mons', lon: 30.8, lat: 3.6, diameterKm: 40 }
        ] },
        /* the canyons (chasmata) and a ridge (dorsum). The gazetteer gives each one's centre and length but not the
           direction it runs, and the drawing code can only draw a long spot east-west, so each is drawn east-west
           through its real centre with its real length, 30 km wide (our own estimate): the directions are not real. */
        { kind: 'craters', colour: '#4F4B49', amount: 0.4, spots: [
          { name: 'Argo Chasma', lon: 80.4, lat: 27.8, diameterKm: 355, heightKm: 30 },
          { name: 'Caleuche Chasma', lon: -118.2, lat: 72.5, diameterKm: 400, heightKm: 30 },
          { name: 'Mandjet Chasma', lon: -65.6, lat: 4.8, diameterKm: 385, heightKm: 30 },
          { name: 'McCaffrey Dorsum', lon: -65.11, lat: 74.28, diameterKm: 420, heightKm: 30, colour: '#AAA5A0' }
        ] },
        /* countless small unnamed craters: scattered at random as texture */
        { kind: 'craters', colour: '#7C7774', amount: 0.5 }
      ]
    },
    atmosphere: {
      /* NASA's pages read list no atmosphere for Charon, so there are no layers. */
      summary: 'None to speak of. NASA\'s fact pages list no atmosphere for Charon, and its gravity is very weak. There is no wind, no weather and nothing to breathe, and the sky is black even in the daytime. Pluto hangs huge in that sky, always in the same place.',
      layers: []
    },
    /* Nothing has landed on Charon. The dive comes down over Kubrick Mons (IAU centre 3.6 N, 30.8 E), a mountain
       named after the film director Stanley Kubrick. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Kubrick Mons, a mountain on Charon named after the film director Stanley Kubrick. Nothing has ever landed on Charon', lookAt: { lon: 30.8, lat: 3.6 } },
    /* Where it is on any date, for the map. JPL's mean orbital elements table gives no pole for Charon's orbit (its
       elements are measured against Pluto's equator), so the pole, angleDeg and degPerDay are all worked out from JPL
       Horizons positions by tools/space/make-moon-orbits.js (see the note on Charon there). The pole matches Pluto's
       own pole of rotation on NASA's fact sheet (R.A. 132.99, Dec. -6.16). */
    orbit: { epochJd: 2461385.5, angleDeg: 196.72, degPerDay: 56.362536, poleRaDeg: 133.01, poleDecDeg: -6.24 },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/plutofact.html',
      'https://science.nasa.gov/dwarf-planets/pluto/moons/charon',
      'https://science.nasa.gov/dwarf-planets/pluto/moons',
      'https://science.nasa.gov/resource/charons-first-official-feature-names/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=150_Charon',
      'https://en.wikipedia.org/wiki/Geography_of_Charon'
    ]
  });
})();
