# Telephony & Voice: status and how to add a tool

Subject: **Telephony & Voice**, at `/telephony/`. Tagline: "From Bell to the trading floor".
Audience: ages 16+ (A-level, BTEC Level 3, T Level, college, workplace training). UK audience: British spelling, UK examples (BT, Ofcom, FCA, 999).
Everything under `tools/` is kept out of the live site by the deploy workflow.

## Live (built with the shared engine)

| # | Tool | Folder | Notes |
|---|------|--------|-------|
| 1 | Bell to Smartphone | `telephony/bell-to-smartphone/` | era-filtered timeline (20 milestones), who-did-what match, ordering game |
| 2 | How a Telephone Works | `telephony/how-a-telephone-works/` | signal path, hook switch + ringing simulator, UK call progress tones |
| 3 | The Exchange | `telephony/the-exchange/` | cord switchboard game, Strowger selector sim, E1 time slots, Erlang B lines |
| 4 | Signalling: Pulse, DTMF and SS7 | `telephony/signalling/` | rotary dial + loop current, DTMF keypad/grid + mystery tone, SS7 ladder |
| 5 | Digitising Voice | `telephony/digitising-voice/` | sampling, aliasing, quantising, A-law, voice lab, bit rate practice |
| 6 | Mobile Networks | `telephony/mobile-networks/` | cells + handover sim, frequency reuse, 1G to 5G |
| 7 | VoIP & SIP | `telephony/voip-sip/` | circuits vs packets, network lab, SIP ladder, bandwidth |
| 8 | Call Recording & Compliance | `telephony/call-recording/` | trunk/extension/SIPREC paths, call log with PC and phone playback, storage, UK rules with sources, pause-and-resume challenge |
| 9 | Call Centres | `telephony/call-centres/` | IVR builder, live queue, Erlang C |
| 10 | Trader Voice Systems | `telephony/trader-voice/` | dealer board sim, line types, recording rules |

## Next

All ten tools are live. Next steps are the printable packs, promo reels and the Telephony bundle.

## Shared files (`telephony/assets/`)

| File | Global | What it is |
|------|--------|-----------|
| `voice-engine.js` | `VoiceEngine` | All the maths. No DOM. Tones, DTMF, resampling, quantising, G.711, packet network, MOS, Erlang, cell radio. Runs in Node for tests. |
| `voice-ui.js` | `TP` | Browser helpers: tabs, quiz, sliders, audio playback, microphone recording, sample voice, waveform drawing, DTMF keypad. |
| `diagram.js` | `TPDiagram` | Three diagrams: `signalPath` (row of stages), `ladder` (message sequence chart), `network` (nodes, links, moving packets). |
| `telephony.css` | | Hub extras and all tool chrome (`tp-*`), plus diagram styles (`tpd-*`). |

Each file starts with a comment listing everything in it. Read those first.
The hands-free demo for promo reels is the existing `/electricity/assets/demo.js` (add `?demo` to a tool URL).

## How to add a tool

1. Copy `telephony/trader-voice/index.html` (the simplest live page) to the new folder as `index.html`.
2. Change the `<head>`: title, description, canonical, og tags, JSON-LD. Keep the Cloudflare beacon and the GA4 tag exactly as they are.
3. Replace the tabs, panels and the page script. Keep this skeleton:

   ```html
   <div class="wrap tp">
     ...crumbs, h1, lead, .tp-level badges...
     <div class="tp-tabs" role="tablist">
       <button class="tp-tab" data-panel="p-one" type="button">1. First tab</button>
       <button class="tp-tab" data-panel="p-quiz" type="button">Quiz</button>
     </div>
     <section class="tp-panel" id="p-one"> ... </section>
     <section class="tp-panel" id="p-quiz"><h2>Quiz</h2><div id="quiz"></div></section>
   </div>
   <script src="/telephony/assets/voice-engine.js"></script>
   <script src="/telephony/assets/voice-ui.js"></script>
   <script src="/telephony/assets/diagram.js"></script>
   <script> (function () { var showTab = TP.tabs({ tool: 'folder-name' }); TP.quiz(TP.$('quiz'), { bank: BANK, n: 10, tool: 'folder-name' }); })(); </script>
   ```

