/* Space Explorer deep-space stop: Kepler-186f. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'kepler-186f',
    name: 'Kepler-186f',
    type: 'deep-space',
    kind: 'planet',
    /* "about 500 light-years from Earth in the constellation Cygnus" (NASA's news release of 17 April 2014,
       and the same words on NASA's Photojournal page for the artist's concept). */
    distanceLy: 500,
    /* Its star's place in the sky, as printed on the NASA Exoplanet Archive's page for Kepler-186 (SIMBAD
       could not be fetched when this was built): RA 19h54m36.66s, Dec +43d57m17.96s, turned into degrees
       (our own arithmetic). */
    sky: { raDeg: 298.65275, decDeg: 43.95499 },
    /* Its star, Kepler-186, is not a stop, so the planet is a stop in its own right. */
    parent: null,
    facts: [
      { label: 'What it is', text: 'The first planet the size of Earth ever found in the habitable zone of another star: the band where water might be liquid on a planet\'s surface. NASA\'s Kepler space telescope found it, and the discovery was announced in April 2014.' },
      { label: 'How far away', text: 'About 500 light-years, in the constellation Cygnus, the Swan. The light from its star takes about 500 years to reach us, so you see the star as it was around the time of the Tudors.' },
      { label: 'What it looks like', text: 'Nobody knows. It is far too distant for any telescope to see as more than a tiny dip in its star\'s light. NASA\'s famous paintings of it, with seas and land, are artists\' ideas, and so is the plain grey ball in the window.' },
      { label: 'How big it is', text: 'Less than a tenth wider than Earth. Its size is known, but its mass and what it is made of are not.' },
      { label: 'Its star and its year', text: 'It goes round a red dwarf star about half the size and mass of our Sun, once every 130 days, at about 53 million km: roughly as far as Mercury is from our Sun. Four smaller-orbit planets go round the same star, with years of only 4, 7, 13 and 22 days.' },
      { label: 'A dim sun', text: 'The planet gets only one third of the energy from its star that Earth gets from the Sun. At midday, its star would look about as bright as our Sun does an hour before sunset.' },
      { label: 'Could there be water?', text: 'Maybe, but nobody knows. NASA says that being in the habitable zone does not mean the planet can be lived on. NASA\'s announcement called it "an Earth-cousin rather than an Earth-twin".' },
      { label: 'Solid surface', text: 'Not known. Nobody has seen its surface or measured what it is made of.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take about 500 years.' }
    ],
    /* Nobody has seen the planet: the plain grey and its size in the window are drawing choices, so that no
       sea, cloud or colour is claimed. starColour is an orange-red for a star NASA calls a red dwarf: also a
       drawing choice. */
    look: { picture: 'impression', pictureCredit: null, colour: '#88837E', size: 0.17, starColour: '#F0894F' },
    sources: [
      'https://www.nasa.gov/news-release/nasas-kepler-telescope-discovers-first-earth-size-planet-in-habitable-zone/',
      'https://science.nasa.gov/photojournal/kepler-186f-the-first-earth-size-planet-in-the-habitable-zone-artists-concept/',
      'https://science.nasa.gov/image-article/apod-2014-april-19-earth-size-kepler-186f/',
      'https://exoplanetarchive.ipac.caltech.edu/overview/K00571.04'
    ]
  });
}());
