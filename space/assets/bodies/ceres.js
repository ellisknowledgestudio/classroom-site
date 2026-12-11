/* Space Explorer body file: Ceres. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'ceres',
    name: 'Ceres',
    type: 'dwarf-planet',
    parent: null,
    /* NASA: "an average distance of 257 million miles (413 million kilometers)" */
    sunDistanceKm: 413000000,
    orbitKm: null,
    solidSurface: true,
    facts: {
      /* NASA's Dawn press kit: "an average diameter of about 590 miles (950 kilometers)". The fact sheet gives 965 x 961 x 891 km. */
      diameter:    { value: 950, unit: 'km', text: 'About 950 km across. Ceres is the biggest thing in the asteroid belt, but it is still much smaller than our Moon. It is the only dwarf planet in the inner Solar System.' },
      gravity:     { value: null, unit: null, text: 'Very weak: about 0.028 times Earth\'s pull, which is less than three hundredths. You would weigh so little that a gentle hop would send you soaring.' },
      day:         { value: null, unit: null, text: 'About 9 hours (9.074 hours). Ceres spins quickly, so its day is much shorter than ours.' },
      year:        { value: null, unit: null, text: '4.6 Earth years (1,682 Earth days) to go once round the Sun' },
      temperature: { value: null, unit: null, text: 'Very cold: Ceres is nearly three times as far from the Sun as Earth is, so sunlight there is weak. NASA\'s fact pages give no single figure.' },
      moons:       { value: 0, unit: null, text: '0. Ceres has no moons and no rings.' },
      looksLike:   { value: null, unit: null, text: 'A dark grey, round little world covered in craters. Its crust is rocky and dusty, with big patches of salt. The salt makes dazzling bright spots: the brightest, Cerealia Facula, is about 14 km wide and sits inside Occator Crater, which is 92 km across. The biggest crater, Kerwan, is 280 km wide. There is also a lonely mountain called Ahuna Mons, about 4 km high. Under the crust there is probably a layer of water ice, and as much as a quarter of Ceres could be water.' },
      missions:    { value: null, unit: null, text: 'Giuseppe Piazzi discovered Ceres on 1 January 1801, the first object found in the asteroid belt. It was called an asteroid for many years and was classed as a dwarf planet in 2006. Only one spacecraft has been there: NASA\'s Dawn launched on 27 September 2007, visited the giant asteroid Vesta, and arrived at Ceres on 6 March 2015. That made Ceres the first dwarf planet ever visited by a spacecraft.' }
    },
    look: {
      base: '#77726C', shade: '#211F1D',
      features: [
        /* The real map of Ceres. Longitudes are printed as degrees east, 0-360; converted here to -180..180, east positive.
           Sizes and centres marked (JPL) are from NASA/JPL Dawn image pages; those marked (IAU) are from the
           IAU Gazetteer of Planetary Nomenclature feature pages. The centres of Kerwan, Yalode, Urvara and Dantu are from
           Table 2 of Astronomy & Astrophysics 642, A74 (2020), with their sizes from JPL. */
        /* the three giant, old impact basins: wide and shallow, a little darker than the plains */
        { kind: 'craters', colour: '#625E59', amount: 0.5, spots: [
          { name: 'Kerwan', lon: 125, lat: -10, diameterKm: 280 },
          { name: 'Yalode', lon: -67, lat: -40, diameterKm: 260 },
          { name: 'Urvara', lon: -113, lat: -45, diameterKm: 163 }
        ] },
        /* large named craters */
        { kind: 'craters', colour: '#5A5651', amount: 0.5, spots: [
          { name: 'Duginavi', lon: 4.29, lat: 39.2, diameterKm: 155 },     /* IAU */
          { name: 'Dantu', lon: 138, lat: 25, diameterKm: 120 },           /* JPL: about 120 km */
          { name: 'Occator', lon: -121, lat: 20, diameterKm: 92 },         /* JPL */
          { name: 'Inamahari', lon: 89.22, lat: 14.13, diameterKm: 68 },   /* IAU */
          { name: 'Ikapati', lon: 46, lat: 34, diameterKm: 50 },           /* JPL */
          { name: 'Kokopelli', lon: 125, lat: 18, diameterKm: 34 },        /* JPL */
          { name: 'Liber', lon: 37.8, lat: 42.56, diameterKm: 23 }         /* IAU */
        ] },
        /* young craters with fresh, bright material */
        { kind: 'craters', colour: '#C9C6BF', amount: 0.5, spots: [
          { name: 'Haulani', lon: 11, lat: 6, diameterKm: 34 },            /* JPL */
          { name: 'Juling', lon: 168, lat: -36, diameterKm: 20 },          /* JPL */
          { name: 'Oxo', lon: 0, lat: 42, diameterKm: 10 }                 /* JPL */
        ] },
        /* Ahuna Mons, the lonely mountain: 17 km wide and about 4 km high (JPL) */
        { kind: 'land', colour: '#9A958D', amount: 0.1, spots: [
          { name: 'Ahuna Mons', lon: -44, lat: -10, diameterKm: 17 },
          { name: 'Kekri Tholus', lon: -119.41, lat: 19.85, diameterKm: 4.6 }  /* IAU */
        ] },
        /* the famous bright salt spot in the middle of Occator (IAU: 14 km) */
        { kind: 'land', colour: '#F4F2EC', amount: 0.1, spots: [
          { name: 'Cerealia Facula', lon: -120.4, lat: 19.7, diameterKm: 14 }
        ] },
        /* countless small unnamed craters: scattered at random as texture */
        { kind: 'craters', colour: '#5F5B56', amount: 0.9 }
      ]
    },
    atmosphere: {
      summary: 'Almost none. NASA says Ceres has a very thin atmosphere, and there are signs that it contains a little water vapour. The vapour may come from ice volcanoes, or from ice near the surface turning straight into gas. There is no wind, no weather and nothing to breathe.',
      layers: []
    },
    /* Nothing has landed on Ceres. The dive comes down over Cerealia Facula (IAU: 19.70 N, 239.60 E) in Occator Crater. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Cerealia Facula, the brightest spot on Ceres, inside Occator Crater', lookAt: { lon: -120.4, lat: 19.7 } },
    /* Where it is on any date, for the map. JPL Horizons osculating elements for 1 Ceres on 11 December 2026
       (JD 2461385.5, ecliptic of J2000): A 4.138666810888259E+08 km, EC, IN, OM 80.24781422, W 73.08797368,
       MA 314.27037568, N 2.479064081340312E-06 degrees a second. meanLongDeg is MA + W + OM, periLongDeg is
       W + OM, and the mean longitude's change per century is N. The orbit itself is held still, which
       keeps Ceres within about a degree for some years; refresh these figures from Horizons every few years. */
    orbit: { epochJd: 2461385.5,
      aAu: [2.76652789, 0], e: [0.07987281, 0], incDeg: [10.58641626, 0],
      meanLongDeg: [107.60616358, 7823.33127], periLongDeg: [153.33578790, 0], nodeLongDeg: [80.24781422, 0] },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/asteroidfact.html',
      'https://science.nasa.gov/dwarf-planets/ceres/facts/',
      'https://starchild.gsfc.nasa.gov/docs/StarChild/solar_system_level2/ceres_facts.html',
      'https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/d/dawn-ceres.pdf',
      'https://www.jpl.nasa.gov/images/pia22090-collage-of-features-on-ceres/',
      'https://www.jpl.nasa.gov/news/new-names-and-insights-at-ceres/',
      'https://www.jpl.nasa.gov/images/pia21917-urvara-and-yalode-giant-craters-on-ceres/',
      'https://www.jpl.nasa.gov/images/pia21411-kerwan-in-full/',
      'https://science.nasa.gov/photojournal/close-up-of-occator-crater/',
      'https://planetarynames.wr.usgs.gov/Feature/15530',
      'https://planetarynames.wr.usgs.gov/Feature/15807',
      'https://planetarynames.wr.usgs.gov/Feature/15512',
      'https://planetarynames.wr.usgs.gov/Feature/15403',
      'https://planetarynames.wr.usgs.gov/Feature/15378',
      'https://www.aanda.org/articles/aa/full_html/2020/10/aa38512-20/T2.html'
    ]
  });
})();