4. On the hub (`telephony/index.html`) switch the card from "Coming soon" to live. The three edits are described in a comment above the cards. Add the tool's `"url"` to the JSON-LD.
5. On the homepage (`index.html`) add 1 to "N free tools to explore" on the Telephony card.
6. Run `python3 tools/site_nav.py` (adds the site nav bar to the new page).
7. Run `node --test tools/telephony/tests/*.test.js`. Every test must pass. `pages.test.js` picks the new folder up by itself and checks the GA4 tag, canonical link, nav bar, backticks, British spelling, hub card and homepage count.
8. Open the page in a browser. Click every tab. Check the console is clean and nothing scrolls sideways at phone width.
9. Update the tables at the top of this file, commit, and open a pull request for James to merge.

`tools/add-tool.py` does not work for this subject (its hub uses `<article class="card">`, like Electricity), so do steps 4 to 6 by hand.

## Rules

- No backticks (template literals) in any page or script. No libraries. No images.
- British spelling in everything a visitor reads.
- Every tool ends with a Quiz tab built by `TP.quiz`, with a bank of at least 12 questions: `[question, [correct, wrong, wrong, wrong], explanation]`.
- Put sums in `voice-engine.js` with a test, not in the page. If a tool needs new maths, add the function and a test to `tools/telephony/tests/engine.test.js` in the same pull request.
- **Never depend on the microphone.** Use `TP.voiceSource`, which always offers the sample voice. Recordings stay in the browser; never upload audio.
- Sound only ever starts from a click (browsers block it otherwise). `TP.play` handles this.
- `TP.tabs` stops any sound when the tab changes. `onShow(panelId)` is for redrawing canvases, which cannot measure themselves while hidden.
- Analytics: call `TP.track('event_name', { tool: 'folder-name', ... })`. It stays silent during `?demo` recordings.
- Facts with dates, laws or numbers need a source. Put uncertain ones in the pull request description for James to check; do not guess.
- Each page exposes a `window.__xx` object of test hooks. Keep doing that: it is how the pages are checked headless.

## Engine quick reference

```js
// tones
VoiceEngine.tone([350, 450], 1, 8000)            // Float32Array, 1 s of UK dial tone
VoiceEngine.ukTone('ringing', 3)                 // dial | ringing | engaged | unobtainable, correct UK cadence
VoiceEngine.dtmf('5', 0.2)                       // 770 Hz + 1336 Hz
VoiceEngine.dtmfFreqs('5')                       // [770, 1336]
VoiceEngine.detectDtmf(samples, 8000)            // '5' or null

// digitising
VoiceEngine.digitise(samples, rate, { rate: 8000, bits: 8, law: 'a' })   // { samples, rate, bits, bitrate, snr }
VoiceEngine.resample(samples, 48000, 8000, { antiAlias: false })

// packets
VoiceEngine.network(samples, rate, { delayMs: 40, jitterMs: 15, lossPct: 1, bufferMs: 40, plc: true, seed: 1 })
VoiceEngine.mos({ delayMs: 120, lossPct: 1 })    // { r, mos, verdict }

// traffic
VoiceEngine.agentsFor({ callsPerHour: 120, aht: 240, targetSL: 0.8, targetSec: 20, shrinkage: 0.3 })
VoiceEngine.erlangB(10, 12)                      // blocking probability with 12 lines (use for trunks)
VoiceEngine.linesFor(10, 0.01)                   // 18: fewest lines for 1% blocking

// dialling
VoiceEngine.pulseCount('0')                      // 10
VoiceEngine.pulseTrain('999')                    // { segments: [[t0, t1, 'break'|'make']], pulses: 27, seconds: 4.3 }

// page
TP.play(samples, rate)        TP.playTone([400, 450], 0.4)        TP.playKey('5')
TP.voiceSource(TP.$('src'), { seconds: 5, tool: 'x', onClip: function (clip) {} })
TP.wave(canvas, samples, { color: '#F4B942', start: 0, end: 400, steps: true })
TP.keypad(TP.$('pad'), { onKey: function (k) {}, wide: true })
TPDiagram.signalPath(mount, { stages: [{ icon: '🎙️', label: 'Microphone', sub: 'short note', text: 'Explanation.' }] })
TPDiagram.ladder(mount, { parties: ['A', 'B'], messages: [{ from: 0, to: 1, label: 'IAM', kind: '', text: '...' }] })
TPDiagram.network(mount, { nodes: [{ id: 'a', x: 50, y: 100, label: 'A' }], links: [['a', 'b']] }).send(['a', 'b'], { ms: 1200 })
```

