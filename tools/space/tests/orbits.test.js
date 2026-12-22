/* Where each world is on a given day: the engine's sums, and every body file's figures checked against
   positions from JPL Horizons (https://ssd.jpl.nasa.gov/horizons/) that were NOT used to work the figures out. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../../..');
const E = require('../../../space/assets/space-engine.js');
const dir = path.join(root, 'space/assets/bodies');

function loadAll() {
  E.reset();
  fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => {
    const p = path.join(dir, f);
    delete require.cache[require.resolve(p)];
    require(p);
  });
}
const DEG = 180 / Math.PI;
const lon = p => Math.atan2(p.y, p.x) * DEG;
const turn = d => { d = ((d % 360) + 360) % 360; return d > 180 ? d - 360 : d; };
const len = p => Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z);

/* JPL Horizons, geometric positions, ecliptic of J2000.0, km. Planets and Ceres from the Sun's centre. */
const SUN_CENTRED = {
  mercury: [[2461485.5, -1.952533385976798E+07, -6.689313920969587E+07, -3.676040525719747E+06],
            [2463285.5, 3.131770317799459E+07, 3.507790729441495E+07, -5.014077161192894E+03]],
  venus:   [[2461485.5, -2.915072770681988E+06, -1.086901175365935E+08, -1.325561564157404E+06],
            [2463285.5, 4.291457627417928E+06, -1.086713862607727E+08, -1.742215343958840E+06]],
  earth:   [[2461485.5, -1.489800119353040E+08, 5.979489858849293E+05, 9.436501368265599E+02],
            [2463285.5, -1.324025296069193E+08, 6.607956575760812E+07, -3.475601337153465E+03]],
  mars:    [[2461485.5, -2.383234176022986E+08, 7.194290981901488E+07, 7.350866137375820E+06],
            [2463285.5, 1.728499007988549E+08, 1.296589765664602E+08, -1.519110593672231E+06]],
  ceres:   [[2461485.5, -2.152443419989545E+08, 3.144139019798586E+08, 4.959862834652954E+07],
            [2463285.5, -3.389512459033035E+08, 1.610342607012596E+08, 6.754276222474299E+07]],
  jupiter: [[2461485.5, -6.536278146350691E+08, 4.639346615983577E+08, 1.269690846213579E+07],
            [2463285.5, 1.926441407216513E+08, -7.522266841367245E+08, -1.183050808210135E+06]],
  saturn:  [[2461485.5, 1.343385712756356E+09, 4.024911150477033E+08, -6.048502654513031E+07],
            [2463285.5, 1.923752964587033E+08, 1.335653427381011E+09, -3.088708101773220E+07]],
  uranus:  [[2461485.5, 1.244996462134072E+09, 2.623255216468184E+09, -6.399812154255390E+06],
            [2463285.5, 2.201729653434415E+08, 2.844953985342290E+09, 7.700819586086988E+06]],
  neptune: [[2461485.5, 4.458544419334274E+09, 2.870413147420073E+08, -1.086587040458944E+08],
            [2463285.5, 4.319486142717890E+09, 1.124538547737543E+09, -1.227134199497116E+08]],
  pluto:   [[2461485.5, 3.054888126302392E+09, -4.366174307108265E+09, -4.163746241561611E+08],
            [2463285.5, 3.739152397204096E+09, -4.028817220035908E+09, -6.503720390647969E+08]]
};
/* Moons from their planet's centre. These two dates are the ones tools/space/make-moon-orbits.js leaves out of its fit. */
const HELD_OUT = {
  moon:   [[2461405.5, -3.776074476100033E+05, -7.623625342419378E+04, -2.682294154924273E+04],
           [2463285.5, -1.852677492264983E+05, 3.596564128395045E+05, -3.446827822889021E+04]],
  phobos: [[2461405.5, 7.129852590974487E+03, 4.936484934255182E+03, -3.175157297445319E+03],
           [2463285.5, 4.374159917044654E+03, 8.042758216818792E+03, -1.868780133922056E+03]],
  deimos: [[2461405.5, -2.144924885912826E+04, -3.010124311381196E+01, 9.489278376890854E+03],
           [2463285.5, -9.637677251294223E+03, -2.112559598306270E+04, 3.333026330560171E+03]],
  io:     [[2461405.5, -2.067629507514973E+05, -3.667161166100069E+05, -1.627069573778508E+04],
           [2463285.5, -2.160714951715446E+05, 3.629651663421297E+05, 9.708332458026955E+03]],
  europa: [[2461405.5, -8.816114342974055E+04, 6.600223502942238E+05, 1.794574798706188E+04],
           [2463285.5, -2.972535353906732E+05, -5.975440962292413E+05, -2.050995887165962E+04]],
  ganymede: [[2461405.5, 4.783084883632790E+05, -9.549229102128717E+05, -2.950034151221853E+04],
           [2463285.5, -8.923283927792081E+05, -5.941402977020297E+05, -3.655048471582131E+04]],
  callisto: [[2461405.5, 1.746175935087453E+06, 6.658510593350780E+05, 4.433611675402362E+04],
           [2463285.5, -5.298994795162395E+05, -1.812674038528511E+06, -6.345801466391503E+04]],
  titan:  [[2461405.5, 1.143171445086923E+05, -1.076065136004974E+06, 5.434513960366910E+05],
           [2463285.5, -6.105596557712237E+05, -9.269970443038145E+05, 5.381865603209960E+05]],
  enceladus: [[2461405.5, 1.153009802922932E+05, 1.786672249004649E+05, -1.047506729425365E+05],
           [2463285.5, 5.091146969396766E+04, 2.045113472692952E+05, -1.120997386427131E+05]],
  mimas: [[2461405.5, -1.298115750282272E+05, -1.135872940293493E+05, 7.707068086939791E+04],
           [2463285.5, -1.811411349926876E+05, 2.132280469199199E+03, 2.211974760382538E+04]],
  tethys: [[2461405.5, 1.557814642908835E+05, 2.151441982436916E+05, -1.276251277421777E+05],
           [2463285.5, 2.896320358384296E+05, 3.427331198849859E+04, -4.210648435306303E+04]],
  dione: [[2461405.5, -2.516367917471933E+05, -2.391890276140549E+05, 1.494934411729540E+05],
           [2463285.5, -3.656297922511115E+05, -6.206811781832675E+04, 6.811432644999473E+04]],
  rhea: [[2461405.5, 2.951716927756273E+04, 4.639384050711035E+05, -2.485586601501184E+05],
           [2463285.5, -4.252911727525056E+05, 2.914601364823515E+05, -1.120844430287414E+05]],
  iapetus: [[2461405.5, 2.723322692050100E+06, -2.187369687258411E+06, -4.411229527347407E+04],
           [2463285.5, -2.930093781611732E+06, -1.925265998512032E+06, 1.029012059598838E+06]],
  miranda: [[2461405.5, -1.188478253834089E+05, 2.989282793550783E+04, -4.295239528414955E+04],
           [2463285.5, -1.275272644291237E+05, 2.526895062640283E+04, -5.189712451860069E+02]],
  ariel: [[2461405.5, -1.216756392782906E+05, 6.218548658615524E+03, -1.469369364978699E+05],
           [2463285.5, -3.761457413869032E+04, -1.764866575123360E+04, -1.862708149767967E+05]],
  umbriel: [[2461405.5, -2.464644037659744E+05, 6.395864202645334E+04, 7.454922632085533E+04],
           [2463285.5, 8.097820255572358E+04, -5.223038863895644E+04, -2.490170918504150E+05]],
  titania: [[2461405.5, 3.436289801801028E+05, -3.812143116146170E+04, 2.662565880125092E+05],
           [2463285.5, 2.409193524639502E+05, -1.997558291542955E+03, 3.638311860570099E+05]],
  oberon: [[2461405.5, 3.940117213341932E+05, -2.480662047918056E+04, 4.295293979777652E+05],
           [2463285.5, -5.694902003760515E+05, 1.278544039625058E+05, 2.572101859677714E+04]],
  triton: [[2461405.5, -3.008006753467808E+05, -1.386982803549243E+05, 1.270103595103521E+05],
           [2463285.5, -2.305115873784830E+05, -2.670893345541753E+05, -3.739181950778593E+04]],
  charon: [[2461405.5, 1.085621138561602E+04, 1.684888729618719E+03, -1.622524775322250E+04],
           [2463285.5, -1.374707410967604E+04, -1.385988849966796E+04, 1.742360087682268E+03]]
};

