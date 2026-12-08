// Run with:  node --test tools/telephony/tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const VE = require('../../../telephony/assets/voice-engine.js');

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || '') + ' expected ' + b + ' +/- ' + tol + ', got ' + a);
const sine = (f, secs, rate, amp) => { const o = new Float32Array(Math.round(secs * rate)); for (let i = 0; i < o.length; i++) o[i] = (amp || 0.9) * Math.sin(2 * Math.PI * f * i / rate); return o; };

test('rng is repeatable and in range', () => {
  const a = VE.rng(42), b = VE.rng(42);
  for (let i = 0; i < 100; i++) { const x = a(); assert.equal(x, b()); assert.ok(x >= 0 && x < 1); }
});

test('DTMF: every key has the right pair and is detected', () => {
  assert.deepEqual(VE.dtmfFreqs('1'), [697, 1209]);
  assert.deepEqual(VE.dtmfFreqs('5'), [770, 1336]);
  assert.deepEqual(VE.dtmfFreqs('0'), [941, 1336]);
  assert.deepEqual(VE.dtmfFreqs('#'), [941, 1477]);
  assert.equal(VE.dtmfFreqs('x'), null);
  for (const key of '1234567890*#ABCD') assert.equal(VE.detectDtmf(VE.dtmf(key, 0.1, 8000), 8000), key, 'key ' + key);
  assert.equal(VE.detectDtmf(new Float32Array(800), 8000), null);
  assert.equal(VE.detectDtmf(sine(1000, 0.1, 8000), 8000), null);
});

test('UK tones have the right frequencies and cadence', () => {
  const dial = VE.ukTone('dial', 1, 8000);
  assert.ok(VE.goertzel(dial, 8000, 350) > 0.01 && VE.goertzel(dial, 8000, 450) > 0.01);
  const eng = VE.ukTone('engaged', 1.5, 8000);
  const rms = (a, s, e) => { let t = 0; for (let i = s; i < e; i++) t += a[i] * a[i]; return Math.sqrt(t / (e - s)); };
  assert.ok(rms(eng, 800, 2400) > 0.2, 'on for the first 375 ms');
  assert.ok(rms(eng, 3200, 5800) < 0.001, 'off for the next 375 ms');
  assert.ok(rms(eng, 6400, 8600) > 0.2, 'on again');
});

test('lowpass keeps low tones and removes high ones', () => {
  const rms = a => { let t = 0; for (let i = 200; i < a.length - 200; i++) t += a[i] * a[i]; return Math.sqrt(t / (a.length - 400)); };
  near(rms(VE.lowpass(sine(500, 0.2, 48000), 3400, 48000, 95)), 0.9 / Math.SQRT2, 0.02);
  assert.ok(rms(VE.lowpass(sine(8000, 0.2, 48000), 3400, 48000, 95)) < 0.01);
});

test('resample: length, tone survives, aliasing appears only without the filter', () => {
  const x = sine(1000, 0.5, 48000);
  const y = VE.resample(x, 48000, 8000);
  assert.equal(y.length, 4000);
  assert.ok(VE.goertzel(y, 8000, 1000) > 0.5);
  // 6 kHz is above the 4 kHz limit of 8 kHz sampling: filtered out, or folded down to 2 kHz if not filtered
  const hi = sine(6000, 0.5, 48000);
  assert.ok(VE.goertzel(VE.resample(hi, 48000, 8000), 8000, 2000) < 0.001, 'filtered');
  assert.ok(VE.goertzel(VE.resample(hi, 48000, 8000, { antiAlias: false }), 8000, 2000) > 0.5, 'aliased to 2 kHz');
  const up = VE.resample(y, 8000, 48000);
  assert.equal(up.length, 24000);
  assert.ok(VE.goertzel(up, 48000, 1000) > 0.5);
});

