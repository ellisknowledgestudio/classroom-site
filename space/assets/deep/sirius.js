/* Space Explorer deep-space stop: Sirius. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'sirius',
    name: 'Sirius',
    type: 'deep-space',
    kind: 'star',
    /* "8.6 light-years away (2.6 parsecs)": the table on NASA's Hubble page for its picture of Sirius A and B,
       and three other NASA pages. One older Astronomy Picture of the Day says "only 8 light-years away". */
    distanceLy: 8.6,
    /* Its place in the sky, as printed on NASA's Hubble page for its picture of Sirius A and B (SIMBAD's page
       could not be reached when this was built): R.A. 06h 45m 8.91s, Dec. -16 42 57.99, turned into degrees
       (our own arithmetic). */
    sky: { raDeg: 101.28713, decDeg: -16.71611 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'The brightest star in the night sky. Sirius is also called the Dog Star, because it is in the constellation Canis Major, the Great Dog. It is really two stars: bright Sirius A, and a tiny, faint companion called Sirius B.' },
      { label: 'How far away', text: 'About 8.6 light-years, which makes it one of the nearest stars to Earth: it is the fifth closest star system known. Its light takes more than eight and a half years to reach us. In kilometres that is about 81 trillion km.' },
      { label: 'What it looks like', text: 'A brilliant blue-white star. Sirius A has twice the mass of the Sun and is about 2.4 million km across, wider than the Sun. Its surface is far hotter than the Sun\'s too: about 10,200 °C (NASA gives 10,500 kelvin).' },
      { label: 'Its tiny companion', text: 'Sirius B is a white dwarf: the burned-out remains of a star that was once like the Sun. It is only about 12,000 km across, a little smaller than Earth, yet it holds 98 per cent as much mass as the whole Sun, so it is squashed incredibly tight. Its surface is scorching, about 24,900 °C (25,200 kelvin), but because it is so small it is about 10,000 times fainter than Sirius A.' },
      { label: 'A slow dance', text: 'The two stars go round each other once every 50 years. On average they are about 20 times as far apart as Earth is from the Sun.' },
      { label: 'Hard to spot', text: 'Sirius B is lost in the glare of its bright partner. Nobody saw it until 1862, when Alvan Clark caught sight of it while testing a large new telescope. In 2005 astronomers used the Hubble Space Telescope to weigh it.' },
      { label: 'Solid surface', text: 'None. Sirius A is a ball of hot, glowing gas like the Sun. Sirius B is the burned-out remains of a star, still scorching hot.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take more than eight and a half years.' }
    ],
    /* blue-white, as NASA calls it ("the brilliant blue-white Dog Star"); the exact tint and the size in the
       window are drawing choices. Sirius B is drawn at the smallest size the scene allows: to scale it would
       be 200 times narrower than Sirius A (12,000 km against 2.4 million km) and could not be seen at all.
       How far from Sirius A it is drawn is a drawing choice. */
    look: { picture: 'impression', pictureCredit: null, colour: '#CFE0FF', size: 0.17, companions: [{ colour: '#F2F6FF', size: 0.02, offset: [0.32, 0.1] }] },
    sources: [
      'https://science.nasa.gov/asset/hubble/the-dog-star-sirius-and-its-tiny-companion/',
      'https://science.nasa.gov/asset/hubble/an-artists-impression-of-sirius-a-and-sirius-b-annotated/',
      'https://science.nasa.gov/missions/hubble/astronomers-use-hubble-to-weigh-dog-stars-companion/',
      'https://www.nasa.gov/image-article/measuring-white-dwarf-star/',
      'https://science.nasa.gov/image-article/apod-2000-october-06-x-rays-from-sirius-b/'
    ]
  });
}());
