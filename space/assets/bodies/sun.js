/* Space Explorer body file: the Sun. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'sun',
    name: 'the Sun',
    type: 'star',
    parent: null,
    sunDistanceKm: 0,
    orbitKm: null,
    solidSurface: false,
    facts: {
      /* NASA's fact sheet gives the radius, 695,700 km; the diameter is twice that. */
      diameter:    { value: 1391400, unit: 'km', text: 'About 1.4 million km across. That is about 109 Earths side by side. The Sun is by far the biggest thing in the solar system.' },
      gravity:     { value: 274, unit: 'm/s²', text: '274 m/s², about 28 times Earth\'s. If you could hover there, you would feel 28 times heavier than at home.' },
      day:         { value: null, unit: null, text: 'The Sun is not solid, so it does not all spin together. Its middle (the equator) turns once in about 25 Earth days, but near its poles one turn takes about 36 Earth days.' },
      year:        { value: null, unit: null, text: 'The Sun has no year like a planet, because everything else goes round it. But the Sun is moving too: it carries the whole solar system round the centre of our galaxy at about 720,000 km/h.' },
      temperature: { value: 5500, unit: '°C', text: 'About 5,500 °C at the glowing layer we see. The centre is far hotter, more than 15 million °C, and the thin outer atmosphere (the corona) reaches up to 2 million °C.' },
      moons:       { value: 0, unit: null, text: '0. A star has no moons. Instead, the planets and everything else in the solar system go round it.' },
      looksLike:   { value: null, unit: null, text: 'A huge, glowing ball of super-hot gas called plasma. NEVER look at the Sun yourself: it can damage your eyes. Through safe telescopes, scientists see a bright, bubbling surface with darker patches called sunspots, which are a little cooler than the gas around them. Sunspots come and go, lasting days to months, and can be from 1,600 km to 160,000 km across, far bigger than Earth. There are most of them about every 11 years.' },
      missions:    { value: null, unit: null, text: 'Nothing can land on the Sun, but spacecraft watch it all the time. SOHO has been watching since 1995. Parker Solar Probe flies right through the Sun\'s outer atmosphere, and Solar Orbiter and the Solar Dynamics Observatory are studying it too.' }
    },
    look: {
      /* shade is only used for the deeper gas far below in the dive; a star has no night side. */
      base: '#FDB52B', shade: '#E8731A',
      features: [
        /* The mottled, bubbling look of the photosphere: fine texture only, scattered at random.
           Sunspots are not drawn. They come and go, so there is no fixed map of them to draw from. */
        { kind: 'land', colour: '#FEBE3C', amount: 0.6 },
        { kind: 'land', colour: '#FAAC24', amount: 0.3 },
        /* the corona, the Sun's glowing outer atmosphere */
        { kind: 'glow', colour: '#FFD873', amount: 1 }
      ]
    },
    atmosphere: {
      summary: 'The Sun is all hot gas (plasma), mostly hydrogen with some helium, so its "air" is really its outer layers. The photosphere is the bright layer we see. Above it are the thin chromosphere and then the corona, which stretches far out into space.',
      /* Heights are measured up from the bottom of the photosphere. Thicknesses, temperatures and pressures are
         from the NASA Sun fact sheet: photosphere about 500 km thick, chromosphere about 2,500 km thick.
         Temperatures are the fact sheet's kelvin figures less 273: 6600 K, 4400 K and about 30,000 K.
         Pressures are its millibar figures as bar: 125 mb and 0.868 mb. NASA gives no pressure for the top of
         the chromosphere and no wind figure. */
      layers: [
        { name: 'Photosphere', bottomKm: 0, topKm: 500,
          tempBottomC: 6327, tempTopC: 4127, pressureBottomBar: 0.125, pressureTopBar: 0.000868, windKmh: null,
          madeOf: 'Glowing plasma: about 91% hydrogen and 9% helium',
          note: 'This is the layer that shines. The light you see in the daytime sky left from here. There is no ground: the gas just gets thicker and hotter the deeper you go, and it is much thinner than the air you breathe.' },
        { name: 'Chromosphere', bottomKm: 500, topKm: 3000,
          tempBottomC: 4127, tempTopC: 29700, pressureBottomBar: 0.000868, pressureTopBar: null, windKmh: null,
          madeOf: 'Very thin hydrogen and helium plasma',
          note: 'Strangely, it gets hotter as you go UP here, away from the Sun. Jets of gas called spicules shoot upwards at up to 100 km every second.' }
      ]
    },
    descent: { startKm: 3000, endKm: 0, endLabel: 'the bottom of the photosphere, the glowing layer we see. There is no solid ground on the Sun' },
    sources: [
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html',
      'https://science.nasa.gov/sun/facts/'
    ]
  });
})();
