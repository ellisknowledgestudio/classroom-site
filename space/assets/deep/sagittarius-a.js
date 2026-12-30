/* Space Explorer deep-space stop: Sagittarius A*. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'sagittarius-a',
    name: 'Sagittarius A*',
    type: 'deep-space',
    kind: 'black-hole',
    /* NASA prints 26,000 light-years (NASA's 2023 black hole animation page; JPL says "more than 26,000") and
       27,000 (Astronomy Picture of the Day, 13 May 2022; the Chandra X-ray Center's page). The middle of the
       range is used, which is also the "About 26,500 light years" in the Chandra page's fast facts. */
    distanceLy: 26500,
    /* Its place in the sky, as printed in the fast facts of the Chandra X-ray Center's page (SIMBAD could not be
       fetched when this was built): RA 17h 45m 40s, Dec -29 00 28.00 (J2000), turned into degrees (our own
       arithmetic). */
    sky: { raDeg: 266.41667, decDeg: -29.00778 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'The giant black hole at the very centre of our own galaxy, the Milky Way. A black hole is a place where gravity is so strong that nothing that falls in can get out again, not even light. Its name is said "Sagittarius A-star", and astronomers shorten it to Sgr A*.' },
      { label: 'How far away', text: 'About 26,000 to 27,000 light-years, towards the constellation Sagittarius, the Archer.' },
      { label: 'How heavy it is', text: 'About 4 million times the mass of the Sun (NASA\'s newest figure is 4.3 million). That sounds enormous, but it is fairly small for a black hole at the centre of a galaxy.' },
      { label: 'How we weighed it', text: 'By watching stars. For years astronomers tracked stars whirling round something very heavy and very small that they could not see. How fast the stars move tells you how heavy the thing in the middle must be.' },
      { label: 'How big it is', text: 'From its centre to its edge (the event horizon, the point of no return) is about 12 million km. The dark "shadow" it makes is about twice as wide as the black hole itself: about half as wide as the orbit of Mercury round our Sun.' },
      { label: 'The first picture', text: 'On 12 May 2022 the world saw the first picture of it, made by the Event Horizon Telescope: radio telescopes around the world working together as one. It shows a bright ring of hot gas round a dark middle. The picture used radio waves collected in April 2017, and the area it shows is so small that light crosses it in about 10 minutes.' },
      { label: 'What it looks like', text: 'In the telescope picture, a fuzzy glowing ring with a dark centre. The picture was made with radio waves, which our eyes cannot see, so its colour was chosen by people. Nobody has seen it close up, and our drawing is an artist\'s impression.' },
      { label: 'Flares', text: 'Now and then Sagittarius A* gives off sudden bursts of X-rays, called flares. NASA\'s telescopes caught two of them while the famous picture was being made.' },
      { label: 'Solid surface', text: 'None. A black hole has no surface at all, only an edge that nothing can come back from.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take more than 26,000 years. Do not worry: it is far too far away to pull us in.' }
    ],
    /* a black disc with a bright ring and no tilted disc, echoing the ring in the Event Horizon Telescope's
       picture. The real picture is fuzzy, with three bright patches, and its colour is a chosen one, so this
       is an impression and not drawn from the picture. */
    look: { picture: 'impression', pictureCredit: null, colour: '#F2913D', size: 0.14, disc: false },
    sources: [
      'https://www.nasa.gov/universe/nasa-animation-sizes-up-the-universes-biggest-black-holes/',
      'https://www.jpl.nasa.gov/edu/resources/teachable-moment/telescopes-get-extraordinary-view-of-milky-ways-black-hole/',
      'https://science.nasa.gov/image-article/apod-2022-may-13-the-milky-ways-black-hole/',
      'https://chandra.cfa.harvard.edu/photo/2022/sgra/'
    ]
  });
}());