## The sample voice

`TP.voiceSource` offers "Use the sample voice" for devices with no microphone. Until a recording is added it uses `VoiceEngine.synthVoice()`, a computer-made stand-in (vowels and hisses). It demonstrates the effects but real speech is better.

To add a real clip:

1. Generate about 6 seconds of clear speech with the classroom voiceover voice (ElevenLabs, Eddie Stirling). Suggested script, the first words spoken on a telephone: "Mr Watson, come here. I want to see you. The quick brown fox jumps over the lazy dog, sixty-six silly sheep." (The second sentence has plenty of s, sh and f sounds, which is what low sample rates destroy.)
2. Save it as `telephony/assets/sample-voice.mp3` (mono, 44.1 or 48 kHz).
3. In `voice-ui.js` set `TP.SAMPLE_URL = '/telephony/assets/sample-voice.mp3';`.

## Printable packs

One A4 pack per tool (£4 Tes / $4 TPT), then a Telephony bundle. When a pack is listed, put its URL on the tool's hub card: replace `href="#"` on the `tp-pack` link and delete the word `hidden`.

## Promo reels

Each live tool defines a `?demo` click-through of roughly 55 seconds at the bottom of its page (`EKDemo.define([...])`). Audio and speech are muted in demo mode where they would clash with a voiceover.

## Things for James to check

