# Verb Conjugator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A free tool at `languages/verb-conjugator/` where stick people act out 20 common verbs in Greek and Spanish across six persons and three tenses.

**Architecture:** Verb tables are hand-written JSON, one file per language, under `tools/languages/verbs/`. A Python build script inlines them into an HTML template and writes one self-contained `languages/verb-conjugator/index.html` (the same pattern as `tools/english/build_*.py`). Stick scenes are SVG strings produced by one pure function, so every language shares them.

**Tech Stack:** Plain HTML/CSS/JS (no libraries on the page), Python 3 for the build, Node + jsdom for tests (`npm i --prefix /tmp/i18n jsdom`, as `tools/i18n_smoke.js` does).

**Spec:** `tools/VERB-CONJUGATOR.md`

## Global Constraints

- Launch languages: Greek (`el`) and Spanish (`es`, Latin American: no vosotros, "you all" is ustedes, singular "you" is tú).
- Tenses, in this order: `past`, `present`, `future`. Persons, in this order: I, you, he/she, we, you all, they.
- Greek: stress marks always shown; past is the simple past, except είμαι → ήμουν, έχω → είχα, ξέρω → ήξερα; future is θα + form.
- The page must pass `tools/add-tool.py` checks: `gtag('config', 'G-BKF789W3RD')` exactly once, the gtag script once, canonical `https://classroom.ellisknowledgestudio.com/languages/verb-conjugator/`, and **no backticks** outside `<style>`.
- Look: match the site (`#0F1C3F` background, `#16234E` cards, `#F4B942` accent, Baloo 2 / Nunito Sans).
- Page is English-only; do not run it through `tools/i18n.py`.
- No hub card, homepage card, nav link or sitemap entry until Task 5's sign-off is recorded.
- Work on branch `add/verb-conjugator`; commit after each task.

## Review Focus

1. Phone width (360px): six panels fall to two columns and the longest form (`θα κοιμηθούμε`) does not overflow its panel.
2. Switching language while on a verb the other language lacks (`be-ser`, `be-estar` vs `be`): falls back to that language's first verb, never a blank screen.
3. Visitor has "reduce motion" set: scenes are still, nothing loops.
4. Spanish selected: the "show Latin letters" option is hidden, and no stray Latin line shows.
5. "Show English" switched off: the English line disappears from all six panels and stays off when verb, tense or language changes.

---

## File Structure

| File | Job |
|---|---|
| `tools/languages/verbs/el.json`, `es.json` | Verb tables, one per language |
| `tools/languages/verbs/en.json` | English helper lines, keyed by verb id |
| `tools/languages/check_verbs.js` | Fails if any table is incomplete or malformed |
| `tools/languages/_conjugator-template.html` | Page markup, styles and scripts with a `/*VERB_DATA*/` slot |
| `tools/languages/build_conjugator.py` | Inlines data into the template, writes the page |
| `tools/languages/tests/conjugator.test.js` | jsdom tests of the built page |
| `tools/languages/_review-sheet.html` (built) | Plain table of every form, for the fluent-speaker read-through |
| `languages/index.html`, `languages/verb-conjugator/index.html` | Hub and tool pages |

---

### Task 1: Verb tables and checker

**Files:**
- Create: `tools/languages/verbs/el.json`, `es.json`, `en.json`, `tools/languages/check_verbs.js`

**Interfaces:**
- Produces, per language file:
  `{ "lang": "el", "name": "Ελληνικά", "verbs": [ { "id": "play", "headword": "παίζω", "forms": { "past": [6 strings], "present": [6], "future": [6] } } ] }`
  Each form holds exactly one `|` marking where the highlighted ending starts (`"παίζ|ω"`, `"θα παίξ|ω"`); a form with no separable ending starts with it (`"|είμαι"`).
- Produces `en.json`: `{ "play": { "past": [6], "present": [6], "future": [6] }, ... }` with plain strings (`"I play"`, `"you all play"`, `"he/she plays"`).
- Verb ids, in display order: `be` (el) or `be-ser`, `be-estar` (es), then `have, want, can, know, do, go, come, say, see, give, take, play, eat, drink, sleep, run, read, write, work`. Headwords are in the spec's table.

