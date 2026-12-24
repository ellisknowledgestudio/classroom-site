const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.join(__dirname, '../../..');
const py = code => JSON.parse(execFileSync('python3', ['-B', '-c',
  'import sys,json;sys.path.insert(0,"tools");import payhip_packs as p\n' + code], { cwd: root, encoding: 'utf8' }));
const row = o => JSON.stringify(Object.assign({ page: 'it/binary', lang: 'es', payhip: 'AbC12', tpt: null, live: true }, o))
  .replace(/null/g, 'None').replace(/true/g, 'True').replace(/false/g, 'False');

test('only live packs that are not on TPT get a link', () => {
  const n = o => py(`print(json.dumps(len(p.links([${row(o)}]))))`);
  assert.equal(n({}), 1);
  assert.equal(n({ tpt: '123' }), 0);
  assert.equal(n({ live: false }), 0);
});

test('the link goes above the shop line, is not repeated, and goes when the pack leaves the list', () => {
  const r = py(`
h='<body>\\n  <p class="shop">x</p>\\n</body>'
w={("it/binary","es"):"AbC12"}
a=p.place(h,"it/binary/index.html","es",w)
print(json.dumps([a, p.place(a,"it/binary/index.html","es",w)==a, p.place(a,"it/binary/index.html","es",{})==h,
  p.place(h,"it/binary/index.html",None,w)==h, p.place(h,"it/binary/index.html","fr",w)==h]))`);
  assert.ok(r[0].indexOf('https://payhip.com/b/AbC12') < r[0].indexOf('class="shop"'));
  assert.deepEqual(r.slice(1), [true, true, true, true]);
});

test('the real list is valid and has no English rows', () => {
  assert.ok(py('print(json.dumps(all(r["lang"]!="en" for r in p.rows())))'));
});
