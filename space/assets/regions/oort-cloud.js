/* Space Explorer region file: the Oort Cloud. Schema: see "ADDING A REGION" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'oort-cloud',
    name: 'the Oort Cloud',
    type: 'region',
    /* Nobody has seen the Oort Cloud directly: both edges are NASA's ESTIMATES, and the fact file says so.
       NASA (Oort Cloud: Facts): "The inner edge of the Oort Cloud, however, is thought to be located between 2,000
       and 5,000 AU from the Sun", "with the outer edge being located somewhere between 10,000 and 100,000 AU from
       the Sun", "with 1 AU being roughly 93 million miles or 150 million kilometers."
       The file uses the nearest inner estimate (2,000 AU) and the farthest outer estimate (100,000 AU), so the
       whole of the range is covered (our own choice), at NASA's rough 150 million km to the AU:
       300 billion km and 15 trillion km (our own arithmetic). Another NASA page (PIA22921) says the inner edge
       "could be as close as 1,000 AU". */
    innerKm: 300000000000,
    outerKm: 15000000000000,
    facts: [
      { label: 'What it is', text: 'A giant, round shell of icy bodies that scientists think surrounds the whole Solar System, like a thick bubble. Nobody has ever seen the Oort Cloud itself: it is much too far away and too dark. It is a prediction, worked out from the comets that fall in from that far out. Everything on this page is a best estimate.' },
      { label: 'How far away', text: 'Very, very far. Scientists think its inner edge is somewhere between 2,000 and 5,000 times as far from the Sun as Earth is. Its outer edge may be anywhere from 10,000 to 100,000 times as far. That means it starts roughly 300 billion km out, and may reach 15 trillion km (15,000 billion km). The dials use the nearest and the farthest of these estimates. The far edge could be a quarter of the way, or even half way, to the next star.' },
      { label: 'What it looks like', text: 'Darkness. The Sun is so far away that it looks like just a very bright star. Sunlight takes a little over 8 minutes to reach Earth and about 4.5 hours to reach Neptune. It takes another 10 to 28 days to reach the inner edge of the Oort Cloud, and perhaps a year and a half to pass its outer edge.' },
      { label: 'How many objects', text: 'There may be hundreds of billions, or even trillions, of icy bodies in the Oort Cloud. Nobody knows for certain.' },
      { label: 'Why it is there', text: 'After the planets formed, 4.6 billion years ago, there were icy lumps left over. The gravity of the planets, mostly Jupiter, flung them out in every direction. Then the pull of our whole galaxy slowly tugged their paths into a great round shell.' },
      { label: 'Comets', text: 'Every now and then something nudges one of these icy lumps and it falls towards the Sun as a comet. Comets from the Oort Cloud take so long to go round that most have been seen only once in recorded history. Comet Siding Spring will not be back for about 740,000 years. Comet ISON broke apart when it passed too close to the Sun.' },
      { label: 'Solid surface', text: 'The cloud itself is open space, far emptier than anything nearer the Sun. Its icy bodies are solid, but nobody has ever seen one out there, let alone visited one.' },
      { label: 'Visitors', text: 'None yet. In 1950 the astronomer Jan Oort suggested that some comets come from a vast, far-off shell of icy bodies, which now has his name. Voyager 1 travels about a million miles (1.6 million km) a day, and even so it will not reach the inner edge of the Oort Cloud for about 300 years. It may take 30,000 years to come out of the far side.' }
    ],
    /* pale ice. amount 0.1 draws a single speck: the cloud is far emptier than the belts, and nobody has seen one
       of its bodies in place, so the speck is a drawing. */
    look: { colour: '#B9C4CC', amount: 0.1 },
    sources: [
      'https://science.nasa.gov/solar-system/oort-cloud/facts/',
      'https://science.nasa.gov/photojournal/voyager-2-and-the-scale-of-the-solar-system-artists-concept/',
      'https://www.nasa.gov/news-release/nasas-voyager-2-probe-enters-interstellar-space/'
    ]
  });
}());
