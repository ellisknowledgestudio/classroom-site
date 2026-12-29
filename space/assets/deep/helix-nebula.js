/* Space Explorer deep-space stop: the Helix Nebula. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'helix-nebula',
    name: 'The Helix Nebula',
    type: 'deep-space',
    kind: 'nebula',
    /* NASA's pages disagree: "650 light-years" (Hubble's Caldwell 63 page, and the fast facts of Webb's 2026
       picture, used here) and "About 690 light-years" (Hubble's 2004 picture). The fact file gives both. */
    distanceLy: 650,
    /* Its place in the sky, as printed on NASA's Hubble page for its 2004 picture (no search result gave a
       SIMBAD page when this was built): R.A. 22h 29m 48.19s, Dec. -20 49 25.99, turned into degrees (our own
       arithmetic). */
    sky: { raDeg: 337.45079, decDeg: -20.82389 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'A planetary nebula: the glowing gas around a dying star that was once like our Sun. The name is confusing, because it has nothing to do with planets. Near the end of its life the star puffed its outer layers off into space, and they now shine as a huge ring.' },
      { label: 'How far away', text: 'About 650 light-years, in the constellation Aquarius. One NASA page says about 690. Either way it is one of the closest nebulae of its kind, and the light you see set out more than six centuries ago.' },
      { label: 'How big it is', text: 'Its bright ring stretches across nearly three light-years, and fainter outer parts reach even further. Three light-years is most of the way from the Sun to the nearest star.' },
      { label: 'What is in the middle', text: 'A white dwarf: the small, hot core left behind by the dying star. It still blows out hot gas, which crashes into the cooler gas the star threw off 10,000 years earlier.' },
      { label: 'Comet-shaped knots', text: 'The inner edge of the ring is lined with thousands of knots of gas that look like comets, each with a head and a tail pointing away from the star. They are not small. Each head is at least twice the size of our Solar System, and each tail is about 100 billion miles long (160 billion km).' },
      { label: 'What it looks like', text: 'A giant glowing ring, a little like an eye. In Hubble\'s pictures the blue is glowing oxygen and the red is hydrogen and nitrogen. Those are colours chosen to show the gases, so our drawing is only an impression.' },
      { label: 'Finding it', text: 'It was discovered in 1823 by a German astronomer, Karl Ludwig Harding. Under a dark sky you can find it with a small telescope or even binoculars. It is best seen from the southern half of the world.' },
      { label: 'Solid surface', text: 'None. It is a thin cloud of glowing gas and dust, far emptier than the air you breathe.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take about 650 years.' }
    ],
    /* a ring, as its pictures show; red-orange outside and blue-green within echo the colours of Hubble's
       pictures, but the tints and the blobs are a drawing choice, so the picture is an impression. The white
       dwarf and the knots are not drawn. */
    look: { picture: 'impression', pictureCredit: null, shape: 'ring', colours: ['#E2603F', '#F0A050', '#5FB8C8'], size: 0.3 },
    sources: [
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-caldwell-catalog/caldwell-63/',
      'https://science.nasa.gov/asset/hubble/the-helix-nebula-a-gaseous-envelope-expelled-by-a-dying-star/',
      'https://science.nasa.gov/asset/webb/helix-nebula-nircam/'
    ]
  });
}());
