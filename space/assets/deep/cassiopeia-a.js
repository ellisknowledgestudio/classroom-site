/* Space Explorer deep-space stop: Cassiopeia A. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'cassiopeia-a',
    name: 'Cassiopeia A',
    type: 'deep-space',
    kind: 'supernova',
    /* "about 11,000 light-years from Earth": NASA's Webb page, NASA's Chandra anniversary page and both
       Chandra X-ray Center pages agree. */
    distanceLy: 11000,
    /* Its place in the sky, as printed in the fast facts of the Chandra X-ray Center's pages (no search result
       gave a SIMBAD page when this was built): RA 23h 23m 26.7s, Dec +58 49 03.00 (J2000), turned into degrees
       (our own arithmetic). */
    sky: { raDeg: 350.86125, decDeg: 58.81750 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'The glowing wreckage of a massive star that blew up in a supernova. It is the youngest known remains of an exploded massive star in our galaxy. Astronomers call it Cas A for short.' },
      { label: 'How far away', text: 'About 11,000 light-years, in the constellation Cassiopeia, the W-shaped group of stars in the northern sky.' },
      { label: 'When it exploded', text: 'The light of the explosion reached Earth about 340 years ago, around the year 1680. Strangely, nobody seems to have noticed: there are no records that anyone can be sure of.' },
      { label: 'How big it is', text: 'About 10 light-years across, and still growing. The blast wave at its edge races outwards at about 11 million miles an hour (nearly 18 million km an hour).' },
      { label: 'What is in the middle', text: 'A neutron star: the tiny, crushed core of the star that exploded. Nobody had seen it until 26 August 1999, when NASA\'s Chandra X-ray telescope took its very first picture and there it was.' },
      { label: 'What it looks like', text: 'A ragged, glowing shell, like a burst bubble. In the Webb telescope\'s picture, curtains of orange and red show warm dust where the wreckage hits the gas around it, and bright pink threads are bits of the star itself. One loop of green light puzzled the scientists so much that they nicknamed it the Green Monster. Webb sees heat, not ordinary light, so those colours are chosen by people and our drawing is only an impression.' },
      { label: 'Hotter than hot', text: 'Some of the gas in the shell is at about 20 million degrees Fahrenheit, which is about 11 million °C. Gas that hot gives off X-rays, which is how the Chandra telescope sees it.' },
      { label: 'Star stuff', text: 'Telescopes have found oxygen, silicon, iron, argon and neon in the wreckage. Exploding stars like this one spread these elements through space. The calcium in your bones and the iron in your blood were made in stars that died long ago.' },
      { label: 'Solid surface', text: 'None. The shell is thin, very hot gas and dust.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take about 11,000 years.' }
    ],
    /* a ragged shell with the neutron star as a point in the middle (the engine's "pulsar" flag draws the
       point; this neutron star is not called a pulsar). Orange, pink and a little green echo Webb's picture,
       but the tints and the blobs are a drawing choice, so the picture is an impression. */
    look: { picture: 'impression', pictureCredit: null, shape: 'shell', colours: ['#F28A38', '#E8608A', '#F2B25A', '#7CCB8A'], size: 0.32, pulsar: true },
    sources: [
      'https://science.nasa.gov/missions/webb/webb-reveals-never-before-seen-details-in-cassiopeia-a/',
      'https://www.nasa.gov/missions/chandra/cassiopeia-a-then-the-cosmos-25-years-of-chandra-x-ray-science/',
      'https://chandra.harvard.edu/photo/2024/casa/',
      'https://chandra.harvard.edu/photo/2019/firstlight/'
    ]
  });
}());
