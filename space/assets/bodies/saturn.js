/* Space Explorer body file: Saturn. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'saturn',
    name: 'Saturn',
    type: 'planet',
    parent: null,
    /* NASA's fact sheet gives 1,432.041 million km; rounded to 1,432.0 million km to match Planet Explorer. */
    sunDistanceKm: 1432000000,
    orbitKm: null,
    solidSurface: false,
    facts: {
      /* NASA's fact sheet gives the radius at the equator, 60,268 km (measured where the air pressure is 1 bar); the diameter is twice that. */
      diameter:    { value: 120536, unit: 'km', text: '120,536 km across at its equator, about 9 times wider than Earth. It is the second biggest planet. If Earth were the size of a small coin, Saturn would be about as big as a volleyball.' },
      /* The fact sheet's mean figure at the 1 bar level. */
      gravity:     { value: 11.19, unit: 'm/s²', text: '11.19 m/s², only a little stronger than Earth\'s, even though Saturn is so much bigger. That is because Saturn is so light for its size: it is the only planet that is less dense than water.' },
      day:         { value: null, unit: null, text: 'About 10.7 hours. Saturn spins so fast that it bulges at its equator and is flattened at its poles.' },
      year:        { value: null, unit: null, text: 'About 29.4 Earth years (10,756 Earth days)' },
      /* -140 matches Planet Explorer; the fact sheet's figure for the 1 bar level is 134 K, which is -139 C. */
      temperature: { value: -140, unit: '°C', text: 'About -140 °C at the cloud tops, where the air presses about as hard as it does on Earth. Higher up it is colder still, about -189 °C.' },
      moons:       { value: 293, unit: null, text: '293 confirmed moons (NASA, August 2026), more than any other planet. The biggest is Titan, and six more are big enough to be round: Mimas, Enceladus, Tethys, Dione, Rhea and Iapetus. Enceladus is a small icy moon that orbits inside the faint E ring.' },
      looksLike:   { value: null, unit: null, text: 'A pale gold ball wrapped in bright rings. Its clouds make faint stripes in shades of yellow, brown and grey, much softer than Jupiter\'s. Around the north pole is a six-sided jet stream called the hexagon, about 30,000 km across, with a huge storm turning at its centre.' },
      missions:    { value: null, unit: null, text: 'The Voyager spacecraft first saw the hexagon in the early 1980s. Cassini launched in 1997, arrived in 2004 and explored Saturn for 13 years. In 2017 it made 22 dives through the gap between the rings and the planet: on the first, on 26 April, it flew about 3,000 km above the cloud tops at about 124,000 km/h. On 15 September 2017 it plunged into Saturn, sending data to the very end.' },
      rings:       { value: null, unit: null, text: 'Billions of chunks of ice and rock, from pieces as small as dust to pieces as big as a house (a few are as big as mountains). The rings reach up to 282,000 km from the planet, yet the main rings are only about 10 metres thick. Going outwards, the rings are called D, C, B, A, F, G and E. The dark gap between the B and A rings is the Cassini Division, 4,700 km wide.' }
    },
    look: {
      base: '#E6D3A3', shade: '#3A2E1A',
      features: [
        /* The real, named belts of Saturn.
           NASA's pages describe the stripes but give no latitudes for them, so the edges are taken from a second
           published source, as agreed: M. Foulkes, "Saturn in the 2008/2009 apparition: Part I", Journal of the
           British Astronomical Association 128 (4), 2018, Table 3, "Latitudes of the belts, 2008/2009"
           (measured planetographic latitudes, as printed):
             NPR s. edge 61.8 N; NNNTB 51.0 to 55.9 N; NTB 42.0 to 46.9 N; NEB(N) 28.4 to 36.5 N;
             NEB(S) 14.4 to 22.5 N (the outer edges of its two components);
             EB 10.1 S to 2.9 S (its south edge and the north edge of its northern component);
             SEB(N) 18.8 to 23.6 S; SEB(S) 29.9 to 35.5 S (outer edges of its two components);
             STB(N) 40.8 to 42.9 S; STB(S) 45.2 to 48.0 S; SSTB 52.6 to 56.7 S; SPB 61.3 to 67.3 S; SPR n. edge 68.7 S.
           The table names no zones, so only the Equatorial Zone is listed (the light band between the two
           equatorial belts, either side of the Equatorial Band), so that the dials can name it in the dive.
           The other gaps between belts are left in the base colour. */
        { kind: 'bands', colour: '#C9AE78', amount: 0.5,
          belts: [
            { name: 'North Polar Region', latTop: 90, latBottom: 61.8, colour: '#B8A67C' },
            { name: 'North North North Temperate Belt', latTop: 55.9, latBottom: 51.0, colour: '#CDB684' },
            { name: 'North Temperate Belt', latTop: 46.9, latBottom: 42.0, colour: '#C8AE7A' },
            { name: 'North Equatorial Belt (north part)', latTop: 36.5, latBottom: 28.4, colour: '#C2A570' },
            { name: 'North Equatorial Belt (south part)', latTop: 22.5, latBottom: 14.4, colour: '#C6A974' },
            { name: 'Equatorial Zone', latTop: 14.4, latBottom: -2.9, colour: '#F0E0B4' },
            { name: 'Equatorial Band', latTop: -2.9, latBottom: -10.1, colour: '#D6BE8C' },
            { name: 'Equatorial Zone (south part)', latTop: -10.1, latBottom: -18.8, colour: '#F0E0B4' },
            { name: 'South Equatorial Belt (north part)', latTop: -18.8, latBottom: -23.6, colour: '#C6A974' },
            { name: 'South Equatorial Belt (south part)', latTop: -29.9, latBottom: -35.5, colour: '#C2A570' },
            { name: 'South Temperate Belt (north part)', latTop: -40.8, latBottom: -42.9, colour: '#C8AE7A' },
            { name: 'South Temperate Belt (south part)', latTop: -45.2, latBottom: -48.0, colour: '#C8AE7A' },
            { name: 'South South Temperate Belt', latTop: -52.6, latBottom: -56.7, colour: '#CDB684' },
            { name: 'South Polar Belt', latTop: -61.3, latBottom: -67.3, colour: '#BFAA7C' },
            { name: 'South Polar Region', latTop: -68.7, latBottom: -90, colour: '#B8A67C' }
          ] },
        /* The real rings. Radii in km from Saturn's centre are from NASA's Saturnian Rings Fact Sheet, which
           lists the Encke gap and the F ring by inner edge only; the outer edge of the Encke Gap (133,745 km)
           and of the F ring (140,612 km) are from the page that fact sheet points to, the PDS Ring-Moon Systems
           Node's "Vital Statistics for Saturn's Rings".
           opacity is 1 - e^(-optical depth), with the optical depth from the NASA fact sheet. Where it prints a
           range, the middle of the range is used (our own choice):
             C ring 0.05 to 0.35 -> 0.2 -> 0.18;  B ring 0.4 to 2.5 -> 1.45 -> 0.77;
             A ring 0.4 to 1.0 -> 0.7 -> 0.50;    F ring 0.1 -> 0.10;   E ring 0.000001 -> 0.000001.
           The Cassini Division (117,507 to 122,340 km) and the Encke Gap are left as real gaps, and the D and G
           rings are left out, as agreed. At its true optical depth the E ring is far too faint to see, which is
           honest: it cannot be seen by eye.
           tiltDeg is the fact sheet's obliquity to orbit, 26.73 degrees. */
        { kind: 'rings', colour: '#D8C7A0', amount: 0.6, tiltDeg: 26.73,
          rings: [
            { name: 'C ring', innerKm: 74658, outerKm: 91975, opacity: 0.18, colour: '#B7A88A' },
            { name: 'B ring', innerKm: 91975, outerKm: 117507, opacity: 0.77, colour: '#E6D6B0' },
            { name: 'A ring (inside the Encke Gap)', innerKm: 122340, outerKm: 133410, opacity: 0.5, colour: '#D9C9A4' },
            { name: 'A ring (outside the Encke Gap)', innerKm: 133745, outerKm: 136780, opacity: 0.5, colour: '#D9C9A4' },
            { name: 'F ring', innerKm: 139826, outerKm: 140612, opacity: 0.1, colour: '#E0D4B8' },
            { name: 'E ring', innerKm: 180000, outerKm: 480000, opacity: 0.000001, colour: '#DCE4EC' }
          ] },
        { kind: 'glow', colour: '#F3E4BC', amount: 0.2 }
      ]
    },
    atmosphere: {
      summary: 'Saturn is nearly all atmosphere: about 96% hydrogen and 3% helium, with a little methane and ammonia. There is no ground. The clouds are made of ammonia ice, water ice and ammonium hydrosulphide. Winds near the equator are some of the fastest in the solar system. Deep down, the gas is squeezed into liquid hydrogen around a core of rock and metal.',
      /* Heights are measured up from the cloud tops, which NASA takes as the level where the pressure is 1 bar.
         Top of the air: NASA/JPL says Cassini began to meet the atmosphere about 1,900 km above the cloud tops.
         Fact sheet: 134 K (-139 C) at 1 bar; 84 K (-189 C) at 0.1 bar, but with no height for that level, so the
         temperature and pressure at the top are null and that figure is in the note. Wind: the fact sheet's
         "up to 400 m/s" for latitudes below 30 degrees is 1,440 km/h. */
      layers: [
        { name: 'Upper atmosphere, down to the cloud tops', bottomKm: 0, topKm: 1900,
          tempBottomC: -139, tempTopC: null, pressureBottomBar: 1, pressureTopBar: null, windKmh: 1440,
          madeOf: 'Hydrogen and helium, with a little methane and ammonia',
          note: 'This is where Cassini ended its mission in 2017. It began to feel the thin air about 1,900 km above the cloud tops and fought to keep its dish pointed at Earth for 91 seconds before its signal was lost. Above the clouds it is as cold as -189 °C. At the cloud tops the air presses as hard as it does at sea level on Earth.' }
      ]
    },
    /* The dive starts about 3,000 km above the cloud tops, the height of Cassini's first dive through the gap
       between the rings and the planet on 26 April 2017 (NASA/JPL), which is inside the innermost ring.
       No NASA page read gives the latitude where Cassini went in, so the dive comes down on the equator,
       straight below the ring plane it has just crossed; the longitude is a drawing choice. */
    descent: { startKm: 3000, endKm: 0, endLabel: 'the cloud tops, where the air presses as hard as it does at sea level on Earth. Cassini\'s signal was lost high above here in 2017. There is no solid ground on Saturn', lookAt: { lon: 0, lat: 0 },
      crossing: { caption: 'Crossing the ring plane, through the gap Cassini flew in 2017' } },
    /* Where it is on any date, for the map. NASA/JPL, Keplerian elements for approximate positions of the planets, Table 1 (1800 to 2050): each figure is [value at J2000, change per century] */
    orbit: { epochJd: 2451545.0,
      aAu: [9.53667594, -0.00125060], e: [0.05386179, -0.00050991], incDeg: [2.48599187, 0.00193609],
      meanLongDeg: [49.95424423, 1222.49362201], periLongDeg: [92.59887831, -0.41897216], nodeLongDeg: [113.66242448, -0.28867794] },
    sources: [
      'https://science.nasa.gov/saturn/moons/',
      'https://ssd.jpl.nasa.gov/planets/approx_pos.html',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html',
      'https://pds-rings.seti.org/saturn/saturn_rings_table.html',
      'https://science.nasa.gov/saturn/facts',
      'https://www.jpl.nasa.gov/news/nasa-spacecraft-dives-between-saturn-and-its-rings/',
      'https://www.jpl.nasa.gov/news/reconstructing-cassinis-plunge-into-saturn',
      'https://www.jpl.nasa.gov/news/nasas-cassini-spacecraft-ends-its-historic-exploration-of-saturn/',
      'https://britastro.org/wp-content/uploads/2018/05/Saturn-2008-2009-Part-1-JBAA-128-4-2018-Foulkes.pdf'
    ]
  });
})();
