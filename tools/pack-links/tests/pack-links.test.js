const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.join(__dirname, '../../..');
const py = code => JSON.parse(execFileSync('python3', ['-B', '-c',
  'import sys,json;sys.path.insert(0,"tools");import pack_links as p\n' + code], { cwd: root, encoding: 'utf8' }));
const SETUP = `
r={"page":"it/binary","pack":"Binary","free":False,"shop":"https://ellisknowledgestudio.com/binary","tes":"https://www.tes.com/teaching-resource/binary-1","tpt":None}
h='<body>\\n  <p class="shop">x</p>\\n</body>'
w={"it/binary":r}
e="it/binary/index.html"
`;

test('shop first, then Tes; a store without the pack is left out; the link sits above the shop line', () => {
  const h = py(SETUP + 'print(json.dumps(p.place(h,e,None,w)))');
  assert.ok(h.indexOf('ellisknowledgestudio.com/binary') < h.indexOf('tes.com'));
  assert.ok(h.indexOf('tes.com') < h.indexOf('class="shop"'));
  assert.ok(!h.includes('teacherspayteachers'));
});

test('not repeated, removed when the row goes, never on a translation', () => {
  assert.deepEqual(py(SETUP + `a=p.place(h,e,None,w)
print(json.dumps([p.place(a,e,None,w)==a, p.place(a,e,None,{})==h, p.place(a,e,"es",w)==h]))`), [true, true, true]);
});

test('adding a pack link does not make translations out of date', () => {
  assert.ok(py(`import i18n
en="it/binary/index.html"
a=i18n.source_hash(en); real=i18n.read
i18n._UNITS.clear(); i18n.read=lambda r: p.strip(real(r))
print(json.dumps(a==i18n.source_hash(en)))`));
});

test('the real list is valid and never points English pages at Payhip', () => {
  assert.ok(py('print(json.dumps(len(p.rows())>0 and "payhip" not in open(p.DATA,encoding="utf-8").read()))'));
});
