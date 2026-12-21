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
 * Keys are body ids from space/assets/bodies/<id>.js. Only https://www.tes.com/ and
 * https://www.teacherspayteachers.com/ URLs are allowed (checked by tools/space/tests/packs.test.js).
 */
(function (root) {
  'use strict';
  var PACKS = {
    earth: {
      tes: 'https://www.tes.com/teaching-resource/earth-fact-file-and-worksheets-space-13709296',
      tpt: 'https://www.teacherspayteachers.com/Product/Planet-Earth-Fact-File-Atmosphere-Layers-Worksheet-Quiz-Space-Science-A4-18611943'
    },
    moon: {
      tes: 'https://www.tes.com/teaching-resource/the-moon-fact-file-and-worksheets-space-13709303',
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
      tes: 'https://www.tes.com/teaching-resource/phobos-fact-file-and-worksheets-space-13720968',
      tpt: 'https://www.teacherspayteachers.com/Product/Phobos-Moon-of-Mars-Worksheets-Fact-File-Map-and-Quiz-Space-Science-A4-18698650'
    },
    deimos: {
      tes: 'https://www.tes.com/teaching-resource/deimos-fact-file-and-worksheets-space-13725121',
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
      tes: 'https://www.tes.com/teaching-resource/io-fact-file-and-worksheets-space-moons-13733664',
      tpt: 'https://www.teacherspayteachers.com/Product/Io-Moon-of-Jupiter-Fact-File-Worksheet-Quiz-Space-Science-Printable-A4-18786137'
    },
    europa: {
      tes: 'https://www.tes.com/teaching-resource/europa-fact-file-and-worksheets-space-13743003',
      tpt: null
    },
    ganymede: {
      tes: 'https://www.tes.com/teaching-resource/ganymede-fact-file-and-worksheets-space-13746060',
      tpt: 'https://www.teacherspayteachers.com/Product/Ganymede-Moon-of-Jupiter-Fact-File-Worksheet-Quiz-Space-Printable-A4-18866158'
    },
    callisto: {
      tes: 'https://www.tes.com/teaching-resource/callisto-fact-file-and-worksheets-space-13747863',
      tpt: 'https://www.teacherspayteachers.com/Product/Callisto-Moon-of-Jupiter-Fact-File-Worksheet-Quiz-Space-Printable-A4-18900865'
    }
  };
  if (typeof module === 'object' && module.exports) { module.exports = PACKS; }
  else { root.SpacePacks = PACKS; }
}(typeof self !== 'undefined' ? self : this));
