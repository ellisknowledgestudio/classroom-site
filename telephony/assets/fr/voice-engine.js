/* eks-i18n: fr; source e1567bec9d42 (translated from /telephony/assets/voice-engine.js) */
/*!
 * voice-engine.js  –  Ellis Knowledge Studio, Telephony & Voice
 * Path: /telephony/assets/voice-engine.js
 *
 * The maths behind every Telephony tool. No DOM, no audio output, no libraries:
 * it only turns arrays of numbers into other arrays of numbers, so it runs in a
 * browser (window.VoiceEngine) and in Node (require) for the tests in
 * tools/telephony/tests/.
 *
 * Audio is always a Float32Array of samples between -1 and 1, plus a sample rate in Hz.
 *
 *   TONES       tone, cadence, dtmf, dtmfFreqs, detectDtmf, goertzel, UK_TONES
 *   SAMPLING    lowpass, resample, quantise, digitise, snr
 *   G.711       muLawEncode/Decode, aLawEncode/Decode, compand
 *   SUMS        bitrate, storageBytes, packetBandwidth
 *   PACKETS     network (delay, jitter, loss, jitter buffer), mos (E-model estimate)
 *   TRAFFIC     erlangB, linesFor, erlangC, serviceLevel, asa, agentsFor
 *   DIALLING    pulseCount, pulseTrain (loop-disconnect timing)
 *   CELLS       pathLossDb, rxDbm, reuseColour, reuseDistance, cochannelSirDb
 *   EXTRAS      rng (seedable), synthVoice (stand-in voice), wavEncode
 *
 * Rules for anyone editing: no backticks, British spelling in any text, and every
 * change needs  node --test tools/telephony/tests/*.test.js  to pass.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); } else { root.VoiceEngine = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var VE = {};
  var TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ random */
  /* Seedable generator (mulberry32) so simulations can be repeated exactly. */
  VE.rng = function (seed) {
    var a = (seed === undefined ? (Date.now() & 0xffffffff) : seed) >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* ------------------------------------------------------------------- tones */
  /* Sum of sine waves, with a 5 ms fade at each end to avoid clicks. */
  VE.tone = function (freqs, seconds, rate, amp) {
    if (typeof freqs === 'number') { freqs = [freqs]; }
    rate = rate || 8000;
    var n = Math.round(seconds * rate), out = new Float32Array(n);
    var a = (amp === undefined ? 0.8 : amp) / freqs.length;
    var fade = Math.min(Math.round(rate * 0.005), Math.floor(n / 2));
    for (var i = 0; i < n; i++) {
      var s = 0;
      for (var k = 0; k < freqs.length; k++) { s += Math.sin(TAU * freqs[k] * i / rate); }
      var g = 1;
      if (i < fade) { g = i / fade; } else if (i >= n - fade) { g = (n - 1 - i) / fade; }
      out[i] = s * a * g;
    }
    return out;
  };

  /* A tone that switches on and off: pattern is [[on, off], [on, off] ...] in seconds, repeated. */
  VE.cadence = function (freqs, pattern, seconds, rate, amp) {
    rate = rate || 8000;
    var out = new Float32Array(Math.round(seconds * rate)), pos = 0, p = 0;
    while (pos < out.length) {
      var on = pattern[p % pattern.length][0], off = pattern[p % pattern.length][1];
      var burst = VE.tone(freqs, on, rate, amp);
      for (var i = 0; i < burst.length && pos + i < out.length; i++) { out[pos + i] = burst[i]; }
      pos += burst.length + Math.round(off * rate);
      p++;
      if (on + off <= 0) { break; }
    }
    return out;
  };

  /* The tones a UK caller hears. */
  VE.UK_TONES = {
    dial:         { label: 'Tonalité d\'invitation à numéroter',           freqs: [350, 450], pattern: [[3, 0]] },
    ringing:      { label: 'Tonalité de retour d\'appel',        freqs: [400, 450], pattern: [[0.4, 0.2], [0.4, 2]] },
    engaged:      { label: 'Tonalité d\'occupation',        freqs: [400],      pattern: [[0.375, 0.375]] },
    unobtainable: { label: 'Numéro non attribué', freqs: [400],      pattern: [[3, 0]] }
  };
  VE.ukTone = function (name, seconds, rate) {
    var t = VE.UK_TONES[name];
    return VE.cadence(t.freqs, t.pattern, seconds || 3, rate || 8000, 0.5);
  };

  /* DTMF: every key is one low (row) tone plus one high (column) tone. */
  VE.DTMF = { rows: [697, 770, 852, 941], cols: [1209, 1336, 1477, 1633], keys: ['123A', '456B', '789C', '*0#D'] };
  VE.dtmfFreqs = function (key) {
    key = String(key).toUpperCase();
    for (var r = 0; r < 4; r++) {
      var c = VE.DTMF.keys[r].indexOf(key);
      if (c >= 0 && key.length === 1) { return [VE.DTMF.rows[r], VE.DTMF.cols[c]]; }
    }
    return null;
  };
  VE.dtmf = function (key, seconds, rate) {
    var f = VE.dtmfFreqs(key);
    if (!f) { throw new Error('Ce n\'est pas une touche DTMF : ' + key); }
    return VE.tone(f, seconds || 0.2, rate || 8000, 0.7);
  };

  /* Goertzel: how much of one frequency is in a block of samples (cheaper than a full FFT). */
  VE.goertzel = function (samples, rate, freq) {
    var w = TAU * freq / rate, c = 2 * Math.cos(w), s1 = 0, s2 = 0;
    for (var i = 0; i < samples.length; i++) { var s0 = samples[i] + c * s1 - s2; s2 = s1; s1 = s0; }
    return (s1 * s1 + s2 * s2 - c * s1 * s2) / (samples.length * samples.length / 4 || 1);
  };
  /* Which key is this? Returns the key, or null if no clear pair of tones is present. */
  VE.detectDtmf = function (samples, rate) {
    function strongest(list) {
      var best = -1, bestP = 0, second = 0;
      for (var i = 0; i < list.length; i++) {
        var p = VE.goertzel(samples, rate, list[i]);
        if (p > bestP) { second = bestP; bestP = p; best = i; } else if (p > second) { second = p; }
      }
      return { i: best, p: bestP, clear: bestP > 0.005 && bestP > second * 4 };
    }
    var r = strongest(VE.DTMF.rows), c = strongest(VE.DTMF.cols);
    return (r.clear && c.clear) ? VE.DTMF.keys[r.i].charAt(c.i) : null;
  };

  /* ---------------------------------------------------------------- sampling */
  /* Windowed-sinc low-pass filter. Removes everything above cutoffHz. */
  VE.lowpass = function (samples, cutoffHz, rate, taps) {
    var fc = cutoffHz / rate;
    if (fc >= 0.5) { return new Float32Array(samples); }
    taps = taps || 63;
    if (taps % 2 === 0) { taps++; }
    var half = (taps - 1) / 2, h = new Float64Array(taps), sum = 0, i, k;
    for (i = 0; i < taps; i++) {
      var m = i - half;
      var sinc = m === 0 ? 2 * fc : Math.sin(TAU * fc * m) / (Math.PI * m);
      var win = 0.42 - 0.5 * Math.cos(TAU * i / (taps - 1)) + 0.08 * Math.cos(2 * TAU * i / (taps - 1));
      h[i] = sinc * win; sum += h[i];
    }
    for (i = 0; i < taps; i++) { h[i] /= sum; }
    var n = samples.length, out = new Float32Array(n);
    for (i = 0; i < n; i++) {
      var acc = 0, lo = Math.max(0, i - half), hi = Math.min(n - 1, i + half);
      for (k = lo; k <= hi; k++) { acc += samples[k] * h[k - i + half]; }
      out[i] = acc;
    }
    return out;
  };

  /*
   * Change the sample rate.
   * Going DOWN: an anti-alias filter first removes anything above half the new rate
   * (set opts.antiAlias = false to hear what aliasing sounds like).
   * Going UP: the samples are joined up, then a reconstruction filter smooths the result.
   */
  VE.resample = function (samples, from, to, opts) {
    opts = opts || {};
    if (from === to) { return new Float32Array(samples); }
    var src = samples;
    if (to < from && opts.antiAlias !== false) { src = VE.lowpass(samples, to * 0.45, from, opts.taps || 95); }
    var n = Math.max(1, Math.floor(samples.length * to / from)), out = new Float32Array(n), step = from / to;
    for (var i = 0; i < n; i++) {
      var x = i * step, i0 = Math.floor(x), f = x - i0;
      var a = src[Math.min(i0, src.length - 1)], b = src[Math.min(i0 + 1, src.length - 1)];
      out[i] = opts.hold ? a : a + (b - a) * f;
    }
    if (to > from && opts.smooth !== false && !opts.hold) { out = VE.lowpass(out, from * 0.45, to, opts.taps || 63); }
    return out;
  };

  /* Round every sample to one of 2^bits evenly spaced levels (uniform, mid-rise). */
  VE.quantise = function (samples, bits) {
    var levels = Math.pow(2, bits), out = new Float32Array(samples.length);
    for (var i = 0; i < samples.length; i++) {
      var v = Math.max(-1, Math.min(0.999999, samples[i]));
      var q = Math.floor((v + 1) / 2 * levels);
      out[i] = (q + 0.5) / levels * 2 - 1;
    }
    return out;
  };

  /* Signal-to-noise ratio in dB between an original and a processed copy of the same length. */
  VE.snr = function (orig, proc) {
    var n = Math.min(orig.length, proc.length), sig = 0, noise = 0;
    for (var i = 0; i < n; i++) { var d = orig[i] - proc[i]; sig += orig[i] * orig[i]; noise += d * d; }
    if (noise === 0) { return Infinity; }
    if (sig === 0) { return -Infinity; }
    return 10 * Math.log10(sig / noise);
  };

  /* ------------------------------------------------------------------- G.711 */
  /* ITU-T G.711: squeezes a 13/14-bit sample into 8 bits, with finer steps for quiet sounds. */
  var MU_BIAS = 0x84, MU_CLIP = 32635;
  VE.muLawEncode = function (pcm16) {
    var sign = pcm16 < 0 ? 0x80 : 0;
    if (pcm16 < 0) { pcm16 = -pcm16; }
    if (pcm16 > MU_CLIP) { pcm16 = MU_CLIP; }
    pcm16 += MU_BIAS;
    var exponent = 7;
    for (var mask = 0x4000; (pcm16 & mask) === 0 && exponent > 0; mask >>= 1) { exponent--; }
    var mantissa = (pcm16 >> (exponent + 3)) & 0x0F;
    return (~(sign | (exponent << 4) | mantissa)) & 0xFF;
  };
  VE.muLawDecode = function (byte) {
    byte = (~byte) & 0xFF;
    var sign = byte & 0x80, exponent = (byte >> 4) & 0x07, mantissa = byte & 0x0F;
    var sample = (((mantissa << 3) + MU_BIAS) << exponent) - MU_BIAS;
    return sign ? -sample : sample;
  };
  VE.aLawEncode = function (pcm16) {
    var ix = pcm16 < 0 ? ((~pcm16) >> 4) : (pcm16 >> 4);
    if (ix > 15) {
      var iexp = 1;
      while (ix > 16 + 15) { ix >>= 1; iexp++; }
      ix -= 16;
      ix += iexp << 4;
    }
    if (pcm16 >= 0) { ix |= 0x80; }
    return (ix ^ 0x55) & 0xFF;
  };
  VE.aLawDecode = function (byte) {
    var ix = (byte ^ 0x55) & 0xFF, positive = (ix & 0x80) !== 0;
    ix &= 0x7F;
    var iexp = ix >> 4, mant = ix & 0x0F;
    if (iexp > 0) { mant += 16; }
    mant = (mant << 4) + 0x08;
    if (iexp > 1) { mant <<= (iexp - 1); }
    return positive ? mant : -mant;
  };
  /* Push float samples through an 8-bit G.711 codec and back. law is 'a' (Europe) or 'mu' (North America, Japan). */
  VE.compand = function (samples, law) {
    var enc = law === 'mu' ? VE.muLawEncode : VE.aLawEncode, dec = law === 'mu' ? VE.muLawDecode : VE.aLawDecode;
    var out = new Float32Array(samples.length);
    for (var i = 0; i < samples.length; i++) {
      var p = Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767)));
      out[i] = dec(enc(p)) / 32768;
    }
    return out;
  };

  /*
   * The whole analogue-to-digital chain in one call.
   *   opts.rate       new sample rate in Hz (default 8000)
   *   opts.bits       bits per sample, 1-16 (default 8)
   *   opts.law        'none' (uniform steps), 'a' or 'mu' (G.711, always 8 bits)
   *   opts.antiAlias  false to skip the anti-alias filter
   * Returns { samples, rate, bits, bitrate (bit/s), snr (dB, against the filtered input) }.
   */
  VE.digitise = function (samples, rate, opts) {
    opts = opts || {};
    var newRate = opts.rate || 8000, law = opts.law || 'none';
    var bits = (law === 'a' || law === 'mu') ? 8 : (opts.bits || 8);
    var sampled = VE.resample(samples, rate, newRate, { antiAlias: opts.antiAlias });
    var out = (law === 'a' || law === 'mu') ? VE.compand(sampled, law) : (bits >= 16 ? VE.quantise(sampled, 16) : VE.quantise(sampled, bits));
    return { samples: out, rate: newRate, bits: bits, law: law, bitrate: VE.bitrate(newRate, bits, 1), snr: VE.snr(sampled, out) };
  };

  /* -------------------------------------------------------------------- sums */
  VE.bitrate = function (rate, bits, channels) { return rate * bits * (channels || 1); };          /* bit/s */
  VE.storageBytes = function (bitsPerSecond, seconds) { return bitsPerSecond * seconds / 8; };
  /*
   * Bandwidth of one direction of a VoIP call once the packet headers are added.
   *   codecKbps      e.g. 64 for G.711
   *   ptimeMs        milliseconds of speech per packet (usually 20)
   *   overheadBytes  header bytes per packet: RTP 12 + UDP 8 + IPv4 20 = 40 (add 18 for Ethernet)
   */
  VE.packetBandwidth = function (o) {
    var ptime = o.ptimeMs || 20, overhead = o.overheadBytes === undefined ? 40 : o.overheadBytes;
    var payloadBytes = o.codecKbps * 1000 / 8 * ptime / 1000, pps = 1000 / ptime;
    return { payloadBytes: payloadBytes, packetBytes: payloadBytes + overhead, packetsPerSecond: pps,
      kbps: (payloadBytes + overhead) * 8 * pps / 1000, overheadPct: overhead / (payloadBytes + overhead) * 100 };
  };

  /* ----------------------------------------------------------------- packets */
  /*
   * Send audio across a simulated IP network and rebuild it at the far end.
   *   opts.ptimeMs   speech per packet (20)
   *   opts.delayMs   fixed one-way network delay (40)
   *   opts.jitterMs  average extra, random delay per packet (0). Each packet is held up
   *                  by a random amount with this mean (exponential), so some arrive out of order.
   *   opts.lossPct   packets that never arrive, 0-100 (0)
   *   opts.bufferMs  jitter buffer: how long the receiver waits before playing (40).
   *                  A packet that turns up after its play time is thrown away ("late").
   *   opts.plc       true = hide a gap by replaying the last packet, quieter each time; false = silence
   *   opts.seed      number, for a repeatable run
   * Returns { samples, rate, packets: [{ i, delay, status: 'ok' | 'lost' | 'late' }],
   *           stats: { sent, ok, lost, late, missingPct, mouthToEarMs } }.
   */
  VE.network = function (samples, rate, opts) {
    opts = opts || {};
    var ptime = opts.ptimeMs || 20, base = opts.delayMs === undefined ? 40 : opts.delayMs;
    var jitter = opts.jitterMs || 0, loss = (opts.lossPct || 0) / 100;
    var buffer = opts.bufferMs === undefined ? 40 : opts.bufferMs, plc = opts.plc !== false;
    var rand = VE.rng(opts.seed);
    var size = Math.max(1, Math.round(rate * ptime / 1000)), count = Math.ceil(samples.length / size);
    var out = new Float32Array(samples.length), packets = [], stats = { sent: count, ok: 0, lost: 0, late: 0 };
    var lastGood = -1, gapRun = 0, i, k;
    for (i = 0; i < count; i++) {
      var isLost = rand() < loss;
      var extra = jitter > 0 ? Math.min(-Math.log(1 - rand()) * jitter, jitter * 8) : 0;
      var status = isLost ? 'lost' : (extra > buffer ? 'late' : 'ok');
      stats[status]++;
      packets.push({ i: i, delay: isLost ? null : base + extra, status: status });
      var start = i * size, end = Math.min(start + size, samples.length);
      if (status === 'ok') {
        for (k = start; k < end; k++) { out[k] = samples[k]; }
        lastGood = i; gapRun = 0;
      } else if (plc && lastGood >= 0 && gapRun < 5) {
        gapRun++;
        var gain = Math.pow(0.6, gapRun), from = lastGood * size;
        for (k = start; k < end; k++) { out[k] = samples[from + (k - start)] * gain; }
      } else { gapRun++; }
    }
    stats.missingPct = count ? (stats.lost + stats.late) / count * 100 : 0;
    stats.mouthToEarMs = ptime + base + buffer;
    return { samples: out, rate: rate, packets: packets, stats: stats };
  };

  /*
   * Estimated call quality: a cut-down ITU-T G.107 E-model for a G.711 call. It keeps the
   * delay term (Idd) and the packet-loss term (Ie-eff) and ignores echo, noise and loudness.
   * R runs 0-100; MOS (mean opinion score) runs 1 (bad) to about 4.4 (excellent).
   * It is an estimate for teaching, not a measurement.
   */
  VE.mos = function (o) {
    var d = o.delayMs || 0, loss = o.lossPct || 0;
    var ie = o.ie === undefined ? 0 : o.ie, bpl = o.bpl === undefined ? (o.plc === false ? 4.3 : 25.1) : o.bpl;
    var id = 0;
    if (d > 100) {                                   /* G.107 delay impairment Idd (no echo) */
      var X = Math.log(d / 100) / Math.LN2;
      id = 25 * (Math.pow(1 + Math.pow(X, 6), 1 / 6) - 3 * Math.pow(1 + Math.pow(X / 3, 6), 1 / 6) + 2);
    }
    var ieEff = ie + (95 - ie) * loss / (loss + bpl);
    var r = Math.max(0, Math.min(100, 93.2 - id - ieEff));
    var mos = 1 + 0.035 * r + r * (r - 60) * (100 - r) * 7e-6;
    mos = Math.max(1, Math.min(4.5, mos));
    var verdict = mos >= 4.3 ? 'Excellente' : mos >= 4.0 ? 'Bonne' : mos >= 3.6 ? 'Moyenne' : mos >= 3.1 ? 'Médiocre' : mos >= 2.6 ? 'Mauvaise' : 'Inutilisable';
    return { r: r, mos: mos, verdict: verdict };
  };

  /* ----------------------------------------------------------------- traffic */
  /* Traffic in erlangs = calls per hour x average handling time (seconds) / 3600. */
  VE.erlangs = function (callsPerHour, ahtSeconds) { return callsPerHour * ahtSeconds / 3600; };
  /* Erlang B: chance a call is blocked when there are n lines and no queue. */
  VE.erlangB = function (A, n) {
    var b = 1;
    for (var k = 1; k <= n; k++) { b = A * b / (k + A * b); }
    return b;
  };
  /* Erlang B the other way round: fewest lines (trunks) that keep blocking at or below target (e.g. 0.01). */
  VE.linesFor = function (A, target) {
    var n = 0;
    while (VE.erlangB(A, n) > target && n < 100000) { n++; }
    return n;
  };
  /* Erlang C: chance a caller has to wait when there are n agents and an endless queue. */
  VE.erlangC = function (A, n) {
    if (n <= A) { return 1; }
    var b = VE.erlangB(A, n);
    return n * b / (n - A * (1 - b));
  };
  /* Fraction of calls answered within targetSec. */
  VE.serviceLevel = function (A, n, ahtSeconds, targetSec) {
    if (n <= A) { return 0; }
    return Math.max(0, 1 - VE.erlangC(A, n) * Math.exp(-(n - A) * targetSec / ahtSeconds));
  };
  /* Average speed of answer in seconds. */
  VE.asa = function (A, n, ahtSeconds) {
    if (n <= A) { return Infinity; }
    return VE.erlangC(A, n) * ahtSeconds / (n - A);
  };
  /*
   * Smallest number of agents that meets a service level.
   *   callsPerHour, aht (s), targetSL (0-1, e.g. 0.8), targetSec (e.g. 20)
   *   maxOcc     optional ceiling on occupancy, 0-1 (e.g. 0.85)
   *   shrinkage  optional fraction of paid time agents are not available (breaks, training, leave)
   * Returns { erlangs, agents (on the phones), rostered (after shrinkage), serviceLevel, asa, occupancy, pWait }.
   */
  VE.agentsFor = function (o) {
    var A = VE.erlangs(o.callsPerHour, o.aht), n = Math.max(1, Math.floor(A) + 1);
    var target = o.targetSL === undefined ? 0.8 : o.targetSL, t = o.targetSec === undefined ? 20 : o.targetSec;
    while (n < 100000 && (VE.serviceLevel(A, n, o.aht, t) < target || (o.maxOcc && A / n > o.maxOcc))) { n++; }
    var shrink = o.shrinkage || 0;
    return { erlangs: A, agents: n, rostered: Math.ceil(n / (1 - shrink)), serviceLevel: VE.serviceLevel(A, n, o.aht, t),
      asa: VE.asa(A, n, o.aht), occupancy: A / n, pWait: VE.erlangC(A, n) };
  };

  /* ---------------------------------------------------------------- dialling */
  /* Loop-disconnect (pulse) dialling: digit n sends n breaks in the loop current, and 0 sends ten. */
  VE.pulseCount = function (digit) {
    var d = String(digit);
    if (!/^[0-9]$/.test(d)) { return 0; }
    return d === '0' ? 10 : Number(d);
  };
  /*
   * Timing of a dialled number on the line. UK defaults: 10 pulses a second, each pulse
   * two-thirds break and one-third make, and a pause between digits.
   * Returns { segments: [[startSeconds, endSeconds, 'make' | 'break']], pulses, seconds }.
   */
  VE.pulseTrain = function (number, o) {
    o = o || {};
    var pps = o.pps || 10, ratio = o.breakRatio === undefined ? 2 / 3 : o.breakRatio, idp = o.idp === undefined ? 0.8 : o.idp;
    var period = 1 / pps, segs = [], t = 0, pulses = 0, digits = String(number).replace(/[^0-9]/g, '');
    function seg(len, kind) { segs.push([t, t + len, kind]); t += len; }
    for (var i = 0; i < digits.length; i++) {
      var n = VE.pulseCount(digits.charAt(i));
      for (var k = 0; k < n; k++) { seg(period * ratio, 'break'); seg(period * (1 - ratio), 'make'); pulses++; }
      if (i < digits.length - 1) { segs[segs.length - 1][1] += idp; t += idp; }
    }
    return { segments: segs, pulses: pulses, seconds: t };
  };

  /* ------------------------------------------------------------------- cells */
  /* Log-distance path loss in dB: how much weaker a signal is after d metres. n is 2 in free space, 3-4 in towns. */
  VE.pathLossDb = function (dMetres, n, refLossDb, refMetres) {
    var d0 = refMetres || 100, d = Math.max(dMetres, 1);
    return (refLossDb === undefined ? 80 : refLossDb) + 10 * (n || 3.5) * Math.log10(d / d0);
  };
  VE.rxDbm = function (txDbm, dMetres, n) { return txDbm - VE.pathLossDb(dMetres, n); };
  /* Which frequency group a hexagonal cell uses. q, r are axial hex coordinates; N is 1, 3, 4 or 7. */
  VE.reuseColour = function (q, r, N) {
    function mod(a, m) { return ((a % m) + m) % m; }
    if (N === 1) { return 0; }
    if (N === 3) { return mod(q + 2 * r, 3); }
    if (N === 4) { return mod(q, 2) + 2 * mod(r, 2); }
    if (N === 7) { return mod(q + 5 * r, 7); }
    throw new Error('La taille du motif doit être 1, 3, 4 ou 7');
  };
  /* Distance between two cells using the same frequencies, for cell radius R: D = R x sqrt(3N). */
  VE.reuseDistance = function (R, N) { return R * Math.sqrt(3 * N); };
  /* Signal-to-interference ratio at the cell edge from the six nearest co-channel cells (approximation). */
  VE.cochannelSirDb = function (N, n) { return 10 * Math.log10(Math.pow(Math.sqrt(3 * N), n || 4) / 6); };

  /* ------------------------------------------------------------------ extras */
  /*
   * A stand-in "voice" for devices with no microphone: sung vowels with hissy consonants.
   * It is built from a buzzing source (like vocal cords) shaped by three resonances
   * (formants), which is roughly how speech really works. Used only when no recording
   * and no sample clip is available.
   */
  VE.synthVoice = function (rate) {
    rate = rate || 16000;
    var rand = VE.rng(7);
    var segs = [
      { v: [730, 1090, 2440], t: 0.38, f0: 118 }, { s: 0.11 }, { v: [270, 2290, 3010], t: 0.34, f0: 132 }, { gap: 0.06 },
      { v: [570, 840, 2410], t: 0.36, f0: 124 }, { s: 0.10 }, { v: [300, 870, 2240], t: 0.40, f0: 108 }, { gap: 0.22 },
      { v: [530, 1840, 2480], t: 0.30, f0: 140 }, { s: 0.12 }, { v: [730, 1090, 2440], t: 0.32, f0: 128 }, { gap: 0.05 },
      { v: [270, 2290, 3010], t: 0.30, f0: 118 }, { v: [570, 840, 2410], t: 0.46, f0: 100 }, { gap: 0.15 }
    ];
    var total = 0, i;
    for (i = 0; i < segs.length; i++) { total += segs[i].t || segs[i].s || segs[i].gap; }
    var out = new Float32Array(Math.round(total * rate)), pos = 0, phase = 0, prevNoise = 0;
    for (i = 0; i < segs.length; i++) {
      var sg = segs[i], n = Math.round((sg.t || sg.s || sg.gap) * rate), k;
      if (sg.v) {
        var st = [];
        for (k = 0; k < 3; k++) {
          var bw = 70 + k * 40, rr = Math.exp(-Math.PI * bw / rate), th = TAU * sg.v[k] / rate;
          st.push({ a1: 2 * rr * Math.cos(th), a2: -rr * rr, y1: 0, y2: 0, g: (1 - rr) * (k === 0 ? 1 : 0.6) });
        }
        for (k = 0; k < n; k++) {
          var f0 = sg.f0 * (1 + 0.04 * Math.sin(TAU * 5 * k / rate) - 0.08 * k / n);
          phase += f0 / rate; if (phase >= 1) { phase -= 1; }
          var src = (phase < 0.4 ? 1 - phase / 0.2 : -1 + (phase - 0.4) / 0.3 * 0.2) + (rand() - 0.5) * 0.05;
          var y = 0;
          for (var m = 0; m < 3; m++) {
            var s = st[m], v = src * s.g + s.a1 * s.y1 + s.a2 * s.y2;
            s.y2 = s.y1; s.y1 = v; y += v;
          }
          var env = Math.min(1, k / (rate * 0.03), (n - k) / (rate * 0.05));
          out[pos + k] = y * env;
        }
      } else if (sg.s) {
        for (k = 0; k < n; k++) {
          var w = rand() * 2 - 1, hp = w - prevNoise; prevNoise = w;
          var e2 = Math.min(1, k / (rate * 0.015), (n - k) / (rate * 0.02));
          out[pos + k] = hp * 0.12 * e2;
        }
      }
      pos += n;
    }
    var peak = 0;
    for (i = 0; i < out.length; i++) { if (Math.abs(out[i]) > peak) { peak = Math.abs(out[i]); } }
    if (peak > 0) { for (i = 0; i < out.length; i++) { out[i] = out[i] / peak * 0.8; } }
    return { samples: out, rate: rate };
  };

  /* 16-bit mono WAV file as an ArrayBuffer (for a download link). */
  VE.wavEncode = function (samples, rate) {
    var buf = new ArrayBuffer(44 + samples.length * 2), v = new DataView(buf);
    function str(o, s) { for (var i = 0; i < s.length; i++) { v.setUint8(o + i, s.charCodeAt(i)); } }
    str(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    str(36, 'data'); v.setUint32(40, samples.length * 2, true);
    for (var i = 0; i < samples.length; i++) {
      var s = Math.max(-1, Math.min(1, samples[i]));
      v.setInt16(44 + i * 2, s < 0 ? s * 32768 : s * 32767, true);
    }
    return buf;
  };

  return VE;
});
