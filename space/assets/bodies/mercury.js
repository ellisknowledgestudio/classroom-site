/* Space Explorer body file: Mercury. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'mercury',
    name: 'Mercury',
    type: 'planet',
    parent: null,
    sunDistanceKm: 57900000,
    orbitKm: null,
    solidSurface: true,
    facts: {
      diameter:    { value: 4879, unit: 'km', text: '4,879 km across. It is the smallest planet, just a little bigger than Earth\'s Moon.' },
      gravity:     { value: 3.7, unit: 'm/s²', text: '3.7 m/s², a bit more than a third of Earth\'s. You could jump almost three times higher.' },
      day:         { value: null, unit: null, text: 'It spins once every 59 Earth days. But from sunrise to the next sunrise takes 176 Earth days, which is two whole Mercury years!' },
      year:        { value: null, unit: null, text: '88 Earth days, the shortest year of any planet' },
      temperature: { value: 167, unit: '°C', text: '167 °C on average. The day side can reach 430 °C, but with almost no air to hold the heat, the night side drops as low as -180 °C.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'A greyish-brown ball covered in craters, a lot like our Moon. Its biggest scar is the Caloris Basin, 1,550 km wide. From the ground the Sun would look more than three times as big as it does from Earth.' },
      missions:    { value: null, unit: null, text: 'Only two spacecraft have visited so far. Mariner 10 launched in 1973 and took its first picture of Mercury on 24 March 1974. MESSENGER launched in 2004 and was the first to orbit Mercury; it ended its mission by crashing into the surface on 30 April 2015. A third, BepiColombo from Europe and Japan, launched in 2018.' }
    },
    look: {
      base: '#9A938A', shade: '#33302C',
      features: [
        /* The real map of Mercury. Names, centres and sizes are from the IAU Gazetteer of Planetary Nomenclature
           (which gives Mercury longitudes as degrees west, 0-360; converted here to -180..180, east positive).
           diameterKm is the IAU size, except Caloris, where NASA's 1,550 km is used.
           Borealis Planitia wraps round the north pole, so its heightKm (north-south) is an estimate for drawing only. */
        /* smooth lava plains (planitiae) */
        { kind: 'land', colour: '#A8A094', amount: 0.2, spots: [
          { name: 'Borealis Planitia', lon: 32.6, lat: 67.3, diameterKm: 3450, heightKm: 1900 },
          { name: 'Stilbon Planitia', lon: 150.39, lat: 57.54, diameterKm: 1550 },
          { name: 'Sobkou Planitia', lon: -128.02, lat: 39.0, diameterKm: 1128 },
          { name: 'Aparangi Planitia', lon: 70.62, lat: 6.7, diameterKm: 1077 },
          { name: 'Utaridi Planitia', lon: 89.83, lat: -65.5, diameterKm: 930 },
          { name: 'Budh Planitia', lon: -150.46, lat: 19.52, diameterKm: 816 },
          { name: 'Papsukkal Planitia', lon: 88.37, lat: -16.25, diameterKm: 810 },
          { name: 'Tir Planitia', lon: -176.69, lat: -1.04, diameterKm: 754 },
          { name: 'Turms Planitia', lon: 9.19, lat: -31.05, diameterKm: 622 },
          { name: 'Suisei Planitia', lon: -147.81, lat: 60.88, diameterKm: 569 },
          { name: 'Sihtu Planitia', lon: -55.57, lat: -2.82, diameterKm: 565 },
          { name: 'Odin Planitia', lon: -169.86, lat: 23.6, diameterKm: 473 },
          { name: 'Otaared Planitia', lon: 22.39, lat: 18.26, diameterKm: 470 }
        ] },
        /* the Caloris Basin: the giant impact scar, filled with paler lava */
        { kind: 'land', colour: '#B5AA98', amount: 0.2, spots: [
          { name: 'Caloris Planitia', lon: 161.98, lat: 31.65, diameterKm: 1550 }
        ] },
        /* big impact basins and large named craters at their real positions and sizes */
        { kind: 'craters', colour: '#857F77', amount: 0.5, spots: [
          { name: 'Rembrandt', lon: 87.87, lat: -32.89, diameterKm: 716 },
          { name: 'Beethoven', lon: -124.21, lat: -20.86, diameterKm: 630 },
          { name: 'Sanai', lon: -6.99, lat: -13.37, diameterKm: 490 },
          { name: 'Dostoevskij', lon: -178.11, lat: -44.73, diameterKm: 430.06 },
          { name: 'Shakespeare', lon: -152.25, lat: 48.1, diameterKm: 399 },
          { name: 'Tolstoj', lon: -164.64, lat: -16.23, diameterKm: 355, colour: '#6E6963' },
          { name: 'Raphael', lon: -76.35, lat: -20.42, diameterKm: 342 },
          { name: 'Homer', lon: -36.62, lat: -1.3, diameterKm: 319 },
          { name: 'Goethe', lon: -51.03, lat: 81.1, diameterKm: 317.17 },
          { name: 'Rachmaninoff', lon: 57.37, lat: 27.66, diameterKm: 305 },
          { name: 'Vyasa', lon: -84.62, lat: 49.79, diameterKm: 297 },
          { name: 'Mendelssohn', lon: 102.55, lat: 70.07, diameterKm: 291 },
          { name: 'Van Eyck', lon: -159.43, lat: 43.22, diameterKm: 271 },
          { name: 'Raditladi', lon: 119.06, lat: 27.15, diameterKm: 258 },
          { name: 'Haydn', lon: -71.64, lat: -27.22, diameterKm: 251 },
          { name: 'Mozart', lon: 169.41, lat: 7.75, diameterKm: 241 },
          { name: 'Pushkin', lon: -20.73, lat: -65.79, diameterKm: 232 },
          { name: 'Michelangelo', lon: -109.78, lat: -44.92, diameterKm: 229.71 },
          { name: 'Renoir', lon: -52.01, lat: -18.34, diameterKm: 220 },
          { name: 'Bach', lon: -103.01, lat: -69.86, diameterKm: 214.29 },
          { name: 'Vivaldi', lon: -85.92, lat: 13.76, diameterKm: 213 },
          { name: 'Valmiki', lon: -141.41, lat: -23.58, diameterKm: 210 },
          { name: 'Copland', lon: 72.99, lat: 37.63, diameterKm: 208 },
          { name: 'Praxiteles', lon: -60.28, lat: 27.11, diameterKm: 198 },
          { name: 'Chekhov', lon: -61.23, lat: -36.2, diameterKm: 194 },
          { name: 'Schubert', lon: -54.26, lat: -43.21, diameterKm: 190 },
          { name: 'Matisse', lon: -90.05, lat: -23.83, diameterKm: 189.04 },
          { name: 'Derain', lon: 19.7, lat: -9.0, diameterKm: 167, colour: '#6E6963' },
          { name: 'Lermontov', lon: -48.94, lat: 15.24, diameterKm: 166 },
          { name: 'Chao Meng-Fu', lon: -156.36, lat: -88.42, diameterKm: 140.73 },
          { name: 'Murasaki', lon: -30.4, lat: -12.54, diameterKm: 132 },
          { name: 'Stravinsky', lon: -78.9, lat: 51.95, diameterKm: 129 },
          { name: 'Eminescu', lon: 114.21, lat: 10.66, diameterKm: 129 },
          { name: 'Bartok', lon: -135.06, lat: -29.22, diameterKm: 118 },
          { name: 'Abedin', lon: -10.66, lat: 61.73, diameterKm: 116.23 },
          { name: 'Prokofiev', lon: 62.92, lat: 85.77, diameterKm: 112 },
          { name: 'Atget', lon: 166.38, lat: 25.57, diameterKm: 100, colour: '#6E6963' },
          { name: 'Janacek', lon: -154.85, lat: 55.72, diameterKm: 47 },
          { name: 'Apollodorus', lon: 163.28, lat: 30.54, diameterKm: 41 }
        ] },
        /* young craters with bright rays of fresh rock */
        { kind: 'craters', colour: '#D9D4CC', amount: 0.5, spots: [
          { name: 'Hokusai', lon: 16.65, lat: 57.84, diameterKm: 114 },
          { name: 'Tyagaraja', lon: -148.9, lat: 3.89, diameterKm: 97 },
          { name: 'Debussy', lon: 12.54, lat: -33.95, diameterKm: 81 },
          { name: 'Basho', lon: -170.45, lat: -32.39, diameterKm: 75 },
          { name: 'Kuiper', lon: -31.32, lat: -11.34, diameterKm: 62 },
          { name: 'Degas', lon: -127.34, lat: 37.08, diameterKm: 54 },
          { name: 'Han Kan', lon: -146.4, lat: -72.13, diameterKm: 50 },
          { name: 'Fonteyn', lon: 95.51, lat: 32.82, diameterKm: 29 },
          { name: 'Xiao Zhao', lon: 123.84, lat: 10.58, diameterKm: 24 },
          { name: 'Snorri', lon: -83.24, lat: -9.17, diameterKm: 21 },
          { name: 'Mena', lon: -124.73, lat: -0.17, diameterKm: 15 },
          { name: 'Qi Baishi', lon: 164.37, lat: -4.31, diameterKm: 15 }
        ] },
        /* countless small unnamed craters: scattered at random as texture */
        { kind: 'craters', colour: '#7F7972', amount: 0.9 }
      ]
    },
    atmosphere: {
      summary: 'Almost none. Mercury has only a very thin "exosphere" of atoms blasted off its surface by the solar wind and by meteoroids: mostly oxygen, sodium, hydrogen, helium and potassium. There is no wind, no weather and nothing to breathe.',
      layers: []
    },
    /* MESSENGER's impact point, from NASA: 54.4398 N, 210.1205 E (which is 149.88 W) */
    descent: { startKm: 100, endKm: 0, endLabel: 'the spot where the MESSENGER spacecraft crashed in 2015', lookAt: { lon: -149.88, lat: 54.44 } },
    /* Where it is on any date, for the map. NASA/JPL, Keplerian elements for approximate positions of the planets, Table 1 (1800 to 2050): each figure is [value at J2000, change per century] */
    orbit: { epochJd: 2451545.0,
      aAu: [0.38709927, 0.00000037], e: [0.20563593, 0.00001906], incDeg: [7.00497902, -0.00594749],
      meanLongDeg: [252.25032350, 149472.67411175], periLongDeg: [77.45779628, 0.16047689], nodeLongDeg: [48.33076593, -0.12534081] },
    sources: [
      'https://ssd.jpl.nasa.gov/planets/approx_pos.html',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/mercuryfact.html',
      'https://science.nasa.gov/mercury/facts/',
      'https://spaceplace.nasa.gov/all-about-mercury/en',
      'https://nssdc.gsfc.nasa.gov/planetary/planets/mercurypage.html',
      'https://www.nasa.gov/image-article/best-determination-of-messengers-impact-location/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=14_Mercury',
      'https://en.wikipedia.org/wiki/List_of_craters_on_Mercury',
      'https://en.wikipedia.org/wiki/List_of_geological_features_on_Mercury'
    ]
  });
})();
