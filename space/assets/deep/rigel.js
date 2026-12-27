/* Space Explorer deep-space stop: Rigel. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'rigel',
    name: 'Rigel',
    type: 'deep-space',
    kind: 'star',
    /* NASA's pages disagree: "Rigel is about 860 light-years away" (NASA Science's page about Orion, used
       here), "about 800 light-years" (Astronomy Picture of the Day, 15 January 2018, for Rigel and the Witch
       Head Nebula together) and "some 700 light-years" (Astronomy Picture of the Day, 16 December 2006). */
    distanceLy: 860,
    /* Its place in the sky. No NASA page read prints one and SIMBAD's page could not be reached when this was
       built, so this is the position (epoch J2000, ICRS) in the table on Wikipedia's page for Rigel:
       RA 05h 14m 32.27210s, Dec -08 12 05.8981, turned into degrees (our own arithmetic). */
    sky: { raDeg: 78.63447, decDeg: -8.20164 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'A blue supergiant: a huge, fiercely hot star. Rigel marks the left foot of Orion the Hunter. It is the brightest star in Orion and one of the brightest stars in the whole night sky.' },
      { label: 'How far away', text: 'About 860 light-years, though NASA\'s pages give figures from about 700 to 860. Either way, the light you see from Rigel tonight set out many hundreds of years ago.' },
      { label: 'What it looks like', text: 'A dazzling blue-white star. Rigel is much larger and heavier than our Sun, and its surface is thousands of degrees hotter than the red star Betelgeuse at Orion\'s shoulder. That heat is why it shines blue-white and not red.' },
      { label: 'A young star', text: 'Rigel is thought to be only about 8 million years old. Our Sun is nearly 5 billion years old, so Rigel is a baby beside it.' },
      { label: 'The Witch Head Nebula', text: 'Near Rigel in the sky is a cloud of dust about 50 light-years across, shaped like the face of a witch. It has no light of its own: it glows by reflecting Rigel\'s light. It looks blue because Rigel\'s light is blue, and because tiny grains of dust scatter blue light better than red.' },
      { label: 'Solid surface', text: 'None. Like the Sun, a star is a ball of hot, glowing gas with nothing to stand on.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take about 860 years.' }
    ],
    /* blue-white, as NASA says ("making it shine blue-white rather than red"); the exact tint is a drawing
       choice. NASA's pages read give no size for Rigel (only "much larger and heavier than our Sun"), so
       size 0.3 is a drawing choice: bigger than the Sun-like stars, smaller than Betelgeuse. */
    look: { picture: 'impression', pictureCredit: null, colour: '#B9CEFF', size: 0.3 },
    sources: [
      'https://science.nasa.gov/universe/stories/quick-reads/discovering-the-universe-through-the-constellation-orion/',
      'https://science.nasa.gov/image-article/apod-2026-november-9-rigel-and-the-witch-head-nebula/',
      'https://science.nasa.gov/image-article/apod-2018-january-15-rigel-and-the-witch-head-nebula/',
      'https://science.nasa.gov/image-article/apod-1998-february-09-the-witch-head-nebula/',
      'https://science.nasa.gov/image-article/apod-2006-december-16-a-path-to-orion/',
      'https://science.nasa.gov/universe/what-is-betelgeuse-inside-the-strange-volatile-star/',
      'https://en.wikipedia.org/wiki/Rigel'
    ]
  });
}());
