/* Fills in every pin's "next" (the "What happened next" button) by one rule, so the links stay consistent
   as pins are added:  the next pin on the pin's trail, or else the next pin in its region (its first tag),
   or else the next pin in time. Pins that share a year are ordered by where they sit in the file.
   Run with:  node tools/history/set-next.js          (add --check to report without writing) */
const fs = require('fs');
const path = require('path');
const H = require('../../history/assets/history-engine.js');
const file = path.join(__dirname, '../../history/assets/pins.json');
const pins = JSON.parse(fs.readFileSync(file, 'utf8'));
const trails = require('../../history/assets/trails.json');
let changed = 0;
pins.forEach((p) => {
  const next = H.nextFor(p, pins, trails);
  if (p.next !== next) { changed++; if (process.argv.includes('--check')) console.log(p.id + ': ' + p.next + ' -> ' + next); p.next = next; }
});
if (process.argv.includes('--check')) { console.log(changed + ' link(s) differ from the rule'); process.exit(changed ? 1 : 0); }
fs.writeFileSync(file, JSON.stringify(pins, null, 2) + '\n');
console.log('set-next: ' + changed + ' link(s) updated, ' + pins.length + ' pins');
