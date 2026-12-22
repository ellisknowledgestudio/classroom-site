/* Space Explorer body file: Pluto, the dwarf planet with a heart of ice. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'pluto',
    name: 'Pluto',
    type: 'dwarf-planet',
    parent: null,
    /* NASA Pluto fact sheet: semimajor axis 5,869.656 million km (science.nasa.gov: "on average ... 5.9 billion kilometers") */
    sunDistanceKm: 5870000000,
    orbitKm: null,
    solidSurface: true,
    facts: {
      /* The fact sheet gives a radius of 1,188 km, so 2,376 km across; science.nasa.gov says "about ... 2,377 kilometers". */
      diameter:    { value: 2376, unit: 'km', text: 'About 2,376 km across. Pluto is smaller than our Moon: about two thirds as wide. It is a dwarf planet, which means it is round and goes round the Sun but is too small to count as one of the eight planets.' },
      gravity:     { value: 0.62, unit: 'm/s²', text: '0.62 m/s², only about 6% of Earth\'s pull. You could jump many times higher than you can at home.' },
      day:         { value: null, unit: null, text: 'About 153 hours, which is more than 6 Earth days. Pluto also spins backwards, from east to west, like Venus and Uranus, and its axis is tipped over by 57 degrees, so it lies almost on its side.' },
      year:        { value: null, unit: null, text: '248 Earth years (90,560 Earth days) to go once round the Sun. Its path is a long oval, so its distance from the Sun changes a great deal: from about 4,435 million km at its closest to about 7,304 million km at its farthest. Sunlight takes about 5.5 hours to reach it.' },
      /* science.nasa.gov: "On average, Pluto's temperature is -387°F (-232°C)". The fact sheet gives a surface range of 24 to 38 K (-247 to -233 °C). */
      temperature: { value: -232, unit: '°C', text: 'About -232 °C on average. It is so cold that the gases we breathe on Earth are frozen solid on the ground there.' },
      moons:       { value: 5, unit: null, text: '5: Charon, Nix, Hydra, Kerberos and Styx. Charon is by far the biggest, about half as wide as Pluto itself.' },
      looksLike:   { value: null, unit: null, text: 'A small, reddish-brown and cream world with a huge pale heart on its side. The heart is called Tombaugh Regio. Its left half is Sputnik Planitia, a vast, flat plain of frozen nitrogen with no craters at all. Round the plain stand mountains of water ice 2 to 3 km high, such as Tenzing Montes and Hillary Montes, named after the first people to climb Mount Everest. A long, dark band called Belton Regio lies along the equator. There are also valleys up to 600 km long and craters up to 260 km across. Inside, Pluto probably has a rocky core wrapped in water ice, and some scientists think there could be an ocean deep down.' },
      missions:    { value: null, unit: null, text: 'Clyde Tombaugh discovered Pluto on 18 February 1930 at Lowell Observatory in Arizona. Venetia Burney, an 11-year-old girl from Oxford in England, suggested its name. Pluto was called the ninth planet until 2006, when astronomers classed it as a dwarf planet. NASA\'s New Horizons spacecraft flew past Pluto and its moons on 14 July 2015 and took the pictures that this map is drawn from. The heart is named after Clyde Tombaugh, and a crater is named after Venetia Burney.' }
    },
    look: {
      base: '#B99A7E', shade: '#2A2018',
      features: [
        /* The real map of Pluto. Names, centres and sizes of every feature below are from the IAU Gazetteer of Planetary
           Nomenclature (planetarynames.wr.usgs.gov, its list of all 73 features on Pluto: planetocentric, east-positive,
           0 to 360, turned here into -180..180). All 73 are drawn. New Horizons saw one side of Pluto closely (the side
           with the heart), so most named features are on that side.
           The IAU size of a region is its longest distance across, so a few of the biggest are drawn with a second
           published size, each named below, to keep their real shape. Colours are drawing choices based on New Horizons
           pictures: no page read gives them as figures. See "Known gaps" in tools/space/HANDOVER.md. */
        /* the terrae: large stretches of upland, drawn as faint round patches as wide as their IAU size */
        { kind: 'land', colour: '#C2A68C', amount: 0.3, spots: [
          { name: 'Vega Terra', lon: 85.49, lat: 33.96, diameterKm: 1614 },
          { name: 'Hayabusa Terra', lon: -130.12, lat: 46.07, diameterKm: 1115 },
          { name: 'Viking Terra', lon: 150.97, lat: 12.34, diameterKm: 1171 },
          { name: 'Voyager Terra', lon: 153.52, lat: 60.08, diameterKm: 843 },
          { name: 'Venera Terra', lon: 117.62, lat: 56.89, diameterKm: 742 },
          { name: 'Pioneer Terra', lon: -167.6, lat: 56.58, diameterKm: 598 }
        ] },
        /* smaller plains and a marsh-like lowland (palus) */
        { kind: 'land', colour: '#C9B49C', amount: 0.3, spots: [
          { name: 'Lunokhod Planitia', lon: 109.57, lat: 30.75, diameterKm: 557 },
          { name: 'Ranger Planitia', lon: 127.91, lat: 20.89, diameterKm: 370.59 },
          { name: 'Rosetta Planitia', lon: 157.22, lat: -22.31, diameterKm: 480 },
          { name: 'Hyecho Palus', lon: 167.44, lat: -17.43, diameterKm: 322.56 }
        ] },
        /* Lowell Regio, the region round the north pole */
        { kind: 'land', colour: '#D6C6A2', amount: 0.3, spots: [
          { name: 'Lowell Regio', lon: -22, lat: 86, diameterKm: 1215 }
        ] },
        /* the dark regions along the equator. Belton Regio (once nicknamed "the Whale") is "an elongated dark region
           along Pluto's equator" and "one of the darkest features on its surface" (Wikipedia's Belton Regio page). Its
           length east-west is the IAU size; its north-south size, 1,000 km, is from that page's infobox.
           Safronov Regio is called a dark feature on Wikipedia's Tombaugh Regio page. Harrington Regio and Sharaf Regio
           lie on the equator in the row of dark spots Wikipedia's Geography of Pluto page describes between the heart
           and the Whale's tail, so they are drawn dark too: that is our own reading of where they are. That page says
           those dark spots average about 480 km across, so Harrington Regio (IAU size 1,213 km, its longest distance
           across) is drawn 1,213 km east-west and 480 km north-south. */
        { kind: 'land', colour: '#5A3528', amount: 0.5, spots: [
          { name: 'Belton Regio', lon: 91.42, lat: -9.21, diameterKm: 3255, heightKm: 1000 },
          { name: 'Harrington Regio', lon: -77.46, lat: -7.05, diameterKm: 1213, heightKm: 480 },
          { name: 'Safronov Regio', lon: -150.51, lat: -13.36, diameterKm: 740 },
          { name: 'Sharaf Regio', lon: -121.33, lat: -11.38, diameterKm: 360 }
        ] },
        /* the heart. Tombaugh Regio: the IAU size is 2,300 km (its longest distance across); it is drawn round at
           "about 1,590 km across" (Wikipedia's Tombaugh Regio page), so that it does not swallow its neighbours. */
        { kind: 'land', colour: '#E4D6C2', amount: 0.5, spots: [
          { name: 'Tombaugh Regio', lon: -176.78, lat: 7.62, diameterKm: 1590 }
        ] },
        /* Sputnik Planitia, the nitrogen-ice plain that is the heart's western half. Its north-south size is the IAU
           size (1,492 km). Its east-west size, 1,000 km, is from Wikipedia's Tombaugh Regio page ("a
           1,000-kilometre-wide plain"). That its long side runs north-south is read from the gazetteer itself: the
           mountains along its western shore run from Tenzing Montes (15.6 S) up to Al-Idrisi Montes (34 N). */
        { kind: 'land', colour: '#F1E8DA', amount: 0.5, spots: [
          { name: 'Sputnik Planitia', lon: 178.69, lat: 19.51, diameterKm: 1000, heightKm: 1492 }
        ] },
        /* mountains of water ice (NASA: 2 to 3 km high), each drawn round and as wide as its IAU length */
        { kind: 'land', colour: '#BDB2A8', amount: 0.4, spots: [
          { name: 'Al-Idrisi Montes', lon: 156.01, lat: 33.99, diameterKm: 383 },
          { name: 'Baret Montes', lon: 157.8, lat: 14.6, diameterKm: 170.39 },
          { name: 'Coleman Mons', lon: 167.98, lat: -24.17, diameterKm: 32 },
          { name: 'Elcano Montes', lon: 143.7, lat: -26.04, diameterKm: 488 },
          { name: 'Hillary Montes', lon: 169.58, lat: 3.26, diameterKm: 388 },
          { name: 'Piccard Mons', lon: 176.79, lat: -35.26, diameterKm: 257 },
          { name: 'Pigafetta Montes', lon: 146.44, lat: -6.83, diameterKm: 234 },
          { name: 'Tabei Montes', lon: 164.33, lat: -11.73, diameterKm: 105 },
          { name: 'Tenzing Montes', lon: 177.38, lat: -15.61, diameterKm: 283 },
          { name: 'Wright Mons', lon: 173.24, lat: -21.36, diameterKm: 165 },
          { name: 'Zheng He Montes', lon: 160.57, lat: 19.01, diameterKm: 101 },
          /* two groups of hills standing in the ice of Sputnik Planitia */
          { name: 'Challenger Colles', lon: -164.9, lat: 23.05, diameterKm: 76 },
          { name: 'Columbia Colles', lon: -163.64, lat: 28.53, diameterKm: 49 }
        ] },
        /* the 18 named craters */
        { kind: 'craters', colour: '#8A7060', amount: 0.4, spots: [
          { name: 'Bower', lon: -126.61, lat: 45.36, diameterKm: 72 },
          { name: 'Burney', lon: 133.79, lat: 45.68, diameterKm: 296 },
          { name: 'Coradini', lon: -168.57, lat: 42.88, diameterKm: 38 },
          { name: 'Coughlin', lon: 150.54, lat: 15.24, diameterKm: 45 },
          { name: 'Edgeworth', lon: 109.42, lat: 6.86, diameterKm: 149 },
          { name: 'Elliot', lon: 138.86, lat: 12.04, diameterKm: 96 },
          { name: 'Farinella', lon: 179.24, lat: 50.87, diameterKm: 20 },
          { name: 'Gibson', lon: 138.38, lat: 49.17, diameterKm: 19 },
          { name: 'Giclas', lon: -158.18, lat: 39.79, diameterKm: 49 },
          { name: 'Hardaway', lon: 140.97, lat: 46.85, diameterKm: 11.07 },
          { name: 'Hardie', lon: 141.58, lat: 23.82, diameterKm: 25 },
          { name: 'Khare', lon: 94.56, lat: 27.85, diameterKm: 58 },
          { name: 'Kiladze', lon: -147.08, lat: 28.39, diameterKm: 44.42 },
          { name: 'Kowal', lon: -142.13, lat: 49.48, diameterKm: 66 },
          { name: 'Oort', lon: 92.05, lat: 7.86, diameterKm: 123 },
          { name: 'Pulfrich', lon: 135.99, lat: 77.8, diameterKm: 37.7 },
          { name: 'Simonelli', lon: -45.24, lat: 12.79, diameterKm: 286 },
          { name: 'Zagar', lon: 155.23, lat: -5.74, diameterKm: 93 }
        ] },
        /* two deep hollows (cavi) and Alcyonia Lacus, a small feature whose Latin name means a lake */
        { kind: 'craters', colour: '#6E5A4A', amount: 0.4, spots: [
          { name: 'Adlivun Cavus', lon: -171.14, lat: -15.4, diameterKm: 21.4 },
          { name: 'Hekla Cavus', lon: 154.66, lat: 6.86, diameterKm: 98.41 },
          { name: 'Alcyonia Lacus', lon: 151.95, lat: 36.44, diameterKm: 30, colour: '#C7CCD0' }
        ] },
        /* long, narrow features: troughs (fossae), valleys (valles), cliffs (rupes), lines (lineae) and the ridges of
           Tartarus Dorsa. The gazetteer gives each one's centre and length but not the direction it runs, and the
           drawing code can only draw a long spot east-west, so each is drawn east-west through its real centre with
           its real length, 20 km wide (our own estimate): the directions are not real. */
        { kind: 'craters', colour: '#7A5F4C', amount: 0.4, spots: [
          { name: 'Beatrice Fossa', lon: 129.26, lat: 0.19, diameterKm: 382, heightKm: 20 },
          { name: 'Djanggawul Fossae', lon: 84.31, lat: 41, diameterKm: 585, heightKm: 20 },
          { name: 'Dumuzi Fossa', lon: 127.9, lat: 30.56, diameterKm: 619, heightKm: 20 },
          { name: 'Hermod Fossae', lon: 119.34, lat: -8.63, diameterKm: 592, heightKm: 20 },
          { name: 'Inanna Fossa', lon: 129.29, lat: 33.05, diameterKm: 613, heightKm: 20 },
          { name: 'Kaknú Fossa', lon: 122.07, lat: -30.45, diameterKm: 249, heightKm: 20 },
          { name: 'Mwindo Fossae', lon: -114.22, lat: 34.74, diameterKm: 406, heightKm: 20 },
          { name: 'Sleipnir Fossa', lon: -125.49, lat: 23.7, diameterKm: 508, heightKm: 20 },
          { name: 'Uncama Fossa', lon: 142.62, lat: 23.96, diameterKm: 227, heightKm: 20 },
          { name: 'Virgil Fossae', lon: 122.76, lat: 5.23, diameterKm: 710, heightKm: 20 },
          { name: 'Hunahpu Valles', lon: 154.41, lat: 49.09, diameterKm: 295, heightKm: 20 },
          { name: 'Lemminkäinen Vallis', lon: -121.27, lat: 87.42, diameterKm: 726, heightKm: 20 },
          { name: 'Väinämöinen Vallis', lon: 70.81, lat: 80.7, diameterKm: 438, heightKm: 20 },
          { name: 'Piri Rupes', lon: 108.9, lat: 27.13, diameterKm: 549, heightKm: 20 },
          { name: 'Ride Rupes', lon: 163.19, lat: -19.66, diameterKm: 235, heightKm: 20 },
          { name: 'Chandrayaan Linea', lon: -21.92, lat: 19.21, diameterKm: 377, heightKm: 20 },
          { name: 'Hiten Linea', lon: -6.1, lat: 23.52, diameterKm: 178, heightKm: 20 },
          { name: 'Luna Linea', lon: 22.78, lat: 19.88, diameterKm: 220, heightKm: 20 },
          { name: 'Surveyor Linea', lon: -30.48, lat: 22.61, diameterKm: 217, heightKm: 20 },
          { name: 'Yutu Linea', lon: 1.79, lat: 32.77, diameterKm: 324, heightKm: 20 },
          { name: 'Zond Linea', lon: -23.18, lat: 23.91, diameterKm: 192, heightKm: 20 },
          { name: 'Tartarus Dorsa', lon: -126.91, lat: 8.5, diameterKm: 850, heightKm: 20, colour: '#CDBDA6' }
        ] },
        /* a little fine random texture, standing for small unnamed craters and pits */
        { kind: 'craters', colour: '#A88A70', amount: 0.15 }
      ]
    },
    atmosphere: {
      summary: 'Pluto has a very thin atmosphere, made almost entirely of nitrogen (99%), with a little methane and carbon monoxide. At the ground it presses down with only about 13 millionths of the pressure of Earth\'s air, so it is far too thin to breathe or to fly in. It changes with the seasons: the air swells when Pluto is closer to the Sun, and when Pluto is far away most of it may freeze and fall to the ground as snow.',
      layers: [
        /* NASA Pluto fact sheet: surface pressure about 13 microbar (0.000013 bar); scale height about 18 km in the
           lower atmosphere and about 50 km above 30 km. So one layer, the lower atmosphere, from the ground to 30 km.
           The pressure at 30 km is our own arithmetic from those figures: 13 x e^(-30/18) = about 2.5 microbar.
           NASA gives the surface temperature only as a range (24 to 38 K), and no figure for the air at 30 km, so both
           temperatures are null and the range is in the note. No wind figure is given. */
        { name: 'Lower atmosphere', bottomKm: 0, topKm: 30,
          tempBottomC: null, tempTopC: null,
          pressureBottomBar: 0.000013, pressureTopBar: 0.0000025,
          windKmh: null,
          madeOf: 'Nitrogen (99%), with a little methane and carbon monoxide',
          note: 'Thin, freezing air. The ground below is between -247 °C and -233 °C.' }
      ]
    },
    /* Nothing has landed on Pluto. The dive comes down over Tenzing Montes (IAU centre 15.61 S, 177.38 E), the icy
       mountains on the south-western shore of Sputnik Planitia. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Tenzing Montes, mountains of water ice on the edge of Sputnik Planitia, the frozen plain in Pluto\'s heart. Nothing has ever landed on Pluto', lookAt: { lon: 177.38, lat: -15.61 } },
    /* Where it is on any date, for the map. JPL's approx_pos page no longer lists Pluto, so, as for Ceres, these are
       JPL Horizons osculating elements, for the Pluto system barycentre (Horizons body 9: the point Pluto and Charon
       both circle, which follows a smooth path) about the Sun on 11 December 2026 (JD 2461385.5, ecliptic of J2000):
       A 5.886208266886971E+09 km, EC 0.2481913169861854, IN 17.17436724405069, OM 110.3349409223473,
       W 113.0346170231067, MA 54.64836011982573, N 4.621947569322075E-08 degrees a second. meanLongDeg is
       MA + W + OM, periLongDeg is W + OM, and the mean longitude's change per century is N. The orbit itself is held
       still; Pluto moves so slowly that this keeps it well within half a degree for many years. */
    orbit: { epochJd: 2461385.5,
      aAu: [39.34687198, 0], e: [0.24819132, 0], incDeg: [17.17436724, 0],
      meanLongDeg: [278.01791807, 145.85757261], periLongDeg: [223.36955795, 0], nodeLongDeg: [110.33494092, 0] },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/plutofact.html',
      'https://science.nasa.gov/dwarf-planets/pluto/facts',
      'https://science.nasa.gov/dwarf-planets/pluto/moons',
      'https://www.jpl.nasa.gov/images/pia21944-first-official-pluto-feature-names/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=149_Pluto',
      'https://en.wikipedia.org/wiki/Sputnik_Planitia',
      'https://en.wikipedia.org/wiki/Tombaugh_Regio',
      'https://en.wikipedia.org/wiki/Belton_Regio',
      'https://en.wikipedia.org/wiki/Geography_of_Pluto'
    ]
  });
})();
