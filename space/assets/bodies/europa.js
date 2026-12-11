/* Space Explorer body file: Europa, the ice moon of Jupiter. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'europa',
    name: 'Europa',
    type: 'moon',
    parent: 'jupiter',
    sunDistanceKm: null,
    /* NASA fact sheet (Galilean satellites): orbital distance from Jupiter, 671 thousand km */
    orbitKm: 671000,
    solidSurface: true,
    facts: {
      diameter:    { value: 3122, unit: 'km', text: '3,122 km across, about nine tenths the size of Earth\'s Moon. It is the smallest of Jupiter\'s four big moons.' },
      gravity:     { value: 1.31, unit: 'm/s²', text: '1.31 m/s², less than a seventh of Earth\'s. You could jump more than seven times as high here.' },
      day:         { value: null, unit: null, text: 'It spins once every 85.2 hours, the same time it takes to go round Jupiter, so it always points the same side towards the planet.' },
      year:        { value: null, unit: null, text: 'It goes round Jupiter once every 3.5 Earth days (85.2 hours). It travels round the Sun with Jupiter about every 12 Earth years.' },
      temperature: { value: -170, unit: '°C', text: 'About -170 °C on average. Europa is so far from the Sun that its ice is frozen as hard as rock.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'A smooth, bright ball of ice, criss-crossed by long, dark, reddish-brown cracks. The brown colour is probably salts and sulphur mixed into the ice. There are very few craters, because the surface is young: no more than 40 to 90 million years old. Scientists think the ice shell is 15 to 25 km thick, and that under it lies a salty ocean 60 to 150 km deep, holding perhaps twice as much water as all of Earth\'s oceans. That hidden ocean makes Europa one of the best places to look for life beyond Earth.' },
      missions:    { value: null, unit: null, text: 'Voyager 2 made its closest pass on 9 July 1979. NASA\'s Galileo spacecraft made 12 close flybys while it orbited Jupiter from 1995 to 2003. In 2013 the Hubble Space Telescope saw signs of water spraying out into space. NASA\'s Juno spacecraft flew close by on 29 September 2022. NASA\'s Europa Clipper will make dozens of flybys to study the ice and the ocean beneath it.' }
    },
    look: {
      base: '#E6DFD0', shade: '#3B3328',
      features: [
        /* Names, centres and sizes of the regions, chaos, dark spots, craters, flexus and fossae below are IAU (WGPSN)
           values, read from Wikipedia's lists of geological features and of craters on Europa (in sources), because
           the IAU gazetteer site could not be read from the scheduled run. Europa's maps use west longitude from
           0 to 360; here west is a negative number, and anything beyond 180 W is given as east. */
        /* all 8 named regions (regiones): large areas of mottled, slightly darker ice */
        { kind: 'land', colour: '#DED6C3', amount: 0.3, spots: [
          { name: 'Annwn Regio', lon: 40, lat: 20, diameterKm: 2300 },
          { name: 'Argadnel Regio', lon: 151.5, lat: -14.6, diameterKm: 1900 },
          { name: 'Balgatan Regio', lon: -30, lat: -50, diameterKm: 2500 },
          { name: 'Dyfed Regio', lon: 110, lat: 10, diameterKm: 1750 },
          { name: 'Falga Regio', lon: 150, lat: 30, diameterKm: 2500 },
          { name: 'Moytura Regio', lon: 65.7, lat: -50, diameterKm: 483 },
          { name: 'Powys Regio', lon: -145, lat: 0, diameterKm: 2000 },
          { name: 'Tara Regio', lon: -75, lat: -10, diameterKm: 1780 }

        ] },
        /* the long cracks and ridges (lineae) that Europa is famous for. The IAU list with their centres and lengths
           could only be read from Johnston's Archive's copy of the USGS list of 30 July 2001 (in sources), so these 30
           are the lineae named by then, with the centres and lengths of that date. That list does not give the
           direction each one runs, so each is drawn running east-west through its real centre with its real length:
           the direction is not real. heightKm (how wide the line is drawn, 25 km) is our own estimate. */
        { kind: 'land', colour: '#8E5B3E', amount: 0.4, spots: [
          { name: 'Adonis Linea', lon: -113.2, lat: -51.8, diameterKm: 758, heightKm: 25 },
          { name: 'Agave Linea', lon: 87, lat: 12.6, diameterKm: 1250, heightKm: 25 },
          { name: 'Agenor Linea', lon: 151.8, lat: -43.6, diameterKm: 1326, heightKm: 25 },
          { name: 'Alphesiboea Linea', lon: 177.4, lat: -28.0, diameterKm: 1642, heightKm: 25 },
          { name: 'Androgeos Linea', lon: 81.2, lat: 12.8, diameterKm: 645, heightKm: 25 },
          { name: 'Argiope Linea', lon: 157.8, lat: -8.2, diameterKm: 934, heightKm: 25 },
          { name: 'Asterius Linea', lon: 94.4, lat: 17.7, diameterKm: 2753, heightKm: 25 },
          { name: 'Astypalaea Linea', lon: 139.7, lat: -76.5, diameterKm: 1030, heightKm: 25 },
          { name: 'Autonoë Linea', lon: -164.5, lat: 17.0, diameterKm: 1340, heightKm: 25 },
          { name: 'Belus Linea', lon: 131.7, lat: 11.8, diameterKm: 2580, heightKm: 25 },
          { name: 'Cadmus Linea', lon: -173.1, lat: 27.8, diameterKm: 1212, heightKm: 25 },
          { name: 'Chthonius Linea', lon: 48.7, lat: 0.1, diameterKm: 1850, heightKm: 25 },
          { name: 'Echion Linea', lon: 175.7, lat: -13.1, diameterKm: 1217, heightKm: 25 },
          { name: 'Harmonia Linea', lon: -168, lat: 27.0, diameterKm: 925, heightKm: 25 },
          { name: 'Hyperenor Linea', lon: 45.3, lat: -3.1, diameterKm: 2200, heightKm: 25 },
          { name: 'Ino Linea', lon: -163, lat: -5.0, diameterKm: 1400, heightKm: 25 },
          { name: 'Katreus Linea', lon: 144.5, lat: -39.5, diameterKm: 245, heightKm: 25 },
          { name: 'Libya Linea', lon: 176.7, lat: -56.2, diameterKm: 452, heightKm: 25 },
          { name: 'Minos Linea', lon: 164.3, lat: 45.3, diameterKm: 2134, heightKm: 25 },
          { name: 'Onga Linea', lon: 150.4, lat: -38.8, diameterKm: 806, heightKm: 25 },
          { name: 'Pelagon Linea', lon: -170, lat: 34.0, diameterKm: 800, heightKm: 25 },
          { name: 'Pelorus Linea', lon: -175.9, lat: -17.1, diameterKm: 1770, heightKm: 25 },
          { name: 'Phineus Linea', lon: 90.8, lat: -33.0, diameterKm: 1984, heightKm: 25 },
          { name: 'Phoenix Linea', lon: 175.3, lat: 14.5, diameterKm: 732, heightKm: 25 },
          { name: 'Rhadamanthys Linea', lon: 159.2, lat: 18.5, diameterKm: 1780, heightKm: 25 },
          { name: 'Sarpedon Linea', lon: -89.4, lat: -42.2, diameterKm: 940, heightKm: 25 },
          { name: 'Tectamus Linea', lon: 178.1, lat: 17.9, diameterKm: 719, heightKm: 25 },
          { name: 'Telephassa Linea', lon: -178.8, lat: -2.8, diameterKm: 800, heightKm: 25 },
          { name: 'Thasus Linea', lon: 172.6, lat: -68.7, diameterKm: 1027, heightKm: 25 },
          { name: 'Thynia Linea', lon: -148.6, lat: -57.9, diameterKm: 398, heightKm: 25 }

        ] },
        /* all 5 curved ridges (flexus) and 6 troughs (fossae): IAU centres and lengths, drawn the same way as the
           lineae (east-west, 25 km wide: direction and width are not IAU figures) */
        { kind: 'land', colour: '#A67C5B', amount: 0.4, spots: [
          { name: 'Cilicia Flexus', lon: -171.7, lat: -59.5, diameterKm: 1312, heightKm: 25 },
          { name: 'Delphi Flexus', lon: -174.1, lat: -68.2, diameterKm: 793, heightKm: 25 },
          { name: 'Gortyna Flexus', lon: -144.6, lat: -42.1, diameterKm: 940, heightKm: 25 },
          { name: 'Phocis Flexus', lon: 161.6, lat: -44.5, diameterKm: 242, heightKm: 25 },
          { name: 'Sidon Flexus', lon: 176.6, lat: -66.4, diameterKm: 1133, heightKm: 25 },
          { name: 'Beenalaght Fossa', lon: -82.08, lat: 1.2, diameterKm: 882, heightKm: 25 },
          { name: 'Eightercua Fossa', lon: 19.28, lat: 6.68, diameterKm: 407, heightKm: 25 },
          { name: 'Kerlescan Fossae', lon: 121.77, lat: 3.33, diameterKm: 410, heightKm: 25 },
          { name: 'Kermario Fossae', lon: 5.63, lat: 44.68, diameterKm: 191, heightKm: 25 },
          { name: 'Maughanasilly Fossa', lon: -155.18, lat: -34.23, diameterKm: 920, heightKm: 25 },
          { name: 'Ménec Fossae', lon: -177.87, lat: -51.98, diameterKm: 33, heightKm: 25 }

        ] },
        /* all 5 chaos areas (broken, jumbled ice), 5 dark spots (maculae), 1 hollow (cavus) and 3 mesas (mensae) */
        { kind: 'land', colour: '#8F5E42', amount: 0.4, spots: [
          { name: 'Conamara Chaos', lon: 87.3, lat: 9.7, diameterKm: 143.7 },
          { name: 'Arran Chaos', lon: -168, lat: 13.4, diameterKm: 26 },
          { name: 'Murias Chaos', lon: -83.8, lat: 22.4, diameterKm: 116 },
          { name: 'Narberth Chaos', lon: 87, lat: -26, diameterKm: 20 },
          { name: 'Rathmore Chaos', lon: -75, lat: 25.4, diameterKm: 57 },
          { name: 'Boeotia Macula', lon: -166.8, lat: -53.6, diameterKm: 30 },
          { name: 'Castalia Macula', lon: 134.3, lat: -1.6, diameterKm: 35 },
          { name: 'Cyclades Macula', lon: 168.7, lat: -62.5, diameterKm: 107 },
          { name: 'Thera Macula', lon: 178.8, lat: -46.7, diameterKm: 95 },
          { name: 'Thrace Macula', lon: -172.1, lat: -45.9, diameterKm: 180.2 },
          { name: 'Moyle Cavus', lon: -168, lat: -25, diameterKm: 145 },
          { name: 'Belenos Mensa', lon: -75.08, lat: 42.75, diameterKm: 34 },
          { name: 'Borvo Mensa', lon: 134.68, lat: -0.45, diameterKm: 49.72 },
          { name: 'Grannus Mensa', lon: 134.2, lat: -2.52, diameterKm: 42 }

        ] },
        /* the 2 large ringed features (Tyre and Callanish) and all 41 named craters */
        { kind: 'craters', colour: '#B9A58C', amount: 0.3, spots: [
          { name: 'Tyre', lon: -146.6, lat: 33.6, diameterKm: 149 },
          { name: 'Callanish', lon: 25.5, lat: -16.7, diameterKm: 107 },
          { name: 'Áine', lon: -177.5, lat: -43, diameterKm: 5 },
          { name: 'Amaethon', lon: -177.47, lat: 13.82, diameterKm: 1.7 },
          { name: 'Amergin', lon: 129.4, lat: -14.7, diameterKm: 17 },
          { name: 'Angus', lon: -75.1, lat: -12.6, diameterKm: 4.5 },
          { name: 'Avagddu', lon: -169.5, lat: 1.4, diameterKm: 10 },
          { name: 'Balor', lon: -97.8, lat: -52.8, diameterKm: 4.8 },
          { name: 'Bress', lon: -98.67, lat: 37.63, diameterKm: 10 },
          { name: 'Brigid', lon: -81.3, lat: 10.8, diameterKm: 9.5 },
          { name: 'Camulus', lon: -81.1, lat: -26.5, diameterKm: 4.5 },
          { name: 'Cilix', lon: 178.1, lat: 2.6, diameterKm: 15 },
          { name: 'Cliodhna', lon: -76.4, lat: -2.5, diameterKm: 3 },
          { name: 'Cormac', lon: -88.1, lat: -36.9, diameterKm: 4 },
          { name: 'Dagda', lon: -168.73, lat: 37.35, diameterKm: 9.8 },
          { name: 'Deirdre', lon: 152.7, lat: -65.4, diameterKm: 4.5 },
          { name: 'Diarmuid', lon: -102, lat: -61.3, diameterKm: 8.2 },
          { name: 'Dylan', lon: -84.4, lat: -55.3, diameterKm: 5.3 },
          { name: 'Elathan', lon: -79.8, lat: -31.9, diameterKm: 2.5 },
          { name: 'Eochaid', lon: 126.67, lat: -50.48, diameterKm: 10.6 },
          { name: 'Govannan', lon: 57.2, lat: -37.3, diameterKm: 11.5 },
          { name: 'Gráinne', lon: -99.4, lat: -59.7, diameterKm: 13.5 },
          { name: 'Gwern', lon: 15.47, lat: 9.13, diameterKm: 22.2 },
          { name: 'Gwydion', lon: -81.6, lat: -60.5, diameterKm: 5 },
          { name: 'Llyr', lon: 138.2, lat: -1.8, diameterKm: 1.1 },
          { name: 'Luchtar', lon: 102.43, lat: -40.2, diameterKm: 19.9 },
          { name: 'Lug', lon: -44.32, lat: 27.98, diameterKm: 11 },
          { name: 'Mael Dúin', lon: 162.1, lat: -16.8, diameterKm: 2 },
          { name: 'Maeve', lon: -78.9, lat: 58.8, diameterKm: 21.3 },
          { name: 'Manannán', lon: 120.3, lat: 3.1, diameterKm: 30 },
          { name: 'Math', lon: 176.3, lat: -25.6, diameterKm: 10.8 },
          { name: 'Midir', lon: 21.25, lat: 3.65, diameterKm: 37.4 },
          { name: 'Morvran', lon: -152.6, lat: -4.9, diameterKm: 15 },
          { name: 'Niamh', lon: 143.1, lat: 21.1, diameterKm: 5 },
          { name: 'Ogma', lon: 72.13, lat: 87.45, diameterKm: 5 },
          { name: 'Oisín', lon: 146.6, lat: -52.3, diameterKm: 6.2 },
          { name: 'Pryderi', lon: -159.1, lat: -66.1, diameterKm: 1.7 },
          { name: 'Pwyll', lon: 88.6, lat: -25.2, diameterKm: 45 },
          { name: 'Rhiannon', lon: 165.1, lat: -80.9, diameterKm: 15.9 },
          { name: 'Taliesin', lon: -138, lat: -22.8, diameterKm: 50 },
          { name: 'Tegid', lon: -164.4, lat: 0.8, diameterKm: 29.7 },
          { name: 'Tuag', lon: -172.37, lat: 59.92, diameterKm: 15.2 },
          { name: 'Uaithne', lon: -90.7, lat: -48.5, diameterKm: 6.5 }

        ] },
        /* small unnamed cracks and freckles: scattered at random as fine texture */
        { kind: 'craters', colour: '#C4AE92', amount: 0.15 }
      ]
    },
    atmosphere: {
      /* NASA gives no pressure, height or temperature figures for Europa's air, so there are no layers */
      summary: 'Almost none. Europa has only a very thin atmosphere of oxygen. It is far too thin to breathe or to carry sound, and the sky is black.',
      layers: []
    },
    /* The dive comes down over Conamara Chaos (IAU centre 9.7 N, 272.7 W). Nothing has landed on Europa. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Conamara Chaos, a patch of broken, jumbled ice on Europa about 144 km wide', lookAt: { lon: 87.3, lat: 9.7 } },
    /* Where it is on any date, for the map. The pole of the orbit is JPL's (mean orbital elements table);
       angleDeg and degPerDay are fitted to JPL Horizons positions by tools/space/make-moon-orbits.js. */
    orbit: { epochJd: 2461385.5, angleDeg: 252.37, degPerDay: 101.374802, poleRaDeg: 268.1, poleDecDeg: 64.5 },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/galileanfact_table.html',
      'https://science.nasa.gov/jupiter/jupiter-moons/europa/europa-facts',
      'https://en.wikipedia.org/wiki/List_of_geological_features_on_Europa',
      'https://en.wikipedia.org/wiki/List_of_craters_on_Europa',
      'https://johnstonsarchive.net/astro/europanames.html'
    ]
  });
})();