- [ ] **Step 1: Write the checker.** `node tools/languages/check_verbs.js` exits 1 with a message naming the language, verb and tense when: a verb id from the list is missing or duplicated; a tense lacks exactly 6 non-empty forms; a form does not contain exactly one `|`; a Greek form of more than one syllable has no stress mark (ά έ ή ί ό ύ ώ ΐ ΰ); a Greek future form does not start `θα `; a Spanish form contains `vosotros` or ends `áis`/`éis`/`ís`; a verb id has no entry in `en.json`. On success prints `verbs OK: el 20, es 21`.
- [ ] **Step 2: Run it.** Expected: fails, files not found.
- [ ] **Step 3: Write `el.json`, `es.json`, `en.json`** by hand from the spec. Pinned forms the tables must contain: `παίζ|ουμε`, `έπαιξ|α`, `θα παίξ|ω`, `|ήμουν`, `είχ|α`, `ήξερ|α`, `κοιμ|άμαι`, `θα κοιμηθ|ούμε`, `έρχ|ομαι`, `ήρθ|α`; `jug|amos`, `jueg|o`, `jug|ué`, `jugar|é`, `|fui` (both `go` and `be-ser`), `tuv|e`, `dij|eron`.
- [ ] **Step 4: Run the checker.** Expected: `verbs OK: el 20, es 21`.
- [ ] **Step 5: Commit.**

### Task 2: Stick scenes and Latin letters

**Files:**
- Create: `tools/languages/_conjugator-template.html` (scripts only at this stage), `tools/languages/tests/conjugator.test.js`

**Interfaces:**
- Produces `scene(verbId, person, tense) -> string` (an `<svg>` string, `viewBox="0 0 200 140"`). `person` is 0-5, `tense` is `"past" | "present" | "future"`. `be-ser` and `be-estar` have their own scenes.
- Produces `latinise(greek) -> string`.
- Scene rules from the spec: persons 0 and 3 include one figure with class `me` (highlighted); persons 1 and 4 include a `pointer` hand; persons 3-5 draw three figures, 0-2 one; `past` adds class `t-past` and a calendar; `future` adds class `t-future` and a thought bubble; each verb contributes one element with class `prop`.