test('every live world except the Sun has an orbit, with a JPL source for it', () => {
  loadAll();
  E.all().forEach(b => {
    if (b.id === 'sun') { assert.equal(b.orbit, undefined); return; }
    assert.ok(b.orbit, b.id + ' has no orbit, so it cannot be put on the map');
    assert.ok(b.sources.some(u => u.indexOf('https://ssd.jpl.nasa.gov/') === 0), b.id + ' needs its ssd.jpl.nasa.gov source');
  });
});

test('every world with an orbit is checked against JPL Horizons below', () => {
  loadAll();
  E.all().filter(b => b.orbit).forEach(b => {
    assert.ok(SUN_CENTRED[b.id] || HELD_OUT[b.id], b.id + ': add Horizons positions for it to this test');
  });
});

test('planets and Ceres are within half a degree and 1% of JPL Horizons', () => {
  loadAll();
  Object.keys(SUN_CENTRED).forEach(id => {
    SUN_CENTRED[id].forEach(r => {
      const mine = E.positionKm(id, r[0]), real = { x: r[1], y: r[2], z: r[3] };
      assert.ok(Math.abs(turn(lon(mine) - lon(real))) < 0.5, id + ' is ' + turn(lon(mine) - lon(real)).toFixed(2) + ' degrees out at JD ' + r[0]);
      assert.ok(Math.abs(len(mine) / len(real) - 1) < 0.01, id + ' distance from the Sun at JD ' + r[0]);
    });
  });
});

