/* Space Explorer body file: Neptune. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'neptune',
    name: 'Neptune',
    type: 'planet',
    parent: null,
    /* NASA's fact sheet gives 4,514.953 million km; rounded to 4,515.0 million km to match Planet Explorer. */
    sunDistanceKm: 4515000000,
    orbitKm: null,
    solidSurface: false,
    facts: {
      /* NASA's fact sheet gives the radius at the equator, 24,764 km (measured where the air pressure is 1 bar); the
         diameter is twice that, which is also science.nasa.gov's figure. */
      diameter:    { value: 49528, unit: 'km', text: '49,528 km across at its equator, about 4 times wider than Earth. If Earth were the size of a 5p coin, Neptune would be about as big as a tennis ball.' },
      /* The fact sheet's mean figure at the 1 bar level. */
      gravity:     { value: 11.27, unit: 'm/s²', text: '11.27 m/s², a little stronger than Earth\'s. You would feel slightly heavier there, if there were anywhere to stand.' },
      day:         { value: null, unit: null, text: 'About 16 hours (16.11 hours).' },
      year:        { value: null, unit: null, text: 'About 165 Earth years (60,189 Earth days). Neptune has only gone round the Sun once since it was discovered in 1846.' },
      /* -200 matches Planet Explorer; the fact sheet's figure for the 1 bar level is 72 K, which is -201 C. */
      temperature: { value: -200, unit: '°C', text: 'About -200 °C at the cloud tops. Higher up, where the air is ten times thinner, it is as cold as -218 °C.' },
      moons:       { value: 16, unit: null, text: '16 known moons. By far the biggest is Triton, which goes round Neptune backwards. Neptune\'s moons are named after sea gods and nymphs from Greek myths.' },
      looksLike:   { value: null, unit: null, text: 'A deep blue ball with faint stripes and streaks of white cloud. Methane gas in the air soaks up red sunlight, and what is left looks blue. Neptune is so far away that sunlight takes 4 hours to reach it, and it is the windiest world in the solar system. In 1989 Voyager 2 saw a huge storm called the Great Dark Spot, about 13,000 km long: as long as Earth is wide. That storm has since disappeared, but new dark spots have appeared in other places.' },
      missions:    { value: null, unit: null, text: 'Neptune was the first planet found by using maths. Its pull was tugging Uranus off course, and John Couch Adams and Urbain Le Verrier each worked out where the unseen planet must be. Johann Galle looked there on 23 September 1846 and found it on his first night of searching. Galileo had drawn Neptune in 1612 and 1613, but he thought it was a star. Only one spacecraft has ever visited: Voyager 2 flew past in August 1989.' },
      rings:       { value: null, unit: null, text: 'At least 5 main rings, named after people who helped to discover and study Neptune. Going outwards they are Galle, Le Verrier, Lassell, Arago and Adams. They are dark, dusty and very faint. The outermost, the Adams ring, is 62,933 km from the centre of Neptune and only about 15 km wide. It has strange bright clumps called arcs, named Liberté, Egalité, Fraternité and Courage. The pull of a small moon, Galatea, seems to stop the arcs from spreading out round the ring.' }
    },
    look: {
      base: '#3F68C8', shade: '#0C1A4A',
      features: [
        /* The real, named bands of Neptune, with its most famous storm as a spot on top.
           NASA's pages give no latitudes for the bands, so the edges are taken from a second published source, as
           agreed: P. J. Fitzpatrick, I. de Pater, S. Luszcz-Cook, M. H. Wong and H. B. Hammel, "Dispersion in
           Neptune's Zonal Wind Velocities from NIR Keck AO Observations in July 2009" (arXiv 1312.2676),
           section IV.4, planetographic latitudes:
             "a southern n=1 wave spanning the latitudes 65-55 S, visible as a dark band in Voyager and HST data";
             the bright South Polar Features, "mostly occurring at 67-74 S until 2004, and at 60-67 S since".
           The 67 to 74 S figures are used for the South Polar Features: they are the ones for the Voyager years,
           and they do not overlap the dark band.
           No page read gives edges for the bright clouds at northern and southern mid-latitudes or for anything
           at the equator, so those are left plain.
           The Great Dark Spot: NASA/JPL (PIA02245) gives its size, "about 13,000 km by 6,600 km"; NASA/JPL
           (PIA01993) puts it "at 22 degrees south latitude". Its longitude is a drawing choice, because the storm
           drifted. It was seen by Voyager 2 in 1989 and had gone by the time Hubble looked in 1994; it is drawn
           because it is how Neptune looked on the only visit so far, and the fact file says it has gone.
           The "Scooter" (about 42 S) and the small dark spot (54 S) have no size on any NASA page read, so they
           are not drawn. */
        { kind: 'bands', colour: '#345ABB', amount: 0.4,
          belts: [
            { name: 'dark band of the south polar wave', latTop: -55, latBottom: -65, colour: '#2B4BA6' },
            { name: 'band of the South Polar Features', latTop: -67, latBottom: -74, colour: '#5F86DA' }
          ],
          spots: [
            { name: 'Great Dark Spot (seen in 1989)', lon: 0, lat: -22, diameterKm: 13000, heightKm: 6600, colour: '#1D3580' }
          ] },
        /* The real rings, from NASA's Neptunian Rings Fact Sheet (distance from the centre of Neptune, width and
           optical depth), with the PDS Ring-Moon Systems Node's "Vital Statistics for Neptune's Rings" where
           the fact sheet has a gap. innerKm and outerKm are the distance less and plus half the width (our own
           arithmetic):
             Galle: about 41,900 km, about 2,000 km wide -> 40,900 to 42,900; optical depth about 0.0001.
             Le Verrier: about 53,200 km; both pages print its width only as "less than 100 km", so it is drawn
               at that upper limit, 53,150 to 53,250 (our own choice); optical depth about 0.01.
             Lassell: the fact sheet prints about 53,200 km and about 4,000 km wide; the PDS page says it is "a
               uniform, faint ring extending outward from Le Verrier", centred on 55,200 km, so it is drawn from
               the outer edge of Le Verrier (53,250) to 57,200; optical depth about 0.0001.
             Adams: 62,933 km; 15 km wide (PDS) -> 62,925.5 to 62,940.5; optical depth 0.01 to 0.1, and the
               middle of that range, 0.055, is used (our own choice).
           opacity is 1 - e^(-optical depth): Galle 0.0001, Le Verrier 0.01, Lassell 0.0001, Adams 0.054.
           At these true figures only the Adams ring can be seen, as a hairline, which is honest: the rings of
           Neptune are very faint.
           The Arago ring (57,200 km) and the unnamed ring in Galatea's orbit (61,953 km) have no width on either
           page, so they are left out. The arcs in the Adams ring are not drawn: the drawing code has whole rings only.
           tiltDeg is the fact sheet's obliquity to orbit, 28.32 degrees. */
        { kind: 'rings', colour: '#8F8A92', amount: 0.6, tiltDeg: 28.32,
          rings: [
            { name: 'Galle ring', innerKm: 40900, outerKm: 42900, opacity: 0.0001, colour: '#8F8A92' },
            { name: 'Le Verrier ring', innerKm: 53150, outerKm: 53250, opacity: 0.01, colour: '#8F8A92' },
            { name: 'Lassell ring', innerKm: 53250, outerKm: 57200, opacity: 0.0001, colour: '#8F8A92' },
            { name: 'Adams ring', innerKm: 62925.5, outerKm: 62940.5, opacity: 0.054, colour: '#A7A2A8' }
          ] },
        { kind: 'glow', colour: '#8FB2FF', amount: 0.2 }
      ]
    },
    atmosphere: {
      summary: 'Neptune is an ice giant. Its air is about 80% hydrogen and 19% helium, with a little methane (about 1.5%), which gives the planet its blue colour. There is no ground to land on. Below the clouds, most of the planet is a hot, dense fluid of "icy" materials (water, methane and ammonia) around a small rocky core about as heavy as Earth.',
      /* Heights are measured up from the level where the pressure is 1 bar, as on NASA's fact sheet.
         The fact sheet gives 72 K (-201 C) at 1 bar and 55 K (-218 C) at 0.1 bar, but no height for the 0.1 bar
         level, so the temperature at the top is null and that figure is in the note. The only height NASA gives
         is the scale height, 19.1 to 20.3 km: the climb over which the pressure falls to 1/e (0.37) of what it
         was. The middle of that range, 19.7 km, is used (our own choice), so the layer is one scale height
         deep, from 1 bar up to 0.37 bar (our own arithmetic from that figure), as for Uranus.
         Wind: the fact sheet's "0-580 m/s" is up to 2,088 km/h; science.nasa.gov says more than 2,000 km/h. */
      layers: [
        { name: 'Upper atmosphere, down to the 1 bar level', bottomKm: 0, topKm: 19.7,
          tempBottomC: -201, tempTopC: null, pressureBottomBar: 1, pressureTopBar: 0.37, windKmh: 2088,
          madeOf: 'Hydrogen and helium, with a little methane',
          note: 'No spacecraft has ever dived into Neptune. Voyager 2 only flew past. Higher up, where the air is ten times thinner, it is as cold as -218 °C. Neptune has the fastest winds in the solar system: more than 2,000 km/h, faster than the speed of sound on Earth.' }
      ]
    },
    /* Nothing has ever entered Neptune's air, so there is no probe site. The dive comes down in the dark band of
       the south polar wave (60 S, the middle of the band); the longitude is a drawing choice.
       It starts one scale height (19.7 km, the middle of the fact sheet's range) above the 1 bar level and ends
       there. There is no ring-plane crossing: no spacecraft has flown inside Neptune's rings. */
    descent: { startKm: 19.7, endKm: 0, endLabel: 'the level where the air presses as hard as it does at sea level on Earth. No spacecraft has ever been here. There is no solid ground on Neptune', lookAt: { lon: 0, lat: -60 } },
    /* Where it is on any date, for the map. NASA/JPL, Keplerian elements for approximate positions of the planets, Table 1 (1800 to 2050): each figure is [value at J2000, change per century] */
    orbit: { epochJd: 2451545.0,
      aAu: [30.06992276, 0.00026291], e: [0.00859048, 0.00005105], incDeg: [1.77004347, 0.00035372],
      meanLongDeg: [-55.12002969, 218.45945325], periLongDeg: [44.96476227, -0.32241464], nodeLongDeg: [131.78422574, -0.00508664] },
    sources: [
      'https://ssd.jpl.nasa.gov/planets/approx_pos.html',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/nepringfact.html',
      'https://pds-rings.seti.org/neptune/neptune_rings_table.html',
      'https://science.nasa.gov/neptune/facts',
      'https://science.nasa.gov/photojournal/neptunes-blue-green-atmosphere/',
      'https://science.nasa.gov/photojournal/neptune-two-images/',
      'https://arxiv.org/abs/1312.2676'
    ]
  });
})();