test('quantise: level count and the 6 dB per bit rule', () => {
  const x = sine(440, 0.5, 8000, 0.99);
  for (const bits of [2, 4, 8, 12]) {
    const q = VE.quantise(x, bits);
    assert.ok(new Set(q).size <= Math.pow(2, bits));
    near(VE.snr(x, q), 6.02 * bits + 1.76, 1.5, bits + ' bits');
  }
});

test('G.711 mu-law and A-law', () => {
  // reference values from ITU-T G.711
  assert.equal(VE.muLawEncode(0), 0xFF);
  assert.equal(VE.muLawEncode(32767), 0x80);
  assert.equal(VE.muLawEncode(-32768), 0x00);
  assert.equal(VE.muLawDecode(0xFF), 0);
  assert.equal(VE.aLawEncode(0), 0xD5);
  assert.equal(VE.aLawEncode(-1), 0x55);
  assert.equal(VE.aLawEncode(32767), 0xAA);
  assert.equal(VE.aLawEncode(-32768), 0x2A);
  for (const [enc, dec, name] of [[VE.muLawEncode, VE.muLawDecode, 'mu'], [VE.aLawEncode, VE.aLawDecode, 'a']]) {
    let last = -Infinity;
    for (let s = -32768; s <= 32767; s += 7) {
      const b = enc(s), d = dec(b);
      assert.ok(b >= 0 && b <= 255);
      assert.ok(d >= last, name + ' decode is monotonic at ' + s); last = d;
      assert.ok(Math.abs(d - s) <= Math.max(16, Math.abs(s) * 0.07) + 132, name + ' error at ' + s + ' is ' + (d - s));
      if (d !== 0) assert.equal(enc(d), b, name + ' re-encoding is stable at ' + s);   // G.711 has a +0 and a -0 code
    }
  }
  // the point of companding: quiet sounds keep a far better SNR than uniform 8-bit
  const quiet = sine(440, 0.5, 8000, 0.02), loud = sine(440, 0.5, 8000, 0.9);
  assert.ok(VE.snr(quiet, VE.compand(quiet, 'a')) > VE.snr(quiet, VE.quantise(quiet, 8)) + 15);
  assert.ok(VE.snr(quiet, VE.compand(quiet, 'mu')) > VE.snr(quiet, VE.quantise(quiet, 8)) + 15);
  assert.ok(VE.snr(loud, VE.compand(loud, 'a')) > 35 && VE.snr(loud, VE.compand(loud, 'mu')) > 35);
});

test('digitise and the bitrate sums', () => {
  const r = VE.digitise(sine(800, 0.5, 48000), 48000, { rate: 8000, law: 'a' });
  assert.equal(r.rate, 8000); assert.equal(r.bits, 8); assert.equal(r.bitrate, 64000); assert.equal(r.samples.length, 4000);
  assert.equal(VE.bitrate(44100, 16, 2), 1411200);
  assert.equal(VE.storageBytes(64000, 60), 480000);
  const g711 = VE.packetBandwidth({ codecKbps: 64, ptimeMs: 20 });
  assert.equal(g711.payloadBytes, 160); assert.equal(g711.packetBytes, 200); assert.equal(g711.packetsPerSecond, 50); near(g711.kbps, 80, 1e-9);
  near(VE.packetBandwidth({ codecKbps: 8, ptimeMs: 20 }).kbps, 24, 1e-9);
  near(VE.packetBandwidth({ codecKbps: 64, ptimeMs: 20, overheadBytes: 58 }).kbps, 87.2, 1e-9);
});

