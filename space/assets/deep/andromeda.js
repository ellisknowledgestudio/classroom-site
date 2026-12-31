/* Space Explorer deep-space stop: the Andromeda Galaxy. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'andromeda',
    name: 'The Andromeda Galaxy',
    type: 'deep-space',
    kind: 'galaxy',
    /* "2.5 million light-years": all five NASA pages read (Hubble's Messier page for M31, its two mosaic pages,
       NASA's Andromeda page and the Astronomy Picture of the Day for 21 February 2025). */
    distanceLy: 2.5e6,
    /* Its place in the sky: the R.A. and Dec. on NASA's Hubble pages for its two mosaics of the galaxy, which
       print them only to the minute (no search result gave a SIMBAD page): RA 00h 42m, Dec +41 15, turned
       into degrees (our own arithmetic). */
    sky: { raDeg: 10.5, decDeg: 41.25 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'The nearest big galaxy to our own. Andromeda is a spiral galaxy like the Milky Way: a huge, flat, turning disc of stars. It is the most massive galaxy in the Local Group, the small family of galaxies that the Milky Way belongs to. Astronomers also call it Messier 31, or M31.' },
      { label: 'How far away', text: 'About 2.5 million light-years. The light you see from it left 2.5 million years ago, long before there were any people like us on Earth.' },
      { label: 'How big it is', text: 'Its disc of stars is more than 200,000 light-years across.' },
      { label: 'How to see it', text: 'Andromeda can be seen with your eyes alone, even from places with some light pollution, as a faint smudge in the constellation Andromeda. It is big, too: the whole galaxy stretches six times as wide as the full Moon in our sky, though most of it is too faint to see without a telescope.' },
      { label: 'What it looks like', text: 'We see Andromeda tilted, almost edge-on: it is tipped by 77 degrees to our view, so its round disc looks like a long oval. In telescope pictures its outer edges are blue and its inner two-thirds are yellowish, with a bright core in the middle. Nobody has seen it from close by, so our drawing is an artist\'s impression.' },
      { label: 'Who found it', text: 'Nobody knows who saw it first, because it can be seen without a telescope. The first known report is in The Book of Fixed Stars, written in the year 964 by the astronomer Abd al-Rahman al-Sufi.' },
      { label: 'A giant picture', text: 'The Hubble Space Telescope spent more than ten years, from July 2010 to December 2022, photographing Andromeda piece by piece. The finished picture is made of about 600 overlapping views and shows the glow of 200 million stars. Even that is only a fraction of all the stars in the galaxy.' },
      { label: 'Its neighbours', text: 'Smaller satellite galaxies travel with Andromeda, just as the Large Magellanic Cloud travels with the Milky Way. One of them is called M32.' },
      { label: 'Solid surface', text: 'None. A galaxy is not one thing but a vast crowd of stars, with gas, dust and a great deal of empty space between them.' },
      { label: 'Visitors', text: 'None. Even at the speed of light the trip would take 2.5 million years.' }
    ],
    /* a spiral tipped 77 degrees to our view, the figure on NASA's Hubble page; blue-white points with a yellowish
       middle, echoing NASA's description of the Hubble mosaic ("The outer edges are blue, while the inner two-thirds
       are yellowish"). The engine draws two arms and scatters the points, so this is an impression. */
    look: { picture: 'impression', pictureCredit: null, colours: ['#BFD4FF', '#DCE6FF', '#FFE2A8'], shape: 'spiral', size: 0.42, tiltDeg: 77 },
    sources: [
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/',
      'https://science.nasa.gov/asset/hubble/hubble-m31-phatphast-mosaic/',
      'https://science.nasa.gov/asset/hubble/andromeda-galaxy-m31-mosaic/',
      'https://www.nasa.gov/universe/galaxies/andromeda-galaxy/',
      'https://science.nasa.gov/image-article/apod-2025-february-21-hubbles-andromeda-galaxy-mosaic/'
    ]
  });
}());
