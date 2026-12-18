/* eks-i18n: el; source 902254fb2a75 (translated from /telephony/assets/voice-ui.js) */
/*!
 * voice-ui.js  –  Ellis Knowledge Studio, Telephony & Voice
 * Path: /telephony/assets/voice-ui.js      (load AFTER voice-engine.js)
 *
 * The browser half of the Telephony engine: everything a tool page needs that touches
 * the screen, the speakers or the microphone. It defines one global, TP.
 *
 *   PAGE      TP.$  TP.el  TP.track  TP.fmt  TP.shuffle  TP.tabs  TP.quiz  TP.bind
 *   SOUND     TP.play  TP.stop  TP.playTone  TP.playKey  TP.download
 *   VOICE     TP.record  TP.loadSample  TP.voiceSource
 *   DRAWING   TP.fitCanvas  TP.wave
 *   PARTS     TP.keypad
 *
 * MICROPHONES: many school devices block the microphone, so no tool may depend on it.
 * TP.voiceSource always offers "Use the sample voice". That loads
 * /telephony/assets/sample-voice.mp3 if the file exists, and otherwise falls back to a
 * synthesised stand-in from VoiceEngine.synthVoice(), so the tools work either way.
 *
 * No backticks, no libraries. See tools/telephony/HANDOVER.md for worked examples.
 */