test('network: perfect network is transparent; loss, jitter and buffer behave', () => {
  const x = sine(300, 2, 8000);
  const clean = VE.network(x, 8000, { delayMs: 30, jitterMs: 0, lossPct: 0, bufferMs: 40, seed: 1 });
  assert.deepEqual(Array.from(clean.samples.slice(0, 500)), Array.from(x.slice(0, 500)));
  assert.equal(clean.stats.sent, 100); assert.equal(clean.stats.ok, 100); assert.equal(clean.stats.mouthToEarMs, 90);
  const long = sine(300, 60, 8000);
  const lossy = VE.network(long, 8000, { lossPct: 10, seed: 3 });
  near(lossy.stats.lost / lossy.stats.sent, 0.10, 0.02);
  // exponential jitter with mean J: late fraction should be about exp(-buffer / J)
  const j = VE.network(long, 8000, { jitterMs: 30, bufferMs: 30, seed: 5 });
  near(j.stats.late / j.stats.sent, Math.exp(-1), 0.03);
  const big = VE.network(long, 8000, { jitterMs: 30, bufferMs: 150, seed: 5 });
  assert.ok(big.stats.late < j.stats.late / 10, 'a bigger buffer rescues late packets');
  assert.ok(big.stats.mouthToEarMs > j.stats.mouthToEarMs, '...but adds delay');
  // same seed, same result
  assert.deepEqual(VE.network(x, 8000, { lossPct: 20, jitterMs: 20, seed: 9 }).packets, VE.network(x, 8000, { lossPct: 20, jitterMs: 20, seed: 9 }).packets);
  // concealment fills gaps, silence does not
  const sil = VE.network(x, 8000, { lossPct: 30, plc: false, seed: 2 }), plc = VE.network(x, 8000, { lossPct: 30, plc: true, seed: 2 });
  const zeros = a => a.reduce((n, v) => n + (v === 0 ? 1 : 0), 0);
  assert.ok(zeros(plc.samples) < zeros(sil.samples));
});

test('mos: sensible shape', () => {
  const best = VE.mos({ delayMs: 50, lossPct: 0 });
  assert.ok(best.mos > 4.3 && best.mos <= 4.5);
  assert.ok(VE.mos({ delayMs: 400, lossPct: 0 }).mos < VE.mos({ delayMs: 150, lossPct: 0 }).mos);
  assert.ok(VE.mos({ delayMs: 50, lossPct: 5 }).mos < best.mos);
  assert.ok(VE.mos({ delayMs: 50, lossPct: 5, plc: false }).mos < VE.mos({ delayMs: 50, lossPct: 5, plc: true }).mos);
  assert.ok(VE.mos({ delayMs: 800, lossPct: 40 }).mos >= 1);
});

test('Erlang B and C match textbook values', () => {
  near(VE.erlangB(2, 3), 4 / 19, 1e-12);
  near(VE.erlangB(10, 10), 0.21458, 1e-4);
  near(VE.erlangC(2, 3), 4 / 9, 1e-12);          // M/M/3 with load 2
  near(VE.erlangC(1, 2), 1 / 3, 1e-12);          // M/M/2 with load 1
  assert.equal(VE.erlangC(5, 5), 1);
  near(VE.erlangs(100, 180), 5, 1e-12);
  // M/M/1: P(wait) = rho, ASA = rho x AHT / (1 - rho)
  near(VE.erlangC(0.5, 1), 0.5, 1e-12);
  near(VE.asa(0.5, 1, 100), 100, 1e-9);
  assert.equal(VE.serviceLevel(5, 5, 180, 20), 0);
  assert.equal(VE.asa(5, 4, 180), Infinity);
});

test('agentsFor finds the smallest team that meets the target', () => {
  const o = { callsPerHour: 100, aht: 180, targetSL: 0.8, targetSec: 20 };
  const r = VE.agentsFor(o);
  near(r.erlangs, 5, 1e-12);
  assert.equal(r.agents, 8);
  assert.ok(r.serviceLevel >= 0.8);
  assert.ok(VE.serviceLevel(5, r.agents - 1, 180, 20) < 0.8);
  // cross-check against the textbook Erlang C sum, written out the long way
  const fact = n => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
  const direct = (A, n) => { let s = 0; for (let k = 0; k < n; k++) s += Math.pow(A, k) / fact(k); const top = Math.pow(A, n) / fact(n) * n / (n - A); return top / (s + top); };
  for (const n of [6, 7, 8, 9, 10, 15]) near(VE.erlangC(5, n), direct(5, n), 1e-12, 'Erlang C with ' + n + ' agents');
  near(VE.serviceLevel(5, 7, 180, 20), 0.7404, 0.0005);
  near(VE.serviceLevel(5, 8, 180, 20), 0.8801, 0.0005);
  near(r.asa, 10.04, 0.01);
  assert.equal(VE.agentsFor(Object.assign({ shrinkage: 0.3 }, o)).rostered, 12);
  const capped = VE.agentsFor(Object.assign({ maxOcc: 0.5 }, o));
  assert.ok(capped.occupancy <= 0.5 && capped.agents === 10);
});