test('moons are within 3 degrees of JPL Horizons on dates the fit never saw', () => {
  loadAll();
  Object.keys(HELD_OUT).forEach(id => {
    HELD_OUT[id].forEach(r => {
      const mine = E.offsetKm(id, r[0]), real = { x: r[1], y: r[2], z: r[3] };
      const out = turn(lon(mine) - lon(real));
      assert.ok(Math.abs(out) < 3, id + ' is ' + out.toFixed(2) + ' degrees out at JD ' + r[0]);
      assert.ok(Math.abs(len(mine) / len(real) - 1) < 0.08, id + ' distance from its planet at JD ' + r[0]);
    });
  });
});

test('a moon is placed relative to its planet, and distance today is a straight line', () => {
  loadAll();
  const jd = 2461485.5;
  const mars = E.positionKm('mars', jd), ph = E.positionKm('phobos', jd), off = E.offsetKm('phobos', jd);
  assert.ok(Math.abs(ph.x - mars.x - off.x) < 1e-6);
  assert.ok(Math.abs(len(off) - 9378) < 1);
  assert.deepEqual(E.offsetKm('sun', jd), { x: 0, y: 0, z: 0 });
  /* Earth to Mars that day from Horizons: 115.1 million km */
  const real = Math.sqrt(Math.pow(-2.383234176022986E+08 + 1.489800119353040E+08, 2) + Math.pow(7.194290981901488E+07 - 5.979489858849293E+05, 2) + Math.pow(7.350866137375820E+06 - 9.436501368265599E+02, 2));
  assert.ok(Math.abs(E.distanceTodayKm('earth', 'mars', jd) / real - 1) < 0.005);
  assert.equal(E.distanceTodayKm('earth', 'earth', jd), 0);
  /* two worlds are never closer than the gap between their orbits allows, give or take the stretch of the orbits */
  assert.ok(E.distanceTodayKm('mercury', 'jupiter', jd) > E.distanceKm('mercury', 'jupiter') * 0.9);
});

test('a moon going round in ten days is opposite its start after five', () => {
  loadAll();
  const b = JSON.parse(JSON.stringify(E.get('phobos')));
  b.id = 'testmoon'; b.orbit = { epochJd: 2461000.5, angleDeg: 40, degPerDay: 36, poleRaDeg: null, poleDecDeg: null };
  assert.equal(E.register(b), true);
  const a = E.offsetKm('testmoon', 2461000.5), c = E.offsetKm('testmoon', 2461005.5);
  assert.ok(Math.abs(lon(a) - 40) < 1e-9);
  assert.ok(Math.abs(a.x + c.x) < 1e-6 && Math.abs(a.y + c.y) < 1e-6);
  const path2 = E.orbitPathKm('testmoon', 2461000.5, 36);
  assert.equal(path2.length, 72);
  assert.ok(Math.abs(Math.sqrt(path2[10] * path2[10] + path2[11] * path2[11]) - b.orbitKm) < 1e-6);
});

test('Earth comes back to the same place after one year', () => {
  loadAll();
  const a = E.positionKm('earth', 2461385.5), b = E.positionKm('earth', 2461385.5 + 365.256363);
  assert.ok(len({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }) < 0.001 * E.AU_KM);
  assert.ok(len(a) > 0.98 * E.AU_KM && len(a) < 1.02 * E.AU_KM);
});

