/* Space Explorer deep-space stop: the Large Magellanic Cloud. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'large-magellanic-cloud',
    name: 'The Large Magellanic Cloud',
    type: 'deep-space',
    kind: 'galaxy',
    /* "163,000 light-years": the fast facts on two NASA pages (Hubble's 2019 wide view and the Roman telescope's
       2026 picture). Other NASA pages say "about 160,000" (Earth Observatory, 2026), "about 180,000" (Astronomy
       Picture of the Day, 2006) and "nearly 200,000" (a Hubble story of 2013). The Supernova 1987A stop, which is
       inside this galaxy, uses the 168,000 that NASA prints for the supernova itself. */
    distanceLy: 163000,
    /* Its place in the sky: the R.A. and Dec. in the fast facts on NASA's page for the Roman telescope's picture
       of the galaxy's bar, the dense band of stars across its middle (no search result gave a SIMBAD page):
       RA 05:26:41.19, Dec -69:11:09.15, turned into degrees (our own arithmetic). */
    sky: { raDeg: 81.67163, decDeg: -69.18588 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'A small galaxy right next door to our own. The Large Magellanic Cloud is a dwarf galaxy made of billions of stars, and it is a satellite of the Milky Way: it floats in a long, slow dance around our galaxy. It is the most massive of all the Milky Way\'s satellite galaxies.' },
      { label: 'How far away', text: 'About 163,000 light-years. NASA\'s pages give figures from about 160,000 to nearly 200,000. Either way, the light you would see from it tonight set out long before anyone had learned to write.' },
      { label: 'How big it is', text: 'About 15,000 light-years across, far smaller than the Milky Way.' },
      { label: 'What it looks like', text: 'A fuzzy patch of light, like a little piece of cloud that never blows away. It is an irregular galaxy: it has no neat spiral arms, just a ragged shape with a dense bar of stars across its middle. Nobody has seen it from close by, so our drawing is an artist\'s impression.' },
      { label: 'How to see it', text: 'You do not need a telescope. From the southern half of the world, and from places a little north of the equator, it can be seen with your eyes alone on a dark night, in the constellation Dorado.' },
      { label: 'Its name', text: 'It is named after the Portuguese explorer Ferdinand Magellan. He and his crew had plenty of time to study the southern sky during the first voyage right round the world.' },
      { label: 'A star factory', text: 'The galaxy is a hotbed of new stars. It holds the Tarantula Nebula, the brightest star nursery in our part of the universe.' },
      { label: 'An exploding star', text: 'In 1987 a star in this galaxy blew up: the nearest supernova seen for hundreds of years. For several months it blazed with the power of 100 million Suns. You can visit what is left: it is the stop called Supernova 1987A.' },
      { label: 'The newest picture', text: 'In November 2026 NASA\'s Roman Space Telescope photographed the bar of the galaxy. That one observation caught 10 to 15 million stars.' },
      { label: 'Solid surface', text: 'None. A galaxy is not one thing but billions of stars, with gas, dust and a great deal of empty space between them.' },
      { label: 'Visitors', text: 'None. Even at the speed of light the trip would take about 163,000 years.' }
    ],
    /* an irregular scatter with no arms, as NASA calls it an irregular dwarf galaxy. The blue-white and warm tints
       are a drawing choice and the bar is not drawn. An impression, not drawn from a picture. */
    look: { picture: 'impression', pictureCredit: null, colours: ['#CFE0FF', '#FFE6B8', '#FFFFFF'], shape: 'irregular', size: 0.3 },
    sources: [
      'https://science.nasa.gov/asset/roman/large-magellanic-cloud/',
      'https://science.nasa.gov/asset/hubble/large-magellanic-cloud-dss-view-with-star-cluster-overlay-hubble/',
      'https://science.nasa.gov/missions/hubble/large-magellanic-cloud/',
      'https://science.nasa.gov/earth/earth-observatory/the-galaxy-next-door/',
      'https://science.nasa.gov/image-article/apod-2006-may-10-the-large-cloud-of-magellan/'
    ]
  });
}());