(function (root) {
  'use strict';
  var VE = root.VoiceEngine;
  var TP = {};
  root.TP = TP;
  TP.SAMPLE_URL = '';   /* set to '/telephony/assets/sample-voice.mp3' once that file is uploaded (see HANDOVER.md) */

  /* -------------------------------------------------------------------- page */
  TP.$ = function (id) { return document.getElementById(id); };
  TP.el = function (tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text !== undefined && text !== null) { e.textContent = text; }
    return e;
  };
  /* GA4 event; silent while a ?demo recording is running. */
  TP.track = function (name, params) {
    if (root.EKDemo && root.EKDemo.active) { return; }
    if (typeof root.gtag === 'function') { root.gtag('event', name, params || {}); }
  };
  /* 1234.5 -> "1,234.5"; trims to dp decimal places and drops trailing zeros. */
  TP.fmt = function (n, dp) {
    if (!isFinite(n)) { return n > 0 ? '∞' : '–'; }
    var s = Number(n).toFixed(dp === undefined ? 0 : dp);
    if (s.indexOf('.') >= 0) { s = s.replace(/0+$/, '').replace(/\.$/, ''); }
    var parts = s.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  };
  TP.shuffle = function (a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };

  /*
   * Tabs. Markup:  <button class="tp-tab" data-panel="p-lab">Lab</button> ...
   *                <section class="tp-panel" id="p-lab"> ... </section>
   * TP.tabs({ tool: 'voip-sip', onShow: function (panelId) {} }) returns show(panelId).
   * onShow runs each time a tab is opened by the user (not for the first tab on page load), so use it to redraw canvases.
   */
  TP.tabs = function (opts) {
    opts = opts || {};
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.tp-tab'));
    function show(id, quiet) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-panel') === id;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        var p = TP.$(t.getAttribute('data-panel'));
        if (p) { p.hidden = !on; }
      });
      if (quiet) { return; }                       /* first paint: the page draws itself once its own script has finished */
      TP.stop();
      if (opts.onShow) { opts.onShow(id); }
      TP.track('tool_tab', { tool: opts.tool || '', tab: id });
    }
    tabs.forEach(function (t) {
      t.setAttribute('role', 'tab');
      t.addEventListener('click', function () { show(t.getAttribute('data-panel')); });
    });
    if (tabs.length) { show(tabs[0].getAttribute('data-panel'), true); }
    return show;
  };

  /*
   * Quiz. bank is a list of [question, [correctAnswer, wrong, wrong, wrong], explanation].
   * TP.quiz(mountElement, { bank: BANK, n: 10, tool: 'voip-sip' })
   */
  TP.quiz = function (mount, opts) {
    var bank = opts.bank, QN = Math.min(opts.n || 10, bank.length), quiz, qi, right;
    mount.innerHTML = '';
    var progress = TP.el('p', 'tp-progress'), box = TP.el('div'), qText = TP.el('p', 'tp-q'), optsBox = TP.el('div', 'tp-opts');
    var fb = TP.el('p', 'tp-status'), next = TP.el('button', 'tp-btn'), done = TP.el('div'), score = TP.el('p', 'tp-score'), again = TP.el('button', 'tp-btn', 'Ξαναπροσπάθησε');
    fb.setAttribute('aria-live', 'polite'); next.type = 'button'; again.type = 'button'; next.hidden = true; done.hidden = true;
    box.appendChild(qText); box.appendChild(optsBox); box.appendChild(fb); box.appendChild(next);
    done.appendChild(score); done.appendChild(again);
    mount.appendChild(progress); mount.appendChild(box); mount.appendChild(done);
    function showQ() {
      var q = quiz[qi];
      progress.textContent = 'Ερώτηση ' + (qi + 1) + ' από ' + QN; qText.textContent = q[0];
      fb.textContent = ''; fb.className = 'tp-status'; next.hidden = true; optsBox.innerHTML = '';
      var btns = TP.shuffle(q[1]).map(function (o) {
        var b = TP.el('button', 'tp-opt', o); b.type = 'button';
        b.addEventListener('click', function () {
          var ok = o === q[1][0];
          if (ok) { right++; }
          btns.forEach(function (x) { x.disabled = true; if (x.textContent === q[1][0]) { x.classList.add('right'); } });
          if (!ok) { b.classList.add('wrong'); }
          fb.textContent = (ok ? '✓ Σωστά. ' : '✗ Όχι ακριβώς. ') + q[2]; fb.className = 'tp-status ' + (ok ? 'tp-ok' : 'tp-no');
          next.textContent = qi === QN - 1 ? 'Δες τη βαθμολογία μου →' : 'Επόμενη ερώτηση →'; next.hidden = false; next.focus();
        });
        optsBox.appendChild(b); return b;
      });
    }
    function start() { quiz = TP.shuffle(bank).slice(0, QN); qi = 0; right = 0; done.hidden = true; box.hidden = false; showQ(); }
    next.addEventListener('click', function () {
      qi++;
      if (qi < QN) { showQ(); return; }
      box.hidden = true; done.hidden = false; progress.textContent = '';
      score.textContent = 'Πέτυχες ' + right + ' στα ' + QN + '. ' + (right === QN ? 'Άριστα!' : right >= QN * 0.7 ? 'Μπράβο!' : 'Ξαναπέρασε από τις άλλες καρτέλες και μετά ξαναπροσπάθησε.');
      TP.track('quiz_complete', { tool: opts.tool || '', score: right, total: QN });
    });
    again.addEventListener('click', start);
    start();
    return { restart: start, current: function () { return quiz[qi]; }, bank: bank };
  };

  /*
   * Wire a slider or select to its <output> and a callback.
   * TP.bind('jit', function (value) { ... }, function (v) { return v + ' ms'; })
   * The <output> must have the id  <inputId>Out.
   */
  TP.bind = function (id, onChange, label) {
    var input = TP.$(id), out = TP.$(id + 'Out');
    function val() { return input.type === 'checkbox' ? input.checked : (input.tagName === 'SELECT' && isNaN(Number(input.value)) ? input.value : Number(input.value)); }
    function fire(e) { if (out) { out.textContent = label ? label(val()) : String(val()); } if (onChange) { onChange(val(), e); } }
    input.addEventListener('input', fire); input.addEventListener('change', fire);
    if (out) { out.textContent = label ? label(val()) : String(val()); }
    return val;
  };

  /* ------------------------------------------------------------------- sound */
  var ctx = null, current = null;
  TP.ctx = function () {
    if (!ctx) { var AC = root.AudioContext || root.webkitAudioContext; if (!AC) { return null; } ctx = new AC(); }
    if (ctx.state === 'suspended' && ctx.resume) { ctx.resume(); }
    return ctx;
  };
  TP.stop = function () {
    if (current) { try { current.src.onended = null; current.src.stop(); } catch (e) {} var c = current; current = null; if (c.onEnd) { c.onEnd(false); } }
  };
  /*
   * Play samples (Float32Array, -1..1) recorded at any sample rate.
   * opts: { gain: 0-1, onEnd: function (finished) {}, mix: true to play over the current sound }
   * Returns false if the device has no audio output.
   */
  TP.play = function (samples, rate, opts) {
    opts = opts || {};
    var ac = TP.ctx();
    if (!ac || !samples || !samples.length) { if (opts.onEnd) { opts.onEnd(false); } return false; }
    if (!opts.mix) { TP.stop(); }
    var buf;
    try { buf = ac.createBuffer(1, samples.length, rate); buf.getChannelData(0).set(samples); }
    catch (e) { var up = VE.resample(samples, rate, ac.sampleRate); buf = ac.createBuffer(1, up.length, ac.sampleRate); buf.getChannelData(0).set(up); }
    var src = ac.createBufferSource(), gain = ac.createGain();
    gain.gain.value = opts.gain === undefined ? 0.9 : opts.gain;
    src.buffer = buf; src.connect(gain); gain.connect(ac.destination);
    var me = { src: src, onEnd: opts.onEnd };
    src.onended = function () { if (current === me) { current = null; } if (opts.onEnd) { opts.onEnd(true); } };
    if (!opts.mix) { current = me; }
    src.start();
    return true;
  };
  TP.playTone = function (freqs, seconds, opts) { return TP.play(VE.tone(freqs, seconds || 0.25, 8000, 0.6), 8000, opts); };
  TP.playKey = function (key, seconds) { return TP.play(VE.dtmf(key, seconds || 0.18, 8000), 8000, { mix: true, gain: 0.5 }); };
  TP.download = function (samples, rate, filename) {
    var a = TP.el('a'); a.href = URL.createObjectURL(new Blob([VE.wavEncode(samples, rate)], { type: 'audio/wav' }));
    a.download = filename || 'voice.wav'; document.body.appendChild(a); a.click(); a.remove();
  };

  /* ------------------------------------------------------------------- voice */
  /* Tidy a clip: one channel, capped length, peak at 0.9 so every clip is equally loud. */
  function prep(samples, rate, maxSeconds) {
    var n = Math.min(samples.length, Math.round((maxSeconds || 8) * rate)), out = new Float32Array(n), peak = 0, i;
    for (i = 0; i < n; i++) { out[i] = samples[i]; if (Math.abs(out[i]) > peak) { peak = Math.abs(out[i]); } }
    if (peak > 0.001) { for (i = 0; i < n; i++) { out[i] = out[i] / peak * 0.9; } }
    return { samples: out, rate: rate };
  }
  function decode(arrayBuffer) {
    var ac = TP.ctx();
    return new Promise(function (resolve, reject) {
      if (!ac) { reject(new Error('no audio')); return; }
      var p = ac.decodeAudioData(arrayBuffer, function (b) { resolve(b); }, function (e) { reject(e || new Error('decode failed')); });
      if (p && p.catch) { p.catch(function () {}); }
    });
  }
  /* Record from the microphone. Resolves with { samples, rate, kind: 'mic' }. onTick(secondsLeft) is optional. */
  TP.record = function (seconds, onTick) {
    seconds = seconds || 5;
    return new Promise(function (resolve, reject) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !root.MediaRecorder) { reject(new Error('unsupported')); return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        var rec, chunks = [], left = seconds;
        try { rec = new root.MediaRecorder(stream); } catch (e) { stream.getTracks().forEach(function (t) { t.stop(); }); reject(e); return; }
        rec.ondataavailable = function (e) { if (e.data && e.data.size) { chunks.push(e.data); } };
        rec.onstop = function () {
          clearInterval(timer);
          stream.getTracks().forEach(function (t) { t.stop(); });
          new Blob(chunks, { type: rec.mimeType || 'audio/webm' }).arrayBuffer().then(decode).then(function (b) {
            var c = prep(b.getChannelData(0), b.sampleRate, seconds + 1); c.kind = 'mic'; resolve(c);
          }).catch(reject);
        };
        if (onTick) { onTick(left); }
        var timer = setInterval(function () { left--; if (onTick && left > 0) { onTick(left); } }, 1000);
        rec.start();
        setTimeout(function () { if (rec.state !== 'inactive') { rec.stop(); } }, seconds * 1000);
      }).catch(reject);
    });
  };
  /* The sample voice: the recorded clip if it has been uploaded, otherwise the synthesised stand-in. */
  var sampleCache = null;
  TP.loadSample = function () {
    if (sampleCache) { return Promise.resolve(sampleCache); }
    function synth() { var v = VE.synthVoice(16000); v.kind = 'synth'; sampleCache = v; return v; }
    if (!root.fetch || !TP.SAMPLE_URL) { return Promise.resolve(synth()); }
    return fetch(TP.SAMPLE_URL).then(function (r) { if (!r.ok) { throw new Error('none'); } return r.arrayBuffer(); })
      .then(decode).then(function (b) { var c = prep(b.getChannelData(0), b.sampleRate, 8); c.kind = 'sample'; sampleCache = c; return c; })
      .catch(synth);
  };
  /*
   * The "get a voice" widget used by every tool that needs speech.
   * TP.voiceSource(mount, { seconds: 5, onClip: function (clip) {} })
   * clip is { samples, rate, kind: 'mic' | 'sample' | 'synth' }.
   */
  TP.voiceSource = function (mount, opts) {
    opts = opts || {};
    var secs = opts.seconds || 5;
    mount.classList.add('tp-source');
    var rec = TP.el('button', 'tp-btn tp-rec', '● Ηχογράφησε ' + secs + ' δευτερόλεπτα'), sample = TP.el('button', 'tp-btn ghost', 'Χρησιμοποίησε τη δειγματική φωνή');
    var status = TP.el('p', 'tp-src-status', 'Ηχογράφησε τη φωνή σου ή χρησιμοποίησε τη δειγματική φωνή αν η συσκευή σου δεν έχει μικρόφωνο.');
    rec.type = 'button'; sample.type = 'button'; status.setAttribute('aria-live', 'polite');
    mount.appendChild(rec); mount.appendChild(sample); mount.appendChild(status);
    function got(clip) {
      rec.disabled = false; sample.disabled = false; rec.classList.remove('is-live'); rec.textContent = '● Ηχογράφησε ξανά';
      status.textContent = clip.kind === 'mic' ? 'Ηχογραφήθηκαν ' + TP.fmt(clip.samples.length / clip.rate, 1) + ' δευτερόλεπτα στα ' + TP.fmt(clip.rate) + ' Hz.'
        : clip.kind === 'sample' ? 'Η δειγματική φωνή φορτώθηκε.' : 'Η δειγματική φωνή φορτώθηκε (μια φωνή φτιαγμένη από υπολογιστή: φωνήεντα και συριστικοί ήχοι).';
      TP.track('voice_source', { tool: opts.tool || '', kind: clip.kind });
      if (opts.onClip) { opts.onClip(clip); }
    }
    function useSample(note) {
      rec.disabled = true; sample.disabled = true; status.textContent = (note || '') + 'Φόρτωση της δειγματικής φωνής…';
      TP.loadSample().then(function (c) { got(c); if (note) { status.textContent = note + status.textContent; } });
    }
    rec.addEventListener('click', function () {
      TP.stop(); TP.ctx();
      rec.disabled = true; sample.disabled = true; rec.classList.add('is-live'); status.textContent = 'Αναμονή για το μικρόφωνο…';
      TP.record(secs, function (left) { status.textContent = 'Ηχογράφηση… μίλα τώρα. ' + left + ' δ. ακόμη.'; rec.textContent = '● ' + left; })
        .then(got).catch(function () { rec.classList.remove('is-live'); rec.textContent = '● Ηχογράφησε ' + secs + ' δευτερόλεπτα'; useSample('Δεν υπάρχει διαθέσιμο μικρόφωνο εδώ. '); });
    });
    sample.addEventListener('click', function () { TP.stop(); TP.ctx(); useSample(''); });
    return { useSample: function () { useSample(''); } };
  };

  /* ----------------------------------------------------------------- drawing */
  /* Size a canvas for sharp lines on any screen. Returns { g (2d context), w, h } in CSS pixels. */
  TP.fitCanvas = function (canvas) {
    var dpr = root.devicePixelRatio || 1, w = canvas.clientWidth || 600, h = canvas.clientHeight || 120;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    var g = canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { g: g, w: w, h: h };
  };
  /*
   * Draw a waveform.
   * opts: { color, start, end (sample indexes), clear (default true), dots (draw each sample as a dot + stem),
   *         steps (draw as a staircase), gain, width }
   */
  TP.wave = function (canvas, samples, opts) {
    opts = opts || {};
    var c = TP.fitCanvas(canvas), g = c.g, w = c.w, h = c.h, mid = h / 2, amp = (h / 2 - 6) * (opts.gain || 1);
    if (opts.clear !== false) {
      g.clearRect(0, 0, w, h);
      g.strokeStyle = '#26356b'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, mid); g.lineTo(w, mid); g.stroke();
    }
    if (!samples || !samples.length) { return; }
    var s0 = Math.max(0, opts.start || 0), s1 = Math.min(samples.length, opts.end || samples.length), n = s1 - s0, x, i;
    if (n <= 0) { return; }
    g.strokeStyle = opts.color || '#F4B942'; g.fillStyle = opts.color || '#F4B942'; g.lineWidth = opts.width || 1.5;
    if (n > w * 2) {
      g.beginPath();
      for (x = 0; x < w; x++) {
        var a = s0 + Math.floor(x * n / w), b = s0 + Math.floor((x + 1) * n / w), lo = 1, hi = -1;
        for (i = a; i < b; i++) { if (samples[i] < lo) { lo = samples[i]; } if (samples[i] > hi) { hi = samples[i]; } }
        g.moveTo(x + 0.5, mid - hi * amp); g.lineTo(x + 0.5, mid - lo * amp + 1);
      }
      g.stroke(); return;
    }
    var dx = w / Math.max(1, n - 1);
    if (opts.dots) {
      for (i = 0; i < n; i++) {
        x = i * dx; var y = mid - samples[s0 + i] * amp;
        g.globalAlpha = 0.45; g.beginPath(); g.moveTo(x, mid); g.lineTo(x, y); g.stroke(); g.globalAlpha = 1;
        g.beginPath(); g.arc(x, y, Math.min(4, Math.max(1.5, dx / 3)), 0, Math.PI * 2); g.fill();
      }
      return;
    }
    g.beginPath();
    for (i = 0; i < n; i++) {
      x = i * dx; var yy = mid - samples[s0 + i] * amp;
      if (i === 0) { g.moveTo(x, yy); } else if (opts.steps) { g.lineTo(x, mid - samples[s0 + i - 1] * amp); g.lineTo(x, yy); } else { g.lineTo(x, yy); }
    }
    g.stroke();
  };

  /* ------------------------------------------------------------------- parts */
  /*
   * A telephone keypad that plays real DTMF tones.
   * TP.keypad(mount, { onKey: function (key) {}, wide: true to add the A-D column, sound: false to mute })
   */
  var LETTERS = { '2': 'ABC', '3': 'DEF', '4': 'GHI', '5': 'JKL', '6': 'MNO', '7': 'PQRS', '8': 'TUV', '9': 'WXYZ' };
  TP.keypad = function (mount, opts) {
    opts = opts || {};
    mount.classList.add('tp-keypad');
    if (opts.wide) { mount.classList.add('wide'); }
    var keys = {}, enabled = true;
    VE.DTMF.keys.forEach(function (rowKeys) {
      rowKeys.split('').forEach(function (k, col) {
        if (col === 3 && !opts.wide) { return; }
        var b = TP.el('button', 'tp-key'); b.type = 'button'; b.setAttribute('aria-label', 'Key ' + (k === '*' ? 'star' : k === '#' ? 'hash' : k));
        b.appendChild(document.createTextNode(k));
        if (LETTERS[k]) { b.appendChild(TP.el('small', '', LETTERS[k])); }
        b.addEventListener('click', function () {
          if (!enabled) { return; }
          if (opts.sound !== false) { TP.playKey(k); }
          b.classList.add('is-down'); setTimeout(function () { b.classList.remove('is-down'); }, 160);
          if (opts.onKey) { opts.onKey(k); }
        });
        keys[k] = b; mount.appendChild(b);
      });
    });
    return { keys: keys, press: function (k) { if (keys[k]) { keys[k].click(); } }, enable: function (on) { enabled = on; Object.keys(keys).forEach(function (k) { keys[k].disabled = !on; }); } };
  };
})(window);
