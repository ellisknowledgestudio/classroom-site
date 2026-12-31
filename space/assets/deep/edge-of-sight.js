/* Space Explorer deep-space stop: the edge of what we can see. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'edge-of-sight',
    name: 'The edge of what we can see',
    type: 'deep-space',
    kind: 'edge',
    /* No distance. The oldest light we can see was released "around 380,000 years after the big bang", which was
       "around 13.8 billion years ago" (NASA Science, the universe overview), so it set out about 13.8 billion years
       ago. Older NASA pages give the universe's age as 13.7, 13.75 and 13.77 billion years. No NASA page read gives
       a distance to where that light came from, so distanceLy is null. */
    distanceLy: null,
    lightTravelYears: 13.8e9,
    /* It has no place in the sky: this light comes from every direction. */
    sky: null,
    parent: null,
    facts: [
      { label: 'What it is', text: 'The furthest back that light can show us. In every direction, behind all the stars and galaxies, there is a faint glow left over from the very young universe. It is the oldest light there is, and scientists call it the cosmic microwave background. NASA calls its map of this glow the universe\'s baby picture.' },
      { label: 'How old the light is', text: 'It set out about 13.8 billion years ago, when the universe was only about 380,000 years old, and it has been travelling ever since.' },
      { label: 'Why we cannot see further', text: 'Before then the universe was filled with a hot fog. Tiny particles called electrons scattered light in all directions, so light could not get anywhere, just as you cannot see through thick fog. About 380,000 years after the big bang the fog cleared and light could travel freely. So this is an edge in time, not a wall in space.' },
      { label: 'Why there is no distance', text: 'The universe has been stretching ever since the light set out, and it is still stretching today. That makes a simple distance impossible to give, so the dial here tells you how long ago the light set out.' },
      { label: 'What it looks like', text: 'To your eyes, nothing at all: over 13.8 billion years the stretching of space has turned the glow into microwaves, which we cannot see. It is very cold now, about 2.7 degrees above the coldest temperature possible, which is around 270 degrees Celsius below freezing. Our drawing is an artist\'s impression, with colours we chose.' },
      { label: 'Who found it', text: 'Arno Penzias and Robert Wilson, two scientists at Bell Labs, in 1965. Their radio antenna picked up a faint noise that came from every direction and would not go away.' },
      { label: 'Mapping it', text: 'NASA\'s COBE satellite, which worked from 1989 to 1993, made the first baby picture of this light. NASA\'s WMAP spacecraft, launched in 2001, mapped it in far more detail over nine years.' },
      { label: 'Seeds of galaxies', text: 'The glow is almost exactly the same everywhere, but the maps show very slightly warmer and cooler spots. Those tiny differences are the seeds that grew into the galaxies we see today.' },
      { label: 'What the universe is made of', text: 'From maps like these, scientists have worked out that only about 5 per cent of the universe is the ordinary stuff that makes stars, planets and people. About 27 per cent is dark matter and about 68 per cent is dark energy, and nobody yet knows what either of them is.' },
      { label: 'Visitors', text: 'None, and there never can be. You cannot fly to this edge, because it is a time and not a place: wherever you went, the oldest light would still be all around you, just as far off as before.' }
    ],
    /* no object: a faint mottled glow across the whole sky. The dim red-brown is a drawing choice (the real glow is
       microwaves, which have no colour). */
    look: { picture: 'impression', pictureCredit: null, colour: '#5A3A2A' },
    sources: [
      'https://science.nasa.gov/universe/overview/',
      'https://science.nasa.gov/universe/stories/quick-reads/what-can-we-learn-from-the-universes-baby-picture/',
      'https://science.nasa.gov/astrophysics/programs/physics-of-the-cosmos/big-bang-and-the-evolution-of-the-universe/',
      'https://science.nasa.gov/ems/06_microwaves/',
      'https://www.nasa.gov/universe/nasas-wmap-project-completes-satellite-operations/',
      'https://science.nasa.gov/image-article/apod-2005-september-25-wmap-resolves-the-universe/'
    ]
  });
}());
