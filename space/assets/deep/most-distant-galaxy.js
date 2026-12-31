/* Space Explorer deep-space stop: the most distant galaxy Webb has seen (MoM-z14 when this was built). Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'most-distant-galaxy',
    name: 'MoM-z14, the most distant galaxy seen',
    type: 'deep-space',
    kind: 'galaxy',
    /* No simple distance. NASA (28 January 2026): its light "has been travelling through space for about 13.5 of
       the universe's estimated 13.8 billion years", and "Due to the expansion of the universe ... discussion of
       physical distances and 'years ago' becomes tricky when looking this far." So distanceLy is null and the
       page shows only how long ago the light set out.
       WHICH GALAXY: on 31 December 2026, when this was built, NASA's page for the picture (last updated 22
       September 2026) calls MoM-z14 "currently the farthest galaxy ever detected", and a search found no later
       record. NASA adds that it "may pass out of record books quickly": when a new record is confirmed, change
       the name, the figures, the sky position and the fact file together. */
    distanceLy: null,
    lightTravelYears: 13.5e9,
    /* Its place in the sky: the R.A. and Dec. in the fast facts on NASA's Webb page for the picture of the galaxy
       (constellation Sextans): RA 10:00:22.45, Dec +02:16:23.70, turned into degrees (our own arithmetic). */
    sky: { raDeg: 150.09354, decDeg: 2.27325 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'The most distant galaxy anyone has ever detected, as far as NASA\'s pages said on 31 December 2026. It is called MoM-z14, and it was found with the James Webb Space Telescope. NASA announced it on 28 January 2026.' },
      { label: 'How far back we see it', text: 'We see MoM-z14 as it was only 280 million years after the big bang, when the universe was brand new. Its light has been travelling for about 13.5 billion of the universe\'s 13.8 billion years.' },
      { label: 'Why there is no simple distance', text: 'While the light was on its way, space itself kept stretching, so the galaxy is much further away now than it was when the light set out. That is why NASA says talk of distances becomes tricky this far out, and why the dial here tells you how long ago the light set out and not a number of light-years.' },
      { label: 'What it looks like', text: 'In Webb\'s picture it is only a blurry yellow blob with a small patch of red. It is so far away that even the most powerful space telescope cannot show any detail. Our drawing is an artist\'s impression of that tiny smudge.' },
      { label: 'How it was found', text: 'Webb\'s camera, called NIRCam, spotted it in a patch of sky in the constellation Sextans. Then another Webb instrument, called NIRSpec, spread its light out into a rainbow to measure how far the light had been stretched by the growing universe. The team was led by Rohan Naidu of the Massachusetts Institute of Technology.' },
      { label: 'A surprise', text: 'MoM-z14 is brighter, more tightly packed and richer in chemical elements than astronomers expected so soon after the big bang. It has an unusual amount of the element nitrogen. Webb is finding about 100 times more bright galaxies from this early time than scientists had predicted.' },
      { label: 'A record that may not last', text: 'Webb keeps breaking its own records. In 2024 the record holder was a galaxy called JADES-GS-z14-0, seen less than 300 million years after the big bang. NASA says MoM-z14 may pass out of the record books quickly too.' },
      { label: 'Solid surface', text: 'None. A galaxy is not one thing but a crowd of stars, with gas, dust and empty space between them.' },
      { label: 'Visitors', text: 'None, and there never can be. Its light took about 13.5 billion years to reach us, and the galaxy has been carried even further away since.' }
    ],
    /* a tiny smudge, because that is all Webb sees: NASA describes it in the picture as "a blurry yellow blob with a
       small red area at its top". The yellow tints echo that; the picture's colours stand for infrared light our eyes
       cannot see, so this is an impression. */
    look: { picture: 'impression', pictureCredit: null, colours: ['#D98A3A', '#F6DE8A'], shape: 'smudge', size: 0.03 },
    sources: [
      'https://science.nasa.gov/missions/webb/nasa-webb-pushes-boundaries-of-observable-universe-closer-to-big-bang/',
      'https://science.nasa.gov/asset/webb/cosmos-field-mom-z14-galaxy-nircam-image/',
      'https://science.nasa.gov/asset/webb/jades-gs-z14-0-pullout-nircam/'
    ]
  });
}());
