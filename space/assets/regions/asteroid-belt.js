/* Space Explorer region file: the asteroid belt. Schema: see "ADDING A REGION" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'asteroid-belt',
    name: 'the asteroid belt',
    type: 'region',
    /* NASA/JPL (Galileo's Gaspra flyby, 1991): the belt "stretches from its inner edge of 2.2 astronomical units (AUs)
       to about 3.3 AUs". One AU is 149,597,870.7 km, so the edges are 329 million and 494 million km from the Sun,
       rounded to the nearest million because the outer edge is "about" (our own arithmetic). */
    innerKm: 329000000,
    outerKm: 494000000,
    facts: [
      { label: 'What it is', text: 'A wide ring of rocky and metal lumps called asteroids, going round the Sun between the orbits of Mars and Jupiter. Most of the asteroids in the Solar System live here. Asteroids are sometimes called minor planets.' },
      { label: 'How far away', text: 'The belt starts about 2.2 times as far from the Sun as Earth is, and reaches out to about 3.3 times as far. That is roughly 329 million km to 494 million km from the Sun.' },
      { label: 'What it looks like', text: 'Almost nothing at all! Films show spaceships dodging tumbling rocks, but the real belt is nearly all empty space. On average, asteroids are more than three times as far apart as the Earth and the Moon. From your window you would see the stars, a small, bright Sun, and perhaps one or two faint specks.' },
      { label: 'How many asteroids', text: 'Between 1.1 and 1.9 million asteroids bigger than 1 km across, and millions of smaller ones. Even so, all the asteroids put together weigh less than our Moon. The four biggest objects in the belt make up half of its mass.' },
      { label: 'Biggest and smallest', text: 'The dwarf planet Ceres, about 950 km across, is the biggest thing in the belt. Vesta is the largest asteroid, at about 530 km across. The smallest asteroids are less than 10 metres across.' },
      { label: 'What they are made of', text: 'There are three main kinds. C-type asteroids are the most common: they are dark, and are probably made of clay and rock. S-type asteroids are stony, made of rock mixed with nickel and iron. M-type asteroids are metal: nickel and iron.' },
      { label: 'Why it is there', text: 'The asteroids are leftovers from when the Solar System formed, about 4.6 billion years ago. They never joined up to make a planet, because the gravity of the newly formed Jupiter stopped planets from growing in this region. The belt is not even all the way across: it has nearly empty lanes in it, called the Kirkwood gaps.' },
      { label: 'Solid surface', text: 'The belt itself is not a place you can land on: it is open space. You could land on one of the asteroids in it, as you can on Ceres, the next stop.' },
      { label: 'Visitors', text: 'Giuseppe Piazzi discovered the first object in the belt, Ceres, in 1801. Pioneer 10 became the first spacecraft to cross the belt, in 1972. Since then Pioneer 11, Voyagers 1 and 2, Ulysses, Galileo (twice), Cassini, New Horizons and Juno have all flown through, and none of them has ever hit anything by accident: a spacecraft has less than a 1 in a billion chance of running into an asteroid. Galileo flew past the asteroid Gaspra on 29 October 1991 and Ida in 1993. NASA\'s Dawn orbited Vesta from July 2011 to September 2012, then flew on to Ceres.' }
    ],
    /* grey-brown rock; amount 0.5 gives six bits in the window, two of them near enough to show a shape */
    look: { colour: '#8C857B', amount: 0.5 },
    sources: [
      'https://science.nasa.gov/solar-system/asteroids/facts/',
      'https://www.jpl.nasa.gov/news/galileo-flyby-of-gaspra-yields-new-information/',
      'https://nightsky.jpl.nasa.gov/media/documents/resources/ScaleAsteroidBelt.pdf',
      'https://science.nasa.gov/learn/basics-of-space-flight/chapter1-3/',
      'https://www.nasa.gov/wp-content/uploads/2009/12/asteroids_lithograph.pdf'
    ]
  });
}());
