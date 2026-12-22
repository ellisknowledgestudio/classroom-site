/* Space Explorer body file: Uranus. Schema: see /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'uranus',
    name: 'Uranus',
    type: 'planet',
    parent: null,
    /* NASA's fact sheet gives 2,867.043 million km; rounded to 2,867.0 million km to match Planet Explorer. */
    sunDistanceKm: 2867000000,
    orbitKm: null,
    solidSurface: false,
    facts: {
      /* NASA's fact sheet gives the radius at the equator, 25,559 km (measured where the air pressure is 1 bar); the diameter is twice that. */
      diameter:    { value: 51118, unit: 'km', text: '51,118 km across at its equator, about 4 times wider than Earth. It is the third widest planet, after Jupiter and Saturn.' },
      /* The fact sheet's mean figure at the 1 bar level. */
      gravity:     { value: 9.01, unit: 'm/s²', text: '9.01 m/s², a little weaker than Earth\'s, even though Uranus is so much bigger. Uranus is made of light materials, so it is not very dense.' },
      day:         { value: null, unit: null, text: 'About 17 hours (17.24 hours). Uranus spins backwards compared with most planets, and it is tipped right over on its side.' },
      year:        { value: null, unit: null, text: 'About 84 Earth years (30,685 Earth days). Because Uranus lies on its side, each pole gets about 21 years of sunshine and then a dark winter 21 years long.' },
      /* -195 matches Planet Explorer; the fact sheet's figure for the 1 bar level is 76 K, which is -197 C. */
      temperature: { value: -195, unit: '°C', text: 'About -195 °C at the cloud tops. Higher up it can be as cold as -224 °C, which makes Uranus colder than Neptune in places, even though Neptune is farther from the Sun.' },
      moons:       { value: 29, unit: null, text: '29 known moons (NASA, August 2026). The five big ones are Miranda, Ariel, Umbriel, Titania and Oberon. They are named after characters in the plays of William Shakespeare and the poems of Alexander Pope. The inner moons are about half water ice and half rock.' },
      looksLike:   { value: null, unit: null, text: 'A smooth, pale blue-green ball with very faint stripes. Methane gas in the air soaks up red sunlight, and what is left looks blue-green. Uranus is tipped over by almost 98 degrees, so it rolls round the Sun on its side, perhaps because something the size of Earth crashed into it long ago. Its thin, dark rings circle it like the rings of a target.' },
      missions:    { value: null, unit: null, text: 'William Herschel discovered Uranus in 1781. It was the first planet found with a telescope, and at first he thought it was a comet or a star. Only one spacecraft has ever visited: Voyager 2 flew past in 1986. It saw just a few clouds and two dark spots.' },
      rings:       { value: null, unit: null, text: '13 known rings. Going outwards they are called Zeta, 6, 5, 4, Alpha, Beta, Eta, Gamma, Delta, Lambda, Epsilon, Nu and Mu. The inner rings are dark grey and very narrow: most are only a few kilometres wide. The brightest, the Epsilon ring, is 51,149 km from the centre of Uranus and between 20 and 96 km wide. Far outside it are two wide, very faint rings of dust: one reddish and one blue.' }
    },
    look: {
      base: '#A9DDE0', shade: '#17333A',
      features: [
        /* The real, named bands of Uranus. Uranus is very smooth, so there are only a few.
           NASA's pages give no latitudes for them, so the edges are taken from a second published source, as
           agreed: L. A. Sromovsky and others, "Uranus at Equinox: cloud morphology and dynamics",
           Icarus 203 (2009) 265-286 (read at arxiv.org, 1503.01957), planetographic latitudes:
             the bright band in the south (once the collar round the south polar cap) runs from 41.3 S to 49.3 S;
             the paper gives no edges for the new northern bright band, only that it is the counterpart of the
             southern one and that it was measured between 42 N and 46 N, so those two figures are used;
             the paper gives no edge for the south polar region except that the bright band used to mark its
             boundary, so it is drawn from the band's south edge to the pole.
           No north polar region is listed because the paper gives no latitude for one. */
        { kind: 'bands', colour: '#C4ECEC', amount: 0.4,
          belts: [
            { name: 'northern bright band', latTop: 46, latBottom: 42, colour: '#C9F1F2' },
            { name: 'southern bright band', latTop: -41.3, latBottom: -49.3, colour: '#D6F5F4' },
            { name: 'south polar region', latTop: -49.3, latBottom: -90, colour: '#B7E6E6' }
          ] },
        /* The real rings, from NASA's Uranian Rings Fact Sheet, which gives each ring's distance from the centre
           of Uranus and its width. innerKm and outerKm are that distance less and plus half the width (our own
           arithmetic); where the width is printed as a range, the middle of the range is used (our own choice):
             6: 41,837 km, 1.5 km wide;  5: 42,234, about 2;  4: 42,571, about 2;  Alpha: 44,718, 4 to 10 -> 7;
             Beta: 45,661, 5 to 11 -> 8;  Eta: 47,176, 1.6;  Gamma: 47,627, 1 to 4 -> 2.5;  Delta: 48,300, 3 to 7 -> 5;
             Lambda: 50,024, about 2;  Epsilon: 51,149, 20 to 96 -> 58;
             R/2003 U 2: 67,300, 3,800;  R/2003 U 1: 97,700, 17,000.
           opacity is 1 - e^(-optical depth), with the optical depth from the same fact sheet:
             6 0.3 -> 0.26;  5 0.5 -> 0.39;  4 0.3 -> 0.26;  Alpha 0.4 -> 0.33;  Beta 0.3 -> 0.26;  Eta 0.4 -> 0.33;
             Gamma 0.3 -> 0.26;  Delta 0.5 -> 0.39;  Lambda 0.1 -> 0.10;
             Epsilon 0.5 to 2.3 -> 1.4 (the middle of the range, our own choice) -> 0.75.
           The two outer rings are printed only as "much less than 0.01", which is not a figure, so their opacity
           is null and they are not drawn. science.nasa.gov calls them Nu and Mu. The Zeta ring is not in the
           fact sheet, so it is left out.
           tiltDeg: the fact sheet's obliquity to orbit is 97.77 degrees. The schema takes 0 to 90, and a tilt of
           97.77 degrees opens the rings exactly as much as 180 - 97.77 = 82.23 degrees, so 82.23 is used. */
        { kind: 'rings', colour: '#8E979B', amount: 0.6, tiltDeg: 82.23,
          rings: [
            { name: '6 ring', innerKm: 41836.25, outerKm: 41837.75, opacity: 0.26, colour: '#8E979B' },
            { name: '5 ring', innerKm: 42233, outerKm: 42235, opacity: 0.39, colour: '#8E979B' },
            { name: '4 ring', innerKm: 42570, outerKm: 42572, opacity: 0.26, colour: '#8E979B' },
            { name: 'Alpha ring', innerKm: 44714.5, outerKm: 44721.5, opacity: 0.33, colour: '#8E979B' },
            { name: 'Beta ring', innerKm: 45657, outerKm: 45665, opacity: 0.26, colour: '#8E979B' },
            { name: 'Eta ring', innerKm: 47175.2, outerKm: 47176.8, opacity: 0.33, colour: '#8E979B' },
            { name: 'Gamma ring', innerKm: 47625.75, outerKm: 47628.25, opacity: 0.26, colour: '#8E979B' },
            { name: 'Delta ring', innerKm: 48297.5, outerKm: 48302.5, opacity: 0.39, colour: '#8E979B' },
            { name: 'Lambda ring', innerKm: 50023, outerKm: 50025, opacity: 0.1, colour: '#8E979B' },
            { name: 'Epsilon ring', innerKm: 51120, outerKm: 51178, opacity: 0.75, colour: '#A7AEB1' },
            { name: 'Nu ring (R/2003 U 2)', innerKm: 65400, outerKm: 69200, opacity: null, colour: '#B58E86' },
            { name: 'Mu ring (R/2003 U 1)', innerKm: 89200, outerKm: 106200, opacity: null, colour: '#8FB4D9' }
          ] },
        { kind: 'glow', colour: '#D3F4F4', amount: 0.2 }
      ]
    },
    atmosphere: {
      summary: 'Uranus is an ice giant. Its air is about 83% hydrogen and 15% helium, with about 2% methane, which gives the planet its blue-green colour. There is no ground to land on. Below the clouds, most of the planet is a hot, dense fluid of "icy" materials (water, methane and ammonia) around a small rocky core. The pressure and heat deep down would destroy a metal spacecraft.',
      /* Heights are measured up from the level where the pressure is 1 bar, as on NASA's fact sheet.
         The fact sheet gives 76 K (-197 C) at 1 bar and 53 K (-220 C) at 0.1 bar, but no height for the 0.1 bar
         level, so the temperature at the top is null and that figure is in the note. The only height NASA gives
         is the scale height, 27.7 km: the climb over which the pressure falls to 1/e (0.37) of what it was.
         So the layer is one scale height deep, from 1 bar up to 0.37 bar (our own arithmetic from that figure).
         Wind: the fact sheet's "0-250 m/s" is up to 900 km/h, which is also science.nasa.gov's figure. */
      layers: [
        { name: 'Upper atmosphere, down to the 1 bar level', bottomKm: 0, topKm: 27.7,
          tempBottomC: -197, tempTopC: null, pressureBottomBar: 1, pressureTopBar: 0.37, windKmh: 900,
          madeOf: 'Hydrogen and helium, with a little methane',
          note: 'No spacecraft has ever dived into Uranus. Voyager 2 only flew past. Higher up, where the air is ten times thinner, it is as cold as -220 °C. Winds here can reach 900 km/h. At the equator they blow backwards, against the way the planet spins.' }
      ]
    },
    /* Nothing has ever entered Uranus's air, so there is no probe site. The dive comes down in the southern
       bright band (45 S), the brightest marking that has been mapped; the longitude is a drawing choice.
       It starts one scale height (27.7 km, NASA's fact sheet) above the 1 bar level and ends there.
       There is no ring-plane crossing: no spacecraft has flown inside Uranus's rings. */
    descent: { startKm: 27.7, endKm: 0, endLabel: 'the level where the air presses as hard as it does at sea level on Earth. No spacecraft has ever been here. There is no solid ground on Uranus', lookAt: { lon: 0, lat: -45 } },
    /* Where it is on any date, for the map. NASA/JPL, Keplerian elements for approximate positions of the planets, Table 1 (1800 to 2050): each figure is [value at J2000, change per century] */
    orbit: { epochJd: 2451545.0,
      aAu: [19.18916464, -0.00196176], e: [0.04725744, -0.00004397], incDeg: [0.77263783, -0.00242939],
      meanLongDeg: [313.23810451, 428.48202785], periLongDeg: [170.95427630, 0.40805281], nodeLongDeg: [74.01692503, 0.04240589] },
    sources: [
      'https://science.nasa.gov/uranus/moons/',
      'https://ssd.jpl.nasa.gov/planets/approx_pos.html',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/uranusfact.html',
      'https://nssdc.gsfc.nasa.gov/planetary/factsheet/uranringfact.html',
      'https://science.nasa.gov/uranus/facts',
      'https://arxiv.org/pdf/1503.01957'
    ]
  });
})();
