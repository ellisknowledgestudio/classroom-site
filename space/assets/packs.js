/*!
 * packs.js  -  Ellis Knowledge Studio, Space Explorer
 * Path: /space/assets/packs.js
 *
 * The printable pack for each world, as listed on Tes (£2) and TPT ($2).
 * Space Explorer shows a "Printable pack" box for the world you are at, with a link
 * to each shop that has a URL here. A world with no entry (or a null URL) simply
 * shows no box (or no button for that shop).
 *
 * Keep this up to date: when a pack is listed, add its TPT URL; add its Tes URL only
 * once the Tes page is live (Tes can take up to 3 working days to publish).
 * On Tes the moons are sold in sets, not singly (since 24 Dec 2026). A world sold that way
 * uses its set's URL, plus tesSet, so the button shows the set's name and price, not £2.
 * Keys are body ids from space/assets/bodies/<id>.js. Only https://www.tes.com/ and
 * https://www.teacherspayteachers.com/ URLs are allowed (checked by tools/space/tests/packs.test.js).
 */
(function (root) {
  'use strict';
  var TES_SETS = {
    ourMoon: {
      url: 'https://www.tes.com/teaching-resource/our-moon-and-more-5-space-packs-ks2-ks3-13753535',
      name: 'Our Moon & More set (5 packs)',
      price: '£7'
    },
    jupiter: {
      url: 'https://www.tes.com/teaching-resource/moons-of-jupiter-4-space-packs-ks2-ks3-13753511',
      name: 'Moons of Jupiter set (4 packs)',
      price: '£6'
    },
    saturn: {
      url: 'https://www.tes.com/teaching-resource/moons-of-saturn-7-space-packs-ks2-ks3-13753521',
      name: 'Moons of Saturn set (7 packs)',
      price: '£10'
    },
    uranus: {
      url: 'https://www.tes.com/teaching-resource/moons-of-uranus-5-space-packs-ks2-ks3-13753529',
      name: 'Moons of Uranus set (5 packs)',
      price: '£7'
    }
  };
  var PACKS = {
    earth: {
      tes: 'https://www.tes.com/teaching-resource/earth-fact-file-and-worksheets-space-13709296',
      tpt: 'https://www.teacherspayteachers.com/Product/Planet-Earth-Fact-File-Atmosphere-Layers-Worksheet-Quiz-Space-Science-A4-18611943'
    },
    moon: {
      tes: TES_SETS.ourMoon.url,
      tesSet: TES_SETS.ourMoon,
      tpt: 'https://www.teacherspayteachers.com/Product/The-Moon-Fact-File-Map-of-Lunar-Seas-Craters-Worksheet-Quiz-Space-A4-18611960'
    },
    venus: {
      tes: 'https://www.tes.com/teaching-resource/venus-fact-file-and-worksheets-space-13709306',
      tpt: 'https://www.teacherspayteachers.com/Product/Venus-Fact-File-Map-of-Venus-Atmosphere-Worksheet-Quiz-Space-Science-A4-18611972'
    },
    mercury: {
      tes: 'https://www.tes.com/teaching-resource/mercury-fact-file-and-worksheets-space-13709311',
      tpt: 'https://www.teacherspayteachers.com/Product/Mercury-Fact-File-Map-of-Craters-Plains-Worksheet-Quiz-Space-A4-18611984'
    },
    sun: {
      tes: 'https://www.tes.com/teaching-resource/the-sun-fact-file-and-worksheets-space-13709313',
      tpt: 'https://www.teacherspayteachers.com/Product/The-Sun-Fact-File-Layers-of-the-Sun-Diagram-Worksheet-Quiz-Space-A4-18611995'
    },
    mars: {
      tes: 'https://www.tes.com/teaching-resource/mars-fact-file-and-worksheets-space-13709317',
      tpt: 'https://www.teacherspayteachers.com/Product/Mars-Fact-File-Map-Worksheets-Quiz-Planets-Space-Science-Ages-7-14-A4-18612006'
    },
    phobos: {
      tes: TES_SETS.ourMoon.url,
      tesSet: TES_SETS.ourMoon,
      tpt: 'https://www.teacherspayteachers.com/Product/Phobos-Moon-of-Mars-Worksheets-Fact-File-Map-and-Quiz-Space-Science-A4-18698650'
    },
    deimos: {
      tes: TES_SETS.ourMoon.url,
      tesSet: TES_SETS.ourMoon,
      tpt: 'https://www.teacherspayteachers.com/Product/Deimos-Moon-of-Mars-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18773845'
    },
    ceres: {
      tes: 'https://www.tes.com/teaching-resource/ceres-fact-file-and-worksheets-space-13731697',
      tpt: 'https://www.teacherspayteachers.com/Product/Ceres-Dwarf-Planet-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18760348'
    },
    jupiter: {
      tes: 'https://www.tes.com/teaching-resource/jupiter-fact-file-and-worksheets-space-13731673',
      tpt: 'https://www.teacherspayteachers.com/Product/Jupiter-Planet-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18769591'
    },
    io: {
      tes: TES_SETS.jupiter.url,
      tesSet: TES_SETS.jupiter,
      tpt: 'https://www.teacherspayteachers.com/Product/Io-Moon-of-Jupiter-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18786137'
    },
    europa: {
      tes: TES_SETS.jupiter.url,
      tesSet: TES_SETS.jupiter,
      tpt: 'https://www.teacherspayteachers.com/Product/Europa-Moon-of-Jupiter-Fact-File-Worksheet-Quiz-Space-Printable-A4-18917048'
    },
    ganymede: {
      tes: TES_SETS.jupiter.url,
      tesSet: TES_SETS.jupiter,
      tpt: 'https://www.teacherspayteachers.com/Product/Ganymede-Moon-of-Jupiter-Fact-File-Worksheet-Quiz-Space-Printable-A4-18866158'
    },
    callisto: {
      tes: TES_SETS.jupiter.url,
      tesSet: TES_SETS.jupiter,
      tpt: 'https://www.teacherspayteachers.com/Product/Callisto-Moon-of-Jupiter-Fact-File-Worksheet-Quiz-Space-Printable-A4-18900865'
    },
    saturn: {
      tes: 'https://www.tes.com/teaching-resource/saturn-fact-file-and-worksheets-space-13750095',
      tpt: 'https://www.teacherspayteachers.com/Product/Saturn-Worksheets-Fact-File-Quiz-Planets-Solar-System-Space-Science-A4-18916704'
    },
    mimas: {
      tes: TES_SETS.saturn.url,
      tesSet: TES_SETS.saturn,
      tpt: 'https://www.teacherspayteachers.com/Product/Mimas-Moon-of-Saturn-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18916806'
    },
    enceladus: {
      tes: TES_SETS.saturn.url,
      tesSet: TES_SETS.saturn,
      tpt: 'https://www.teacherspayteachers.com/Product/Enceladus-Moon-of-Saturn-Fact-File-Worksheet-Quiz-Space-Printable-A4-18916830'
    },
    tethys: {
      tes: TES_SETS.saturn.url,
      tesSet: TES_SETS.saturn,
      tpt: 'https://www.teacherspayteachers.com/Product/Tethys-Moon-of-Saturn-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18916841'
    },
    dione: {
      tes: TES_SETS.saturn.url,
      tesSet: TES_SETS.saturn,
      tpt: 'https://www.teacherspayteachers.com/Product/Dione-Moon-of-Saturn-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18916860'
    },
    rhea: {
      tes: TES_SETS.saturn.url,
      tesSet: TES_SETS.saturn,
      tpt: 'https://www.teacherspayteachers.com/Product/Rhea-Moon-of-Saturn-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18916872'
    },
    titan: {
      tes: TES_SETS.saturn.url,
      tesSet: TES_SETS.saturn,
      tpt: 'https://www.teacherspayteachers.com/Product/Titan-Moon-of-Saturn-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18916746'
    },
    iapetus: {
      tes: TES_SETS.saturn.url,
      tesSet: TES_SETS.saturn,
      tpt: 'https://www.teacherspayteachers.com/Product/Iapetus-Moon-of-Saturn-Fact-File-Worksheet-Quiz-Space-Printable-A4-18916896'
    },
    uranus: {
      tes: 'https://www.tes.com/teaching-resource/uranus-fact-file-and-worksheets-space-13750103',
      tpt: 'https://www.teacherspayteachers.com/Product/Uranus-Planet-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18916722'
    },
    miranda: {
      tes: TES_SETS.uranus.url,
      tesSet: TES_SETS.uranus,
      tpt: 'https://www.teacherspayteachers.com/Product/Miranda-Moon-of-Uranus-Fact-File-Worksheet-Quiz-Space-Printable-A4-18916902'
    },
    ariel: {
      tes: TES_SETS.uranus.url,
      tesSet: TES_SETS.uranus,
      tpt: 'https://www.teacherspayteachers.com/Product/Ariel-Moon-of-Uranus-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18916918'
    },
    umbriel: {
      tes: TES_SETS.uranus.url,
      tesSet: TES_SETS.uranus,
      tpt: 'https://www.teacherspayteachers.com/Product/Umbriel-Moon-of-Uranus-Fact-File-Worksheet-Quiz-Space-Printable-A4-18916941'
    },
    titania: {
      tes: TES_SETS.uranus.url,
      tesSet: TES_SETS.uranus,
      tpt: 'https://www.teacherspayteachers.com/Product/Titania-Moon-of-Uranus-Fact-File-Worksheet-Quiz-Space-Printable-A4-18916958'
    },
    oberon: {
      tes: TES_SETS.uranus.url,
      tesSet: TES_SETS.uranus,
      tpt: 'https://www.teacherspayteachers.com/Product/Oberon-Moon-of-Uranus-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18916982'
    },
    neptune: {
      tes: 'https://www.tes.com/teaching-resource/neptune-fact-file-and-worksheets-space-13750108',
      tpt: 'https://www.teacherspayteachers.com/Product/Neptune-Planet-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18916734'
    },
    triton: {
      tes: TES_SETS.ourMoon.url,
      tesSet: TES_SETS.ourMoon,
      tpt: 'https://www.teacherspayteachers.com/Product/Triton-Moon-of-Neptune-Fact-File-Worksheet-Quiz-Space-Printable-A4-18916755'
    },
    pluto: {
      tes: 'https://www.tes.com/teaching-resource/pluto-fact-file-and-worksheets-space-13750255',
      tpt: 'https://www.teacherspayteachers.com/Product/Pluto-Dwarf-Planet-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18916770'
    },
    charon: {
      tes: TES_SETS.ourMoon.url,
      tesSet: TES_SETS.ourMoon,
      tpt: 'https://www.teacherspayteachers.com/Product/Charon-Moon-of-Pluto-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18916788'
    }
  };
  if (typeof module === 'object' && module.exports) { module.exports = PACKS; }
  else { root.SpacePacks = PACKS; }
}(typeof self !== 'undefined' ? self : this));
