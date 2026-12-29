/* Space Explorer deep-space stop: the Orion Nebula. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'orion-nebula',
    name: 'The Orion Nebula',
    type: 'deep-space',
    kind: 'nebula',
    /* NASA's pages disagree: "1,500 light-years" (Hubble's Messier 42 page, Hubble's 2017 picture and NASA's
       Night Sky Network, used here) and "1,300 light-years" (Hubble's 2006 picture). The fact file gives both. */
    distanceLy: 1500,
    /* Its place in the sky, as printed on NASA's Hubble page for its 2017 picture (no search result gave a
       SIMBAD page when this was built): R.A. 05h 35m 17.0s, Dec. -5 23 27.99, turned into degrees (our own
       arithmetic). */
    sky: { raDeg: 83.82083, decDeg: -5.39111 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'A stellar nursery: a vast cloud of gas and dust where new stars are being born. It is the closest large star-forming region to Earth.' },
      { label: 'How far away', text: 'About 1,500 light-years. One NASA page says 1,300. The light you see from it tonight set out around the time the Romans left Britain.' },
      { label: 'How big it is', text: 'About 24 light-years wide. Light takes 24 years to cross it, and it takes only about 4 years to get from the Sun to the nearest star.' },
      { label: 'Baby stars', text: 'One Hubble picture of the nebula shows more than 3,000 stars of every size. Some of them formed only about 2 million years ago, which is very young for a star: our Sun is about 4.5 billion years old.' },
      { label: 'The Trapezium', text: 'In the bright middle are four huge young stars, set out in a shape called a trapezium. They were all born together. Their fierce light carves out the cloud around them and makes it glow.' },
      { label: 'Planets in the making', text: 'Some of the youngest stars still have flat discs of dust and gas circling them. Astronomers call these discs "proplyds". Our own Solar System probably formed out of a disc like that, 4.5 billion years ago.' },
      { label: 'What it looks like', text: 'A glowing, tumbling cloud with dark lanes of dust. In Hubble\'s pictures orange shows hydrogen, green shows oxygen and red shows sulphur. Those colours are chosen to show the gases, so our drawing is only an impression.' },
      { label: 'Finding it', text: 'You can see it without a telescope. Find the three stars of Orion\'s Belt, then look just below them for Orion\'s sword. The fuzzy "star" in the sword is the nebula. Winter evenings are the best time, around January.' },
      { label: 'Solid surface', text: 'None. It is a cloud of gas and dust with nothing to stand on.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take about 1,500 years.' }
    ],
    /* a spreading cloud; the warm pinks and oranges with a little blue are a drawing choice, so the picture
       is an impression. The Trapezium stars and the dark dust lanes are not drawn. */
    look: { picture: 'impression', pictureCredit: null, shape: 'cloud', colours: ['#F0986A', '#D96A8C', '#8FB8E0'], size: 0.42 },
    sources: [
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-42/',
      'https://science.nasa.gov/asset/hubble/orion-nebula-2/',
      'https://science.nasa.gov/asset/hubble/orion-nebula-3/',
      'https://science.nasa.gov/solar-system/skywatching/night-sky-network/a-flame-in-the-sky-the-orion-nebula/'
    ]
  });
}());
