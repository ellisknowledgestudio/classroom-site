/* Space Explorer deep-space stop: the Crab Nebula. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'crab-nebula',
    name: 'The Crab Nebula',
    type: 'deep-space',
    kind: 'supernova',
    /* "6,500 light-years": Hubble's Messier 1 page, Hubble's picture of the nebula's heart and Astronomy
       Picture of the Day (15 November 2023) all agree. */
    distanceLy: 6500,
    /* Its place in the sky, as printed on NASA's Hubble page for its picture of the heart of the nebula (no
       search result gave a SIMBAD page when this was built): R.A. 05h 34m 31.94s, Dec. +22 00 52.2, turned
       into degrees (our own arithmetic). */
    sky: { raDeg: 83.63308, decDeg: 22.01450 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'The remains of a star that blew itself apart. When a massive star runs out of fuel it dies in a gigantic explosion called a supernova. The Crab Nebula is the cloud of wreckage, still flying outwards.' },
      { label: 'How far away', text: 'About 6,500 light-years, in the constellation Taurus the Bull.' },
      { label: 'The guest star of 1054', text: 'People on Earth saw this star explode. In the year 1054, Chinese astronomers wrote about a "guest star" that suddenly appeared. It was six times brighter than Venus, and for about three weeks it could be seen in the daytime. Skywatchers in Japan, in Arab lands and in North America recorded it too.' },
      { label: 'What is in the middle', text: 'The crushed core of the dead star, called a neutron star. It has about as much mass as the Sun squeezed into a ball only a few miles across. It spins round 30 times every second, sending out beams that sweep past us like a lighthouse. A spinning neutron star like this is called a pulsar.' },
      { label: 'How big it is', text: 'NASA\'s pages say between about 6 and 10 light-years across, and it is growing. The cloud is still spreading out at about 1,500 km every second.' },
      { label: 'What it looks like', text: 'A tangle of glowing threads round a ghostly blue glow. The threads are the torn-up remains of the star and are mostly hydrogen. The blue glow comes from tiny particles called electrons whirling round at nearly the speed of light. The colours in telescope pictures are chosen to show the gases, so our drawing is only an impression.' },
      { label: 'Its name', text: 'An English astronomer, John Bevis, found the cloud in 1731. In 1758 the French comet hunter Charles Messier spotted it and mistook it for a comet. It became the first thing on his famous list, so it is also called Messier 1. Later it was named the Crab because people thought it looked like one.' },
      { label: 'Finding it', text: 'It is too faint to see with your eyes alone, but a small telescope will show it as a smudge. January is the best month to look.' },
      { label: 'Solid surface', text: 'None that anyone could stand on. The cloud is thin gas, and the tiny neutron star in the middle has gravity strong enough to crush anything.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take about 6,500 years.' }
    ],
    /* a tangle of threads with the pulsar as a point in the middle; orange threads and a blue glow follow
       NASA's description of Hubble's picture, but the tints and the threads are a drawing choice, so the
       picture is an impression. */
    look: { picture: 'impression', pictureCredit: null, shape: 'tangle', colours: ['#F29A3C', '#5FA6E0', '#E8C46A'], size: 0.3, pulsar: true },
    sources: [
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-1/',
      'https://science.nasa.gov/asset/hubble/crab-nebula/',
      'https://science.nasa.gov/image-article/apod-2023-november-15-m1-the-incredible-expanding-crab/'
    ]
  });
}());
