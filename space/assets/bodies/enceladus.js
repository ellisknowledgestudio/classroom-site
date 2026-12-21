/* Space Explorer body file: Enceladus, the bright, icy moon of Saturn with jets of water. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'enceladus',
    name: 'Enceladus',
    type: 'moon',
    parent: 'saturn',
    sunDistanceKm: null,
    /* NASA Saturnian satellite fact sheet: semi-major axis, 238.02 thousand km */
    orbitKm: 238020,
    solidSurface: true,
    facts: {
      /* science.nasa.gov: "about 310 miles (500 kilometers) across". The fact sheet gives three radii, 257 x 251 x 248 km. */
      diameter:    { value: 500, unit: 'km', text: 'About 500 km across. Enceladus is a small moon, only about as wide as the American state of Arizona.' },
      /* NASA's pages read give no gravity figure for Enceladus */
      gravity:     { value: null, unit: null, text: 'Very weak, because Enceladus is so small. NASA\'s pages give no figure. The pull is too weak to hold on to the water it sprays out, so some of it escapes into space.' },
      day:         { value: null, unit: null, text: 'It spins once every 32.9 hours, the same time it takes to go round Saturn, so it always keeps the same face towards the planet, as our Moon does to Earth.' },
      year:        { value: null, unit: null, text: 'It goes round Saturn once every 32.9 hours (1.37 Earth days), and twice for every one trip that the moon Dione makes. It travels round the Sun with Saturn about every 29 Earth years.' },
      temperature: { value: -201, unit: '°C', text: 'About -201 °C at the surface. Enceladus is so white that it bounces almost all the sunlight straight back into space, which keeps it extremely cold.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'A dazzling white snowball: the whitest, most reflective world in the solar system. Some parts have craters up to 35 km wide. Other parts are smooth or wrinkled with long grooves and ridges, where fresh ice has covered the old craters. Near the south pole there are almost no craters at all. Instead there are four long cracks, each about 135 km long, nicknamed the "tiger stripes". Jets of icy water spray out of them into space. Hidden under the ice, which is about 20 to 25 km thick on average but only 1 to 5 km thick at the south pole, is an ocean of salty water that covers the whole moon.' },
      missions:    { value: null, unit: null, text: 'William Herschel discovered Enceladus on 28 August 1789. The Voyager spacecraft photographed its bright, smooth surface in the 1980s. In 2005 NASA\'s Cassini spacecraft discovered the icy jets at the south pole, and in 2008 it flew right through them to taste what they are made of. Cassini once skimmed just 25 km above the surface. It flew past Enceladus for the last time in October 2015.' }
    },
    look: {
      base: '#F1F4F6', shade: '#39424A',
      features: [
        /* Names, centres and sizes of every feature below are from the IAU Gazetteer of Planetary Nomenclature
           (planetarynames.wr.usgs.gov, its list of all features on Enceladus). It gives longitude from 0 to 360 WEST;
           here east is positive, from -180 to 180. */
        /* the two named smooth plains (planitiae), drawn round, as wide as their IAU size */
        { kind: 'land', colour: '#DCE6EC', amount: 0.3, spots: [
          { name: 'Diyar Planitia', lon: 108.05, lat: -13.4, diameterKm: 325 },
          { name: 'Sarandib Planitia', lon: 48.18, lat: 10.23, diameterKm: 165 }
        ] },
        /* grooved ground (sulci). The gazetteer gives each one's centre and length but not the direction it runs, and the
           drawing code can only draw a long spot east-west, so each is drawn east-west through its real centre with its
           real length: the direction is not real. heightKm (how wide the band is drawn, 15 km) is our own estimate. */
        { kind: 'land', colour: '#C3D2DC', amount: 0.4, spots: [
          { name: 'Al-Medinah Sulci', lon: 1.4, lat: -50.7, diameterKm: 117.5, heightKm: 15 },
          { name: 'Al-Yaman Sulci', lon: 168.2, lat: 9.7, diameterKm: 177.9, heightKm: 15 },
          { name: 'Andalús Sulci', lon: -79.1, lat: 29.1, diameterKm: 162, heightKm: 15 },
          { name: 'Bulak Sulcus', lon: -109.32, lat: 16.67, diameterKm: 49.42, heightKm: 15 },
          { name: 'Camphor Sulcus', lon: -149.4, lat: -70.78, diameterKm: 77, heightKm: 15 },
          { name: 'Cashmere Sulci', lon: 63.94, lat: -52.07, diameterKm: 260, heightKm: 15 },
          { name: 'Euphrates Sulcus', lon: 83.93, lat: -68, diameterKm: 155, heightKm: 15 },
          { name: 'Fars Sulcus', lon: 69.86, lat: -64.06, diameterKm: 112, heightKm: 15 },
          { name: 'Hamah Sulci', lon: 54, lat: 27.26, diameterKm: 164, heightKm: 15 },
          { name: 'Harran Sulci', lon: 114.07, lat: 26.39, diameterKm: 291, heightKm: 15 },
          { name: 'Labtayt Sulci', lon: 73.92, lat: -27.69, diameterKm: 162, heightKm: 15 },
          { name: 'Láhej Sulci', lon: 58, lat: -10.89, diameterKm: 150, heightKm: 15 },
          { name: 'Makran Sulci', lon: -135.8, lat: -54.4, diameterKm: 170.5, heightKm: 15 },
          { name: 'Misr Sulci', lon: 160.3, lat: 18, diameterKm: 109.8, heightKm: 15 },
          { name: 'Mosul Sulci', lon: 23.27, lat: -58.1, diameterKm: 60, heightKm: 15 },
          { name: 'Samarkand Sulci', lon: 32.5, lat: 30, diameterKm: 360, heightKm: 15 },
          { name: 'Shiraz Sulcus', lon: -39.4, lat: -57.2, diameterKm: 80, heightKm: 15 },
          { name: 'Sind Sulci', lon: -107.3, lat: -16.4, diameterKm: 116, heightKm: 15 }
        ] },
        /* long troughs (fossae), ridges (dorsa) and the one named cliff (Samaria Rupes), drawn in the same way, 8 km wide
           (our own estimate). */
        { kind: 'land', colour: '#B4C3CF', amount: 0.4, spots: [
          { name: 'Anbar Fossae', lon: 36.68, lat: -8.76, diameterKm: 165, heightKm: 8 },
          { name: 'Bassorah Fossa', lon: -19.9, lat: 39.8, diameterKm: 75, heightKm: 8 },
          { name: 'Bishangarh Fossae', lon: 134.2, lat: -24, diameterKm: 163, heightKm: 8 },
          { name: 'Daryabar Fossa', lon: -5.42, lat: 9.65, diameterKm: 200, heightKm: 8 },
          { name: 'Isbanir Fossa', lon: 1.74, lat: 11.3, diameterKm: 170, heightKm: 8 },
          { name: 'Kaukabán Fossae', lon: 94, lat: 33, diameterKm: 83.4, heightKm: 8 },
          { name: 'Khorasan Fossa', lon: 123.13, lat: -19, diameterKm: 290, heightKm: 8 },
          { name: 'Samaria Rupes', lon: 134.87, lat: 26.86, diameterKm: 193.35, heightKm: 8 },
          { name: 'Cufa Dorsa', lon: 73.83, lat: 3.19, diameterKm: 90, heightKm: 8 },
          { name: 'Ebony Dorsum', lon: 79.46, lat: 5.74, diameterKm: 70, heightKm: 8 }
        ] },
        /* the four "tiger stripes" at the south pole, where the jets come from. The blue-green tint is a drawing choice, to make them
           stand out. Drawn 10 km wide (our own estimate), east-west as above. */
        { kind: 'land', colour: '#5FA9B8', amount: 0.5, spots: [
          { name: 'Alexandria Sulcus', lon: -137.56, lat: -75.63, diameterKm: 111, heightKm: 10 },
          { name: 'Baghdad Sulcus', lon: 129.46, lat: -86.91, diameterKm: 176, heightKm: 10 },
          { name: 'Cairo Sulcus', lon: -154.48, lat: -81.62, diameterKm: 165, heightKm: 10 },
          { name: 'Damascus Sulcus', lon: 74.13, lat: -80.59, diameterKm: 125, heightKm: 10 }
        ] },
        /* named impact craters. Masrur is left off: its row in the list could not be read reliably. */
        { kind: 'craters', colour: '#C9D3DA', amount: 0.3, spots: [
          { name: 'Ahmad', lon: 49.98, lat: 57.87, diameterKm: 18.13 },
          { name: 'Ajib', lon: 120.61, lat: 61.68, diameterKm: 15.68 },
          { name: 'Aladdin', lon: -22.14, lat: 62.69, diameterKm: 30.53 },
          { name: 'Al-Bakbuk', lon: 168.38, lat: 5.26, diameterKm: 9.2 },
          { name: 'Al-Fakik', lon: 53.45, lat: 35.52, diameterKm: 15.2 },
          { name: 'Al-Haddar', lon: 159.22, lat: 50.48, diameterKm: 15.08 },
          { name: 'Ali Baba', lon: -17.51, lat: 56.84, diameterKm: 34.09 },
          { name: 'Al-Kuz', lon: -178.66, lat: -18.88, diameterKm: 10.15 },
          { name: 'Al-Mustazi', lon: 158.25, lat: -21.09, diameterKm: 9.98 },
          { name: 'Ayyub', lon: 64.98, lat: 38.58, diameterKm: 17.45 },
          { name: 'Aziz', lon: 11.51, lat: 17.73, diameterKm: 10.52 },
          { name: 'Bahman', lon: -61.37, lat: 14.7, diameterKm: 10.56 },
          { name: 'Behram', lon: 178.51, lat: -15.43, diameterKm: 13.29 },
          { name: 'Dalilah', lon: 110.35, lat: 51.55, diameterKm: 15.51 },
          { name: 'Duban', lon: 78.74, lat: 58.07, diameterKm: 18.73 },
          { name: 'Dunyazad', lon: 157.96, lat: 41.51, diameterKm: 30.8 },
          { name: 'Fitnah', lon: 70.01, lat: 45.39, diameterKm: 15.54 },
          { name: 'Ghanim', lon: 79.22, lat: 38.74, diameterKm: 14.18 },
          { name: 'Gharib', lon: 118.85, lat: 81.12, diameterKm: 26 },
          { name: 'Harun', lon: 134.26, lat: 36.47, diameterKm: 14.58 },
          { name: 'Hassan', lon: 171.09, lat: -31.57, diameterKm: 15.27 },
          { name: 'Hisham', lon: 79.59, lat: 48.25, diameterKm: 21.4 },
          { name: 'Ishak', lon: 134.98, lat: 47.6, diameterKm: 13.84 },
          { name: 'Ja\'afar', lon: 22.44, lat: 34.6, diameterKm: 10.15 },
          { name: 'Jansha', lon: -157.4, lat: -30.65, diameterKm: 10.8 },
          { name: 'Julnar', lon: 12.91, lat: 53.76, diameterKm: 17.32 },
          { name: 'Kamar', lon: -32.25, lat: -40.62, diameterKm: 19.55 },
          { name: 'Kasim', lon: -173.05, lat: 42.35, diameterKm: 10.53 },
          { name: 'Khusrau', lon: 174.14, lat: -4.1, diameterKm: 12.4 },
          { name: 'Ma\'aruf', lon: 26.42, lat: -37.16, diameterKm: 7.02 },
          { name: 'Marjanah', lon: 56.99, lat: 38.2, diameterKm: 12.95 },
          { name: 'Morgiana', lon: 163.83, lat: 31.75, diameterKm: 15.4 },
          { name: 'Musa', lon: -11.59, lat: 73.85, diameterKm: 21.81 },
          { name: 'Mustafa', lon: 175.05, lat: -30.76, diameterKm: 15.54 },
          { name: 'Omar', lon: 86.03, lat: 17.89, diameterKm: 11.54 },
          { name: 'Otbah', lon: -159.8, lat: -40.03, diameterKm: 10.02 },
          { name: 'Parwez', lon: -25.56, lat: 22.95, diameterKm: 13.49 },
          { name: 'Peri-Banu', lon: 40.86, lat: 62.04, diameterKm: 14.89 },
          { name: 'Perizadah', lon: -155.11, lat: -21.12, diameterKm: 10.43 },
          { name: 'Rayya', lon: -178.88, lat: -32.41, diameterKm: 9.54 },
          { name: 'Sabur', lon: 63.82, lat: -23.9, diameterKm: 7.53 },
          { name: 'Salih', lon: -4.4, lat: -5.99, diameterKm: 4.41 },
          { name: 'Samad', lon: -1.23, lat: 61.69, diameterKm: 14.98 },
          { name: 'Shahrazad', lon: 158.4, lat: 46.5, diameterKm: 19.91 },
          { name: 'Shahryar', lon: 133.31, lat: 57.71, diameterKm: 24 },
          { name: 'Shakashik', lon: 178.74, lat: -17.59, diameterKm: 8.5 },
          { name: 'Sharrkan', lon: 58.09, lat: 16.42, diameterKm: 4.3 },
          { name: 'Shirin', lon: -172.82, lat: -2.27, diameterKm: 8.84 },
          { name: 'Sindbad', lon: 148.39, lat: 66.97, diameterKm: 29.45 },
          { name: 'Yunan', lon: 74.21, lat: 53.95, diameterKm: 19.52 },
          { name: 'Zaynab', lon: -26.97, lat: 69.52, diameterKm: 23.8 },
          { name: 'Zumurrud', lon: 177.95, lat: -22.23, diameterKm: 20.8 }
        ] },
        /* small unnamed craters, scattered at random as faint texture */
        { kind: 'craters', colour: '#DDE4E9', amount: 0.25 }
      ]
    },
    atmosphere: {
      /* NASA's pages read give no figures for any air around Enceladus, only for the plume, so there are no layers. */
      summary: 'No real air. But at the south pole, jets of water vapour and ice grains shoot out of the tiger stripes at about 400 metres a second (1,440 km/h). Most of the spray falls back as snow; the rest escapes and makes Saturn\'s faint E ring. The spray also carries carbon dioxide, methane, salts and other chemicals from a salty ocean hidden under the ice.',
      layers: []
    },
    /* The dive comes down over Damascus Sulcus, one of the four tiger stripes (IAU centre 80.59 S, 285.87 W = 74.13 E).
       Nothing has landed on Enceladus. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Damascus Sulcus, one of the four "tiger stripe" cracks near the south pole of Enceladus', lookAt: { lon: 74.13, lat: -80.59 } },
    /* Where it is on any date, for the map. The pole of the orbit is JPL's (mean orbital elements table);
       angleDeg and degPerDay are fitted to JPL Horizons positions by tools/space/make-moon-orbits.js. */
    orbit: { epochJd: 2461385.5, angleDeg: 35.29, degPerDay: 262.732207, poleRaDeg: 40.6, poleDecDeg: 83.5 },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturniansatfact.html',
      'https://science.nasa.gov/saturn/moons/enceladus/',
      'https://science.nasa.gov/mission/cassini/science/enceladus/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=71_Enceladus'
    ]
  });
})();
