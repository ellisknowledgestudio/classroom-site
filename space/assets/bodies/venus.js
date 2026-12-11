/* Space Explorer body file: Venus. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'venus',
    name: 'Venus',
    type: 'planet',
    parent: null,
    sunDistanceKm: 108200000,
    orbitKm: null,
    solidSurface: true,
    facts: {
      diameter:    { value: 12104, unit: 'km', text: '12,104 km across, only a little smaller than Earth' },
      gravity:     { value: 8.87, unit: 'm/s²', text: '8.87 m/s², about nine tenths of Earth\'s. You would feel almost as heavy as you do at home.' },
      day:         { value: null, unit: null, text: '243 Earth days to spin once, and it spins backwards. From one sunrise to the next takes about 117 Earth days.' },
      year:        { value: null, unit: null, text: '225 Earth days. Venus takes longer to spin once than to go round the Sun.' },
      temperature: { value: 464, unit: '°C', text: 'About 464 °C on average, hot enough to melt lead. It is the hottest planet, hotter even than Mercury.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'From space, a bright ball wrapped in thick yellowish clouds that never part. Underneath, radar shows a dim, rocky land of high mountains, wide plains and thousands of volcanoes, under a sulphur-yellow sky.' },
      missions:    { value: null, unit: null, text: 'Mariner 2 flew past in 1962, the first successful mission to another planet. In 1970 Venera 7 landed and sent 23 minutes of data from the surface. Magellan mapped 98% of the hidden surface by radar between 1990 and 1994.' }
    },
    look: {
      base: '#C79A52', shade: '#4A2E10',
      features: [
        /* The real map of Venus, hidden under the clouds and known from radar. Names, centres and sizes are from
           the IAU Gazetteer of Planetary Nomenclature (longitudes converted from 0-360 east to -180..180).
           diameterKm is the IAU size. Where a highland is long and thin, heightKm (north-south) is an
           estimate for drawing only, as in moon.js: both Terrae lie mostly east-west. */
        /* the three "continents" (terrae) */
        { kind: 'land', colour: '#B18243', amount: 0.3, spots: [
          { name: 'Ishtar Terra', lon: 27.5, lat: 70.4, diameterKm: 5610, heightKm: 2800 },
          { name: 'Aphrodite Terra', lon: 104.8, lat: -5.8, diameterKm: 10000, heightKm: 3000 },
          { name: 'Lada Terra', lon: 20.0, lat: -62.5, diameterKm: 8615, heightKm: 3200 }
        ] },
        /* highland regions (regiones), tesserae and one giant corona */
        { kind: 'land', colour: '#BC8D49', amount: 0.3, spots: [
          { name: 'Eistla Regio', lon: 21.5, lat: 10.5, diameterKm: 8015, heightKm: 1800 },
          { name: 'Ulfrun Regio', lon: -135.0, lat: 27.0, diameterKm: 3954, heightKm: 2000 },
          { name: 'Dione Regio', lon: -32.0, lat: -31.5, diameterKm: 2300 },
          { name: 'Imdr Regio', lon: -148.0, lat: -43.0, diameterKm: 1611 },
          { name: 'Themis Regio', lon: -75.8, lat: -37.4, diameterKm: 1811 },
          { name: 'Phoebe Regio', lon: -77.2, lat: -6.0, diameterKm: 2852 },
          { name: 'Bell Regio', lon: 51.4, lat: 32.8, diameterKm: 1778 },
          { name: 'Artemis Corona', lon: 135.0, lat: -35.0, diameterKm: 2600 }
        ] },
        /* the highest, radar-bright ground */
        { kind: 'land', colour: '#D9B06A', amount: 0.3, spots: [
          { name: 'Ovda Regio', lon: 85.6, lat: -2.8, diameterKm: 5280, heightKm: 2200 },
          { name: 'Thetis Regio', lon: 129.9, lat: -11.4, diameterKm: 2801, heightKm: 1800 },
          { name: 'Atla Regio', lon: -159.9, lat: 9.2, diameterKm: 3200 },
          { name: 'Beta Regio', lon: -77.2, lat: 25.3, diameterKm: 2869 },
          { name: 'Alpha Regio', lon: 0.3, lat: -25.5, diameterKm: 1897 },
          { name: 'Tellus Tessera', lon: 76.8, lat: 42.6, diameterKm: 2329 },
          { name: 'Fortuna Tessera', lon: 45.1, lat: 69.9, diameterKm: 2801, heightKm: 1500 },
          { name: 'Lakshmi Planum', lon: -20.7, lat: 68.6, diameterKm: 2345, heightKm: 1400 }
        ] },
        /* mountains and volcanoes */
        { kind: 'land', colour: '#EDD08E', amount: 0.3, spots: [
          { name: 'Maxwell Montes', lon: 3.3, lat: 65.2, diameterKm: 797 },
          { name: 'Maat Mons', lon: -165.4, lat: 0.5, diameterKm: 395 },
          { name: 'Ozza Mons', lon: -159.0, lat: 4.5, diameterKm: 507 },
          { name: 'Sapas Mons', lon: -171.7, lat: 8.5, diameterKm: 217 },
          { name: 'Sif Mons', lon: -7.6, lat: 22.0, diameterKm: 200 },
          { name: 'Gula Mons', lon: -0.9, lat: 21.9, diameterKm: 276 },
          { name: 'Theia Mons', lon: -79.0, lat: 22.7, diameterKm: 226 },
          { name: 'Rhea Mons', lon: -77.8, lat: 32.4, diameterKm: 217 }
        ] },
        /* named impact craters */
        { kind: 'craters', colour: '#A87A3E', amount: 0.2, spots: [
          { name: 'Mead', lon: 57.2, lat: 12.5, diameterKm: 270 },
          { name: 'Cleopatra', lon: 7.1, lat: 65.8, diameterKm: 105 }
        ] },
        /* the thick cloud that wraps the whole planet */
        { kind: 'clouds', colour: '#FBE9B8', amount: 1 },
        { kind: 'glow', colour: '#F2D98C', amount: 0.3 }
      ]
    },
    atmosphere: {
      summary: 'Mostly carbon dioxide, with thick clouds of sulphuric acid. It traps the Sun\'s heat like a blanket, and at the surface it presses down about 92 times harder than Earth\'s air.',
      /* NASA gives figures for the surface and for about 50 km up, so the layers split there.
         The 100 km top is simply where this dive starts, not a NASA boundary. */
      layers: [
        { name: 'Lower atmosphere', bottomKm: 0, topKm: 50,
          tempBottomC: 464, tempTopC: null, pressureBottomBar: 92, pressureTopBar: null, windKmh: null,
          madeOf: 'Thick, hot carbon dioxide',
          note: 'The air gets hotter and heavier all the way down. At the ground it is hot enough to melt lead and the pressure is like being more than 900 metres under the sea. The wind there is only a few km/h.' },
        { name: 'Clouds and upper air', bottomKm: 50, topKm: 100,
          tempBottomC: null, tempTopC: null, pressureBottomBar: null, pressureTopBar: null, windKmh: 360,
          madeOf: 'Carbon dioxide and clouds of sulphuric acid droplets',
          note: 'Winds of up to 360 km/h carry the cloud tops right round Venus every four Earth days. About 50 km up it is 30 to 70 °C, with air pressure much like the surface of Earth.' }
      ]
    },
    descent: { startKm: 100, endKm: 0, endLabel: 'the surface beside Maxwell Montes, the highest mountain on Venus', lookAt: { lon: 3.3, lat: 65.2 } },
    /* Where it is on any date, for the map. NASA/JPL, Keplerian elements for approximate positions of the planets, Table 1 (1800 to 2050): each figure is [value at J2000, change per century] */
    orbit: { epochJd: 2451545.0,
      aAu: [0.72333566, 0.00000390], e: [0.00677672, -0.00004107], incDeg: [3.39467605, -0.00078890],
      meanLongDeg: [181.97909950, 58517.81538729], periLongDeg: [131.60246718, 0.00268329], nodeLongDeg: [76.67984255, -0.27769418] },
    sources: [
      'https://ssd.jpl.nasa.gov/planets/approx_pos.html',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/ves.html',
      'https://science.nasa.gov/venus/venus-facts/',
      'https://science.nasa.gov/venus/exploration/',
      'https://www.nasa.gov/wp-content/uploads/2009/12/venus_lithograph.pdf',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=15_Venus'
    ]
  });
})();