test('cells: path loss, reuse pattern and interference', () => {
  near(VE.pathLossDb(1000, 3.5) - VE.pathLossDb(100, 3.5), 35, 1e-9);
  assert.ok(VE.rxDbm(43, 200) > VE.rxDbm(43, 2000));
  for (const N of [3, 4, 7]) {
    const seen = new Set();
    for (let q = -6; q <= 6; q++) for (let r = -6; r <= 6; r++) {
      const c = VE.reuseColour(q, r, N); seen.add(c);
      for (const [dq, dr] of [[1, 0], [0, 1], [1, -1], [-1, 0], [0, -1], [-1, 1]]) assert.notEqual(VE.reuseColour(q + dq, r + dr, N), c, 'N=' + N + ' neighbours differ');
    }
    assert.equal(seen.size, N);
  }
  assert.equal(VE.reuseColour(2, 1, 7), VE.reuseColour(0, 0, 7));    // nearest co-channel cell for N = 7
  near(VE.reuseDistance(1, 7), Math.sqrt(21), 1e-12);
  near(VE.cochannelSirDb(7, 4), 18.66, 0.01);
  assert.ok(VE.cochannelSirDb(3, 4) < VE.cochannelSirDb(7, 4));
});

test('synthVoice and wavEncode', () => {
  const v = VE.synthVoice(16000);
  assert.equal(v.rate, 16000);
  assert.ok(v.samples.length > 16000 * 2.5);
  let peak = 0; for (const s of v.samples) { assert.ok(Number.isFinite(s)); peak = Math.max(peak, Math.abs(s)); }
  near(peak, 0.8, 1e-6);
  const wav = new DataView(VE.wavEncode(new Float32Array([0, 1, -1]), 8000));
  assert.equal(wav.byteLength, 50); assert.equal(wav.getUint32(24, true), 8000);
  assert.equal(wav.getInt16(46, true), 32767); assert.equal(wav.getInt16(48, true), -32768);
});

test('pulse dialling: counts and UK timing', () => {
  assert.equal(VE.pulseCount('1'), 1); assert.equal(VE.pulseCount('9'), 9); assert.equal(VE.pulseCount('0'), 10); assert.equal(VE.pulseCount('*'), 0);
  const one = VE.pulseTrain('5');
  assert.equal(one.pulses, 5); near(one.seconds, 0.5, 1e-9);
  near(one.segments[0][1] - one.segments[0][0], 0.2 / 3, 1e-9, 'break is two-thirds of 100 ms');
  assert.equal(one.segments[0][2], 'break'); assert.equal(one.segments[1][2], 'make');
  const n = VE.pulseTrain('999');
  assert.equal(n.pulses, 27); near(n.seconds, 2.7 + 2 * 0.8, 1e-9, '27 pulses plus two pauses');
  const z = VE.pulseTrain('0', { idp: 0.5 });
  assert.equal(z.pulses, 10); near(z.seconds, 1, 1e-9);
});

test('linesFor is the inverse of Erlang B', () => {
  for (const [A, target] of [[10, 0.01], [2, 0.02], [25, 0.005], [0.5, 0.01]]) {
    const n = VE.linesFor(A, target);
    assert.ok(VE.erlangB(A, n) <= target, 'meets target');
    assert.ok(n === 0 || VE.erlangB(A, n - 1) > target, 'is the fewest');
  }
  assert.equal(VE.linesFor(10, 0.01), 18);
});
