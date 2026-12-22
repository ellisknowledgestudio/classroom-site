/* Space Explorer body file: Dione, the moon of Saturn with bright ice cliffs. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'dione',
    name: 'Dione',
    type: 'moon',
    parent: 'saturn',
    sunDistanceKm: null,
    /* NASA Saturnian satellite fact sheet: semi-major axis, 377.40 thousand km */
    orbitKm: 377400,
    solidSurface: true,
    facts: {
      /* science.nasa.gov: "349 miles (562 km) in mean radius", so 1,124 km across. The fact sheet gives radii of 563 x 561 x 560 km. */
      diameter:    { value: 1124, unit: 'km', text: 'About 1,124 km across: about a third as wide as our Moon.' },
      /* NASA's pages read give no gravity figure for Dione */
      gravity:     { value: null, unit: null, text: 'Weak, because Dione is much smaller than our Moon. NASA\'s pages give no figure.' },
      day:         { value: null, unit: null, text: 'It spins once every 2.7 Earth days, the same time it takes to go round Saturn, so it always keeps the same face towards the planet, as our Moon does to Earth.' },
      year:        { value: null, unit: null, text: 'It goes round Saturn once every 2.7 Earth days, 377,400 km from the planet: about as far as our Moon is from Earth. For every trip Dione makes, Enceladus makes exactly two. It travels round the Sun with Saturn about every 29.4 Earth years.' },
      temperature: { value: -186, unit: '°C', text: 'About -186 °C on average.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'An icy moon with a rocky heart: about a third of it is a dense core, and the rest is ice. It is covered in craters, some as wide as 100 km, and crossed by bright, wispy streaks. Voyager could not tell what they were, but the Cassini spacecraft showed that they are bright cliffs of ice, some of them several hundred metres high, along great cracks called chasmata. Fine ice powder from Saturn\'s E ring is always falling onto Dione.' },
      missions:    { value: null, unit: null, text: 'Giovanni Cassini discovered Dione on 21 March 1684, on the same night as Tethys. It is named after a Titan from Greek myths. The Voyager spacecraft first photographed its wispy streaks, and the Cassini spacecraft flew past from 2005 onwards and found that they are ice cliffs.' }
    },
    look: {
      base: '#CFCFCC', shade: '#2F2F2E',
      features: [
        /* Names, centres and sizes of every feature below are from the IAU Gazetteer of Planetary Nomenclature
           (planetarynames.wr.usgs.gov, its list of all features on Dione). It gives longitude from 0 to 360 WEST;
           here east is positive, from -180 to 180. */
        /* the chasmata: the bright ice cliffs of the "wispy" side, drawn bright. The gazetteer gives each one's centre and length but not the direction it runs, and the drawing
           code can only draw a long spot east-west or north-south, so each is drawn east-west through its real centre with its
           real length: the direction is not real. heightKm (how wide it is drawn, 15 km) is our own estimate. */
        { kind: 'land', colour: '#F4F4F2', amount: 0.5, spots: [
          { name: 'Aurunca Chasmata', lon: 93.3, lat: 11.56, diameterKm: 290, heightKm: 15 },
          { name: 'Drepanum Chasma', lon: 95, lat: -46, diameterKm: 360, heightKm: 15 },
          { name: 'Eurotas Chasmata', lon: 90, lat: 18, diameterKm: 1200, heightKm: 15 },
          { name: 'Larissa Chasma', lon: -69.5, lat: 28.98, diameterKm: 150, heightKm: 15 },
          { name: 'Latium Chasma', lon: -63.93, lat: 20, diameterKm: 360, heightKm: 15 },
          { name: 'Padua Chasmata', lon: 112.83, lat: 17.7, diameterKm: 1025, heightKm: 15 },
          { name: 'Palatine Chasmata', lon: 44, lat: -48, diameterKm: 1100, heightKm: 15 },
          { name: 'Tibur Chasmata', lon: -69.3, lat: 60, diameterKm: 156, heightKm: 15 }
        ] },
        /* troughs (fossae), crater chains (catenae) and the one named ridge (Janiculum Dorsa), drawn in the same way */
        { kind: 'land', colour: '#ABABA8', amount: 0.4, spots: [
          { name: 'Argiletum Fossae', lon: -32.1, lat: 65.18, diameterKm: 224, heightKm: 15 },
          { name: 'Arpi Fossae', lon: -130.8, lat: 47.47, diameterKm: 330, heightKm: 15 },
          { name: 'Aufidus Catena', lon: 63.6, lat: -78, diameterKm: 275, heightKm: 15 },
          { name: 'Carthage Fossae', lon: 23.25, lat: 11.93, diameterKm: 500, heightKm: 15 },
          { name: 'Clusium Fossae', lon: 58.46, lat: 39.27, diameterKm: 260, heightKm: 15 },
          { name: 'Fidena Fossae', lon: -96, lat: 0.66, diameterKm: 550, heightKm: 15 },
          { name: 'Helorus Fossa', lon: -76.48, lat: -31.84, diameterKm: 105, heightKm: 15 },
          { name: 'Himella Fossa', lon: 23.45, lat: -45.6, diameterKm: 147, heightKm: 15 },
          { name: 'Janiculum Dorsa', lon: -144.1, lat: 24.6, diameterKm: 900, heightKm: 15 },
          { name: 'Pactolus Catena', lon: 32.85, lat: 8.79, diameterKm: 180, heightKm: 15 },
          { name: 'Pantagias Catenae', lon: -141.7, lat: -15.3, diameterKm: 200, heightKm: 15 },
          { name: 'Petelia Fossae', lon: -82.43, lat: -8.16, diameterKm: 225, heightKm: 15 }
        ] },
        /* named impact craters */
        { kind: 'craters', colour: '#AFAFAC', amount: 0.3, spots: [
          { name: 'Acestes', lon: 116.63, lat: 50.1, diameterKm: 108 },
          { name: 'Adrastus', lon: -46.57, lat: -61.66, diameterKm: 38.5 },
          { name: 'Aeneas', lon: -46.27, lat: 25.89, diameterKm: 161 },
          { name: 'Alcander', lon: 64.51, lat: -52.89, diameterKm: 120 },
          { name: 'Allecto', lon: 135.44, lat: -7.73, diameterKm: 106 },
          { name: 'Amastrus', lon: 122.97, lat: -9.96, diameterKm: 62.4 },
          { name: 'Amata', lon: 80.19, lat: 5.17, diameterKm: 76 },
          { name: 'Amycus', lon: -88.62, lat: -37.52, diameterKm: 27.3 },
          { name: 'Anchises', lon: -65, lat: -34, diameterKm: 47 },
          { name: 'Andromache', lon: 71.64, lat: 5.85, diameterKm: 439 },
          { name: 'Anna', lon: -89.96, lat: -63.38, diameterKm: 14.2 },
          { name: 'Antenor', lon: -11.54, lat: -7, diameterKm: 81 },
          { name: 'Ascanius', lon: 127.82, lat: 33.43, diameterKm: 98 },
          { name: 'Assaracus', lon: -8.79, lat: 32.65, diameterKm: 60 },
          { name: 'Aulestes', lon: -147.73, lat: 9.9, diameterKm: 50 },
          { name: 'Butes', lon: -46.4, lat: 65.72, diameterKm: 35 },
          { name: 'Caieta', lon: -79.63, lat: -24.71, diameterKm: 50 },
          { name: 'Camilla', lon: -60.61, lat: -4.36, diameterKm: 31.9 },
          { name: 'Cassandra', lon: 113.78, lat: -39.84, diameterKm: 13 },
          { name: 'Catillus', lon: 84.7, lat: -2.38, diameterKm: 42.2 },
          { name: 'Coras', lon: 91.55, lat: 0.39, diameterKm: 43 },
          { name: 'Cretheus', lon: -88.53, lat: -43.35, diameterKm: 29 },
          { name: 'Creusa', lon: -76.32, lat: 49.19, diameterKm: 36.2 },
          { name: 'Daucus', lon: 58.86, lat: -15.38, diameterKm: 80 },
          { name: 'Dercennus', lon: 80.07, lat: 29.75, diameterKm: 86.2 },
          { name: 'Dido', lon: -18.82, lat: -23.97, diameterKm: 122 },
          { name: 'Entellus', lon: 149.46, lat: -10.93, diameterKm: 63 },
          { name: 'Erulus', lon: -104.76, lat: -35, diameterKm: 120 },
          { name: 'Eumelus', lon: -65.96, lat: -0.1, diameterKm: 35.1 },
          { name: 'Euryalus', lon: 0, lat: -74.36, diameterKm: 35 },
          { name: 'Evander', lon: -145, lat: -57, diameterKm: 350 },
          { name: 'Fadus', lon: 134.82, lat: -35.94, diameterKm: 47 },
          { name: 'Galaesus', lon: 63.75, lat: 46.77, diameterKm: 79 },
          { name: 'Haemon', lon: 83.69, lat: 84.33, diameterKm: 65.22 },
          { name: 'Halys', lon: -53.72, lat: -59.17, diameterKm: 35.2 },
          { name: 'Hector', lon: -69.27, lat: 42.16, diameterKm: 39 },
          { name: 'Herbesus', lon: -156.11, lat: 34.68, diameterKm: 58.4 },
          { name: 'Iasus', lon: 114.08, lat: -22.13, diameterKm: 54 },
          { name: 'Ilia', lon: 13.73, lat: -0.5, diameterKm: 52.4 },
          { name: 'Italus', lon: -76.41, lat: -18.47, diameterKm: 35.7 },
          { name: 'Lagus', lon: -102.95, lat: -13.56, diameterKm: 77 },
          { name: 'Lamyrus', lon: 104.39, lat: 53.67, diameterKm: 61 },
          { name: 'Larides', lon: 48.58, lat: 7.17, diameterKm: 29 },
          { name: 'Latagus', lon: -26.46, lat: 14.65, diameterKm: 41 },
          { name: 'Latinus', lon: 159, lat: 52.19, diameterKm: 130 },
          { name: 'Lausus', lon: -22.76, lat: 34.81, diameterKm: 23.5 },
          { name: 'Liger', lon: -126.63, lat: 24, diameterKm: 53 },
          { name: 'Lucagus', lon: -131.25, lat: 22.15, diameterKm: 45.7 },
          { name: 'Magus', lon: -24.35, lat: 18.44, diameterKm: 45.8 },
          { name: 'Massicus', lon: -55.39, lat: -35, diameterKm: 39 },
          { name: 'Metiscus', lon: -93.29, lat: 6, diameterKm: 43.8 },
          { name: 'Mezentius', lon: 177, lat: 19.16, diameterKm: 51 },
          { name: 'Murranus', lon: -90.73, lat: 12.82, diameterKm: 56.8 },
          { name: 'Nisus', lon: 25, lat: -68.18, diameterKm: 35 },
          { name: 'Oebalus', lon: 8.4, lat: 44.47, diameterKm: 35.7 },
          { name: 'Pagasus', lon: 119, lat: -3, diameterKm: 67 },
          { name: 'Palinurus', lon: -63, lat: -3.3, diameterKm: 11.9 },
          { name: 'Phaleris', lon: -166.58, lat: -77.4, diameterKm: 44 },
          { name: 'Phorbas', lon: -131.29, lat: 81.2, diameterKm: 69.3 },
          { name: 'Prytanis', lon: 72.6, lat: -46.25, diameterKm: 96 },
          { name: 'Remus', lon: -31.9, lat: -13.58, diameterKm: 62 },
          { name: 'Ripheus', lon: -36.8, lat: -56.47, diameterKm: 34 },
          { name: 'Romulus', lon: -26.85, lat: -8.15, diameterKm: 90.7 },
          { name: 'Sabinus', lon: 173.34, lat: -43.65, diameterKm: 88 },
          { name: 'Sagaris', lon: -104.2, lat: 4.93, diameterKm: 53 },
          { name: 'Salius', lon: 178.27, lat: 65.09, diameterKm: 44 },
          { name: 'Silvius', lon: 27.74, lat: -32.7, diameterKm: 74 },
          { name: 'Sulmo', lon: 26.5, lat: 55.92, diameterKm: 56 },
          { name: 'Telon', lon: -97.2, lat: -16.2, diameterKm: 39.7 },
          { name: 'Tereus', lon: 115, lat: -2.6, diameterKm: 45 },
          { name: 'Thymber', lon: 50.85, lat: 14, diameterKm: 27.29 },
          { name: 'Tiburtus', lon: 170.27, lat: 29.11, diameterKm: 59 },
          { name: 'Turnus', lon: 14.69, lat: 15.59, diameterKm: 101 },
          { name: 'Tyrrhus', lon: 72.1, lat: 24.7, diameterKm: 49.1 },
          { name: 'Volcens', lon: 91.49, lat: -13.84, diameterKm: 74 }
        ] }
      ]
    },
    atmosphere: {
      /* NASA's pages read mention no air around Dione, so there are no layers. */
      summary: 'No air. Dione is a ball of ice and rock with nothing to breathe and nothing to slow a spaceship down.',
      layers: []
    },
    /* The dive comes down over Padua Chasmata (IAU centre 17.7, 247.17 W = 112.83). Nothing has landed on Dione. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Padua Chasmata, some of the bright ice cliffs of Dione. Nothing has ever landed on Dione', lookAt: { lon: 112.83, lat: 17.7 } },
    /* Where it is on any date, for the map. The pole of the orbit is JPL's (mean orbital elements table); angleDeg and degPerDay are fitted to JPL Horizons positions by
       tools/space/make-moon-orbits.js. */
    orbit: { epochJd: 2461385.5, angleDeg: 306.48, degPerDay: 131.534974, poleRaDeg: 40.6, poleDecDeg: 83.5 },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturniansatfact.html',
      'https://science.nasa.gov/saturn/moons/dione/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=29_Dione'
    ]
  });
})();
