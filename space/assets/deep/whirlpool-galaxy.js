/* Space Explorer deep-space stop: the Whirlpool Galaxy. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'whirlpool-galaxy',
    name: 'The Whirlpool Galaxy',
    type: 'deep-space',
    kind: 'galaxy',
    /* "31 million light-years": three NASA Hubble pages (the Messier page for M51, the 2005 picture's fast facts
       and the image page). An Astronomy Picture of the Day (2022) and a 2008 NASA page say 30 million. */
    distanceLy: 31e6,
    /* Its place in the sky: the R.A. and Dec. in the fast facts on NASA's Hubble page for its 2005 picture (no
       search result gave a SIMBAD page): RA 13h 29m 52.37s, Dec +47 11 40.8, turned into degrees (our own
       arithmetic). */
    sky: { raDeg: 202.46821, decDeg: 47.19467 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'A spiral galaxy that we see face-on, as if we were looking straight down on a spinning whirlpool. Astronomers call it a grand-design spiral, because its curving arms are so clear and well made. It is also known as Messier 51 (M51) and NGC 5194.' },
      { label: 'How far away', text: 'About 31 million light-years, in the constellation Canes Venatici, the Hunting Dogs. Some NASA pages say 30 million.' },
      { label: 'How big it is', text: 'About 60,000 light-years across.' },
      { label: 'What it looks like', text: 'In the Hubble Space Telescope\'s picture, two long arms wind out from a yellowish core, which is the home of older stars. The arms are dotted with bright pink clouds where new stars are being born and with brilliant blue clusters of hot, young stars, and they are laced with dark lanes of dust. Nobody has seen it from close by, so our drawing is an artist\'s impression.' },
      { label: 'Its companion', text: 'A small, yellowish galaxy called NGC 5195 sits at the tip of one of the arms. Hubble shows that it is passing behind the Whirlpool. Astronomers think the pull of its gravity is what makes the Whirlpool\'s arms so strong and clear: it squeezes the gas in the arms, and squeezed gas makes new stars. Our drawing leaves the companion out.' },
      { label: 'Who found it', text: 'The French astronomer Charles Messier discovered it in 1773. It is number 51 in his famous list of fuzzy objects in the sky, which is why it is called M51.' },
      { label: 'How to see it', text: 'It is one of the brightest spiral galaxies in the night sky, but it is far too faint to see with your eyes alone. A good pair of binoculars or a small telescope will show it, most easily in May.' },
      { label: 'Solid surface', text: 'None. A galaxy is not one thing but a vast crowd of stars, with gas, dust and a great deal of empty space between them.' },
      { label: 'Visitors', text: 'None. Even at the speed of light the trip would take about 31 million years.' }
    ],
    /* a face-on spiral (no tilt). The tints echo NASA's description of the Hubble picture: pink star-forming
       regions, blue star clusters and a yellowish core. The engine draws two arms and scatters the points, and
       the companion NGC 5195 is not drawn, so this is an impression and not drawn from the picture. */
    look: { picture: 'impression', pictureCredit: null, colours: ['#BFD4FF', '#F2A7C0', '#DCE6FF', '#FFE2A8'], shape: 'spiral', size: 0.36, tiltDeg: 0 },
    sources: [
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-51/',
      'https://science.nasa.gov/asset/hubble/out-of-this-whirl-the-whirlpool-galaxy-m51-and-companion-galaxy/',
      'https://science.nasa.gov/image-detail/hubble_m51/',
      'https://science.nasa.gov/image-article/apod-2022-june-13-m51-the-whirlpool-galaxy-from-hubble/',
      'https://science.nasa.gov/missions/galex/a-classic-beauty/'
    ]
  });
}());
