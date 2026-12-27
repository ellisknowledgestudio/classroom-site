/* Space Explorer deep-space stop: Betelgeuse. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'betelgeuse',
    name: 'Betelgeuse',
    type: 'deep-space',
    kind: 'star',
    /* Nobody has measured this well, and NASA's pages disagree: "around 700 light-years away" (NASA Science's
       own page about the star, used here), "about 725" (Hubble news, 2020), "about 600" (Astronomy Picture of
       the Day, 1996) and "an uncertain distance of roughly 548 light-years", also "some 400-600" (NASA's
       Watch the Skies blog, 2024). The fact file gives the spread. */
    distanceLy: 700,
    /* Its place in the sky, as printed on NASA's Hubble page for the first direct picture of the star
       (SIMBAD's page could not be reached when this was built): R.A. 05h 55m 10.3s, Dec. 07 24 25.42 (north),
       turned into degrees (our own arithmetic). */
    sky: { raDeg: 88.79292, decDeg: 7.40706 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'A red supergiant: a truly gigantic star. Betelgeuse marks the shoulder of Orion the Hunter. It is about 700 times the size of the Sun and around 15 times as heavy.' },
      { label: 'How far away', text: 'Around 700 light-years, but nobody is sure: it is a hard star to measure, and NASA\'s own pages give figures from about 550 to 725 light-years. The light you see from it tonight set out hundreds of years ago.' },
      { label: 'How big it is', text: 'Enormous. If Betelgeuse swapped places with our Sun, it would swallow Mercury, Venus, Earth and Mars and stretch out past the orbit of Jupiter.' },
      { label: 'What it looks like', text: 'A glowing orange-red ball. Its surface is cooler than the Sun\'s, at over 3,300 °C, which is why it looks red. But it is so huge that it gives out about 7,500 to 14,000 times as much light as the Sun. It is often the tenth-brightest star in the sky. In 1995 the Hubble Space Telescope took a picture of it: the first direct picture of any star other than the Sun.' },
      { label: 'A restless star', text: 'Betelgeuse swells and shrinks, getting brighter and dimmer about every 400 days. In late 2019 it suddenly faded far more than usual, by about 60 per cent, in what was called the Great Dimming. The star had blown off a huge piece of its own surface, several times as heavy as our Moon, which cooled into a cloud of dust that hid part of the star. By April 2020 it was back to normal.' },
      { label: 'How it will end', text: 'Betelgeuse is only about 10 million years old, far younger than our Sun, which is nearly 5 billion years old, but giant stars burn out fast. One day it will blow up in a huge explosion called a supernova. That is not likely to happen for about another 100,000 years, and it is far too distant to do our Solar System any harm.' },
      { label: 'Its name', text: 'The name comes from Arabic. It may have meant "the armpit of Orion". Astronomers also call it Alpha Orionis.' },
      { label: 'Solid surface', text: 'None. It is a vast ball of hot, glowing gas with nothing to stand on.' },
      { label: 'Visitors', text: 'None. No spacecraft has ever been sent there. Even at the speed of light the trip would take about 700 years.' }
    ],
    /* orange-red, as NASA describes it ("a distinctive orange-red hue"); the exact tint is a drawing choice.
       size 0.5 makes it by far the biggest star in the window, but the stars are not drawn to one scale: at
       700 times the Sun's size it would really be thousands of times wider than TRAPPIST-1. Its mottled
       surface and hot spot are not drawn. */
    look: { picture: 'impression', pictureCredit: null, colour: '#FF7438', size: 0.5 },
    sources: [
      'https://science.nasa.gov/universe/what-is-betelgeuse-inside-the-strange-volatile-star/',
      'https://science.nasa.gov/missions/hubble/hubble-finds-that-betelgeuses-mysterious-dimming-is-due-to-a-traumatic-outburst/',
      'https://science.nasa.gov/image-detail/betelgeuse-location-and-size/',
      'https://www.nasa.gov/blogs/watch-the-skies/2024/09/06/betelgeuse-betelgeuse-betelgeuse-stargazers-wont-see-ghosts-but-supergiant-star-for-spooky-season/',
      'https://science.nasa.gov/image-article/apod-1996-january-22-betelgeuse-betelgeuse-betelgeuse/',
      'https://science.nasa.gov/asset/hubble/hubble-space-telescope-captures-first-direct-image-of-a-star'
    ]
  });
}());
