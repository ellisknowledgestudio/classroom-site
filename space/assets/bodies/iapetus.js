/* Space Explorer body file: Iapetus, the two-toned moon of Saturn, with a mountain ridge round its equator. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'iapetus',
    name: 'Iapetus',
    type: 'moon',
    parent: 'saturn',
    sunDistanceKm: null,
    /* NASA Saturnian satellite fact sheet: semi-major axis, 3,560.85 thousand km */
    orbitKm: 3560850,
    solidSurface: true,
    facts: {
      /* science.nasa.gov: "a mean radius of 457 miles (736 kilometers)", so 1,472 km across. The fact sheet gives radii of 746 x 746 x 712 km. */
      diameter:    { value: 1472, unit: 'km', text: 'About 1,472 km across: the third largest moon of Saturn.' },
      /* NASA's pages read give no gravity figure for Iapetus */
      gravity:     { value: null, unit: null, text: 'Weak, because Iapetus is much smaller than our Moon. NASA\'s pages give no figure.' },
      day:         { value: null, unit: null, text: 'It spins very slowly: once every 79 Earth days, the same time it takes to go round Saturn, so it always keeps the same face towards the planet.' },
      year:        { value: null, unit: null, text: 'It goes round Saturn once every 79 Earth days, far out at 3,561,000 km: almost three times as far as Titan. Its orbit is tipped, so it is the only large moon with a good view of Saturn\'s rings. It travels round the Sun with Saturn about every 29.4 Earth years.' },
      temperature: { value: null, unit: null, text: 'Extremely cold. NASA\'s pages give no figure for Iapetus.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'A moon with two faces. The side that faces forwards as it travels is as dark as coal, with a slightly reddish tint; the other side is bright ice, about ten times as bright. The dark side seems to be dusty material that soaks up sunlight, so its ice warms and moves away to the colder, brighter side. Right round the equator runs a chain of mountains about 10 km high. It is about three quarters ice and one quarter rock.' },
      missions:    { value: null, unit: null, text: 'Giovanni Cassini discovered Iapetus on 25 October 1671. It is named after a Titan from Greek myths. Voyager 1 and 2 saw its dark and bright sides up close in 1980 and 1981, and the Cassini spacecraft flew close past in September 2007.' }
    },
    look: {
      base: '#D9D4C8', shade: '#2C2A27',
      features: [
        /* Names, centres and sizes of every feature below are from the IAU Gazetteer of Planetary Nomenclature
           (planetarynames.wr.usgs.gov, its list of all features on Iapetus). It gives longitude from 0 to 360 WEST;
           here east is positive, from -180 to 180. */
        /* Cassini Regio, the dark region. The gazetteer gives its centre but no size. NASA says the leading hemisphere
           (the half that faces forwards) is dark, so it is drawn as a round patch half-way round Iapetus across: 2,312 km,
           which is pi x NASA's mean radius of 736 km (our own arithmetic). The real edge is ragged, and the poles are bright.
           The two bright lands, Roncevaux Terra and Saragossa Terra, are not drawn as patches: the bright base colour stands
           for them */
        { kind: 'land', colour: '#3A2E26', amount: 0.9, spots: [
          { name: 'Cassini Regio', lon: -92.6, lat: -28.1, diameterKm: 2312 }
        ] },
        /* named impact craters */
        { kind: 'craters', colour: '#8F877A', amount: 0.3, spots: [
          { name: 'Abisme', lon: -92.92, lat: 37.53, diameterKm: 767.74 },
          { name: 'Acelin', lon: -154.9, lat: 42.7, diameterKm: 38 },
          { name: 'Adelroth', lon: 176.4, lat: 6.6, diameterKm: 57 },
          { name: 'Almeric', lon: 84, lat: 53.4, diameterKm: 43 },
          { name: 'Anseïs', lon: 69.2, lat: -40.7, diameterKm: 48 },
          { name: 'Astor', lon: 38.8, lat: 14.9, diameterKm: 122 },
          { name: 'Baligant', lon: 135.1, lat: 16.4, diameterKm: 66 },
          { name: 'Basan', lon: 165.3, lat: 33.3, diameterKm: 76 },
          { name: 'Basbrun', lon: -111.8, lat: -52, diameterKm: 80 },
          { name: 'Basile', lon: 172.1, lat: -0.7, diameterKm: 6 },
          { name: 'Berenger', lon: 140.3, lat: 62.1, diameterKm: 84 },
          { name: 'Besgun', lon: 50.2, lat: 76, diameterKm: 56 },
          { name: 'Bevon', lon: -93, lat: 70.7, diameterKm: 48 },
          { name: 'Bramimond', lon: -178, lat: 38, diameterKm: 200 },
          { name: 'Charlemagne', lon: 101.2, lat: 55, diameterKm: 95 },
          { name: 'Clarin', lon: -71.6, lat: 18.3, diameterKm: 84 },
          { name: 'Climborin', lon: -116.9, lat: 30.4, diameterKm: 49 },
          { name: 'Corsablis', lon: -114.2, lat: 0.9, diameterKm: 73 },
          { name: 'Dapamort', lon: -84.9, lat: 36.6, diameterKm: 49 },
          { name: 'Engelier', lon: 95.3, lat: -40.5, diameterKm: 504 },
          { name: 'Escremiz', lon: -173.5, lat: 1.6, diameterKm: 0.06 },
          { name: 'Eudropin', lon: 139.3, lat: 0.9, diameterKm: 42 },
          { name: 'Falsaron', lon: -82.6, lat: 33.8, diameterKm: 424 },
          { name: 'Ganelon', lon: -19.8, lat: -44.3, diameterKm: 230 },
          { name: 'Garlon', lon: 119.5, lat: -3.2, diameterKm: 47 },
          { name: 'Geboin', lon: -173.4, lat: 58.6, diameterKm: 81 },
          { name: 'Gerin', lon: 127, lat: -45.6, diameterKm: 445 },
          { name: 'Godefroy', lon: 110.9, lat: 71.9, diameterKm: 63 },
          { name: 'Grandoyne', lon: 145.5, lat: 17.7, diameterKm: 65 },
          { name: 'Hamon', lon: 90, lat: 10.6, diameterKm: 96 },
          { name: 'Ivon', lon: 45, lat: 18, diameterKm: 100 },
          { name: 'Johun', lon: -83.4, lat: 12.4, diameterKm: 64 },
          { name: 'Jurfaleu', lon: -2.5, lat: 13, diameterKm: 107 },
          { name: 'Lorant', lon: -159.8, lat: 65.2, diameterKm: 44 },
          { name: 'Malprimis', lon: -118.2, lat: -15.2, diameterKm: 377 },
          { name: 'Malun', lon: -41.3, lat: 5.9, diameterKm: 121 },
          { name: 'Margaris', lon: -135.8, lat: 27.7, diameterKm: 75 },
          { name: 'Marsilion', lon: -176.1, lat: 39.2, diameterKm: 136 },
          { name: 'Matthay', lon: 172.6, lat: -3.5, diameterKm: 58 },
          { name: 'Milon', lon: 89.8, lat: 67.9, diameterKm: 119 },
          { name: 'Naimon', lon: 30.7, lat: 9.3, diameterKm: 244 },
          { name: 'Nevelon', lon: 163, lat: -33.2, diameterKm: 49 },
          { name: 'Ogier', lon: 84.9, lat: 42.5, diameterKm: 100 },
          { name: 'Oliver', lon: 159.2, lat: 62.5, diameterKm: 113 },
          { name: 'Othon', lon: 12.2, lat: 33.3, diameterKm: 86 },
          { name: 'Pinabel', lon: -33, lat: -39, diameterKm: 83 },
          { name: 'Priamon', lon: 173, lat: 1.5, diameterKm: 17 },
          { name: 'Rabel', lon: -166.2, lat: -64.4, diameterKm: 91 },
          { name: 'Roland', lon: -25.2, lat: 73.3, diameterKm: 144 },
          { name: 'Rugis', lon: -99, lat: -0.1, diameterKm: 19 },
          { name: 'Samson', lon: 61.4, lat: 6.5, diameterKm: 33 },
          { name: 'Thierry', lon: -8, lat: -55, diameterKm: 110 },
          { name: 'Tibbald', lon: 2, lat: 57, diameterKm: 160 },
          { name: 'Timozel', lon: 147.7, lat: -9.9, diameterKm: 58 },
          { name: 'Torleu', lon: 171.6, lat: -0.2, diameterKm: 8 },
          { name: 'Turgis', lon: -28.4, lat: 16.9, diameterKm: 580 },
          { name: 'Turpin', lon: -1.4, lat: 47.7, diameterKm: 87 },
          { name: 'Valdebron', lon: -104.4, lat: 29.6, diameterKm: 49 }
        ] },
        /* the named mountains of the equatorial ridge, all on the equator. The ridge really does run east-west, so these
           directions are real. Each has its IAU length; heightKm (how wide it is drawn, 20 km) is our own estimate */
        { kind: 'land', colour: '#F1EDE2', amount: 0.5, spots: [
          { name: 'Carcassone Montes', lon: 143.3, lat: 0, diameterKm: 740, heightKm: 20 },
          { name: 'Cordova Mons', lon: 153.8, lat: 0, diameterKm: 85, heightKm: 20 },
          { name: 'Gayne Mons', lon: -176, lat: 0, diameterKm: 65, heightKm: 20 },
          { name: 'Haltile Mons', lon: 169.6, lat: 0, diameterKm: 45, heightKm: 20 },
          { name: 'Seville Mons', lon: 13.7, lat: 0, diameterKm: 69, heightKm: 20 },
          { name: 'Sorence Mons', lon: 166.3, lat: 0, diameterKm: 46, heightKm: 20 },
          { name: 'Toledo Montes', lon: -136, lat: 0, diameterKm: 1100, heightKm: 20 },
          { name: 'Tortelosa Montes', lon: -64.7, lat: 0, diameterKm: 294, heightKm: 20 },
          { name: 'Valterne Mons', lon: -170.6, lat: 0, diameterKm: 50, heightKm: 20 }
        ] }
      ]
    },
    atmosphere: {
      /* NASA's pages read mention no air around Iapetus, so there are no layers. */
      summary: 'No air. Iapetus is a ball of ice and rock with nothing to breathe and nothing to slow a spaceship down.',
      layers: []
    },
    /* The dive comes down over Toledo Montes (IAU centre 0, 136 W = -136). Nothing has landed on Iapetus. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Toledo Montes, part of the mountain ridge round the equator of Iapetus. Nothing has ever landed on Iapetus', lookAt: { lon: -136, lat: 0 } },
    /* Where it is on any date, for the map. The pole is JPL's (mean orbital elements table: the steady plane the orbit swings about), as are the tilt (7.6 degrees), e and the
       rates of the swing and of the closest point; the rest is fitted to JPL Horizons positions by tools/space/make-moon-orbits.js. */
    orbit: { epochJd: 2461385.5, angleDeg: 144.26, degPerDay: 4.538279, poleRaDeg: 288.7, poleDecDeg: 78.9, e: 0.028, periDeg: 282.5, periDegPerDay: 0.000593, swing: { tiltDeg: 7.6, nodeDeg: 285.1, nodeDegPerDay: -0.000315 } },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturniansatfact.html',
      'https://science.nasa.gov/saturn/moons/iapetus/',
      'https://planetarynames.wr.usgs.gov/SearchResults?Target=76_Iapetus'
    ]
  });
})();
