/* Space Explorer region file: the Kuiper belt. Schema: see "ADDING A REGION" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'kuiper-belt',
    name: 'the Kuiper belt',
    type: 'region',
    /* NASA (Kuiper Belt: Facts): "Its inner edge begins at the orbit of Neptune, at about 30 AU from the Sun" and
       "The inner, main region of the Kuiper Belt ends around 50 AU from the Sun."
       Inner edge: Neptune's own average distance from the Sun as neptune.js gives it (4,515 million km, which is
       30.2 AU), because NASA says the belt begins at Neptune's orbit. A plain 30 AU (4,488 million km) would put
       the start of the belt just inside Neptune's orbit, which is not what NASA says.
       Outer edge: 50 AU. One AU is 149,597,870.7 km, so 7,480 million km, rounded to the nearest ten million
       because the edge is "around" (our own arithmetic). The scattered disc beyond it is in the fact file only. */
    innerKm: 4515000000,
    outerKm: 7480000000,
    facts: [
      { label: 'What it is', text: 'A huge, doughnut-shaped region of icy bodies beyond the orbit of Neptune. It is called a belt, but it is really more of a thick disc, like a doughnut, than a thin belt. Pluto lives here. It is sometimes called the Edgeworth-Kuiper Belt.' },
      { label: 'How far away', text: 'Its inner edge begins at the orbit of Neptune, about 30 times as far from the Sun as Earth is. The main part of the belt ends around 50 times as far from the Sun as Earth is. That is roughly 4.5 billion km to 7.5 billion km from the Sun. Beyond it lies a thinner region called the scattered disc, which carries on outwards to nearly 1,000 times the distance from Earth to the Sun.' },
      { label: 'What it looks like', text: 'Cold, dark and almost empty. The belt takes up an enormous amount of space, but everything in it put together weighs no more than about a tenth as much as Earth. From your window you would see the stars, a tiny, far-off Sun, and perhaps one or two faint icy specks.' },
      { label: 'How many objects', text: 'Astronomers think there are millions of small, icy objects here, and hundreds of thousands that are more than 100 km wide. So far, more than 2,000 have been found and listed. That is only a tiny fraction of the number scientists think are out there.' },
      { label: 'Biggest objects', text: 'Pluto is the largest object in the Kuiper belt. Another dwarf planet, Eris, is about the same size and is a little more massive. Pluto and a few others are more than 1,000 km wide. The dwarf planets Pluto, Eris, Haumea and Makemake all have moons of their own.' },
      { label: 'What they are made of', text: 'Rock and water ice, mixed with other frozen things such as ammonia and methane. The objects come in many sizes, shapes and colours. One of them, Arrokoth, is two lumps stuck gently together: it looked like a partly flattened red snowman.' },
      { label: 'Why it is there', text: 'The Kuiper belt is made of leftovers from when the Solar System formed. They might have come together to make a planet if Neptune had not been there, but Neptune\'s gravity stirred up this region too much. Scientists think the belt once held 7 to 10 times the mass of Earth, and that most of it has been lost.' },
      { label: 'Comets', text: 'Some comets come from here. When Kuiper belt objects crash into each other, Neptune\'s gravity can push the pieces towards the Sun. Jupiter then pulls them into short loops round the Sun that take 20 years or less. These are called short-period, or Jupiter-family, comets.' },
      { label: 'Solid surface', text: 'The belt itself is not a place you can land on: it is open space. You could land on one of the icy worlds in it, such as Pluto, the next stop.' },
      { label: 'Visitors', text: 'Pluto was the first Kuiper belt object to be found, in 1930. Kenneth Edgeworth wrote about objects beyond Pluto in the 1940s, and Gerard Kuiper wrote about them in 1951. The second object was not found until 1992, by the astronomers David Jewitt and Jane Luu. Pioneer 10 was the first spacecraft to enter the region, when it crossed Neptune\'s orbit in 1983. NASA\'s New Horizons flew past Pluto on 14 July 2015 and past Arrokoth on 1 January 2019. Arrokoth is the most distant object ever explored by a spacecraft.' }
    ],
    /* dull reddish-grey ice and rock (NASA: Arrokoth is red; the objects vary in colour, so the tint is a drawing
       choice). amount 0.35 gives four bits in the window, fewer than the asteroid belt's six. */
    look: { colour: '#A08C82', amount: 0.35 },
    sources: [
      'https://science.nasa.gov/solar-system/kuiper-belt/facts/',
      'https://science.nasa.gov/solar-system/kuiper-belt/10-things-to-know-about-the-kuiper-belt/'
    ]
  });
}());
