/* Space Explorer deep-space stop: Supernova 1987A. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'supernova-1987a',
    name: 'Supernova 1987A',
    type: 'deep-space',
    kind: 'supernova',
    /* NASA's pages disagree: "168,000 light-years" (Hubble's 1999 picture, which gives 51.4 kiloparsecs, and
       Webb's 2023 page, used here) and "160,000 light-years" (Webb's 2024 page). The fact file gives both. */
    distanceLy: 168000,
    /* Its place in the sky, as printed on NASA's Hubble page for its 1999 picture (no search result gave a
       SIMBAD page when this was built): R.A. 05h 35m 28.25s, Dec. -69 16 13.0, turned into degrees (our own
       arithmetic). */
    sky: { raDeg: 83.86771, decDeg: -69.27028 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'An exploding star, caught in the act. On 23 February 1987, astronomers in the southern half of the world saw a massive star blow itself apart. It was the nearest supernova seen for hundreds of years, and telescopes have watched what is left of it ever since.' },
      { label: 'How far away', text: 'About 168,000 light-years; one NASA page says 160,000. It is not in our galaxy at all, but in a small neighbouring galaxy called the Large Magellanic Cloud. So the star really blew up about 168,000 years ago: the light only got here in 1987.' },
      { label: 'How bright it was', text: 'For several months it blazed with the power of 100 million Suns. It was the first supernova that people could see without a telescope since 1604, and it was at its brightest in May 1987.' },
      { label: 'Ghost particles', text: 'About two hours before anyone saw the light, three detectors in different parts of the world caught a burst of tiny particles called neutrinos, lasting only a few seconds. They had come straight out of the heart of the dying star.' },
      { label: 'The ring', text: 'A ring of gas about one light-year across circles the place where the star was. The star threw this gas off at least 20,000 years before it exploded. A flash of light from the explosion made the ring glow, and later the blast wave reached it and lit up bright hot spots all the way round.' },
      { label: 'What is in the middle', text: 'Probably a neutron star: the crushed core of the dead star. For 37 years nobody could find it behind the dust. In February 2024, scientists using the Webb telescope reported the best evidence yet: gas at the centre that only something as fierce as a neutron star could be lighting up.' },
      { label: 'What it looks like', text: 'A small, bright ring with a dimmer blob in the middle. Webb\'s picture shows the ring as orange gas and dust around a green keyhole shape. Webb sees heat, not ordinary light, so those colours are chosen by people and our drawing is only an impression.' },
      { label: 'Solid surface', text: 'None. It is a spreading cloud of gas and dust.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take about 168,000 years.' }
    ],
    /* a small ring, as its pictures show (it is about one light-year across, so it is kept small beside the
       bigger clouds, though the stops are not drawn to one scale). The orange tints echo Webb's picture but
       are a drawing choice, so the picture is an impression. The outer rings and the middle are not drawn. */
    look: { picture: 'impression', pictureCredit: null, shape: 'ring', colours: ['#F2A050', '#F7D08A', '#E8743C'], size: 0.14 },
    sources: [
      'https://science.nasa.gov/missions/hubble/the-dawn-of-a-new-era-for-supernova-1987a/',
      'https://science.nasa.gov/missions/webb/webb-finds-evidence-for-neutron-star-at-heart-of-young-supernova-remnant/',
      'https://science.nasa.gov/asset/hubble/supernova-1987a-in-the-large-magellanic-cloud/',
      'https://science.nasa.gov/missions/webb/webb-reveals-new-structures-within-iconic-supernova/'
    ]
  });
}());
