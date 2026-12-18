/* Space Explorer body file: Titan, the largest moon of Saturn. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'titan',
    name: 'Titan',
    type: 'moon',
    parent: 'saturn',
    sunDistanceKm: null,
    /* NASA Saturnian satellite fact sheet: semi-major axis, 1,221.87 thousand km */
    orbitKm: 1221870,
    solidSurface: true,
    facts: {
      /* fact sheet: mean radius 2,575 km, so 5,150 km across */
      diameter:    { value: 5150, unit: 'km', text: 'About 5,150 km across. Titan is the largest moon of Saturn and the second largest moon in the solar system: only Jupiter\'s Ganymede is bigger, by 2 percent. Titan is bigger than our Moon and even larger than the planet Mercury.' },
      /* NASA gives no gravity figure for Titan */
      gravity:     { value: null, unit: null, text: 'Much weaker than Earth\'s, because Titan has far less mass than Earth. That weak pull holds on to the air less tightly, which is one reason the air reaches so high.' },
      day:         { value: null, unit: null, text: 'It spins once every 15.945 Earth days (15 days and 22 hours), the same time it takes to go round Saturn, so it always shows the same side to the planet, as our Moon does to Earth.' },
      year:        { value: null, unit: null, text: 'It goes round Saturn once every 15 days and 22 hours. It travels round the Sun with Saturn about every 29 Earth years, so each season on Titan lasts more than seven Earth years.' },
      temperature: { value: -179, unit: '°C', text: 'About -179 °C at the surface. It is so cold that water ice is as hard as rock and acts like rock does on Earth.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'From space, a fuzzy orange ball: a thick smog-like haze hides the whole surface. Underneath is a world that looks surprisingly like Earth, with rivers, lakes and seas, clouds and rain. But the liquid is not water: it is methane and ethane, which are gases on Earth. Huge seas lie near the north pole, and around the equator stretch vast fields of dark dunes made of grains like coffee grounds. Titan has few craters, so its surface is fairly young.' },
      missions:    { value: null, unit: null, text: 'Christiaan Huygens discovered Titan on 25 March 1655. Pioneer 11 flew through Saturn\'s system on 1 September 1979, and the Voyager spacecraft that followed in 1980 and 1981 measured Titan\'s air and surface temperature. Cassini made 127 close flybys of Titan over 13 years. On 14 January 2005 the Huygens probe parachuted through the haze for about two and a half hours and landed on a flat plain of icy pebbles: the most distant landing ever made. NASA\'s Dragonfly, a flying drone, will launch to Titan in 2028.' }
    },
    look: {
      base: '#9C6E36', shade: '#2E1C0C',
      features: [
        /* Names, centres and sizes of every feature below are from the IAU Gazetteer of Planetary Nomenclature
           (planetarynames.wr.usgs.gov). It gives longitude from 0 to 360 WEST; here east is positive, from -180 to 180.
           The great dark dune seas (Belet, Shangri-La, Fensal, Aztlan, Senkyo) are albedo features with no IAU size,
           so they are not drawn as spots of their own: the darker ground between the bright highlands stands for them. */
        /* bright highlands: regiones and terrae */
        { kind: 'land', colour: '#C9A46A', amount: 0.3, spots: [
          { name: 'Xanadu', lon: -100, lat: -15, diameterKm: 3400 },
          { name: 'Tui Regio', lon: -124.9, lat: -24.5, diameterKm: 1200 },
          { name: 'Hotei Regio', lon: -78, lat: -26, diameterKm: 500 },
          { name: 'Concordia Regio', lon: 119, lat: -20, diameterKm: 1500 },
          { name: 'Hetpet Regio', lon: 68, lat: -22, diameterKm: 1080 },
          { name: 'Ochumare Regio', lon: 11.9, lat: 10.4, diameterKm: 939 },
          { name: 'Paititi Terra', lon: 110.61, lat: 20.22, diameterKm: 2100 },
          { name: 'Tollan Terra', lon: 37.3, lat: 6.4, diameterKm: 800 },
          { name: 'Yalaing Terra', lon: 36, lat: -19.5, diameterKm: 980 },
          { name: 'Garotman Terra', lon: 12, lat: -13.5, diameterKm: 970 },
          { name: 'Tsiipiya Terra', lon: 19.88, lat: 2.83, diameterKm: 573.24 }
        ] },
        /* mountain ranges and Sotra Patera. The ranges beside the Huygens landing site are drawn as they are listed. */
        { kind: 'land', colour: '#E2CBA0', amount: 0.3, spots: [
          { name: 'Echoriath Montes', lon: 146.2, lat: -7.4, diameterKm: 930 },
          { name: 'Dolmed Montes', lon: 143.2, lat: -11.6, diameterKm: 400 },
          { name: 'Rerir Montes', lon: 147.9, lat: -4.8, diameterKm: 370 },
          { name: 'Mindolluin Montes', lon: 151.04, lat: -3.3, diameterKm: 340 },
          { name: 'Gram Montes', lon: 152.1, lat: -9.9, diameterKm: 260 },
          { name: 'Angmar Montes', lon: 138.1, lat: -10, diameterKm: 230 },
          { name: 'Merlock Montes', lon: 148.2, lat: -8.9, diameterKm: 200 },
          { name: 'Irensaga Montes', lon: 147.29, lat: -5.68, diameterKm: 194 },
          { name: 'Taniquetil Montes', lon: 146.74, lat: -3.67, diameterKm: 130 },
          { name: 'Lithui Montes', lon: -112.56, lat: 84.68, diameterKm: 200 },
          { name: 'Luin Montes', lon: 36.26, lat: 81.98, diameterKm: 156 },
          { name: 'Mithrim Montes', lon: -127.42, lat: -2.16, diameterKm: 147 },
          { name: 'Moria Montes', lon: 169.55, lat: 15.05, diameterKm: 107 },
          { name: 'Misty Montes', lon: -62.44, lat: 56.8, diameterKm: 73 },
          { name: 'Doom Mons', lon: -40.42, lat: -14.65, diameterKm: 63 },
          { name: 'Sotra Patera', lon: -40, lat: -14.54, diameterKm: 40 }
        ] },
        /* seas (maria) and the largest lakes (lacus) of liquid methane and ethane, near the poles */
        { kind: 'land', colour: '#2B2622', amount: 0.3, spots: [
          { name: 'Kraken Mare', lon: 50, lat: 68, diameterKm: 1170 },
          { name: 'Ligeia Mare', lon: 112.1, lat: 79.7, diameterKm: 500 },
          { name: 'Punga Mare', lon: 20.3, lat: 85.1, diameterKm: 380 },
          { name: 'Ontario Lacus', lon: 177, lat: -72, diameterKm: 235 },
          { name: 'Jingpo Lacus', lon: 24, lat: 73, diameterKm: 240 },
          { name: 'Hammar Lacus', lon: 51.71, lat: 48.6, diameterKm: 200 },
          { name: 'Mackay Lacus', lon: -97.53, lat: 78.32, diameterKm: 180 },
          { name: 'Muggel Lacus', lon: 156.5, lat: 84.44, diameterKm: 170 },
          { name: 'Sionascaig Lacus', lon: 81.88, lat: -41.52, diameterKm: 143.2 },
          { name: 'Ladoga Lacus', lon: -26.1, lat: 74.8, diameterKm: 110 },
          { name: 'Bolsena Lacus', lon: -10.28, lat: 75.75, diameterKm: 101 }
        ] },
        /* named impact craters: Titan has very few */
        { kind: 'craters', colour: '#D3BC8E', amount: 0.2, spots: [
          { name: 'Menrva', lon: -87.2, lat: 20.1, diameterKm: 392 },
          { name: 'Forseti', lon: -10.4, lat: 25.53, diameterKm: 145 },
          { name: 'Afekan', lon: 159.7, lat: 25.8, diameterKm: 115 },
          { name: 'Hano', lon: 14.9, lat: 40.3, diameterKm: 100 },
          { name: 'Selk', lon: 161, lat: 7, diameterKm: 80 },
          { name: 'Sinlap', lon: -16, lat: 11.3, diameterKm: 80 },
          { name: 'Soi', lon: -140.9, lat: 24.3, diameterKm: 75 },
          { name: 'Ihi', lon: -165.12, lat: -7.82, diameterKm: 42 },
          { name: 'Momoy', lon: -44.6, lat: 11.6, diameterKm: 40 },
          { name: 'Ksa', lon: -65.4, lat: 14, diameterKm: 29 },
          { name: 'Beag', lon: -169.55, lat: -34.74, diameterKm: 27 },
          { name: 'Mystis', lon: 165.14, lat: 0.07, diameterKm: 20 }
        ] },
        /* the thick orange haze that wraps the whole moon */
        { kind: 'clouds', colour: '#D9A04A', amount: 1 },
        { kind: 'glow', colour: '#E3A955', amount: 0.4 }
      ]
    },
    atmosphere: {
      summary: 'Thick: about 95 percent nitrogen and 5 percent methane, with small amounts of other carbon-rich chemicals. Titan is the only moon with a thick atmosphere. At the surface it presses down about 60 percent harder than Earth\'s air, like being 15 metres under the sea.',
      /* NASA gives the air's height (about 600 km), its make-up and the surface temperature, but no pressure in bars
         and no heights for the haze or cloud layers, so there is one layer and the other figures are null. */
      layers: [
        { name: 'Haze, clouds and air', bottomKm: 0, topKm: 600,
          tempBottomC: -179, tempTopC: null, pressureBottomBar: null, pressureTopBar: null, windKmh: null,
          madeOf: 'Nitrogen and methane, with an orange smog of carbon-rich chemicals',
          note: 'A thick orange smog hides the ground until you are low down. Methane forms clouds here and sometimes falls as rain, filling rivers, lakes and seas. The air reaches about 10 times higher than Earth\'s.' }
      ]
    },
    /* The dive comes down where the Huygens probe landed: NASA gives 10.25 S, 192.32 W (167.68 E). */
    descent: { startKm: 600, endKm: 0, endLabel: 'the pebbly plain where the Huygens probe landed on 14 January 2005', lookAt: { lon: 167.68, lat: -10.25 } },
    /* Where it is on any date, for the map. The pole of the orbit and its stretch (e, w, node, Papsis, Pnode) are JPL's
       (mean orbital elements table); angleDeg and degPerDay are fitted to JPL Horizons positions by
       tools/space/make-moon-orbits.js. */
    orbit: { epochJd: 2461385.5, angleDeg: 16.51, degPerDay: 22.576839, poleRaDeg: 36.4, poleDecDeg: 84, e: 0.029, periDeg: 170.77, periDegPerDay: 0.001409 },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturniansatfact.html',
      'https://science.nasa.gov/saturn/moons/titan/facts/',
      'https://science.nasa.gov/saturn/moons/titan/exploration/',
      'https://science.nasa.gov/mission/cassini-huygens/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=74_Titan'
    ]
  });
})();
