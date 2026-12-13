/* Space Explorer body file: Callisto, the outermost large moon of Jupiter. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'callisto',
    name: 'Callisto',
    type: 'moon',
    parent: 'jupiter',
    sunDistanceKm: null,
    /* NASA Jovian satellite fact sheet: semi-major axis, 1,882.7 thousand km */
    orbitKm: 1882700,
    solidSurface: true,
    facts: {
      /* fact sheet: mean radius 2,410.3 km, so 4,820.6 km across. JPL's Galileo fact sheet says 4,806 km. */
      diameter:    { value: 4821, unit: 'km', text: 'About 4,821 km across. Callisto is the second largest moon of Jupiter and the third largest moon in the solar system. It is almost as big as the planet Mercury.' },
      /* NASA/JPL gives gravity only as 0.127 times Earth's, so there is no figure in m/s² */
      gravity:     { value: null, unit: null, text: 'About an eighth of Earth\'s (0.127 times). You could jump about eight times as high here.' },
      day:         { value: null, unit: null, text: 'It spins once every 16.689 Earth days, the same time it takes to go round Jupiter, so it always points the same side towards the planet.' },
      year:        { value: null, unit: null, text: 'It goes round Jupiter once every 16.689 Earth days (about 17). It travels round the Sun with Jupiter about every 12 Earth years.' },
      /* JPL Galileo fact sheet: subsolar temperature 168 K, equatorial subsurface temperature 126 K. No average is given. */
      temperature: { value: null, unit: null, text: 'Bitterly cold. Even where the Sun is straight overhead the surface only reaches about -105 °C, and just under the ground at the equator it is about -147 °C.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'A dark ball of dirty ice and rock, covered from pole to pole in craters. Its surface is about 4 billion years old: the oldest and most heavily cratered in the solar system. It looks as if it has been sprinkled with bright white dots, which are crater peaks capped with water ice. Some craters are bowl-shaped and some giant ones have many rings around them, like ripples frozen in a pond. Scientists think there may be a salty ocean hidden about 250 km below the surface, but they are not sure it exists.' },
      missions:    { value: null, unit: null, text: 'Galileo Galilei discovered Callisto on 7 January 1610, along with Io, Europa and Ganymede. NASA\'s Galileo spacecraft studied it closely while orbiting Jupiter until 2003, and in 1997 found its very thin carbon dioxide air. The Cassini and New Horizons spacecraft have also studied Callisto. It is on the list of places beyond Earth where life might be possible.' }
    },
    look: {
      base: '#5F564B', shade: '#1E1B17',
      features: [
        /* Names, centres and sizes of every feature below are IAU (WGPSN) values, read from Wikipedia's lists of
           geological features and of craters on Callisto (in sources), because the IAU gazetteer site could not be
           read from the scheduled run. The list of geological features prints east longitude from 0 to 360 and the
           list of craters prints east or west; here west is a negative number. */
        /* all 4 named large ringed features: giant old impact scars with rings of ridges around them.
           The IAU size is the full width of the rings. */
        { kind: 'land', colour: '#857868', amount: 0.3, spots: [
          { name: 'Adlinda', lon: -35.6, lat: -48.5, diameterKm: 840 },
          { name: 'Asgard', lon: -139.9, lat: 32.2, diameterKm: 1400 },
          { name: 'Utgard', lon: -134, lat: 45, diameterKm: 610 },
          { name: 'Valhalla', lon: -56, lat: 14.7, diameterKm: 3000 }
        ] },
        /* Kol Facula, the one named bright patch */
        { kind: 'land', colour: '#A89C8A', amount: 0.3, spots: [
          { name: 'Kol Facula', lon: -77.3, lat: 4.5, diameterKm: 390 }
        ] },
        /* all 8 named catenae: straight chains of craters. The list gives each one's centre and length but not the
           direction it runs, and the drawing code can only draw a long spot east-west, so each is drawn east-west
           through its real centre with its real length: the direction is not real.
           heightKm (how wide the chain is drawn, 25 km) is our own estimate. */
        { kind: 'craters', colour: '#C9C0B0', amount: 0.3, spots: [
          { name: 'Eikin Catena', lon: -15.5, lat: -8.9, diameterKm: 223.1, heightKm: 25 },
          { name: 'Fimbulthul Catena', lon: -64.8, lat: 8.2, diameterKm: 287, heightKm: 25 },
          { name: 'Geirvimul Catena', lon: 12.8, lat: 48.9, diameterKm: 113.1, heightKm: 25 },
          { name: 'Gipul Catena', lon: -54.2, lat: 68.5, diameterKm: 641, heightKm: 25 },
          { name: 'Gomul Catena', lon: -47.1, lat: 35.5, diameterKm: 342.6, heightKm: 25 },
          { name: 'Gunntro Catena', lon: 16.9, lat: -19.5, diameterKm: 149, heightKm: 25 },
          { name: 'Sid Catena', lon: -103.9, lat: 49.2, diameterKm: 81.4, heightKm: 25 },
          { name: 'Svol Catena', lon: -37.2, lat: 10.6, diameterKm: 161, heightKm: 25 }
        ] },
        /* 140 of the 141 named craters in the list, drawn bright: their rims and peaks are capped with water ice.
           Vili is left off: the list prints its longitude as 215.9 W, which cannot be right as printed. */
        { kind: 'craters', colour: '#DAD3C4', amount: 0.4, spots: [
          { name: 'Adal', lon: -79.7, lat: 75.5, diameterKm: 41.7 },
          { name: 'Aegir', lon: -103.8, lat: -45.8, diameterKm: 53.9 },
          { name: 'Agloolik', lon: -82.4, lat: -47.7, diameterKm: 61.6 },
          { name: 'Ägröi', lon: -10.9, lat: 43.2, diameterKm: 67.4 },
          { name: 'Ahti', lon: -102.4, lat: 41.4, diameterKm: 54.8 },
          { name: 'Ajleke', lon: -101.4, lat: 22.7, diameterKm: 70 },
          { name: 'Akycha', lon: 41.3, lat: 72.6, diameterKm: 81 },
          { name: 'Alfr', lon: 137.3, lat: -9.9, diameterKm: 96 },
          { name: 'Áli', lon: -55.9, lat: 59, diameterKm: 32.9 },
          { name: 'Ánarr', lon: -0.5, lat: 44, diameterKm: 41.7 },
          { name: 'Arcas', lon: -67.5, lat: -85.6, diameterKm: 60.9 },
          { name: 'Askr', lon: 35.9, lat: 51.8, diameterKm: 68.8 },
          { name: 'Audr', lon: -80.6, lat: -30.9, diameterKm: 80.8 },
          { name: 'Austri', lon: -64.5, lat: -80.9, diameterKm: 15 },
          { name: 'Aziren', lon: -178.2, lat: 35.4, diameterKm: 55.6 },
          { name: 'Balkr', lon: -11.7, lat: 28.9, diameterKm: 68 },
          { name: 'Barri', lon: -70.5, lat: -31.5, diameterKm: 69 },
          { name: 'Bavörr', lon: -20, lat: 49.1, diameterKm: 85.3 },
          { name: 'Beli', lon: -80.2, lat: 62.6, diameterKm: 55.6 },
          { name: 'Biflindi', lon: -74.1, lat: -53.6, diameterKm: 58 },
          { name: 'Bragi', lon: -60.7, lat: 75.5, diameterKm: 61.8 },
          { name: 'Brami', lon: -19, lat: 28.8, diameterKm: 75.7 },
          { name: 'Bran', lon: 154.4, lat: -24.2, diameterKm: 78 },
          { name: 'Buga', lon: 36.1, lat: 22.3, diameterKm: 59 },
          { name: 'Buri', lon: -45.5, lat: -37.5, diameterKm: 86 },
          { name: 'Burr', lon: -134.5, lat: 42.7, diameterKm: 75.4 },
          { name: 'Dag', lon: -73.3, lat: 58.5, diameterKm: 46.6 },
          { name: 'Danr', lon: -76.9, lat: 62.5, diameterKm: 45.2 },
          { name: 'Debegey', lon: -166.2, lat: 10.2, diameterKm: 125 },
          { name: 'Dia', lon: -50.5, lat: 73, diameterKm: 34.4 },
          { name: 'Doh', lon: -141.4, lat: 30.6, diameterKm: 59.5 },
          { name: 'Dryops', lon: -34.8, lat: 80, diameterKm: 31.5 },
          { name: 'Durinn', lon: -89.1, lat: 67, diameterKm: 51.6 },
          { name: 'Egdir', lon: -35.9, lat: 33.9, diameterKm: 60.6 },
          { name: 'Egres', lon: -176.6, lat: 42.5, diameterKm: 45.5 },
          { name: 'Erlik', lon: -1.3, lat: 66.8, diameterKm: 26.6 },
          { name: 'Fadir', lon: -12.6, lat: 56.6, diameterKm: 78.6 },
          { name: 'Fili', lon: 10.3, lat: 64.2, diameterKm: 31.7 },
          { name: 'Finnr', lon: -4.3, lat: 15.5, diameterKm: 80 },
          { name: 'Freki', lon: 8.3, lat: 79.8, diameterKm: 55 },
          { name: 'Frodi', lon: -139.9, lat: 68.4, diameterKm: 45.9 },
          { name: 'Fulla', lon: -108.1, lat: 74, diameterKm: 58.9 },
          { name: 'Fulnir', lon: -35.3, lat: 60.1, diameterKm: 43.1 },
          { name: 'Gandalfr', lon: -63.6, lat: -80.5, diameterKm: 17 },
          { name: 'Geri', lon: 6.2, lat: 66.7, diameterKm: 38.9 },
          { name: 'Ginandi', lon: -52.1, lat: -85.3, diameterKm: 44.4 },
          { name: 'Gisl', lon: -34.6, lat: 57.2, diameterKm: 37 },
          { name: 'Gloi', lon: 115, lat: 49, diameterKm: 115.3 },
          { name: 'Göll', lon: 40.3, lat: 57.3, diameterKm: 55.4 },
          { name: 'Göndul', lon: -114.1, lat: 60, diameterKm: 45.5 },
          { name: 'Grimr', lon: 145.4, lat: 41.5, diameterKm: 103.2 },
          { name: 'Gunnr', lon: -104.7, lat: 64.6, diameterKm: 61.1 },
          { name: 'Gymir', lon: -48.8, lat: 63.7, diameterKm: 40.6 },
          { name: 'Hábrok', lon: -131.9, lat: 76.2, diameterKm: 37.2 },
          { name: 'Haki', lon: 44.9, lat: 25, diameterKm: 72.2 },
          { name: 'Hár', lon: 2, lat: -3.5, diameterKm: 52.2 },
          { name: 'Heimdall', lon: 3, lat: -63.5, diameterKm: 210 },
          { name: 'Hepti', lon: -23.4, lat: 64.5, diameterKm: 48.6 },
          { name: 'Hijsi', lon: -171.5, lat: 63.1, diameterKm: 54.1 },
          { name: 'Hödr', lon: -89.2, lat: 69.1, diameterKm: 76.5 },
          { name: 'Hoenir', lon: 99.1, lat: -33.7, diameterKm: 81.1 },
          { name: 'Högni', lon: -4.8, lat: -11.8, diameterKm: 76 },
          { name: 'Höldr', lon: -108.2, lat: 43.9, diameterKm: 68.1 },
          { name: 'Igaluk', lon: 44, lat: 5.6, diameterKm: 111.7 },
          { name: 'Ilma', lon: -167.2, lat: -29.9, diameterKm: 102 },
          { name: 'Ivarr', lon: 38.6, lat: -5.8, diameterKm: 73.1 },
          { name: 'Jalkr', lon: -82.7, lat: -38.6, diameterKm: 93.5 },
          { name: 'Jumal', lon: -118, lat: 58.9, diameterKm: 58.5 },
          { name: 'Jumo', lon: -11.8, lat: 65.7, diameterKm: 43.6 },
          { name: 'Kári', lon: -116.3, lat: 48.2, diameterKm: 34.5 },
          { name: 'Karl', lon: 29.4, lat: 56.4, diameterKm: 34 },
          { name: 'Keelut', lon: -90.9, lat: -76.8, diameterKm: 64 },
          { name: 'Kul\'', lon: -121.9, lat: 62.9, diameterKm: 40.5 },
          { name: 'Lempo', lon: 40.1, lat: -25.2, diameterKm: 41.3 },
          { name: 'Ljekio', lon: -162.3, lat: 49.1, diameterKm: 23.8 },
          { name: 'Lodurr', lon: 89.9, lat: -50.8, diameterKm: 72 },
          { name: 'Lofn', lon: -22.3, lat: -56.5, diameterKm: 200 },
          { name: 'Loni', lon: 145.7, lat: -3.6, diameterKm: 85 },
          { name: 'Losy', lon: 36.7, lat: 65.3, diameterKm: 62.1 },
          { name: 'Lycaon', lon: -5.9, lat: -45.4, diameterKm: 59 },
          { name: 'Maderatcha', lon: -95.3, lat: 30.7, diameterKm: 66.2 },
          { name: 'Mera', lon: -75.2, lat: 64.1, diameterKm: 39.5 },
          { name: 'Mimir', lon: -53.2, lat: 32.6, diameterKm: 47.7 },
          { name: 'Mitsina', lon: -103.7, lat: 57.5, diameterKm: 40.4 },
          { name: 'Modi', lon: -119.3, lat: 66.4, diameterKm: 37.8 },
          { name: 'Nakki', lon: -69.7, lat: -56.4, diameterKm: 59.8 },
          { name: 'Nama', lon: 29, lat: 57, diameterKm: 30.1 },
          { name: 'Nár', lon: -46, lat: -1.5, diameterKm: 56.9 },
          { name: 'Nerrivik', lon: -56.4, lat: -16.9, diameterKm: 44.3 },
          { name: 'Nidi', lon: -94.9, lat: 66.4, diameterKm: 49.3 },
          { name: 'Nirkes', lon: -164.3, lat: 31.4, diameterKm: 58.5 },
          { name: 'Njord', lon: -132.6, lat: 16.7, diameterKm: 44.6 },
          { name: 'Nori', lon: 16.4, lat: 45.2, diameterKm: 114 },
          { name: 'Norov-Ava', lon: -112.8, lat: 54.6, diameterKm: 41.4 },
          { name: 'Nuada', lon: 87.5, lat: 62.3, diameterKm: 66 },
          { name: 'Numi-Torum', lon: -92.9, lat: -50.1, diameterKm: 75.6 },
          { name: 'Nyctimus', lon: -3.9, lat: -62.8, diameterKm: 34 },
          { name: 'Oluksak', lon: -63.5, lat: -47.8, diameterKm: 86.7 },
          { name: 'Omol\'', lon: -116.9, lat: 42.3, diameterKm: 60.4 },
          { name: 'Orestheus', lon: -47.7, lat: -46.7, diameterKm: 22.5 },
          { name: 'Oski', lon: 91, lat: 57.5, diameterKm: 48.1 },
          { name: 'Ottar', lon: -103.9, lat: 61.5, diameterKm: 59.8 },
          { name: 'Pekko', lon: -5.4, lat: 18.3, diameterKm: 62 },
          { name: 'Randver', lon: -53.9, lat: -71.9, diameterKm: 28 },
          { name: 'Reginleif', lon: -96.5, lat: -66, diameterKm: 54.8 },
          { name: 'Reginn', lon: -90.1, lat: 39.8, diameterKm: 57 },
          { name: 'Reifnir', lon: -54.3, lat: -50.8, diameterKm: 36.8 },
          { name: 'Rigr', lon: 115.4, lat: 70.8, diameterKm: 72.5 },
          { name: 'Rongoteus', lon: -106.1, lat: 53.6, diameterKm: 35.5 },
          { name: 'Rota', lon: -108.4, lat: 27.2, diameterKm: 45 },
          { name: 'Saga', lon: 34.1, lat: 0.6, diameterKm: 11.1 },
          { name: 'Sarakka', lon: -53.5, lat: -3.3, diameterKm: 47.7 },
          { name: 'Seqinek', lon: -25.4, lat: 55.5, diameterKm: 80.7 },
          { name: 'Sholmo', lon: -16.2, lat: 53.7, diameterKm: 57 },
          { name: 'Sigyn', lon: -29, lat: 35.9, diameterKm: 49.8 },
          { name: 'Skeggold', lon: -31.9, lat: -49.7, diameterKm: 43 },
          { name: 'Sköll', lon: 44.4, lat: 55.6, diameterKm: 59.6 },
          { name: 'Skuld', lon: -37.9, lat: 10, diameterKm: 91.8 },
          { name: 'Sudri', lon: -135.6, lat: 55.9, diameterKm: 69.5 },
          { name: 'Sumbur', lon: 34.8, lat: 67.1, diameterKm: 37.9 },
          { name: 'Tapio', lon: -108.6, lat: 30.1, diameterKm: 52.2 },
          { name: 'Thekkr', lon: -62, lat: -80.3, diameterKm: 13 },
          { name: 'Thorir', lon: -66.7, lat: -31.9, diameterKm: 62.7 },
          { name: 'Tindr', lon: 4.5, lat: -2.3, diameterKm: 75.8 },
          { name: 'Tontu', lon: -100.3, lat: 27.6, diameterKm: 40.2 },
          { name: 'Tornarsuk', lon: -127.6, lat: 28.8, diameterKm: 99 },
          { name: 'Tyll', lon: -166.5, lat: 44.8, diameterKm: 68.7 },
          { name: 'Tyn', lon: 127.5, lat: 71.1, diameterKm: 63 },
          { name: 'Uksakka', lon: -42.2, lat: -49.5, diameterKm: 22.5 },
          { name: 'Valfödr', lon: 113, lat: -1.3, diameterKm: 101.5 },
          { name: 'Vali', lon: 34.7, lat: 9.7, diameterKm: 54.3 },
          { name: 'Vanapagan', lon: -158.5, lat: 39.5, diameterKm: 62.7 },
          { name: 'Veralden', lon: -95.5, lat: 33.3, diameterKm: 75.2 },
          { name: 'Vestri', lon: -52.5, lat: 45.3, diameterKm: 77.3 },
          { name: 'Vidarr', lon: 166.6, lat: 12.1, diameterKm: 78 },
          { name: 'Vitr', lon: 10.6, lat: -22.1, diameterKm: 72.8 },
          { name: 'Vu-Murt', lon: -170.3, lat: 21.5, diameterKm: 34.5 },
          { name: 'Vutash', lon: -102.3, lat: 31.6, diameterKm: 46.2 },
          { name: 'Ymir', lon: -99.7, lat: 51.5, diameterKm: 79 },
          { name: 'Yuryung', lon: -85.7, lat: -54.7, diameterKm: 75.1 }
        ] },
        /* small unnamed craters: scattered at random as fine texture */
        { kind: 'craters', colour: '#B9AF9E', amount: 0.3 }
      ]
    },
    atmosphere: {
      /* NASA gives no pressure, height or temperature figures for Callisto's air, so there are no layers */
      summary: 'Almost none. Callisto has only a very thin atmosphere of carbon dioxide, with some oxygen and hydrogen. It is far too thin to breathe or to carry sound, and the sky is black.',
      layers: []
    },
    /* The dive comes down over the centre of Valhalla (IAU centre 14.7 N, 304 E, which is 56 W). Nothing has landed on Callisto. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Valhalla, a giant ringed impact scar on Callisto about 3,000 km across', lookAt: { lon: -56, lat: 14.7 } },
    /* Where it is on any date, for the map. The pole of the orbit is JPL's (mean orbital elements table);
       angleDeg and degPerDay are fitted to JPL Horizons positions by tools/space/make-moon-orbits.js. */
    orbit: { epochJd: 2461385.5, angleDeg: 326.35, degPerDay: 21.571053, poleRaDeg: 268.7, poleDecDeg: 64.8 },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/joviansatfact.html',
      'https://science.nasa.gov/jupiter/jupiter-moons/callisto/facts/',
      'https://science.nasa.gov/jupiter/jupiter-moons/callisto/',
      'https://www2.jpl.nasa.gov/galileo/callisto/',
      'https://en.wikipedia.org/wiki/List_of_geological_features_on_Callisto',
      'https://en.wikipedia.org/wiki/List_of_craters_on_Callisto'
    ]
  });
})();
