/* Space Explorer deep-space stop: TRAPPIST-1e. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'trappist-1e',
    name: 'TRAPPIST-1e',
    type: 'deep-space',
    kind: 'planet',
    /* The same figure as its star (see trappist-1.js): "Earth-sized planets 40 light-years away" (NASA's
       Webb page about the planet, 8 September 2025). */
    distanceLy: 40,
    /* Its star's place in the sky, copied from trappist-1.js (NASA's Hubble page "The TRAPPIST-1 Habitable
       Zone"). */
    sky: { raDeg: 346.62201, decDeg: -5.04128 },
    parent: 'trappist-1',
    /* NASA's Exoplanet Catalog: "Orbital Radius: 0.02925 AU". 0.02925 x 149,597,870.7 km is 4.38 million km
       (our own arithmetic). */
    orbitKm: 4380000,
    facts: [
      { label: 'What it is', text: 'The fourth of the seven planets that go round the tiny red star TRAPPIST-1. It is one of three that lie in the star\'s habitable zone: the band where water could be liquid on a planet\'s surface, but only if the planet has air round it.' },
      { label: 'How far away', text: 'About 40 light-years, the same as its star. Its star\'s light takes 40 years to reach us.' },
      { label: 'What it looks like', text: 'Nobody knows. No telescope can see TRAPPIST-1e as anything at all: astronomers only see its star dim a little each time the planet passes in front. The grey ball in the window is only an artist\'s impression.' },
      { label: 'How big it is', text: 'Very nearly the size of Earth: NASA\'s catalogue gives 0.92 times Earth\'s width and 0.69 times its mass. Of the seven planets it is the rockiest.' },
      { label: 'Its year', text: 'Just 6.1 days. TRAPPIST-1e is only about 4.4 million km from its star, far closer than Mercury is to our Sun, but the star is so small and cool that the planet is not scorched.' },
      { label: 'Day and night', text: 'Scientists think all seven planets keep one face turned to the star, so one side always has day and the other is always in darkness.' },
      { label: 'Is there any air?', text: 'That is what the James Webb Space Telescope is trying to find out. In 2025 scientists reported on its first four looks at the planet. They are confident it has lost the first atmosphere it was born with, and it is unlikely to have air made mostly of carbon dioxide. But they say there is still an equal chance that it has an atmosphere of some other kind. Webb is taking 15 more looks to find out.' },
      { label: 'Could there be water?', text: 'Only if it has air. If it does, scientists say water might cover the whole planet as an ocean, or only the patch where the star is always overhead, with ice all round it. Nobody has found any water there, or any life.' },
      { label: 'How it was found', text: 'Its discovery was announced by NASA on 22 February 2017. The planets were found by watching the star\'s light dip very slightly as each one crossed in front of it.' },
      { label: 'Solid surface', text: 'Probably. Scientists have worked out that it is made mostly of rock, but nobody has seen its surface.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take 40 years.' }
    ],
    /* Nobody has seen the planet: the plain grey and its size in the window are drawing choices, so that no
       sea, cloud or colour is claimed. starColour is the tint used for TRAPPIST-1. */
    look: { picture: 'impression', pictureCredit: null, colour: '#8C8782', size: 0.15, starColour: '#E8663C' },
    sources: [
      'https://science.nasa.gov/exoplanet-catalog/trappist-1-e/',
      'https://science.nasa.gov/missions/webb/nasa-webb-looks-at-earth-sized-habitable-zone-exoplanet-trappist-1-e/',
      'https://science.nasa.gov/mission/webb/science-overview/science-explainers/what-is-webb-revealing-about-the-trappist-1-system/',
      'https://science.nasa.gov/universe/exoplanets/new-clues-to-trappist-1-planet-compositions-atmospheres/',
      'https://science.nasa.gov/exoplanets/trappist1/',
      'https://science.nasa.gov/asset/hubble/the-trappist-1-habitable-zone'
    ]
  });
}());
