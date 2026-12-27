/* Space Explorer deep-space stop: Alpha Centauri A and B. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'alpha-centauri',
    name: 'Alpha Centauri A and B',
    type: 'deep-space',
    kind: 'star',
    /* "At 4.3 light-years away, Alpha Centauri A and B are the nearest Sun-like stars to our solar system"
       (NASA's Scientific Visualization Studio page). Other NASA pages say "just 4 light-years" and "just over
       four light years, or about 25 trillion miles" for the whole system of three stars. */
    distanceLy: 4.3,
    /* The place in the sky of Alpha Centauri A. SIMBAD's page could not be reached when this was built, so
       this is the Hipparcos position (J2000) on the ARICNS page of the Astronomisches Rechen-Institut,
       Heidelberg (Gl 559 A, HIP 71683): RA 14 39 36.49, Dec -60 50 2.3, turned into degrees (our own arithmetic). */
    sky: { raDeg: 219.90204, decDeg: -60.83397 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'Two stars that circle each other: the nearest stars like our Sun. Together with little Proxima Centauri they make a family of three, the closest stars of all to the Solar System. Their official names are Rigil Kentaurus (A) and Toliman (B).' },
      { label: 'How far away', text: 'About 4.3 light-years. Their light takes more than four years to reach us, so you see them as they were over four years ago. NASA puts the distance to this family of stars at about 25 trillion miles: that is about 40 trillion km, or 40 million million.' },
      { label: 'What it looks like', text: 'Two bright stars side by side. Alpha Centauri A is a near twin of our Sun, a little heavier at 1.1 times the Sun\'s mass. Alpha Centauri B is slightly cooler, somewhat smaller and dimmer, at 0.9 times the Sun\'s mass. They shine in the far southern sky. Alpha Centauri A is the third brightest star in the night sky.' },
      { label: 'A slow dance', text: 'The two stars go round each other once every 80 years. If you lived on a planet there, you might see two suns in your sky.' },
      { label: 'Its family', text: 'The third star, Proxima Centauri, is a small, dim red dwarf that goes round the pair far out. Proxima is just a little closer to us than A and B, which is why it is called the nearest star.' },
      { label: 'Planets?', text: 'Nobody is sure yet. Planets here have proved very hard to find, because the two stars are so bright and so close together. In August 2025 NASA said the Webb telescope had found strong evidence of a possible giant planet going round Alpha Centauri A: a ball of gas about as heavy as Saturn, between one and two times as far from its star as Earth is from the Sun. Webb glimpsed it in August 2024 but could not see it when it looked again in February and April 2025, so it has not been confirmed.' },
      { label: 'Solid surface', text: 'None. Like the Sun, each star is a ball of hot, glowing gas with nothing to stand on.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take more than four years: move the speed slider to see how long a real spacecraft would need.' }
    ],
    /* A is drawn Sun-yellow (NASA: "a near twin of our Sun") and B a little smaller and more orange (NASA:
       "slightly cooler", "somewhat smaller and dimmer"). The exact tints, the sizes in the window and how far
       apart the two are drawn are drawing choices: NASA's pages give no sizes and no figure for the gap. */
    look: { picture: 'impression', pictureCredit: null, colour: '#FFE9A8', size: 0.13, companions: [{ colour: '#FFC078', size: 0.1, offset: [0.34, 0.06] }] },
    sources: [
      'https://science.nasa.gov/svs/alpha-centauri-stellar-system/',
      'https://science.nasa.gov/exoplanets/other-stars-other-worlds/our-nearest-celestial-neighbor-an-exotic-3-star-system/',
      'https://science.nasa.gov/missions/webb/nasas-webb-finds-new-evidence-for-planet-around-closest-solar-twin/',
      'https://www.nasa.gov/image-article/alpha-centauri-triple-star-system-about-4-light-years-from-earth/',
      'https://wwwadd.zah.uni-heidelberg.de/aricns/cnspages/4c01151.htm'
    ]
  });
}());
