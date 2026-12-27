/* Space Explorer deep-space stop: TRAPPIST-1. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'trappist-1',
    name: 'TRAPPIST-1',
    type: 'deep-space',
    kind: 'star',
    /* "At about 40 light-years (235 trillion miles) from Earth" (NASA's news page of 22 February 2017) and "an
       ultra-cool dwarf star about 40 light-years away" (NASA Science, 2017). */
    distanceLy: 40,
    /* Its place in the sky, as printed on NASA's Hubble page "The TRAPPIST-1 Habitable Zone" (SIMBAD's page
       could not be reached when this was built): R.A. 23h 06m 29.283s, Dec. -05 02 28.59, turned into degrees
       (our own arithmetic). */
    sky: { raDeg: 346.62201, decDeg: -5.04128 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'A tiny, dim star with seven planets, each about the size of Earth: the first family of seven Earth-size planets ever found round one star. TRAPPIST-1 is an ultra-cool dwarf, a very small, cool kind of star.' },
      { label: 'How far away', text: 'About 40 light-years, in the constellation Aquarius. Its light takes 40 years to reach us, so you see it as it was 40 years ago. NASA gives the distance as 235 trillion miles: about 380 trillion km.' },
      { label: 'What it looks like', text: 'A small red dwarf, only a little larger than the planet Jupiter, with roughly 8 per cent of the Sun\'s mass.' },
      { label: 'Its seven planets', text: 'The planets are named with letters, out to TRAPPIST-1h, the furthest. All seven are likely to be rocky, and they huddle so close to their little star that every one of them is nearer to it than Mercury is to our Sun: the whole family would fit easily inside Mercury\'s orbit. Each planet probably keeps one face turned to the star all the time, so one side always has day and the other always has night.' },
      { label: 'Could there be water?', text: 'Three of the planets lie in what scientists call the habitable zone: the band round a star where a rocky planet is most likely to have liquid water. That does not mean they do have water, or life. Nobody has seen the surface of any of them, and all but the two outermost planets may each have lost an ocean\'s worth of water into space long ago.' },
      { label: 'How it was found', text: 'The star is named after a telescope in Chile called TRAPPIST, short for the Transiting Planets and Planetesimals Small Telescope. In May 2016 astronomers using it announced three planets. In February 2017 NASA\'s Spitzer Space Telescope, which watched the star almost without a break for 500 hours, and telescopes on the ground brought the number up to seven.' },
      { label: 'How old it is', text: 'Between 5.4 and 9.8 billion years old, so it may be up to twice as old as our Solar System. It burns its fuel so slowly that it will keep shining for about 900 times longer than the universe has existed so far.' },
      { label: 'Solid surface', text: 'None. Like the Sun, a star is a ball of hot, glowing gas with nothing to stand on.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take 40 years.' }
    ],
    /* NASA calls it a "red dwarf" and "ultra-cool" but gives no temperature or colour figure on the pages
       read: the deep orange-red tint is a drawing choice. size 0.08 keeps it smaller in the window than
       Proxima Centauri (NASA: "a little larger than our planet Jupiter"); the planets are not drawn. */
    look: { picture: 'impression', pictureCredit: null, colour: '#E8663C', size: 0.08 },
    sources: [
      'https://science.nasa.gov/missions/hubble/nasa-telescope-reveals-largest-batch-of-earth-size-habitable-zone-planets-around-single-star/',
      'https://science.nasa.gov/universe/exoplanets/trappist-1-is-older-than-our-solar-system/',
      'https://www.nasa.gov/universe/exoplanets/exoplanet-discoveries/trappist-1/',
      'https://science.nasa.gov/asset/hubble/the-trappist-1-habitable-zone'
    ]
  });
}());