- [ ] **Step 1: Write failing tests** (load the template's script into jsdom):
  - for every verb id × 6 persons × 3 tenses, `scene()` returns a string starting `<svg` containing one `.prop`;
  - figure count is 1 for persons 0-2 and 3 for persons 3-5; `.me` present only for 0 and 3; `.pointer` only for 1 and 4;
  - `t-past` / `t-future` classes present only for their tense;
  - two different verbs give different SVG;
  - `latinise`: `παίζουμε → paízoume`, `είμαι → eímai`, `έχω → écho`, `μπορώ → boró`, `ήξερα → íxera`, `θα πάω → tha páo`, `ευχαριστώ → efcharistó`.
- [ ] **Step 2: Run.** `NODE_PATH=/tmp/i18n/node_modules node tools/languages/tests/conjugator.test.js`. Expected: fails, `scene is not defined`.
- [ ] **Step 3: Implement `scene` and `latinise`** in the template's script. One shared figure-drawing helper taking a pose name; one pose + prop per verb as listed in the spec's Picture column. No backticks.
- [ ] **Step 4: Run tests.** Expected: all pass.
- [ ] **Step 5: Commit.**

### Task 3: The page

**Files:**
- Modify: `tools/languages/_conjugator-template.html`, `tools/languages/tests/conjugator.test.js`
- Create: `tools/languages/build_conjugator.py`, `languages/verb-conjugator/index.html` (built)

**Interfaces:**
- Consumes: Task 1 data shape; `scene`, `latinise`.
- Produces: `python3 tools/languages/build_conjugator.py` writes `languages/verb-conjugator/index.html` and `tools/languages/review-sheet.html`; it runs `check_verbs.js` first and stops if that fails.
- Page elements the tests use: `#lang` (buttons with `data-lang`), `#verb` (select), `#tense` (buttons with `data-tense`), `#panels` (six `.panel`, each with `.scene`, `.form`, `.form .ending`, `.latin`, `.english`), checkboxes `#showEnglish` (default on) and `#showLatin` (default off).

- [ ] **Step 1: Write failing tests** against the built page:
  - on load: Greek, `play`, present; six panels; panel 3's `.form` text is `παίζουμε`, its `.ending` is `ουμε`, its `.english` is `we play`;
  - clicking past shows `έπαιξα` in panel 0; clicking future shows `θα παίξω`;
  - choosing Spanish shows `jugamos` in panel 3 and hides `#showLatin`'s label;
  - ticking `#showLatin` in Greek shows `paízoume` in panel 3;
  - the five Review Focus cases: a `@media (max-width:480px)` rule gives `#panels` two columns and `.form` has `overflow-wrap:anywhere`; Greek `be` → Spanish lands on `be-ser`, Spanish `be-estar` → Greek lands on `be`; a `prefers-reduced-motion: reduce` rule sets `animation:none`; no `.latin` text in Spanish; unticking `#showEnglish` hides all six `.english` and it stays hidden after changing verb, tense and language;
  - the page text contains no backtick outside `<style>` and `gtag('config', 'G-BKF789W3RD')` appears once.
- [ ] **Step 2: Run.** Expected: fails, page not found.
- [ ] **Step 3: Build the page.** Head copied in shape from `english/word-class-sorter/index.html` (title, description, canonical, OG tags, GA4 tag, fonts); crumbs `Home > Languages > Verb Conjugator`; a two-line intro; layout as sketched in the spec; pack-link area left out. `build_conjugator.py` replaces `/*VERB_DATA*/` with the three JSON files as one `var VERB_DATA = {...};`.
- [ ] **Step 4: Run build then tests.** Expected: `verbs OK: el 20, es 21`, all tests pass.
- [ ] **Step 5: Look at it.** Open the built page in a browser at desktop and 360px widths, in both languages and all three tenses, and fix any scene that does not read at a glance.
- [ ] **Step 6: Commit.**

### Task 4: Review sheet

**Files:**
- Modify: `tools/languages/build_conjugator.py`

- [ ] **Step 1:** Make the build write `tools/languages/review-sheet.html`: per language, one table per verb with rows for the six persons and columns past / present / future, endings in bold, the English line beside each, and for Greek the Latin-letter line. Printable on A4, no scripts.
- [ ] **Step 2:** Run the build; confirm the sheet has 41 verb tables (20 + 21).
- [ ] **Step 3:** Commit, push the branch, and send James the sheet and a preview of the page.

### Task 5: Fluent-speaker sign-off (James)

- [ ] James has the Greek and Spanish tables read through. Corrections go into the JSON files, the build and tests are re-run, and the sign-off date is added to the Status line of `tools/VERB-CONJUGATOR.md`. Nothing in Task 6 starts before this.

### Task 6: Put it on the site

**Files:**
- Create: `languages/index.html`
- Modify: `index.html`, `tools/site_nav.py`, `sitemap.xml` (and `sitemap.php` if it lists subjects), `tools/I18N.md`

- [ ] **Step 1:** Create `languages/index.html` from `english/index.html`'s shape: title `Languages: Interactive Tools for Learning Greek and Spanish | Ellis Knowledge Studio`, canonical `https://classroom.ellisknowledgestudio.com/languages/`, an empty `<div class="grid">`.
- [ ] **Step 2:** Add the homepage card after the English one: `<a class="card" href="/languages/"><span class="icon">🗣️</span><h3>Languages</h3><p>0 free tools to explore</p></a>`, and add Languages to the subjects list in `tools/site_nav.py`.
- [ ] **Step 3:** Run `python3 tools/add-tool.py languages verb-conjugator "Verb Conjugator" "Stick people act out who is doing what in Greek and Spanish: 20 common verbs, past, present and future. Ages 9+."` Expected: no errors; hub has one card; homepage reads `1 free tool to explore`; nav refreshed on every page.
- [ ] **Step 4:** Add both URLs to the sitemap, and add Languages to the "Not translated for now" paragraph in `tools/I18N.md`. Run `python3 tools/i18n.py check`. Expected: `i18n OK`.
- [ ] **Step 5:** Re-run Task 3's tests, commit, push, open a pull request.
