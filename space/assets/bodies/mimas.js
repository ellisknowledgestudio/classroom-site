/* Space Explorer body file: Mimas, the small moon of Saturn with one giant crater. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'mimas',
    name: 'Mimas',
    type: 'moon',
    parent: 'saturn',
    sunDistanceKm: null,
    /* NASA Saturnian satellite fact sheet: semi-major axis, 185.52 thousand km */
    orbitKm: 185520,
    solidSurface: true,
    facts: {
      /* science.nasa.gov: "a mean diameter of about 245 miles (394 kilometers)". The fact sheet gives radii of 208 x 197 x 191 km. */
      diameter:    { value: 394, unit: 'km', text: 'About 394 km across: the smallest and innermost of Saturn\'s round moons.' },
      /* NASA's pages read give no gravity figure for Mimas */
      gravity:     { value: null, unit: null, text: 'Very weak, because Mimas is so small. NASA\'s pages give no figure.' },
      day:         { value: null, unit: null, text: 'It spins once every 22 hours and 36 minutes, the same time it takes to go round Saturn, so it always keeps the same face towards the planet, as our Moon does to Earth.' },
      year:        { value: null, unit: null, text: 'It goes round Saturn once every 22 hours and 36 minutes, at just over 186,000 km from the planet. It travels round the Sun with Saturn about every 29.4 Earth years.' },
      temperature: { value: null, unit: null, text: 'Extremely cold. NASA\'s pages give no figure for Mimas.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'A small ball of ice, with one of the most heavily cratered surfaces in the solar system. One crater dwarfs the rest: Herschel, about 130 km across, a third as wide as Mimas itself. Its walls are about 5 km high and the peak in its middle rises 6 km. The crash that made it nearly broke Mimas apart, and the cracks on the far side of the moon may have been made by the shock. Herschel makes Mimas look like the Death Star from Star Wars. Mimas seems to be made almost entirely of water ice.' },
      missions:    { value: null, unit: null, text: 'William Herschel discovered Mimas on 17 September 1789 with his 40-foot telescope, and its giant crater is named after him. Mimas was a giant in Greek myths. Voyager 1 and 2 took the first close pictures in 1980, and the Cassini spacecraft later flew past several times.' }
    },
    look: {
      base: '#C9C9C6', shade: '#2E2E2D',
      features: [
        /* Names, centres and sizes of every feature below are from the IAU Gazetteer of Planetary Nomenclature
           (planetarynames.wr.usgs.gov, its list of all features on Mimas). It gives longitude from 0 to 360 WEST;
           here east is positive, from -180 to 180. */
        /* the six chasmata (long cracks) and one catena (crater chain). The gazetteer gives each one's centre and length but not the direction it runs, and the drawing
           code can only draw a long spot east-west or north-south, so each is drawn east-west through its real centre with its
           real length: the direction is not real. heightKm (how wide it is drawn, 10 km) is our own estimate. */
        { kind: 'land', colour: '#A3A3A0', amount: 0.4, spots: [
          { name: 'Avalon Chasma', lon: -147, lat: 35, diameterKm: 120, heightKm: 10 },
          { name: 'Camelot Chasma', lon: -23.4, lat: -43, diameterKm: 150, heightKm: 10 },
          { name: 'Oeta Chasma', lon: -122.7, lat: 19, diameterKm: 110, heightKm: 10 },
          { name: 'Ossa Chasma', lon: 56.25, lat: -23.56, diameterKm: 95, heightKm: 10 },
          { name: 'Pangea Chasma', lon: 19.59, lat: -28.12, diameterKm: 150, heightKm: 10 },
          { name: 'Pelion Chasma', lon: 109.92, lat: -25.31, diameterKm: 100, heightKm: 10 },
          { name: 'Tintagil Catena', lon: 125, lat: -58, diameterKm: 130, heightKm: 10 }
        ] },
        /* named impact craters. NASA says Herschel is about 130 km across; the IAU size, 139 km, is what is drawn */
        { kind: 'craters', colour: '#A9A9A6', amount: 0.3, spots: [
          { name: 'Accolon', lon: 175.59, lat: -70.56, diameterKm: 48 },
          { name: 'Arthur', lon: 163.96, lat: -35.4, diameterKm: 64 },
          { name: 'Balin', lon: -82.51, lat: 14.71, diameterKm: 35 },
          { name: 'Ban', lon: -160.75, lat: 43.93, diameterKm: 37 },
          { name: 'Bedivere', lon: -149.42, lat: 9.57, diameterKm: 25 },
          { name: 'Bors', lon: -172.3, lat: 41.82, diameterKm: 34 },
          { name: 'Dagonet', lon: 98.38, lat: 47.84, diameterKm: 28 },
          { name: 'Dynas', lon: -80.71, lat: 2.35, diameterKm: 35 },
          { name: 'Elaine', lon: -107, lat: 46.33, diameterKm: 21 },
          { name: 'Gaheris', lon: 61.81, lat: -44.57, diameterKm: 23 },
          { name: 'Galahad', lon: -145.31, lat: -45.32, diameterKm: 34 },
          { name: 'Gareth', lon: 72.22, lat: -43.06, diameterKm: 23 },
          { name: 'Gawain', lon: 98.92, lat: -58.54, diameterKm: 27 },
          { name: 'Gwynevere', lon: 36.3, lat: -17.6, diameterKm: 42 },
          { name: 'Herschel', lon: -111.76, lat: -1.38, diameterKm: 139 },
          { name: 'Igraine', lon: 128.79, lat: -41.99, diameterKm: 38 },
          { name: 'Iseult', lon: -33.78, lat: -47.24, diameterKm: 21 },
          { name: 'Kay', lon: -120.54, lat: 44.61, diameterKm: 24 },
          { name: 'Lamerok', lon: 70.82, lat: -62.27, diameterKm: 20 },
          { name: 'Launcelot', lon: 31.51, lat: -9.46, diameterKm: 30 },
          { name: 'Lot', lon: 128.4, lat: -31.46, diameterKm: 22 },
          { name: 'Lucas', lon: 139.65, lat: 40.75, diameterKm: 40 },
          { name: 'Marhaus', lon: -0.06, lat: -8.96, diameterKm: 34 },
          { name: 'Mark', lon: 51.68, lat: -26.28, diameterKm: 20.8 },
          { name: 'Melyodas', lon: -77.19, lat: -74.93, diameterKm: 40 },
          { name: 'Merlin', lon: 140.99, lat: -38.43, diameterKm: 37 },
          { name: 'Modred', lon: 140.32, lat: 4.15, diameterKm: 26 },
          { name: 'Morgan', lon: 115.02, lat: 24.21, diameterKm: 43 },
          { name: 'Nero', lon: 52.7, lat: -0.36, diameterKm: 22 },
          { name: 'Palomides', lon: -162, lat: 3.39, diameterKm: 10 },
          { name: 'Pellinore', lon: -135.45, lat: 29.76, diameterKm: 36 },
          { name: 'Percivale', lon: -178.86, lat: -3.01, diameterKm: 20 },
          { name: 'Royns', lon: 12.51, lat: 32.46, diameterKm: 22.1 },
          { name: 'Tristram', lon: -26, lat: -52.32, diameterKm: 20 },
          { name: 'Uther', lon: 109.83, lat: -35.16, diameterKm: 34 }
        ] }
      ]
    },
    atmosphere: {
      /* NASA's pages read mention no air around Mimas, so there are no layers. */
      summary: 'No air. Mimas is a ball of ice with nothing to breathe and nothing to slow a spaceship down.',
      layers: []
    },
    /* The dive comes down over Herschel (IAU centre -1.38, 111.76 W = -111.76). Nothing has landed on Mimas. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Herschel, the giant crater that makes Mimas look like the Death Star. Nothing has ever landed on Mimas', lookAt: { lon: -111.76, lat: -1.38 } },
    /* Where it is on any date, for the map. The pole is JPL's (mean orbital elements table), as are the tilt (1.6 degrees), e and the rates of the swing and of the closest point;
       the rest is fitted to JPL Horizons positions by tools/space/make-moon-orbits.js. Mimas is tugged back and forth by Tethys over about
       70 years, so the fit drifts: it was up to 2.2 degrees out on the dates held back to check it. Refresh it every few years. */
    orbit: { epochJd: 2461385.5, angleDeg: 316.42, degPerDay: 382.998718, poleRaDeg: 40.6, poleDecDeg: 83.5, e: 0.02, periDeg: 201, periDegPerDay: 1.999242, swing: { tiltDeg: 1.6, nodeDeg: 17.8, nodeDegPerDay: -0.999621 } },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturniansatfact.html',
      'https://science.nasa.gov/saturn/moons/mimas/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=70_Mimas'
    ]
  });
})();
