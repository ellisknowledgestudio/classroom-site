/* Space Explorer body file: Rhea, the second largest moon of Saturn. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'rhea',
    name: 'Rhea',
    type: 'moon',
    parent: 'saturn',
    sunDistanceKm: null,
    /* NASA Saturnian satellite fact sheet: semi-major axis, 527.04 thousand km */
    orbitKm: 527040,
    solidSurface: true,
    facts: {
      /* science.nasa.gov: "a mean radius of 475 miles (764 kilometers)", so 1,528 km across. The fact sheet gives radii of 765 x 763 x 762 km. */
      diameter:    { value: 1528, unit: 'km', text: 'About 1,528 km across: the second largest moon of Saturn, but less than a third as wide as Titan.' },
      /* NASA's pages read give no gravity figure for Rhea */
      gravity:     { value: null, unit: null, text: 'Weak, because Rhea is much smaller than our Moon. NASA\'s pages give no figure.' },
      day:         { value: null, unit: null, text: 'It spins once every 4.5 Earth days, the same time it takes to go round Saturn, so it always keeps the same face towards the planet, as our Moon does to Earth.' },
      year:        { value: null, unit: null, text: 'It goes round Saturn once every 4.5 Earth days, 527,000 km from the planet. It travels round the Sun with Saturn about every 29.4 Earth years.' },
      temperature: { value: null, unit: null, text: 'About -174 °C where the Sun shines, and as cold as -220 °C in the shade.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'A "frozen dirty snowball": about three quarters ice and one quarter rock. It has even more craters than Dione and Tethys, and its plains are thought to be about 4 billion years old. Like Dione it has bright wispy streaks, which the Cassini spacecraft showed are canyons with walls of bright ice, some several hundred metres high.' },
      missions:    { value: null, unit: null, text: 'Giovanni Cassini discovered Rhea on 23 December 1672. It is named after a Titan from Greek myths. It was only a dot in telescopes until Voyager 1 and 2 flew past in 1980 and 1981. In 2008 the Cassini spacecraft found signs of material in orbit round Rhea, and in 2010 it flew through a very thin layer of oxygen and carbon dioxide: the first time a spacecraft had directly captured molecules of an oxygen atmosphere away from Earth.' }
    },
    look: {
      base: '#D3D0CB', shade: '#302F2D',
      features: [
        /* Names, centres and sizes of every feature below are from the IAU Gazetteer of Planetary Nomenclature
           (planetarynames.wr.usgs.gov, its list of all features on Rhea). It gives longitude from 0 to 360 WEST;
           here east is positive, from -180 to 180. */
        /* the chasmata: canyons with walls of bright ice (the "wispy" streaks), drawn bright. The gazetteer gives each one's centre and length but not the direction it runs, and the drawing
           code can only draw a long spot east-west or north-south, so each is drawn east-west through its real centre with its
           real length: the direction is not real. heightKm (how wide it is drawn, 20 km) is our own estimate. */
        { kind: 'land', colour: '#F3F2EF', amount: 0.5, spots: [
          { name: 'Avaiki Chasmata', lon: 81, lat: 25, diameterKm: 580, heightKm: 20 },
          { name: 'Galunlati Chasmata', lon: 70, lat: 38, diameterKm: 740, heightKm: 20 },
          { name: 'Pulag Chasma', lon: 93.5, lat: -33, diameterKm: 190, heightKm: 20 },
          { name: 'Vaupas Chasma', lon: 100, lat: -35, diameterKm: 280, heightKm: 20 },
          { name: 'Yamsi Chasmata', lon: 79.5, lat: -28, diameterKm: 380, heightKm: 20 }
        ] },
        /* troughs (fossae), crater chains (catenae) and lines (lineae), drawn in the same way */
        { kind: 'land', colour: '#AEABA6', amount: 0.4, spots: [
          { name: 'Harahvaiti Fossa', lon: -171, lat: -36, diameterKm: 190, heightKm: 20 },
          { name: 'Kirinyaga Linea', lon: -128.8, lat: -1.8, diameterKm: 400, heightKm: 20 },
          { name: 'Koykamou Catena', lon: 116, lat: -70, diameterKm: 110, heightKm: 20 },
          { name: 'Kunlun Linea', lon: 52, lat: 45, diameterKm: 180, heightKm: 20 },
          { name: 'Mouru Catena', lon: 16.5, lat: 48.5, diameterKm: 80, heightKm: 20 },
          { name: 'Onokoro Catenae', lon: 31.5, lat: -44.7, diameterKm: 240, heightKm: 20 },
          { name: 'Parun Fossa', lon: -152, lat: -46.5, diameterKm: 120, heightKm: 20 },
          { name: 'Puchou Catenae', lon: -87, lat: 32, diameterKm: 620, heightKm: 20 },
          { name: 'Thebeksan Catena', lon: -174, lat: -39.5, diameterKm: 220, heightKm: 20 },
          { name: 'Wungaran Catenae', lon: -79, lat: 22.5, diameterKm: 350, heightKm: 20 }
        ] },
        /* named impact craters. The gazetteer lists 48 more craters with no size (Tirawa among them); they are left off until
           sizes are found */
        { kind: 'craters', colour: '#B3B0AB', amount: 0.3, spots: [
          { name: 'Abassi', lon: -146.5, lat: -21.3, diameterKm: 87.2 },
          { name: 'Ambat', lon: 58.3, lat: -76.4, diameterKm: 42.9 },
          { name: 'Amma', lon: 77.3, lat: -26.4, diameterKm: 31.4 },
          { name: 'Amotken', lon: 157.3, lat: 0.7, diameterKm: 64.6 },
          { name: 'Anansi', lon: 146.4, lat: -63, diameterKm: 49 },
          { name: 'Anguta', lon: 170, lat: 25.7, diameterKm: 46.7 },
          { name: 'Atabei', lon: 109.3, lat: 16, diameterKm: 30.4 },
          { name: 'Awonawilona', lon: -150.3, lat: -37.3, diameterKm: 49.8 },
          { name: 'Chingaso', lon: -106, lat: -17.1, diameterKm: 47.8 },
          { name: 'Dangun', lon: 152, lat: 7.2, diameterKm: 77.5 },
          { name: 'Dohitt', lon: -74.1, lat: -18, diameterKm: 93.4 },
          { name: 'Dotet', lon: 155.3, lat: -45.9, diameterKm: 40.4 },
          { name: 'Ehecatl', lon: -175.6, lat: -54.7, diameterKm: 93.6 },
          { name: 'Enkai', lon: 113.7, lat: 38, diameterKm: 48.4 },
          { name: 'Fatu', lon: -176.1, lat: 7.7, diameterKm: 88 },
          { name: 'Fuxi', lon: -124.2, lat: -5.5, diameterKm: 47.2 },
          { name: 'Gborogboro', lon: -162.2, lat: -12.7, diameterKm: 62.5 },
          { name: 'Glooskap', lon: -57.2, lat: -35, diameterKm: 63.2 },
          { name: 'Gmerti', lon: 167.4, lat: -52, diameterKm: 57.2 },
          { name: 'Gucumatz', lon: -175.8, lat: 37, diameterKm: 68.6 },
          { name: 'Huracan', lon: 171.5, lat: 53.2, diameterKm: 71.2 },
          { name: 'Imberombera', lon: 143.3, lat: -33.3, diameterKm: 47.2 },
          { name: 'Imra', lon: -134.2, lat: 19, diameterKm: 28 },
          { name: 'Inktomi', lon: -112.1, lat: -14.1, diameterKm: 47.2 },
          { name: 'Inmar', lon: 58.4, lat: -2.3, diameterKm: 54.8 },
          { name: 'Itciai', lon: 11, lat: -17.8, diameterKm: 39.2 },
          { name: 'Juok', lon: -155, lat: 37.6, diameterKm: 73.8 },
          { name: 'Kanobo', lon: -37.4, lat: -63.8, diameterKm: 75.8 },
          { name: 'Karusakaibo', lon: 139.3, lat: -14.2, diameterKm: 43.4 },
          { name: 'Khutsau', lon: 153.1, lat: 44.5, diameterKm: 52.4 },
          { name: 'Kuksu', lon: 71.3, lat: 25.3, diameterKm: 34.6 },
          { name: 'Kuma', lon: 82.8, lat: 10, diameterKm: 50 },
          { name: 'Kurkyl', lon: -113.7, lat: -39.9, diameterKm: 57.1 },
          { name: 'Ligoupup', lon: -46.2, lat: -14.5, diameterKm: 78.8 },
          { name: 'Lowalangi', lon: 110, lat: -36.5, diameterKm: 53 },
          { name: 'Luli', lon: 116.9, lat: 46.5, diameterKm: 52.4 },
          { name: 'Lumawig', lon: -136.5, lat: 58, diameterKm: 49.8 },
          { name: 'Madumda', lon: -64.8, lat: -36.9, diameterKm: 82.6 },
          { name: 'Maheo', lon: 78.3, lat: 31.6, diameterKm: 29.8 },
          { name: 'Mamaldi', lon: 176, lat: 14, diameterKm: 480 },
          { name: 'Mbir', lon: 48.1, lat: 46.6, diameterKm: 46 },
          { name: 'Mumbi', lon: -131.2, lat: -1.9, diameterKm: 67.2 },
          { name: 'Nainema', lon: 13.6, lat: 25.5, diameterKm: 53.8 },
          { name: 'Napi', lon: -174.8, lat: 26.9, diameterKm: 55.8 },
          { name: 'Nareau', lon: 118.1, lat: -24.9, diameterKm: 73.6 },
          { name: 'Ndu', lon: 68.7, lat: -22.4, diameterKm: 33.4 },
          { name: 'Nishanu', lon: -129, lat: -9, diameterKm: 103.4 },
          { name: 'Nishke', lon: -49, lat: 3.8, diameterKm: 74.2 },
          { name: 'Nzame', lon: -24.9, lat: 9, diameterKm: 119.4 },
          { name: 'Obatala', lon: 90.3, lat: -1.1, diameterKm: 67.2 },
          { name: 'Okikurumi', lon: 109.17, lat: -17.52, diameterKm: 12 },
          { name: 'Olorun', lon: -155.4, lat: 24.7, diameterKm: 58.4 },
          { name: 'Pachacamac', lon: -83.7, lat: -23.4, diameterKm: 46.8 },
          { name: 'Pokoh', lon: 33.6, lat: -71.7, diameterKm: 45.2 },
          { name: 'Pouliuli', lon: 75.6, lat: -16.9, diameterKm: 59.8 },
          { name: 'Powehiwehi', lon: 79.6, lat: -8.2, diameterKm: 271.2 },
          { name: 'Puntan', lon: 67.6, lat: 33.9, diameterKm: 33 },
          { name: 'Purusa', lon: -167.8, lat: -21.2, diameterKm: 96.7 },
          { name: 'Quwai', lon: -66, lat: 19.6, diameterKm: 38.8 },
          { name: 'Samni', lon: -90.7, lat: -47.7, diameterKm: 101.4 },
          { name: 'Seveki', lon: -164.7, lat: 12.9, diameterKm: 89.1 },
          { name: 'Shedi', lon: 13.2, lat: -53.5, diameterKm: 47.6 },
          { name: 'Shuzanghu', lon: -10.3, lat: -74.9, diameterKm: 47.8 },
          { name: 'Singbonga', lon: -146.9, lat: -54.8, diameterKm: 60.8 },
          { name: 'Talapas', lon: 18.2, lat: -16.7, diameterKm: 51.6 },
          { name: 'Tane', lon: -57.4, lat: -12.5, diameterKm: 82.6 },
          { name: 'Tasheting', lon: -55.5, lat: -59, diameterKm: 60.8 },
          { name: 'Tawa', lon: -175.2, lat: 17.9, diameterKm: 62.2 },
          { name: 'Tsuki Yomi', lon: -43.8, lat: 35, diameterKm: 35 },
          { name: 'Tulpar', lon: -158.6, lat: 56.1, diameterKm: 70.4 },
          { name: 'Tuwale', lon: 117.6, lat: -78, diameterKm: 59.6 },
          { name: 'Utleygon', lon: 165.1, lat: -20.1, diameterKm: 58.2 },
          { name: 'Vatea', lon: -150.4, lat: 16, diameterKm: 96.6 },
          { name: 'Wak', lon: 165.7, lat: 29.6, diameterKm: 57.8 },
          { name: 'Wakonda', lon: 90.3, lat: 48.6, diameterKm: 123 },
          { name: 'Wende', lon: 133.6, lat: -56.3, diameterKm: 83 },
          { name: 'Woyengi', lon: 65.5, lat: 13.7, diameterKm: 43 },
          { name: 'Wulbari', lon: -88.9, lat: 67, diameterKm: 33 },
          { name: 'Xowalaci', lon: -56.3, lat: 2.4, diameterKm: 60 },
          { name: 'Yehl', lon: 37.6, lat: 38, diameterKm: 36.8 },
          { name: 'Zicum', lon: -111.2, lat: -50.9, diameterKm: 76.8 }
        ] }
      ]
    },
    atmosphere: {
      /* NASA gives no pressure or height for Rhea's exosphere, so there are no layers. */
      summary: 'Almost none. In 2010 the Cassini spacecraft found a very thin layer of oxygen and carbon dioxide around Rhea, called an exosphere. The oxygen is about 5 trillion times thinner than the air on Earth: far too thin to breathe or to slow a spaceship down.',
      layers: []
    },
    /* The dive comes down over Mamaldi (IAU centre 14, 184 W = 176). Nothing has landed on Rhea. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Mamaldi, the largest named crater on Rhea. Nothing has ever landed on Rhea', lookAt: { lon: 176, lat: 14 } },
    /* Where it is on any date, for the map. The pole of the orbit is JPL's (mean orbital elements table); angleDeg and degPerDay are fitted to JPL Horizons positions by
       tools/space/make-moon-orbits.js. */
    orbit: { epochJd: 2461385.5, angleDeg: 122.16, degPerDay: 79.690024, poleRaDeg: 40.6, poleDecDeg: 83.5 },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturniansatfact.html',
      'https://science.nasa.gov/saturn/moons/rhea/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=73_Rhea'
    ]
  });
})();
