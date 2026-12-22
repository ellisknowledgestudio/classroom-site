/* Space Explorer body file: Tethys, the icy moon of Saturn with a giant crater and a great canyon. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'tethys',
    name: 'Tethys',
    type: 'moon',
    parent: 'saturn',
    sunDistanceKm: null,
    /* NASA Saturnian satellite fact sheet: semi-major axis, 294.66 thousand km */
    orbitKm: 294660,
    solidSurface: true,
    facts: {
      /* science.nasa.gov: "331 miles (533 kilometers) in mean radius", so 1,066 km across. The fact sheet gives radii of 538 x 528 x 526 km. */
      diameter:    { value: 1066, unit: 'km', text: 'About 1,066 km across: less than a third as wide as our Moon.' },
      /* NASA's pages read give no gravity figure for Tethys */
      gravity:     { value: null, unit: null, text: 'Weak, because Tethys is small and made mostly of ice. NASA\'s pages give no figure.' },
      day:         { value: null, unit: null, text: 'It spins once every 45.3 hours, the same time it takes to go round Saturn, so it always keeps the same face towards the planet, as our Moon does to Earth.' },
      year:        { value: null, unit: null, text: 'It goes round Saturn once every 45.3 hours (1.89 Earth days), about 295,000 km from the planet. Two tiny moons, Telesto and Calypso, share its orbit. It travels round the Sun with Saturn about every 29.4 Earth years.' },
      temperature: { value: -187, unit: '°C', text: 'About -187 °C on average.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'A bright, cold, airless ball made almost entirely of water ice: it is lighter than the same amount of water would be. It is heavily scarred with craters. The biggest, Odysseus, is about 400 km across, nearly two-fifths as wide as Tethys itself. It also has a giant canyon, Ithaca Chasma, about 100 km wide and 3 to 5 km deep, which runs most of the way from the north pole to the south pole.' },
      missions:    { value: null, unit: null, text: 'Giovanni Cassini discovered Tethys on 21 March 1684. It is named after a Titan from Greek myths. It was only a dot in telescopes until Voyager 1 and 2 flew past in 1980 and 1981 and found the great crater and the canyon. The Cassini spacecraft later showed it in much more detail.' }
    },
    look: {
      base: '#E4E6E6', shade: '#34383A',
      features: [
        /* Names, centres and sizes of every feature below are from the IAU Gazetteer of Planetary Nomenclature
           (planetarynames.wr.usgs.gov, its list of all features on Tethys). It gives longitude from 0 to 360 WEST;
           here east is positive, from -180 to 180. */
        /* Ithaca Chasma: NASA says it "runs roughly from the Tethyan north pole to its south pole" and is 100 km wide, so it is
           drawn north-south through its IAU centre: 100 km east-west (NASA) and its IAU length, 1,219 km, north-south. Its real
           path curves. Ogygia Chasma has no direction on any page read, so it is drawn east-west with its real length, 15 km
           wide (our own estimate): its direction is not real */
        { kind: 'land', colour: '#B9BFC2', amount: 0.4, spots: [
          { name: 'Ithaca Chasma', lon: -6.1, lat: -14, diameterKm: 100, heightKm: 1219 },
          { name: 'Ogygia Chasma', lon: -95.2, lat: 56, diameterKm: 120, heightKm: 15 }
        ] },
        /* named impact craters. NASA says Odysseus is about 400 km across; the IAU size, 445 km, is what is drawn */
        { kind: 'craters', colour: '#C2C7C9', amount: 0.3, spots: [
          { name: 'Achilles', lon: 35.62, lat: 0.6, diameterKm: 58.6 },
          { name: 'Aietes', lon: -6.23, lat: -41.44, diameterKm: 91 },
          { name: 'Ajax', lon: 78, lat: -28.41, diameterKm: 88 },
          { name: 'Alcinous', lon: 147.39, lat: 30.31, diameterKm: 50 },
          { name: 'Amphinomus', lon: -128.7, lat: -14.87, diameterKm: 13.6 },
          { name: 'Anticleia', lon: -32.37, lat: 51.31, diameterKm: 100.7 },
          { name: 'Antinous', lon: 73.85, lat: -59.89, diameterKm: 138 },
          { name: 'Arete', lon: 61, lat: -4.67, diameterKm: 13 },
          { name: 'Circe', lon: -54.66, lat: -12.6, diameterKm: 79 },
          { name: 'Demodocus', lon: -18.21, lat: -59.37, diameterKm: 125 },
          { name: 'Diomedes', lon: 70.58, lat: 38.12, diameterKm: 48.57 },
          { name: 'Dolius', lon: 149.67, lat: -30.15, diameterKm: 190 },
          { name: 'Elpenor', lon: 96.31, lat: 53.43, diameterKm: 60 },
          { name: 'Euanthes', lon: 121.09, lat: 7.86, diameterKm: 33 },
          { name: 'Eumaeus', lon: -51.12, lat: 23.1, diameterKm: 30 },
          { name: 'Eupithes', lon: -171.21, lat: 18.71, diameterKm: 22.3 },
          { name: 'Eurycleia', lon: 113.5, lat: 52.54, diameterKm: 31 },
          { name: 'Eurylochus', lon: -27.68, lat: -5.07, diameterKm: 44.8 },
          { name: 'Eurymachus', lon: -65, lat: -35.65, diameterKm: 38.4 },
          { name: 'Halius', lon: -4.96, lat: 44.4, diameterKm: 29.5 },
          { name: 'Hermione', lon: -148.69, lat: -38.4, diameterKm: 68.2 },
          { name: 'Icarius', lon: 54.15, lat: -5.89, diameterKm: 54.4 },
          { name: 'Irus', lon: 115.19, lat: -27, diameterKm: 26.5 },
          { name: 'Laertes', lon: -67.46, lat: -46.36, diameterKm: 51.13 },
          { name: 'Leocritus', lon: -118.66, lat: 21.53, diameterKm: 12.5 },
          { name: 'Leucothea', lon: -123.84, lat: -4.26, diameterKm: 13.8 },
          { name: 'Maron', lon: -119.33, lat: 2.52, diameterKm: 11.8 },
          { name: 'Medon', lon: -143.31, lat: 25.5, diameterKm: 18.7 },
          { name: 'Melanthius', lon: 167.39, lat: -58.5, diameterKm: 250 },
          { name: 'Mentor', lon: -44.16, lat: 0.25, diameterKm: 62 },
          { name: 'Naubolos', lon: 54.82, lat: -72.19, diameterKm: 54.5 },
          { name: 'Nausicaa', lon: -5, lat: 84.4, diameterKm: 69 },
          { name: 'Neleus', lon: -25.72, lat: -19.38, diameterKm: 37.6 },
          { name: 'Nestor', lon: -64.81, lat: -54, diameterKm: 38.2 },
          { name: 'Odysseus', lon: -128.89, lat: 32.82, diameterKm: 445 },
          { name: 'Oenops', lon: -93.44, lat: 28.13, diameterKm: 25.7 },
          { name: 'Ormenus', lon: -43.85, lat: -20.39, diameterKm: 39.8 },
          { name: 'Penelope', lon: 110.78, lat: -10.83, diameterKm: 207.5 },
          { name: 'Periboea', lon: -34.86, lat: 8, diameterKm: 51 },
          { name: 'Phemius', lon: 73.78, lat: 11.32, diameterKm: 75.9 },
          { name: 'Philoetius', lon: 175.29, lat: 2.32, diameterKm: 28.3 },
          { name: 'Polycaste', lon: -86.41, lat: 1.38, diameterKm: 23 },
          { name: 'Polyphemus', lon: 77.02, lat: -3.48, diameterKm: 73 },
          { name: 'Poseidon', lon: -101.3, lat: -55.71, diameterKm: 63 },
          { name: 'Rhexenor', lon: -65.22, lat: -75.63, diameterKm: 38 },
          { name: 'Salmoneus', lon: 24.82, lat: -1.77, diameterKm: 93 },
          { name: 'Teiresias', lon: -0.83, lat: 60.39, diameterKm: 14.5 },
          { name: 'Telemachus', lon: 20.62, lat: 54, diameterKm: 92 },
          { name: 'Telemus', lon: 3.11, lat: -34.53, diameterKm: 320 },
          { name: 'Theoclymenus', lon: 154.37, lat: -14.43, diameterKm: 34.3 }
        ] },
        /* Scheria Montes, the mountains in the middle of Odysseus, drawn round, as wide as their IAU size */
        { kind: 'land', colour: '#F2F3F3', amount: 0.4, spots: [
          { name: 'Scheria Montes', lon: -131, lat: 30, diameterKm: 185 }
        ] }
      ]
    },
    atmosphere: {
      /* NASA's pages read mention no air around Tethys, so there are no layers. */
      summary: 'No air. Tethys is a cold, airless ball of ice with nothing to breathe and nothing to slow a spaceship down.',
      layers: []
    },
    /* The dive comes down over Odysseus (IAU centre 32.82, 128.89 W = -128.89). Nothing has landed on Tethys. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Odysseus, the giant crater on Tethys. Nothing has ever landed on Tethys', lookAt: { lon: -128.89, lat: 32.82 } },
    /* Where it is on any date, for the map. The pole is JPL's (mean orbital elements table), as are the tilt (1.1 degrees) and the rate of the swing; the rest is fitted to JPL
       Horizons positions by tools/space/make-moon-orbits.js. */
    orbit: { epochJd: 2461385.5, angleDeg: 319.63, degPerDay: 190.895541, poleRaDeg: 40.6, poleDecDeg: 83.5, swing: { tiltDeg: 1.1, nodeDeg: 73.7, nodeDegPerDay: -0.197837 } },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturniansatfact.html',
      'https://science.nasa.gov/saturn/moons/tethys/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=72_Tethys'
    ]
  });
})();
