/* Space Explorer body file: Mars. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'mars',
    name: 'Mars',
    type: 'planet',
    parent: null,
    sunDistanceKm: 228000000,
    orbitKm: null,
    solidSurface: true,
    facts: {
      diameter:    { value: 6792, unit: 'km', text: '6,792 km across, about half as wide as Earth.' },
      gravity:     { value: 3.73, unit: 'm/s²', text: '3.73 m/s², a little more than a third of Earth\'s. A jump that lifts you 50 cm on Earth would lift you well over a metre on Mars.' },
      day:         { value: null, unit: null, text: 'It spins once every 24 hours 37 minutes. A full day on Mars, from one sunrise to the next, is called a "sol" and lasts 24 hours 40 minutes, only a little longer than a day on Earth.' },
      year:        { value: null, unit: null, text: '687 Earth days, nearly twice as long as a year on Earth' },
      temperature: { value: -65, unit: '°C', text: 'About -65 °C on average, colder than a deep freeze. It can reach 20 °C on a summer afternoon near the equator, and drop to about -153 °C at the poles. The thin air cannot hold on to the Sun\'s warmth.' },
      moons:       { value: 2, unit: null, text: '2: Phobos and Deimos, both small and lumpy. They were discovered in 1877.' },
      looksLike:   { value: null, unit: null, text: 'The Red Planet: a cold, dry desert of rusty rock and dust under a hazy, reddish sky. The red comes from iron in the ground that has rusted. Mars has white ice caps at both poles, a volcano called Olympus Mons that is about 40 km tall (far higher than any mountain on Earth), and a canyon, Valles Marineris, about 3,870 km long and 9 km deep. Dust storms sometimes cover much of the planet.' },
      missions:    { value: null, unit: null, text: 'More spacecraft have explored Mars than any other planet. Mariner 4 flew past in 1965 and sent back 22 photos. Viking 1 and 2 landed in 1976. Mars Pathfinder landed in 1997 with a small rover called Sojourner. The rovers Spirit and Opportunity found signs of ancient water in 2004, and Curiosity landed in Gale Crater in 2012. Perseverance landed in Jezero Crater on 18 February 2021, carrying a little helicopter called Ingenuity, which made 72 flights.' }
    },
    look: {
      base: '#C8713F', shade: '#3A1A0E',
      features: [
        /* The real map of Mars. Names, centres and sizes are from the IAU Gazetteer of Planetary Nomenclature,
           as reproduced in the lists named in sources. Longitudes are converted to -180..180, east positive.
           (The list of terrae prints its longitudes with an E, but they are west longitudes like the crater
           lists: read as west, each terra sits beside its real neighbours, for example Xanthe Terra next to
           Chryse Planitia. They are converted here as west.)
           diameterKm is the IAU size. Where heightKm (north-south) is given it is an estimate for drawing
           only, as in moon.js, for regions that are much longer east-west than they are tall; the exception
           is Valles Marineris, whose length and width are both NASA figures. */
        /* middle-toned cratered highlands and northern plains */
        { kind: 'land', colour: '#A95B34', amount: 0.3, spots: [
          { name: 'Noachis Terra', lon: 10.0, lat: -45.0, diameterKm: 4800, heightKm: 2400 },
          { name: 'Terra Sabaea', lon: 42.0, lat: 2.0, diameterKm: 4700, heightKm: 1800 },
          { name: 'Aonia Terra', lon: -100.0, lat: -62.0, diameterKm: 3372, heightKm: 1800 },
          { name: 'Promethei Terra', lon: 100.0, lat: -58.0, diameterKm: 3300, heightKm: 1600 },
          { name: 'Utopia Planitia', lon: 118.0, lat: 47.0, diameterKm: 3600, heightKm: 2400 },
          { name: 'Xanthe Terra', lon: -48.0, lat: 3.0, diameterKm: 2465, heightKm: 1400 },
          { name: 'Hesperia Planum', lon: 110.0, lat: -22.27, diameterKm: 1700 },
          { name: 'Daedalia Planum', lon: -128.0, lat: -21.78, diameterKm: 1800 },
          { name: 'Lunae Planum', lon: -66.0, lat: 10.38, diameterKm: 1800 },
          { name: 'Malea Planum', lon: 65.0, lat: -64.75, diameterKm: 900 }
        ] },
        /* the dark markings you can see through a telescope: bare, dusky rock swept clear of bright dust */
        { kind: 'land', colour: '#7B4129', amount: 0.3, spots: [
          { name: 'Terra Cimmeria', lon: 145.0, lat: -35.0, diameterKm: 5400, heightKm: 2200 },
          { name: 'Terra Sirenum', lon: -150.0, lat: -40.0, diameterKm: 3900, heightKm: 1800 },
          { name: 'Acidalia Planitia', lon: -21.0, lat: 50.0, diameterKm: 3400, heightKm: 2200 },
          { name: 'Tyrrhena Terra', lon: 90.0, lat: -15.0, diameterKm: 2300 },
          { name: 'Margaritifer Terra', lon: -25.0, lat: -5.0, diameterKm: 2049 },
          { name: 'Solis Planum', lon: -86.5, lat: -25.25, diameterKm: 1700 },
          { name: 'Syrtis Major Planum', lon: 69.5, lat: 8.41, diameterKm: 1350, colour: '#653320' },
          { name: 'Meridiani Planum', lon: -2.5, lat: 0.2, diameterKm: 1100, colour: '#653320' }
        ] },
        /* bright plains and uplands coated in pale orange dust */
        { kind: 'land', colour: '#DB905A', amount: 0.3, spots: [
          { name: 'Arabia Terra', lon: 5.0, lat: 23.0, diameterKm: 6000, heightKm: 2600 },
          { name: 'Elysium Planitia', lon: 155.0, lat: 3.0, diameterKm: 3000, heightKm: 1500 },
          { name: 'Amazonis Planitia', lon: -163.0, lat: 26.0, diameterKm: 2800 },
          { name: 'Tempe Terra', lon: -71.0, lat: 40.0, diameterKm: 2753, heightKm: 1500 },
          { name: 'Arcadia Planitia', lon: -176.0, lat: 47.0, diameterKm: 1900 },
          { name: 'Chryse Planitia', lon: -40.0, lat: 29.0, diameterKm: 1500 },
          { name: 'Isidis Planitia', lon: 88.0, lat: 14.0, diameterKm: 1200 },
          { name: 'Syria Planum', lon: -103.9, lat: -13.06, diameterKm: 740 }
        ] },
        /* two giant impact basins, their floors often pale with dust, frost and haze */
        { kind: 'land', colour: '#E6B383', amount: 0.3, spots: [
          { name: 'Hellas Planitia', lon: 70.5, lat: -42.5, diameterKm: 2300 },
          { name: 'Argyre Planitia', lon: -43.0, lat: -50.0, diameterKm: 900 }
        ] },
        /* Valles Marineris, the great canyon: NASA gives about 3,870 km long and about 600 km wide */
        { kind: 'land', colour: '#5A2C1C', amount: 0.3, spots: [
          { name: 'Valles Marineris', lon: -59.2, lat: -13.9, diameterKm: 3870, heightKm: 600 }
        ] },
        /* the giant volcanoes of Tharsis and Elysium */
        { kind: 'land', colour: '#9A4F30', amount: 0.3, spots: [
          { name: 'Olympus Mons', lon: -133.8, lat: 18.65, diameterKm: 648 },
          { name: 'Alba Mons', lon: -110.7, lat: 41.1, diameterKm: 548 },
          { name: 'Arsia Mons', lon: -120.09, lat: -8.4, diameterKm: 475 },
          { name: 'Ascraeus Mons', lon: -104.08, lat: 11.92, diameterKm: 460 },
          { name: 'Elysium Mons', lon: 147.21, lat: 25.02, diameterKm: 410 },
          { name: 'Pavonis Mons', lon: -112.96, lat: 1.48, diameterKm: 375 },
          { name: 'Apollinaris Mons', lon: 174.8, lat: -9.2, diameterKm: 275 },
          { name: 'Hecates Tholus', lon: 150.24, lat: 32.42, diameterKm: 183 }
        ] },
        /* the polar ice caps */
        { kind: 'land', colour: '#F4F0EA', amount: 0.3, spots: [
          { name: 'Planum Boreum', lon: 15.0, lat: 87.98, diameterKm: 1100 },
          { name: 'Planum Australe', lon: 160.0, lat: -83.93, diameterKm: 1450 }
        ] },
        /* large named craters at their real positions and sizes */
        { kind: 'craters', colour: '#8E4A2D', amount: 0.5, spots: [
          { name: 'Schiaparelli', lon: 16.7, lat: -2.7, diameterKm: 471 },
          { name: 'Huygens', lon: 55.4, lat: -14.3, diameterKm: 470 },
          { name: 'Greeley', lon: -3.9, lat: -36.8, diameterKm: 457.45 },
          { name: 'Cassini', lon: 31.8, lat: 23.8, diameterKm: 412 },
          { name: 'Antoniadi', lon: 60.8, lat: 21.5, diameterKm: 394 },
          { name: 'Tikhonravov', lon: 35.8, lat: 13.5, diameterKm: 386 },
          { name: 'Herschel', lon: 129.7, lat: -14.9, diameterKm: 304.5 },
          { name: 'Newton', lon: -158.1, lat: -40.8, diameterKm: 298 },
          { name: 'Copernicus', lon: -169.2, lat: -49.2, diameterKm: 294 },
          { name: 'Schroeter', lon: 55.6, lat: -1.9, diameterKm: 292 },
          { name: 'Lyot', lon: 29.3, lat: 50.8, diameterKm: 236 },
          { name: 'Kepler', lon: 140.9, lat: -47.1, diameterKm: 233 },
          { name: 'Galle', lon: -30.9, lat: -51.2, diameterKm: 230 },
          { name: 'Lowell', lon: -81.4, lat: -52.3, diameterKm: 203 },
          { name: 'Dawes', lon: 38.0, lat: -9.3, diameterKm: 191 },
          { name: 'Gusev', lon: 175.4, lat: -14.7, diameterKm: 166 },
          { name: 'Gale', lon: 137.7, lat: -5.5, diameterKm: 155.3 },
          { name: 'Holden', lon: -34.0, lat: -26.0, diameterKm: 153.8 },
          { name: 'Mie', lon: 139.6, lat: 48.5, diameterKm: 104 },
          { name: 'Jezero', lon: 77.62, lat: 18.41, diameterKm: 49, colour: '#6B3521' }
        ] },
        /* countless small unnamed craters: scattered at random as texture */
        { kind: 'craters', colour: '#A2562F', amount: 0.5 },
        /* a thin, dusty haze round the edge */
        { kind: 'glow', colour: '#E8A878', amount: 0.12 }
      ]
    },
    atmosphere: {
      summary: 'Very thin, and mostly carbon dioxide (95%), with a little nitrogen and argon. At the ground the air presses down with only about 6 millibars, less than a hundredth of the pressure on Earth, so you could not breathe it and would need a spacesuit. Fine red dust hangs in it and turns the sky a hazy pinkish-red.',
      /* Temperature and pressure by height are NASA Glenn's Mars atmosphere model, which has two zones split at 7 km:
         below 7,000 m  T = -31 - 0.000998 h,  above  T = -23.4 - 0.00222 h  (deg C, h in metres);
         p = 0.699 exp(-0.00009 h) kPa in both. The page gives no upper limit for the model, and carried up to
         100 km it gives values too cold to trust, so the top of the upper layer is null.
         The 100 km top is simply where this dive starts, not a NASA boundary.
         (The model's ground pressure, 6.99 mb, is a little above the fact sheet's average of 6.36 mb.)
         Winds are NASA's Viking lander figures: 2-7 m/s in summer, 17-30 m/s in a dust storm. */
      layers: [
        { name: 'Lower atmosphere', bottomKm: 0, topKm: 7,
          tempBottomC: -31, tempTopC: -38, pressureBottomBar: 0.00699, pressureTopBar: 0.00372, windKmh: null,
          madeOf: 'Thin carbon dioxide and floating red dust',
          note: 'Red dust floats in the air here. The wind is usually gentle, about 7 to 25 km/h in summer, but in a dust storm it can blow at about 60 to 110 km/h.' },
        { name: 'Upper atmosphere', bottomKm: 7, topKm: 100,
          tempBottomC: -39, tempTopC: null, pressureBottomBar: 0.00372, pressureTopBar: null, windKmh: null,
          madeOf: 'Even thinner carbon dioxide, with a little nitrogen and argon',
          note: 'The air gets colder and thinner the higher you go. In big storms, dust is lifted high into this layer and can take months to settle.' }
      ]
    },
    /* Jezero crater centre from the IAU list (18.41 N, 282.38 W = 77.62 E). NASA's landing press kit puts
       Perseverance's landing site in Jezero at "about 18 degrees north latitude, 77 degrees longitude". */
    descent: { startKm: 100, endKm: 0, endLabel: 'Jezero Crater, where the Perseverance rover landed in 2021', lookAt: { lon: 77.62, lat: 18.41 } },
    /* Where it is on any date, for the map. NASA/JPL, Keplerian elements for approximate positions of the planets, Table 1 (1800 to 2050): each figure is [value at J2000, change per century] */
    orbit: { epochJd: 2451545.0,
      aAu: [1.52371034, 0.00001847], e: [0.09339410, 0.00007882], incDeg: [1.84969142, -0.00813131],
      meanLongDeg: [-4.55343205, 19140.30268499], periLongDeg: [-23.94362959, 0.44441088], nodeLongDeg: [49.55953891, -0.29257343] },
    sources: [
      'https://ssd.jpl.nasa.gov/planets/approx_pos.html',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/',
      'https://science.nasa.gov/mars/facts/',
      'https://spaceplace.nasa.gov/all-about-mars/en/',
      'https://www.nasa.gov/wp-content/uploads/2009/12/mars_lithograph.pdf',
      'https://www.grc.nasa.gov/www/k-12/airplane/atmosmrm.html',
      'https://www.jpl.nasa.gov/news/press_kits/mars_2020/landing/quick_facts/',
      'https://www.jpl.nasa.gov/news/press_kits/mars_2020/landing/mission/landing_site/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=20_Mars',
      'https://en.wikipedia.org/wiki/List_of_plains_on_Mars',
      'https://en.wikipedia.org/wiki/List_of_terrae_on_Mars',
      'https://en.wikipedia.org/wiki/List_of_mountains_on_Mars',
      'https://en.wikipedia.org/wiki/List_of_craters_on_Mars',
      'https://en.wikipedia.org/wiki/Valles_Marineris'
    ]
  });
})();
