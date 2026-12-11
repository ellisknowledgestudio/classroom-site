/* Space Explorer body file: Io, the volcano moon of Jupiter. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'io',
    name: 'Io',
    type: 'moon',
    parent: 'jupiter',
    sunDistanceKm: null,
    /* NASA fact sheet (Galilean satellites): orbital distance from Jupiter, 422 thousand km */
    orbitKm: 422000,
    solidSurface: true,
    facts: {
      diameter:    { value: 3643, unit: 'km', text: '3,643 km across, a bit larger than Earth\'s Moon. It is the third largest of Jupiter\'s moons.' },
      gravity:     { value: 1.8, unit: 'm/s²', text: '1.80 m/s², less than a fifth of Earth\'s. You could jump more than five times as high here.' },
      day:         { value: null, unit: null, text: 'It spins once every 42.5 hours, the same time it takes to go round Jupiter, so it always points the same side towards the planet.' },
      year:        { value: null, unit: null, text: 'It races round Jupiter once every 1.8 Earth days (42.5 hours). It travels round the Sun with Jupiter about every 12 Earth years.' },
      temperature: { value: -155, unit: '°C', text: 'About -155 °C on average. The ground is bitterly cold because Io is so far from the Sun, but its erupting volcanoes are scorching hot.' },
      moons:       { value: 0, unit: null, text: '0' },
      looksLike:   { value: null, unit: null, text: 'A yellow, orange and black ball that people say looks like a pizza. The colours come from sulphur. Io has hundreds of volcanoes, more than any other world we know, and some throw lava fountains dozens of kilometres high. Jupiter\'s pull squeezes Io so hard that its solid ground bulges up and down by as much as 100 metres, and that squeezing makes the heat for the volcanoes.' },
      missions:    { value: null, unit: null, text: 'Galileo Galilei discovered Io on 8 January 1610. NASA\'s Galileo spacecraft found signs that Io may have an iron core. NASA\'s Juno spacecraft photographed Io\'s north pole on 30 December 2023.' }
    },
    look: {
      base: '#DCC25A', shade: '#4A3A12',
      features: [
        /* Names, centres and sizes of everything below are IAU Gazetteer of Planetary Nomenclature values, read from
           Wikipedia's lists of regions, mountains and volcanic features on Io (in sources), because the gazetteer site
           could not be read from the scheduled run. Io's maps use west longitude; west is a negative number here. */
        /* all 10 named regions (regiones): large bright areas */
        { kind: 'land', colour: '#EBDD8E', amount: 0.3, spots: [
          { name: 'Bactria Regio', lon: -123.77, lat: -47.6, diameterKm: 665.68 },
          { name: 'Bosphorus Regio', lon: -120.5, lat: -1.58, diameterKm: 1615.15 },
          { name: 'Bulicame Regio', lon: 169.18, lat: 34.85, diameterKm: 498 },
          { name: 'Chalybes Regio', lon: -86.22, lat: 57.5, diameterKm: 760.56 },
          { name: 'Colchis Regio', lon: 154.98, lat: 1.63, diameterKm: 2373.09 },
          { name: 'Illyrikon Regio', lon: -169.03, lat: -69.85, diameterKm: 750 },
          { name: 'Lerna Regio', lon: 68.13, lat: -62.35, diameterKm: 581.26 },
          { name: 'Media Regio', lon: -59.43, lat: 8.65, diameterKm: 2654.02 },
          { name: 'Mycenae Regio', lon: -165.38, lat: -36.07, diameterKm: 600.16 },
          { name: 'Tarsus Regio', lon: -55.13, lat: -39.68, diameterKm: 1520.93 }
        ] },
        /* the 36 named mountains, plateaus (plana) and mesas (mensae) that are 150 km long or more.
           The IAU size is the length; each is drawn round. */
        { kind: 'land', colour: '#B8863E', amount: 0.3, spots: [
          { name: 'Argos Planum', lon: 42.18, lat: -47.98, diameterKm: 195.45 },
          { name: 'Boösaule Montes', lon: 90.92, lat: -3.68, diameterKm: 546.98 },
          { name: 'Capaneus Mensa', lon: -121.58, lat: -16.4, diameterKm: 291.49 },
          { name: 'Caucasus Mons', lon: 121.43, lat: -32.38, diameterKm: 152.44 },
          { name: 'Cocytus Montes', lon: 28.33, lat: 60.98, diameterKm: 542 },
          { name: 'Danube Planum', lon: 102.57, lat: -22.73, diameterKm: 244.22 },
          { name: 'Dis Mons', lon: 41.98, lat: 70.88, diameterKm: 150 },
          { name: 'Dodona Planum', lon: 12.48, lat: -58.8, diameterKm: 522.83 },
          { name: 'Dorian Montes', lon: 161.87, lat: -25.88, diameterKm: 495.25 },
          { name: 'Echo Mensa', lon: 4.37, lat: -80, diameterKm: 203.41 },
          { name: 'Egypt Mons', lon: 102.4, lat: -41.48, diameterKm: 193.66 },
          { name: 'Epaphus Mensa', lon: 120.02, lat: -52.97, diameterKm: 203.41 },
          { name: 'Ethiopia Planum', lon: -24.58, lat: -45.3, diameterKm: 331.32 },
          { name: 'Euboea Montes', lon: 21.23, lat: -48.88, diameterKm: 439.94 },
          { name: 'Euxine Mons', lon: -126.48, lat: 26.27, diameterKm: 286.17 },
          { name: 'Haemus Montes', lon: -46.23, lat: -69.72, diameterKm: 333.56 },
          { name: 'Hi\'iaka Montes', lon: -81.8, lat: -5.13, diameterKm: 406.34 },
          { name: 'Hybristes Planum', lon: -18.45, lat: -54.42, diameterKm: 195.1 },
          { name: 'Ionian Mons', lon: 123.43, lat: 8.62, diameterKm: 159.08 },
          { name: 'Iopolis Planum', lon: 27.28, lat: -35.32, diameterKm: 240.16 },
          { name: 'Lyrcea Planum', lon: 91.17, lat: -41.92, diameterKm: 423.71 },
          { name: 'Monan Mons', lon: -104.5, lat: 15.2, diameterKm: 297 },
          { name: 'Mongibello Mons', lon: -66.95, lat: 22.75, diameterKm: 183.37 },
          { name: 'Nemea Planum', lon: 92.28, lat: -72.82, diameterKm: 835.05 },
          { name: 'Nile Montes', lon: 109.98, lat: 52.07, diameterKm: 449.99 },
          { name: 'Ot Mons', lon: 144.37, lat: 4.22, diameterKm: 154.71 },
          { name: 'Pan Mensa', lon: -31.77, lat: -50.88, diameterKm: 218.09 },
          { name: 'Pillan Mons', lon: 113.28, lat: -8.82, diameterKm: 163 },
          { name: 'Prometheus Mensa', lon: -151.9, lat: -1.9, diameterKm: 184 },
          { name: 'Rata Mons', lon: 158.83, lat: -36.3, diameterKm: 169.93 },
          { name: 'Shamshu Mons', lon: -71.52, lat: -12, diameterKm: 215.12 },
          { name: 'Skythia Mons', lon: -99.02, lat: 26.22, diameterKm: 253.35 },
          { name: 'Telegonus Mensae', lon: -115.88, lat: -53.32, diameterKm: 336.99 },
          { name: 'Tohil Mons', lon: -160.48, lat: -29.5, diameterKm: 371.47 },
          { name: 'Tvashtar Mensae', lon: -119.93, lat: 61.6, diameterKm: 326.4 },
          { name: 'Zal Montes', lon: -77, lat: 38.08, diameterKm: 428.17 }
        ] },
        /* volcanic craters (paterae): every one 100 km wide or more, plus six famous smaller ones. Lava makes them dark.
           Loki Patera's lava lake is drawn darkest. Pele, Prometheus and the other eruption centres have no IAU size,
           so they are not drawn as spots of their own. */
        { kind: 'craters', colour: '#4A3423', amount: 0.5, spots: [
          { name: 'Loki Patera', lon: 51.2, lat: 12.97, diameterKm: 227.79, colour: '#17120E' },
          { name: 'Tvashtar Paterae', lon: -123.53, lat: 62.77, diameterKm: 306.19, colour: '#7A2F1C' },
          { name: 'Mazda Paterae', lon: 46.72, lat: -8.82, diameterKm: 240.78 },
          { name: 'Shamash Patera', lon: -152.58, lat: -34.98, diameterKm: 205.3 },
          { name: 'Zal Patera', lon: -74.5, lat: 40.25, diameterKm: 165.94 },
          { name: 'Creidne Patera', lon: 17.47, lat: -53.02, diameterKm: 152.82 },
          { name: 'Reshet Paterae', lon: 54.52, lat: -0.53, diameterKm: 148.34 },
          { name: 'Mafuike Patera', lon: 100.53, lat: -13.52, diameterKm: 148.32 },
          { name: 'Horus Patera', lon: 22, lat: -9.82, diameterKm: 144.21 },
          { name: 'Kane Patera', lon: -11.77, lat: -48.38, diameterKm: 135.77 },
          { name: 'Cataquil Patera', lon: -16.57, lat: -23.88, diameterKm: 133.95 },
          { name: 'Taranis Patera', lon: -25.53, lat: -71.37, diameterKm: 130.67 },
          { name: 'Hi\'iaka Patera', lon: -79.47, lat: -3.63, diameterKm: 128.27 },
          { name: 'Itzamna Patera', lon: -99.47, lat: -16.13, diameterKm: 126.36 },
          { name: 'Nusku Patera', lon: -3.82, lat: -65.02, diameterKm: 124.31 },
          { name: 'Svarog Patera', lon: 94.27, lat: -48.67, diameterKm: 124.03 },
          { name: 'Gish Bar Patera', lon: -90.27, lat: 16.18, diameterKm: 122.25 },
          { name: 'Malik Patera', lon: -129.58, lat: -34.15, diameterKm: 121.68 },
          { name: 'Olafat Patera', lon: 115.62, lat: -62.67, diameterKm: 119 },
          { name: 'Dazhbog Patera', lon: 58.52, lat: 55.1, diameterKm: 118.39 },
          { name: 'Monan Patera', lon: -105.38, lat: 19.72, diameterKm: 112.89 },
          { name: 'Manua Patera', lon: 38.27, lat: 35.78, diameterKm: 110.51 },
          { name: 'Asha Patera', lon: 134.32, lat: -8.83, diameterKm: 108.33 },
          { name: 'Yeloje Patera', lon: -132.4, lat: 20.1, diameterKm: 107 },
          { name: 'Galai Patera', lon: 71.88, lat: -10.87, diameterKm: 105.23 },
          { name: 'Laki-oi Patera', lon: -61.93, lat: -38.93, diameterKm: 105.16 },
          { name: 'Shakuru Patera', lon: 94.27, lat: -24.12, diameterKm: 105.01 },
          { name: 'Ababinili Patera', lon: -142.17, lat: 12.78, diameterKm: 105 },
          { name: 'Rarog Patera', lon: 55.58, lat: -41.72, diameterKm: 104.35 },
          { name: 'Michabo Patera', lon: -167.6, lat: 1.2, diameterKm: 104 },
          { name: 'Mentu Patera', lon: -139.37, lat: 7, diameterKm: 103 },
          { name: 'Tabiti Patera', lon: 84.1, lat: -6.75, diameterKm: 103 },
          { name: 'Gibil Patera', lon: 65.37, lat: -14.98, diameterKm: 102.38 },
          { name: 'Tupan Patera', lon: -141.13, lat: -18.73, diameterKm: 79.13 },
          { name: 'Pillan Patera', lon: 116.75, lat: -12.33, diameterKm: 73.43 },
          { name: 'Prometheus Patera', lon: -152.45, lat: -0.62, diameterKm: 73.43 },
          { name: 'Culann Patera', lon: -160.17, lat: -20.22, diameterKm: 54.48 },
          { name: 'Ra Patera', lon: 35.3, lat: -8.67, diameterKm: 39.11 },
          { name: 'Maui Patera', lon: -124.25, lat: 16.62, diameterKm: 37.84 }
        ] },
        /* orange sulphur patches and small unnamed volcanic vents: scattered at random as fine texture */
        { kind: 'land', colour: '#D99A3C', amount: 0.25 },
        { kind: 'craters', colour: '#6B4A2A', amount: 0.3 }
      ]
    },
    atmosphere: {
      /* NASA gives no pressure, height or temperature figures for Io's air, so there are no layers */
      summary: 'Almost none. Io has only a very thin atmosphere, mostly sulphur dioxide gas from its volcanoes. It is far too thin to breathe or to carry sound, and the sky is black.',
      layers: []
    },
    /* The dive comes down over Loki Patera (IAU centre 12.97 N, 308.8 W). Nothing has landed on Io. */
    descent: { startKm: 100, endKm: 0, endLabel: 'Loki Patera, a giant volcanic crater on Io about 228 km wide', lookAt: { lon: 51.2, lat: 12.97 } },
    /* Where it is on any date, for the map. The pole of the orbit is JPL's (mean orbital elements table);
       angleDeg and degPerDay are fitted to JPL Horizons positions by tools/space/make-moon-orbits.js. */
    orbit: { epochJd: 2461385.5, angleDeg: 153.23, degPerDay: 203.488736, poleRaDeg: 268.1, poleDecDeg: 64.5 },
    sources: [
      'https://ssd.jpl.nasa.gov/horizons/',
      'https://ssd.jpl.nasa.gov/sats/elem/',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/galileanfact_table.html',
      'https://science.nasa.gov/jupiter/jupiter-moons/io/facts',
      'https://en.wikipedia.org/wiki/List_of_regions_on_Io',
      'https://en.wikipedia.org/wiki/List_of_mountains_on_Io',
      'https://en.wikipedia.org/wiki/List_of_volcanic_features_on_Io'
    ]
  });
})();