- **Trader Voice**: the line names, key behaviour and task wording on the dealer board. You know this equipment; change anything that does not ring true.
- **Trader Voice, tab 4**: the outline of MiFID II and FCA SYSC 10A (five years, up to seven on request; client copies; no alteration; reasonable steps on personal devices). Checked against the FCA Handbook on 4 December 2026.
- **VoIP & SIP**: says the UK PSTN switch-off is set for 31 January 2027. Update the wording after that date.
- **Mobile Networks**: says all UK operators have switched 3G off and that 2G goes by 2033 at the latest (Ofcom, checked 4 December 2026).
- **VoIP & SIP**: the MOS figure is a cut-down E-model (delay and loss only). The page calls it an estimate.
- **Bell to Smartphone**: every date on the timeline (checked 8 December 2026 against BT Archives, the IET, Grace's Guide, EE and other sources; see the pull request for the list). Update the 2027 PSTN entry after the switch-off.
- **How a Telephone Works**: typical UK line values (about 50 V idle, 25–40 mA loop current, about 75 V AC 25 Hz ringing). These are rounded, typical figures; BT SIN 351 has the exact limits.
- **Call Recording, tab 2**: every legal statement links to its source (SI 2018/356 regs 3 and 4, ICO guidance, PCI SSC FAQ 1210 and the 2018 telephone guidance), checked 8 December 2026. The 999 sentence under Sector rules has no link. Re-check if the ICO updates its right of access guidance.
- **Signalling**: UK pulse timing (10 pulses a second, 2:1 break to make) and the 2280 Hz example for UK in-band trunk signalling.

## Specs for the remaining tools

All ten are built (8 December 2026). The specs are kept below for reference.

### 1. Bell to Smartphone (`bell-to-smartphone`)
Tabs: Timeline · Who did what · Then and now · Quiz.
- Timeline: a scrollable list of dated cards, 1876 to today, filterable by era (Invention, Exchanges, Going digital, Going mobile, Going IP). Each card: year, what happened, why it mattered.
- Suggested entries (verify every date before publishing): Bell's patent and first call (1876), first exchanges (1878; London 1879), Strowger's automatic switch (patent 1891), transatlantic telephone service by radio (1927), the 999 service (1937), Reeves and PCM (1937), TAT-1 transatlantic cable (1956), subscriber trunk dialling in the UK (1958), Touch-Tone/DTMF (1963), first handheld mobile call (1973), UK cellular launch (1985), GSM (1991), first SMS (1992), VoIP software (1995), 3G (UK 2003), smartphones (2007), 4G (UK 2012), 5G (UK 2019), UK PSTN switch-off (2027).
- Who did what: match the person to the achievement (Bell, Gray, Meucci, Strowger, Erlang, Reeves, Cooper). Mention that credit for the telephone is disputed.
- Then and now: put inventions in order (click-to-order game like the SIP one in `voip-sip`).

### 2. How a Telephone Works (`how-a-telephone-works`)
Tabs: Inside the phone · The local loop · Hear the tones · Quiz.
- `TPDiagram.signalPath`: voice → transmitter (carbon microphone) → hybrid → local loop → exchange → receiver.
- Hook switch simulator: on-hook (about 50 V DC on the line, no current) / off-hook (loop current flows, exchange sends dial tone). Play `VoiceEngine.ukTone('dial')`.
- Ringing: the exchange sends about 75 V AC at 25 Hz in the UK cadence. Draw it on a canvas with `TP.wave`.
- Hear the tones: four buttons using `VoiceEngine.ukTone` (dial, ringing, engaged, unobtainable) with the frequencies and cadences shown.
- Sidetone, and why the phone still worked in a power cut (powered from the exchange battery). Note that digital voice lines lose this.

### 3. The Exchange (`the-exchange`)
Tabs: The operator · Strowger · Digital switching · Quiz.
- Operator game: a cord switchboard. A lamp lights for a caller; the visitor clicks the caller's jack then the wanted line's jack to connect them. Score calls per minute; speed up arrivals until they are overwhelmed (the reason automation was needed).
- Strowger: enter a 3-digit number; animate each selector stepping up and round, one digit at a time. Count the pulses.
- Digital: `TPDiagram.network` with exchanges as nodes; reserve a circuit end to end (see `circuit()` in `voip-sip` for the pattern). Explain time-division multiplexing and the 64 kbit/s channel (link to Digitising Voice).
- Could add an Erlang B box: lines needed for a given traffic and blocking target (`VoiceEngine.erlangB`).

### 4. Signalling: Pulse, DTMF and SS7 (`signalling`)
Tabs: Pulse dialling · DTMF · Between exchanges · Quiz.
- Pulse: a rotary dial. Digit n sends n breaks in the loop (0 sends ten) at 10 pulses a second. Draw the loop current as a square wave and click it out with short tones.
- DTMF: `TP.keypad(mount, { wide: true })` plus the 4 × 4 frequency grid lighting the row and column for each key; show the two sine waves and their sum with `TP.wave`. "Mystery tone" game: play `VoiceEngine.dtmf(key)` and ask which key (check with `VoiceEngine.detectDtmf`).
- Between exchanges: in-band versus common-channel signalling. `TPDiagram.ladder` with parties Caller, Exchange A, Exchange B, Called party and messages IAM, ACM, ANM, REL, RLC. Mention blue boxes and 2600 Hz as the reason signalling moved out of band.

### 8. Call Recording & Compliance (`call-recording`)
Tabs: How recorders work · The rules · Pause and resume · Quiz.
- How: `TPDiagram.signalPath` for trunk-side, extension-side and SIP (SIPREC) recording; storage sum (reuse `calcStore()` from `trader-voice`).
- The rules, UK: lawful business practice, telling callers, UK GDPR and data subject access, retention limits. **Every legal statement must be checked against ICO and FCA sources and listed in the pull request for James to review before merging.** Add "this is an outline, not legal advice".
- Pause and resume: a simulated agent call where the visitor must pause the recording before the customer reads a card number (PCI DSS) and resume after. Play it with `TP.voiceSource` audio or speech synthesis, show the recorder timeline with the gap.
- Link to Trader Voice for the financial rules (MiFID II, SYSC 10A) rather than repeating them.
