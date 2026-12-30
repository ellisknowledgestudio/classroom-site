/* Space Explorer deep-space stop: the black hole in M87. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'm87-black-hole',
    name: 'The black hole in M87',
    type: 'deep-space',
    kind: 'black-hole',
    /* "about 55 million light years from Earth": three NASA pages (the first image of a black hole, the news of
       10 April 2019 and the 2020 page on its jet). Other NASA pages print 53 million (JPL), 54 million (Hubble,
       2008) and 50 million (Hubble, 2000). */
    distanceLy: 55e6,
    /* Its place in the sky: the R.A. and Dec. printed on NASA's Hubble page for its picture of the galaxy M87
       (SIMBAD's page gave no position when this was built): RA 12h 30m 49.42s, Dec +12 23 28.02, turned into
       degrees (our own arithmetic). The black hole is at the centre of the galaxy. */
    sky: { raDeg: 187.70592, decDeg: 12.39112 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'A monster black hole at the centre of a giant galaxy called M87 (short for Messier 87). A black hole is a place where gravity is so strong that nothing that falls in can get out again, not even light. Astronomers call this one M87*, and it has also been given the Hawaiian name Powehi.' },
      { label: 'How far away', text: 'About 55 million light-years, in the constellation Virgo. NASA\'s pages give figures from 50 to 55 million.' },
      { label: 'How heavy it is', text: 'About 6.5 billion times the mass of the Sun, the figure given when its picture was made. A later NASA page gives an updated 5.4 billion. Either way it is more than a thousand times heavier than the black hole at the centre of our own galaxy.' },
      { label: 'How big it is', text: 'Vast. Light is the fastest thing there is, at about a billion km an hour, yet a beam of light would take about two and a half days to cross this black hole\'s dark shadow. (The shadow is about twice as wide as the black hole itself.)' },
      { label: 'The first picture ever', text: 'On 10 April 2019 this became the first black hole anyone had ever seen in a picture. It took eight radio telescopes around the world, working together as one telescope called the Event Horizon Telescope, watching in April 2017.' },
      { label: 'What it looks like', text: 'In the telescope picture, a glowing orange ring round a dark middle. The ring is light from hot gas, bent by the black hole\'s gravity; the dark part is the black hole\'s shadow. The picture was made with radio waves, which our eyes cannot see, so the orange was chosen by people. Nobody has seen it close up, and our drawing is an artist\'s impression.' },
      { label: 'Its jet', text: 'The black hole powers a jet: a narrow beam of tiny particles shooting out of the galaxy\'s centre at nearly the speed of light. The Hubble telescope sees it stretching 5,000 light-years. Our drawing leaves the jet out.' },
      { label: 'Its galaxy', text: 'M87 is a giant elliptical galaxy: a huge, smooth ball of several trillion stars, about 120,000 light-years across. It is the biggest galaxy at the centre of the Virgo cluster, a crowd of some 2,000 galaxies.' },
      { label: 'Solid surface', text: 'None. A black hole has no surface at all, only an edge that nothing can come back from.' },
      { label: 'Visitors', text: 'None, and there never will be for a very long time. Even at the speed of light the trip would take about 55 million years.' }
    ],
    /* a big black disc with a bright ring and no tilted disc, echoing the ring in the Event Horizon Telescope's
       picture. The real picture is fuzzy and brighter on one side, and its orange is a chosen colour, so this is
       an impression and not drawn from the picture. The jet is not drawn. */
    look: { picture: 'impression', pictureCredit: null, colour: '#F28A2E', size: 0.2, disc: false },
    sources: [
      'https://science.nasa.gov/universe/black-holes/black-hole-image-makes-history-nasa-telescopes-coordinated-observations/',
      'https://science.nasa.gov/resource/first-image-of-a-black-hole/',
      'https://www.nasa.gov/image-article/famous-black-hole-has-jet-pushing-cosmic-speed-limit/',
      'https://www.nasa.gov/universe/nasa-animation-sizes-up-the-universes-biggest-black-holes/',
      'https://www.jpl.nasa.gov/edu/resources/teachable-moment/how-scientists-captured-the-first-image-of-a-black-hole/',
      'https://science.nasa.gov/asset/hubble/black-hole-powered-jet-of-electrons-and-sub-atomic-particles-streams-from-center-of-galaxy-m87/',
      'https://science.nasa.gov/asset/hubble/hubble-acs-image-of-elliptical-galaxy-m87/'
    ]
  });
}());