test('a malformed orbit is rejected and the other worlds still load', () => {
  loadAll();
  const count = E.all().length;
  const bad = [
    { epochJd: 2451545 },
    { epochJd: 2451545, aAu: [1], e: [0, 0], incDeg: [0, 0], meanLongDeg: [0, 0], periLongDeg: [0, 0], nodeLongDeg: [0, 0] },
    { epochJd: 'today', aAu: [1, 0], e: [0, 0], incDeg: [0, 0], meanLongDeg: [0, 0], periLongDeg: [0, 0], nodeLongDeg: [0, 0] },
    { epochJd: 2451545, aAu: [1, 0], e: [1.2, 0], incDeg: [0, 0], meanLongDeg: [0, 0], periLongDeg: [0, 0], nodeLongDeg: [0, 0] },
    'round the Sun'
  ];
  bad.forEach((o, i) => {
    const b = JSON.parse(JSON.stringify(E.get('earth')));
    b.id = 'bad' + i; b.orbit = o;
    assert.ok(E.validate(b).some(p => p.indexOf('orbit') === 0), 'planet orbit ' + i);
  });
  [
    { epochJd: 2461385.5, angleDeg: 1, degPerDay: 0, poleRaDeg: null, poleDecDeg: null },
    { epochJd: 2461385.5, angleDeg: 1, degPerDay: 5, poleRaDeg: 10, poleDecDeg: null },
    { epochJd: 2461385.5, angleDeg: 1, degPerDay: 5, poleRaDeg: null, poleDecDeg: null, e: 0.1 },
    E.get('earth').orbit
  ].forEach((o, i) => {
    const b = JSON.parse(JSON.stringify(E.get('phobos')));
    b.id = 'badmoon' + i; b.orbit = o;
    assert.ok(E.validate(b).some(p => p.indexOf('orbit') === 0), 'moon orbit ' + i);
    assert.equal(E.register(b), false);
  });
  assert.equal(E.all().length, count);
});

test('a world with no orbit has no position, and its distance today is not a number', () => {
  loadAll();
  const b = JSON.parse(JSON.stringify(E.get('mars')));
  b.id = 'nowhere'; delete b.orbit;
  assert.equal(E.register(b), true);
  const m = JSON.parse(JSON.stringify(E.get('phobos')));
  m.id = 'nowhere-moon'; m.parent = 'nowhere';
  assert.equal(E.register(m), true);
  assert.equal(E.positionKm('nowhere', 2461385.5), null);
  assert.equal(E.positionKm('nowhere-moon', 2461385.5), null);   /* its planet has no place, so nor does it */
  assert.equal(E.orbitPathKm('nowhere', 2461385.5, 48), null);
  assert.ok(isNaN(E.distanceTodayKm('earth', 'nowhere', 2461385.5)));
  assert.ok(isNaN(E.distanceTodayKm('earth', 'no-such-world', 2461385.5)));
  assert.equal(E.positionKm('earth', NaN), null);
});

test('a clock set far in the past or future still gives real numbers', () => {
  loadAll();
  [Date.UTC(1700, 0, 1), Date.UTC(2200, 0, 1), 0, -1e13, 1e14].forEach(ms => {
    const jd = E.julianDay(ms);
    E.all().forEach(b => {
      const p = E.positionKm(b.id, jd);
      assert.ok(p && isFinite(p.x) && isFinite(p.y) && isFinite(p.z), b.id + ' at ' + ms);
    });
  });
});

test('julianDay turns a clock time into a Julian day', () => {
  /* 1 January 2000, 12:00 TT is JD 2451545.0; clock time was 64.184 s behind TT then, 69.184 s now */
  assert.ok(Math.abs(E.julianDay(Date.UTC(2000, 0, 1, 12, 0, 0)) - (2451545.0 + 69.184 / 86400)) < 1e-9);
});

test('destinations lists every other world, each planet followed by its moons', () => {
  loadAll();
  assert.deepEqual(E.destinations('mercury'), ['sun', 'venus', 'earth', 'moon', 'mars', 'phobos', 'deimos', 'ceres', 'jupiter', 'io', 'europa', 'ganymede', 'callisto', 'saturn', 'mimas', 'enceladus', 'tethys', 'dione', 'rhea', 'titan', 'iapetus', 'uranus', 'miranda', 'ariel', 'umbriel', 'titania', 'oberon', 'neptune', 'triton', 'pluto', 'charon']);
  assert.equal(E.destinations('phobos').indexOf('phobos'), -1);
  assert.equal(E.destinations('phobos').length, 31);
});
