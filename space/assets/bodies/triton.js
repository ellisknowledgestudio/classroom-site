/* Space Explorer body file: Triton, the big, icy moon of Neptune that goes round backwards. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'triton',
    name: 'Triton',
    type: 'moon',
    parent: 'neptune',
    sunDistanceKm: null,
    /* NASA Neptunian satellite fact sheet: semi-major axis, 354.76 thousand km */
    orbitKm: 354760,
    solidSurface: true,
    facts: {
      /* The fact sheet gives a radius of 1,353.4 km, so 2,706.8 km across; science.nasa.gov says 2,700 km. */
      diameter:    { value: 2707, unit: 'km', text: 'About 2,707 km across: a little smaller than our Moon, and by far the biggest of Neptune\'s moons.' },
      /* NASA's pages read give no gravity figure for Triton */
      gravity:     { value: null, unit: null, text: 'Weak, because Triton is smaller than our Moon. NASA\'s pages give no figure.' },
      day:         { value: null, unit: null, text: 'It spins once every 5.88 Earth days, the same time it takes to go round Neptune, so it always keeps the same face towards the planet, as our Moon does to Earth.' },
      year:        { value: null, unit: null, text: 'It goes round Neptune once every 5.88 Earth days, and it goes round backwards: the opposite way to Neptune\'s spin. It is the only large moon in the solar system that does this. It travels round the Sun with Neptune about every 165 Earth years.' },
      temperature: { value: -235, unit: '°C', text: 'About -235 °C at the surface. It is so cold that nitrogen, the main gas in the air we breathe, is frozen solid on the ground.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'A bright, icy ball with very few craters. Its crust is frozen nitrogen, and it shines because it bounces back about 70% of the sunlight that reaches it. There are smooth plains made by icy lava, mounds and round pits. Some plains have walls round them, like frozen lakes: Ruach Planitia is about 175 km across. Leviathan Patera, a giant pit about 80 km wide, sits in the middle of a huge icy volcanic plain called Cipango Planum. Voyager 2 also saw geysers shooting dark, icy material more than 8 km up into the sky.' },
      missions:    { value: null, unit: null, text: 'William Lassell discovered Triton on 10 October 1846, just 17 days after Neptune itself was found. It is named after the son of Poseidon, the Greek god of the sea. Only one spacecraft has visited: Voyager 2 flew past in 1989 and found the geysers. Because Triton goes round backwards, scientists think it did not form with Neptune. It was probably an icy world from the Kuiper Belt, like Pluto, that Neptune\'s gravity captured long ago.' }
    },
    look: {
      base: '#D9CFC6', shade: '#3A3438',
      features: [
        /* Names and centres of every feature below are from the IAU Gazetteer of Planetary Nomenclature
           (planetarynames.wr.usgs.gov, its list of all features on Triton: planetographic, east-positive). The gazetteer
           gives a size for only four of Triton's 64 named features (the craters Cay, Unga, Xuuch and Yara), so the
           other sizes come from second published sources, as agreed, each named here. Features with no published
           size on a page read are left off: see "Known gaps" in tools/space/HANDOVER.md. Voyager 2 only saw the side
           of Triton that faces Neptune clearly, so every named feature is on that side. */
        /* Cipango Planum, the great icy volcanic plain. Schenk and others (2021, Remote Sensing 13, 3476; quoted on
           Wikipedia's Leviathan Patera page) give its area as at least 490,000 square km. It is drawn as a circle of
           that area, about 790 km across (our own arithmetic: 2 x the square root of 490,000 / pi). */
        { kind: 'land', colour: '#C9BEB8', amount: 0.3, spots: [
          { name: 'Cipango Planum', lon: 34, lat: 11.5, diameterKm: 790 }
        ] },
        /* the walled plains. Ruach Planitia: 175 to 180 km across (McKinnon and Kirk 2014, and Sulcanese and others
           2023, Icarus 392; on Wikipedia's Ruach Planitia page); 175 is used. Tuonela Planitia: about 400 km long and
           150 km wide (Sulcanese and others 2023; on Wikipedia's Tuonela Planitia page). No page read gives the
           direction its long side runs, and the drawing code can only draw a long spot east-west, so it is drawn
           east-west: the direction is not real. */
        { kind: 'land', colour: '#B9C4C8', amount: 0.4, spots: [
          { name: 'Ruach Planitia', lon: 24, lat: 28, diameterKm: 175 },
          { name: 'Tuonela Planitia', lon: 14.5, lat: 34, diameterKm: 400, heightKm: 150 }
        ] },
        /* the volcanic pits. Leviathan Patera: about 80 km across (Wikipedia's Leviathan Patera page).
           Dilolo Patera: nearly 10 km wide (Wikipedia's Ruach Planitia page). */
        { kind: 'craters', colour: '#8E8A90', amount: 0.4, spots: [
          { name: 'Leviathan Patera', lon: 28.5, lat: 17, diameterKm: 80 },
          { name: 'Dilolo Patera', lon: 24.5, lat: 26, diameterKm: 10 }
        ] },
        /* the four impact craters with an IAU size */
        { kind: 'craters', colour: '#A39A98', amount: 0.3, spots: [
          { name: 'Cay', lon: 54.73, lat: -6.15, diameterKm: 11 },
          { name: 'Unga', lon: 40.03, lat: -1.08, diameterKm: 9 },
          { name: 'Xuuch', lon: 62.45, lat: -6.43, diameterKm: 14 },
          { name: 'Yara', lon: 54.74, lat: -6.14, diameterKm: 11 }
        ] },
        /* fine random texture, standing for the pits and dimples of the rest of the surface */
        { kind: 'craters', colour: '#BDB2AE', amount: 0.15 }
      ]
    },
    atmosphere: {
      /* NASA's pages read give no pressure or height for Triton's thin air, so there are no layers. */
      summary: 'Triton has a very thin atmosphere, made mainly of nitrogen with small amounts of methane. It probably comes from Triton\'s icy volcanoes and geysers, which are driven by the warmth of the far-off Sun as the seasons change. Voyager 2 saw geysers shooting icy material more than 8 km up. The air is far too thin to breathe or to slow a spaceship down.',
      layers: []
    },
    /* The dive comes down over Leviathan Patera (IAU centre 17 N, 28.5 E), the giant volcanic pit in Cipango Planum.
       Nothing has landed on Triton. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Leviathan Patera, a giant icy volcanic pit on Triton. Nothing has ever landed on Triton', lookAt: { lon: 28.5, lat: 17 } },
    /* Where it is on any date, for the map. Triton goes round backwards. JPL's mean orbital elements table gives no
       pole for its orbit, so the pole, angleDeg and degPerDay are all worked out from JPL Horizons positions by
       tools/space/make-moon-orbits.js (see the note on Triton there). */
    orbit: { epochJd: 2461385.5, angleDeg: 242.95, degPerDay: 61.257368, poleRaDeg: 125.09, poleDecDeg: -21 },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptuniansatfact.html',
      'https://science.nasa.gov/neptune/moons/triton/',
      'https://science.nasa.gov/neptune/neptune-facts/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=122_Triton',
      'https://en.wikipedia.org/wiki/Ruach_Planitia',
      'https://en.wikipedia.org/wiki/Tuonela_Planitia',
      'https://en.wikipedia.org/wiki/Leviathan_Patera'
    ]
  });
})();
