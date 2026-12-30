/* Space Explorer deep-space stop: Cygnus X-1. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'cygnus-x-1',
    name: 'Cygnus X-1',
    type: 'deep-space',
    kind: 'black-hole',
    /* "About 6070 light years" (the Chandra X-ray Center's fast facts, 2011, from a new measurement); NASA's
       2022 page on the IXPE telescope says "more than 6,000 light-years from Earth". */
    distanceLy: 6070,
    /* Its place in the sky, as printed in the fast facts of the Chandra X-ray Center's page (SIMBAD could not be
       fetched when this was built): RA 19h 58m 21.70s, Dec +35 12 05.80 (J2000), turned into degrees (our own
       arithmetic). */
    sky: { raDeg: 299.59042, decDeg: 35.20161 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'A black hole and a giant blue star circling each other. A black hole is a place where gravity is so strong that nothing that falls in can get out again, not even light. This one was made when a massive star collapsed, millions of years ago.' },
      { label: 'How far away', text: 'About 6,000 light-years, in the constellation Cygnus, the Swan. One careful measurement made it 6,070 light-years.' },
      { label: 'A famous first', text: 'Cygnus X-1 was discovered in 1964 and was the first thing in space ever identified as containing a black hole. In the 1960s astronomers sent X-ray detectors up on rockets, and found a strong source of X-rays here that they could not explain.' },
      { label: 'How heavy it is', text: 'NASA\'s 2022 figure is 21 times the mass of the Sun. An earlier measurement, in 2011, gave 14.8 times. Either way, all of that is squeezed into a tiny space.' },
      { label: 'How small it is', text: 'The edge of a black hole, the point of no return, is called its event horizon. For Cygnus X-1 it is only about 60 km across: you could drive that far in an hour.' },
      { label: 'Its partner star', text: 'A huge blue star called HDE 226868, weighing as much as 41 Suns. The two swing round each other about once every 5.6 days. Nobody could see the black hole, but the star\'s wobble gave it away.' },
      { label: 'A stolen meal', text: 'The black hole\'s gravity pulls gas off the blue star. The gas swirls round the black hole in a flat disc before it falls in, and some is flung away in powerful jets. As it is pulled inwards the gas is heated to millions of degrees and glows in X-rays. That glow is how we know the black hole is there.' },
      { label: 'Spinning like mad', text: 'Its event horizon spins round more than 800 times every second. That is very nearly as fast as it is possible for a black hole to spin.' },
      { label: 'The bet', text: 'In 1974 the famous scientist Stephen Hawking made a bet that Cygnus X-1 did not contain a black hole. The evidence kept growing, and he lost.' },
      { label: 'What it looks like', text: 'Nobody has seen it close up: from Earth the pair is just a point of light. Our drawing is an artist\'s impression: a black ball with a glowing disc of gas round it, and the blue star nearby.' },
      { label: 'Solid surface', text: 'None. A black hole has no surface at all, only an edge that nothing can come back from.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take about 6,000 years.' }
    ],
    /* a small black disc with a glowing disc of gas, and the blue star it feeds on (NASA's own illustrations show
       "a large blue sphere"). The tints and sizes are a drawing choice, and the two are not to scale. */
    look: { picture: 'impression', pictureCredit: null, colour: '#FFB347', size: 0.08, disc: true, companion: { colour: '#9FC2FF', size: 0.12 } },
    sources: [
      'https://www.nasa.gov/universe/nasas-ixpe-reveals-shape-orientation-of-hot-matter-around-black-hole/',
      'https://chandra.cfa.harvard.edu/photo/2011/cygx1/',
      'https://chandra.harvard.edu/photo/2011/cygx1/kids.html',
      'https://imagine.gsfc.nasa.gov/science/objects/black_holes2.html'
    ]
  });
}());
