/* Space Explorer deep-space stop: 51 Pegasi b. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: '51-pegasi-b',
    name: '51 Pegasi b',
    type: 'deep-space',
    kind: 'planet',
    /* "It's 51 light-years from Earth." (NASA Science, "Nobel Winners Changed Our Understanding with
       Exoplanet Discovery") */
    distanceLy: 51,
    /* Its star's place in the sky. SIMBAD could not be fetched when this was built, so this is the Hipparcos
       position (J2000) of 51 Pegasi on the ARICNS page of the Astronomisches Rechen-Institut, Heidelberg:
       RA 22 57 27.98, Dec +20 46 7.8, turned into degrees (our own arithmetic). */
    sky: { raDeg: 344.36658, decDeg: 20.76883 },
    /* Its star, 51 Pegasi, is not a stop, so the planet is a stop in its own right. */
    parent: null,
    facts: [
      { label: 'What it is', text: 'The first planet ever found going round a star like our Sun. Before 1995 nobody knew for certain whether ordinary stars other than the Sun had planets at all. 51 Pegasi b showed that they do, and thousands more have been found since. It is also called Dimidium.' },
      { label: 'How far away', text: 'About 51 light-years. The light from its star takes 51 years to reach us, so you see the star as it was 51 years ago.' },
      { label: 'What it looks like', text: 'Nobody knows. No telescope has taken a picture of it, so the ball in the window is only an artist\'s impression. What we do know is that it is a gas giant, like Jupiter, with about half of Jupiter\'s mass.' },
      { label: 'A hot Jupiter', text: 'In our Solar System the giant planets are far from the Sun, where it is cold. 51 Pegasi b is a giant that hugs its star, and NASA gives its temperature as between about 540 and 980 degrees Celsius. Its star-hugging orbit seemed impossible. It was the first of a whole new kind, now called hot Jupiters.' },
      { label: 'Its year', text: 'Only 4.2 days. The planet is so close to its star that it whips right round it in less than a week.' },
      { label: 'How it was found', text: 'Two Swiss astronomers, Michel Mayor and Didier Queloz, announced it in October 1995. They never saw the planet. They measured its star wobbling very slightly to and fro as the planet\'s gravity tugged on it. In 2019 they shared the Nobel Prize in Physics for the discovery.' },
      { label: 'Solid surface', text: 'None that anyone knows of. A gas giant like Jupiter has no ground to stand on.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take 51 years.' }
    ],
    /* Nobody has seen the planet: the dull tan and its size in the window are drawing choices. starColour is
       a pale yellow-white for a star NASA calls Sun-like (G-type): also a drawing choice. */
    look: { picture: 'impression', pictureCredit: null, colour: '#A3917C', size: 0.26, starColour: '#FFF1CC' },
    sources: [
      'https://science.nasa.gov/exoplanet-catalog/51-pegasi-b/',
      'https://science.nasa.gov/universe/exoplanets/nobel-winners-changed-our-understanding-with-exoplanet-discovery/',
      'https://science.nasa.gov/resource/greetings-from-your-first-exoplanet/',
      'https://wwwadd.zah.uni-heidelberg.de/aricns/cnspages/4c01878.htm'
    ]
  });
}());
