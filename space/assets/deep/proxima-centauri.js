/* Space Explorer deep-space stop: Proxima Centauri. Schema: see "ADDING A DEEP-SPACE STOP" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'proxima-centauri',
    name: 'Proxima Centauri',
    type: 'deep-space',
    kind: 'star',
    /* NASA prints three figures: "4.2 light-years" (Hubble's fast facts for its picture of the star, and NASA
       Astrobiology), "Light takes only 4.24 years to reach us from Proxima Centauri" (Astronomy Picture of the
       Day, 18 January 2016) and "A journey of 4.25 light-years" (NASA's exoplanet pages). The middle one is
       used; all three read as 4.2 on the dials. */
    distanceLy: 4.24,
    /* Its place in the sky. SIMBAD could not be fetched when this was built, so this is the Hipparcos position
       (J2000) on the ARICNS page of the Astronomisches Rechen-Institut, Heidelberg: RA 14 29 42.95,
       Dec -62 40 46.1, turned into degrees (our own arithmetic). */
    sky: { raDeg: 217.42896, decDeg: -62.67947 },
    parent: null,
    facts: [
      { label: 'What it is', text: 'The nearest star to the Sun. Proxima Centauri is a red dwarf: the smallest and coolest kind of ordinary star, with only a fraction of the Sun\'s size and mass. Red dwarfs are also the most common kind of star: about three out of every four stars in our galaxy are red dwarfs.' },
      { label: 'How far away', text: 'About 4.2 light-years. That means its light takes a little over four years to reach us, so you see it as it was four years ago. In kilometres that is about 40 trillion km: 40 million million.' },
      { label: 'What it looks like', text: 'A small, dim star, far smaller and cooler than our Sun. Red dwarfs are called red, but they really look more orange. Even though it is the closest star of all, Proxima Centauri is so faint that you cannot see it without a telescope. It is in the southern constellation Centaurus.' },
      { label: 'Its family', text: 'Proxima Centauri is the smallest of three stars that belong together, called the Alpha Centauri system. The other two, Alpha Centauri A and B, circle each other once every 80 years. Proxima goes round the pair of them, far out, and takes more than half a million years to go round once.' },
      { label: 'Flares', text: 'Proxima Centauri often erupts with sudden bursts of ultraviolet light, called flares. In March 2016 one giant flare made the star 68 times brighter for about an hour, bright enough to be seen for a moment without a telescope.' },
      { label: 'Its planets', text: 'At least one planet goes round it, and possibly two more. Proxima b was found in 2016, from a tiny wobble in the star, using a telescope at La Silla in Chile. It is a little heavier than Earth and its year lasts only 11.2 days. It is the nearest known planet beyond our Solar System, and it lies where water could be liquid, but the star\'s flares may make it a hard place for life.' },
      { label: 'How long it will last', text: 'Red dwarfs burn their fuel very slowly. Some of them could keep shining for up to about 14 trillion years, far longer than the universe has existed so far.' },
      { label: 'Solid surface', text: 'None. Like the Sun, a star is a ball of hot, glowing gas with nothing to stand on.' },
      { label: 'Visitors', text: 'None. Proxima Centauri was only discovered in 1915, because it is so faint. No spacecraft has ever been sent there. Even travelling at the speed of light, the trip would take more than four years: move the speed slider to see how long a real spacecraft would need.' }
    ],
    /* orange-red, as NASA says red dwarfs look "more orange in color than red": the exact tint is a drawing
       choice. size 0.1 keeps it small in the window, as a dwarf star should be beside the giants to come. */
    look: { picture: 'impression', pictureCredit: null, colour: '#F08A4B', size: 0.1 },
    sources: [
      'https://science.nasa.gov/exoplanets/other-stars-other-worlds/our-nearest-celestial-neighbor-an-exotic-3-star-system/',
      'https://science.nasa.gov/asset/hubble/hubble-image-of-proxima-centauri/',
      'https://science.nasa.gov/image-article/apod-2016-january-18-proxima-centauri-the-closest-star/',
      'https://science.nasa.gov/universe/stars/types/',
      'https://science.nasa.gov/universe/exoplanets/eso-discovers-earth-size-planet-in-habitable-zone-of-nearest-star/',
      'https://science.nasa.gov/exoplanet-catalog/proxima-centauri-b/',
      'https://science.nasa.gov/exoplanets/what-is-a-light-year/',
      'https://astrobiology.nasa.gov/news/does-proxima-centauri-create-an-environment-too-horrifying-for-life/',
      'https://wwwadd.zah.uni-heidelberg.de/aricns/cnspages/4c01140.htm'
    ]
  });
}());
