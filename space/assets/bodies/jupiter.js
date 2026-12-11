/* Space Explorer body file: Jupiter. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'jupiter',
    name: 'Jupiter',
    type: 'planet',
    parent: null,
    /* NASA's fact sheet gives 778.479 million km; rounded to 778.5 million km to match Planet Explorer. */
    sunDistanceKm: 778500000,
    orbitKm: null,
    solidSurface: false,
    facts: {
      /* NASA's fact sheet gives the radius at the equator, 71,492 km (measured where the air pressure is 1 bar); the diameter is twice that. */
      diameter:    { value: 142984, unit: 'km', text: '142,984 km across at its equator, about 11 times wider than Earth. It is the biggest planet: if it were a hollow shell, about 1,000 Earths could fit inside.' },
      gravity:     { value: 25.92, unit: 'm/s²', text: '25.92 m/s², more than two and a half times Earth\'s. There is no ground to stand on, but at the cloud tops you would feel more than twice as heavy as at home.' },
      day:         { value: null, unit: null, text: 'About 9.9 hours. Jupiter is the biggest planet but has the shortest day of any planet, so it spins very fast.' },
      year:        { value: null, unit: null, text: 'About 12 Earth years (4,333 Earth days)' },
      /* -110 matches Planet Explorer; the fact sheet's figure for the 1 bar level is 165 K, which is -108 C. */
      temperature: { value: -110, unit: '°C', text: 'About -110 °C near the cloud tops, where the air presses about as hard as it does on Earth. Higher up it is colder still, about -161 °C, and deep inside it gets hotter and hotter.' },
      moons:       { value: 95, unit: null, text: '95 officially recognised moons. The four biggest are Io, Europa, Ganymede and Callisto, first seen by Galileo Galilei in 1610.' },
      looksLike:   { value: null, unit: null, text: 'A huge striped ball. The dark orange-brown stripes are called belts and the lighter stripes are called zones. They are clouds, blown east and west in opposite directions by powerful winds. In the south is the Great Red Spot, a crimson storm 1.3 times as wide as Earth that has been watched since 1830. Jupiter also has faint, dark rings, found by Voyager 1 in 1979.' },
      missions:    { value: null, unit: null, text: 'Voyager 1 flew past in 1979 and discovered Jupiter\'s rings. On 7 December 1995 the Galileo probe dropped into the clouds on a parachute and sent back data for 58 minutes while its mother ship went into orbit. Juno is in orbit now: in July 2017 it flew just 9,000 km above the Great Red Spot.' }
    },
    look: {
      base: '#E6D8BE', shade: '#3B2A1B',
      features: [
        /* The real, named belts (dark) and zones (light) of Jupiter.
           NASA's pages name the belts and zones but give no latitudes for them, so the edges are taken from a
           second published source, as agreed: the British Astronomical Association (BAA) Jupiter Section's
           table of jet streams (P2_Jetstreams.pdf, Voyager 1979 column). Each belt or zone runs between two jets,
           and the jet latitudes are its edges:
             N3TBs 43.0, NNTBn 39.5, NNTBs 35.6, NTBn 31.6, NTBs 23.8, NEBn 17.6, NEBs "+8 to +5",
             SEBn -7.0, SEBs -20.0, STBn "-27 to -29", STBs -32.6, SSTBn -36.5, S3TBn -43.6.
           Where the table prints a range, one value inside it is used: 6 for NEBs and -27 for STBn.
           The table gives no separate south edge for the South South Temperate Belt, so it is drawn as far as
           the next jet (S3TBn). The polar regions beyond the last jets are left in the base colour.
           The light zones are listed too, so the dials can name whichever one a dive comes down in. */
        { kind: 'bands', colour: '#A9744B', amount: 0.6,
          belts: [
            { name: 'North North Temperate Belt', latTop: 39.5, latBottom: 35.6, colour: '#A98463' },
            { name: 'North Temperate Zone', latTop: 35.6, latBottom: 31.6, colour: '#EFE4CC' },
            { name: 'North Temperate Belt', latTop: 31.6, latBottom: 23.8, colour: '#B07C55' },
            { name: 'North Tropical Zone', latTop: 23.8, latBottom: 17.6, colour: '#F3E9D2' },
            { name: 'North Equatorial Belt', latTop: 17.6, latBottom: 6, colour: '#8F5B3A' },
            { name: 'Equatorial Zone', latTop: 6, latBottom: -7, colour: '#F0E2C4' },
            { name: 'South Equatorial Belt', latTop: -7, latBottom: -20, colour: '#9A6645' },
            { name: 'South Tropical Zone', latTop: -20, latBottom: -27, colour: '#F3E9D2' },
            { name: 'South Temperate Belt', latTop: -27, latBottom: -32.6, colour: '#AD7F5C' },
            { name: 'South Temperate Zone', latTop: -32.6, latBottom: -36.5, colour: '#EDE1CA' },
            { name: 'South South Temperate Belt', latTop: -36.5, latBottom: -43.6, colour: '#A88668' }
          ],
          /* The Great Red Spot. Width: 16,350 km, measured on 3 April 2017 (NASA/JPL). NASA gives no height in km,
             so it is drawn round. No page read gives its latitude as a figure: The Planetary Society says it sits
             on the southern edge of the South Equatorial Belt, which the BAA table puts at 20 degrees south, so it
             is drawn centred just south of that edge, in the South Tropical Zone. It drifts in longitude, so it has
             no fixed place on a map: the longitude here is a drawing choice, picked so that the storm faces the
             ship in orbit. */
          spots: [
            { name: 'Great Red Spot', lon: -35, lat: -22, diameterKm: 16350, colour: '#B4523A' }
          ] },
        { kind: 'glow', colour: '#F1DFC0', amount: 0.2 }
      ]
    },
    atmosphere: {
      summary: 'Jupiter is nearly all atmosphere: about 90% hydrogen and 10% helium, much like the Sun. There is no ground. The clouds come in three layers that together are about 71 km deep: ammonia ice on top, then ammonium hydrosulphide crystals, then water ice and vapour. Below them the gas just gets thicker and hotter until it turns into an ocean of liquid hydrogen.',
      /* Heights are measured up from the deepest point the Galileo probe reported from: NASA says its radio failed
         about 180 km below where it met the atmosphere, at a pressure of 22.7 atmospheres (23 bar).
         NASA's pages give temperatures only for pressure levels (-108 C at 1 bar, -161 C at 0.1 bar), not for
         heights, and give no pressure at the top or temperature at the bottom of the probe's fall, so those are
         null and the pressure-level figures are in the note. Wind: the fact sheet's "up to 150 m/s" for latitudes
         below 30 degrees is 540 km/h. */
      layers: [
        { name: 'Cloud layers and the deep air beneath', bottomKm: 0, topKm: 180,
          tempBottomC: null, tempTopC: null, pressureBottomBar: 23, pressureTopBar: null, windKmh: 540,
          madeOf: 'Hydrogen and helium, with clouds of ammonia ice, ammonium hydrosulphide and water',
          note: 'This is the path of the Galileo probe in 1995. Where the air presses as hard as it does at sea level on Earth, it is about -108 °C. The probe fell on through the clouds into twilight, and the air grew thicker and warmer all the way down, passing room temperature. Its radio stopped where the pressure was about 23 times Earth\'s. There is still no ground below: the heat later turned the probe to vapour.' }
      ]
    },
    /* The Galileo probe went in at 6.5 degrees north, 4.4 degrees west (NASA). */
    descent: { startKm: 180, endKm: 0, endLabel: 'the depth where the Galileo probe\'s radio went silent in 1995, about 180 km down. There is no solid ground on Jupiter', lookAt: { lon: -4.4, lat: 6.5 } },
    /* Where it is on any date, for the map. NASA/JPL, Keplerian elements for approximate positions of the planets, Table 1 (1800 to 2050): each figure is [value at J2000, change per century] */
    orbit: { epochJd: 2451545.0,
      aAu: [5.20288700, -0.00011607], e: [0.04838624, -0.00013253], incDeg: [1.30439695, -0.00183714],
      meanLongDeg: [34.39644051, 3034.74612775], periLongDeg: [14.72847983, 0.21252668], nodeLongDeg: [100.47390909, 0.20469106] },
    sources: [
      'https://ssd.jpl.nasa.gov/planets/approx_pos.html',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html',
      'https://science.nasa.gov/jupiter/facts/',
      'https://science.nasa.gov/mission/galileo-jupiter-atmospheric-probe',
      'https://nssdc.gsfc.nasa.gov/planetary/galileo_probe_time.html',
      'https://www.jpl.nasa.gov/news/nasas-juno-spacecraft-spots-jupiters-great-red-spot',
      'https://britastro.org/jupiter/guide/P2_Jetstreams.pdf',
      'https://www.planetary.org/articles/0708-jupiters-clouds-a-primer'
    ]
  });
})();
