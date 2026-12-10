#!/usr/bin/env python3
"""Build the six History Through Time era packs (A4) as HTML pages, ready to print to PDF.

Every fact in a pack comes from history/assets/pins.json and trails.json, so the packs always match the
globe. Worksheets and the quiz are made from the same data by fixed rules, with a fixed shuffle per era,
so a pack comes out the same every time until its pins change.

Usage (from the repo root), with OUT a folder OUTSIDE the repo (the packs are paid products, the repo is public):
  node tools/history/packs/render.js covers OUT            # a picture of the globe for each cover
  python3 tools/history/packs/make-packs.py OUT FONTS      # FONTS: a node_modules folder holding
                                                           # @fontsource/baloo-2 and @fontsource/nunito-sans
  node tools/history/packs/render.js pdf OUT               # OUT/pdf/History Through Time - <Era> Pack - A4.pdf

Page plan: cover; LEARN the era at a glance (timeline); LEARN the map, and a close-up of Europe and the Middle
East when six or more pins are there; LEARN fact cards (four a page);
PRACTISE plot the pins; PRACTISE worksheet 1 and 2; TEST quiz; ANSWERS; explore it yourself and terms of use.
"""
import html, json, os, random, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
TOOL_URL = 'classroom.ellisknowledgestudio.com/history/through-time/'
MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December'
UNITS = ('metres', 'metre', 'kilometres', 'kilometre', 'years', 'days', 'weeks', 'hours', 'seconds', 'people', 'men', 'ships',
         'soldiers', 'passengers', 'workers', 'tonnes', 'copies', 'laws', 'letters', 'objects', 'signatures', 'guests',
         'teams', 'countries', 'houses', 'chapters', 'pyramids', 'tablets', 'events', 'carriages', 'guns', 'degrees')


def load():
    pins = json.load(open(os.path.join(ROOT, 'history/assets/pins.json'), encoding='utf-8'))
    trails = json.load(open(os.path.join(ROOT, 'history/assets/trails.json'), encoding='utf-8'))
    land_js = open(os.path.join(ROOT, 'history/assets/land.js'), encoding='utf-8').read()
    land = json.loads(land_js[land_js.index('var LAND = ') + 11:land_js.index(';\n  if (typeof module')])
    eras = json.loads(subprocess.check_output(
        ['node', '-e', "console.log(JSON.stringify(require('./history/assets/history-engine.js').ERAS))"], cwd=ROOT))
    return pins, trails, land, eras


def e(text):
    return html.escape(str(text), quote=False)


def year_text(y):
    return '%d BC' % -y if y < 0 else ('AD %d' % y if y < 1000 else str(y))


def date_of(p):
    return p.get('date') or year_text(p['year'])


def coord_text(p):
    lat, lon = round(p['lat']), round(p['lon'])
    return '%d°%s, %d°%s' % (abs(lat), 'N' if lat >= 0 else 'S', abs(lon), 'E' if lon >= 0 else 'W')


# ---------- the flat map ----------

CLOSE_UP = (-12, 62, 12, 66)        # lon west, lon east, lat south, lat north: Europe and the Middle East
CLOSE_UP_NAME = 'Europe and the Middle East'


def in_box(p, box):
    return box[0] <= p['lon'] <= box[1] and box[2] <= p['lat'] <= box[3]


def map_svg(land, pins=None, trails=None, by_id=None, colour='#1F5FAF', grid_labels=False, view=(-180, 180, -60, 85),
            plain=None, outline=None, outline_note=''):
    """A flat map of `view` (lon west, lon east, lat south, lat north), drawn 180 mm wide. x = lon + 180, y = 90 - lat.
    Pins in `plain` are drawn as dots with no number. `outline` draws a dashed box (where the close-up is)."""
    west, east, south, north = view
    w, h = east - west, north - south
    u = w / 180.0                                   # map units to a millimetre on the page
    step = 30 if w > 120 else 10
    out = ['<svg class="map" viewBox="%g %g %g %g" xmlns="http://www.w3.org/2000/svg">' % (west + 180, 90 - north, w, h)]
    out.append('<rect x="%g" y="%g" width="%g" height="%g" fill="#EAF2FB"/>' % (west + 180, 90 - north, w, h))
    for shape in land:
        pts = shape['points']
        xs, ys = pts[0::2], pts[1::2]
        if max(xs) < west or min(xs) > east or max(ys) < south or min(ys) > north:
            continue
        d = 'M' + ' '.join('%.2f,%.2f' % (pts[k] + 180, 90 - pts[k + 1]) for k in range(0, len(pts), 2)) + 'Z'
        out.append('<path d="%s" fill="%s" stroke="#8C97AB" stroke-width="%.3f"/>' % (d, '#FFFFFF' if shape.get('ice') else '#DDE6D5', 0.24 * u))
    for lon in range(-180 + step, 180, step):
        if west < lon < east:
            out.append('<line x1="%d" y1="%g" x2="%d" y2="%g" stroke="%s" stroke-width="%.3f"/>' % (lon + 180, 90 - north, lon + 180, 90 - south, '#6F86A6' if lon == 0 else '#9FB3CC', (0.4 if lon == 0 else 0.24) * u))
    for lat in range(-90 + step, 90, step):
        if south < lat < north:
            out.append('<line x1="%g" y1="%d" x2="%g" y2="%d" stroke="%s" stroke-width="%.3f"/>' % (west + 180, 90 - lat, east + 180, 90 - lat, '#6F86A6' if lat == 0 else '#9FB3CC', (0.4 if lat == 0 else 0.24) * u))
    if grid_labels:
        style = 'font:600 %.2fpx Nunito Sans,sans-serif;fill:#4A5673' % (1.9 * u)
        for lon in range(-180 + step, 180, step):
            if west < lon < east:
                label = '0°' if lon == 0 else '%d°%s' % (abs(lon), 'E' if lon > 0 else 'W')
                out.append('<text x="%g" y="%g" style="%s" text-anchor="middle">%s</text>' % (lon + 180, 90 - south - 0.8 * u, style, label))
        for lat in range(-90 + step, 90, step):
            if south < lat < north:
                label = '0°' if lat == 0 else '%d°%s' % (abs(lat), 'N' if lat > 0 else 'S')
                out.append('<text x="%g" y="%g" style="%s">%s</text>' % (west + 180 + 0.7 * u, 90 - lat - 0.6 * u, style, label))
    for trail in trails or []:
        stops = [(by_id[s]['lon'], by_id[s]['lat']) if isinstance(s, str) else (s[0], s[1]) for s in (trail.get('route') or trail['pins'])
                 if not isinstance(s, str) or s in by_id]
        seg = []
        for k, (lon, lat) in enumerate(stops):
            if k and abs(lon - stops[k - 1][0]) > 180:          # the route crosses the 180 degree line: break it at the edge
                plon, plat = stops[k - 1]
                edge = 180 if plon > 0 else -180
                span = (edge - plon) + (lon - (-edge))
                mid = plat + (lat - plat) * ((edge - plon) / span if span else 0)
                seg.append((edge, mid))
                out.append(polyline(seg, colour, u))
                seg = [(-edge, mid)]
            seg.append((lon, lat))
        out.append(polyline(seg, colour, u))
    if outline:
        ow, oe, os_, on = outline
        out.append('<rect x="%g" y="%g" width="%g" height="%g" fill="none" stroke="#0A1330" stroke-width="%.3f" stroke-dasharray="%.2f %.2f"/>' % (ow + 180, 90 - on, oe - ow, on - os_, 0.5 * u, 2 * u, 1.4 * u))
        out.append('<text x="%g" y="%g" style="font:700 %.2fpx Nunito Sans,sans-serif;fill:#0A1330">%s</text>' % (ow + 180, 90 - on - 1.3 * u, 2.3 * u, e(outline_note)))
    if pins:
        shown = [p for p in pins if west <= p['lon'] <= east and south <= p['lat'] <= north]
        numbered = [p for p in shown if not (plain and p['id'] in plain)]
        labels = place_labels(numbered, u, view)
        for p in shown:
            if p not in numbered:
                out.append('<circle cx="%.2f" cy="%.2f" r="%.3f" fill="%s" stroke="#0A1330" stroke-width="%.3f"/>' % (p['lon'] + 180, 90 - p['lat'], 0.7 * u, colour, 0.15 * u))
        for p, (lx, ly) in zip(numbered, labels):
            x, y = p['lon'] + 180, 90 - p['lat']
            if ((lx - x) ** 2 + (ly - y) ** 2) ** 0.5 > 2.3 * u:
                out.append('<line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f" stroke="#0A1330" stroke-width="%.3f"/>' % (x, y, lx, ly, 0.15 * u))
            out.append('<circle cx="%.2f" cy="%.2f" r="%.3f" fill="%s" stroke="#0A1330" stroke-width="%.3f"/>' % (x, y, 0.65 * u, colour, 0.15 * u))
        for p, (lx, ly) in zip(numbered, labels):
            out.append('<circle cx="%.2f" cy="%.2f" r="%.3f" fill="#FFFFFF" stroke="#0A1330" stroke-width="%.3f"/>' % (lx, ly, 1.9 * u, 0.18 * u))
            out.append('<text x="%.2f" y="%.2f" style="font:700 %.2fpx Nunito Sans,sans-serif;fill:#0A1330" text-anchor="middle">%d</text>' % (lx, ly + 0.8 * u, 2.3 * u, p['n']))
    out.append('</svg>')
    return ''.join(out)


def polyline(points, colour, u):
    if len(points) < 2:
        return ''
    return '<polyline points="%s" fill="none" stroke="%s" stroke-width="%.3f" stroke-dasharray="%.3f %.3f" stroke-linecap="round"/>' % (
        ' '.join('%.2f,%.2f' % (lon + 180, 90 - lat) for lon, lat in points), colour, 0.36 * u, 0.05 * u, 0.85 * u)


def place_labels(pins, u, view):
    """Number labels start just above their pins and are pushed apart until none overlap. u: map units to a millimetre."""
    west, east, south, north = view
    gap, clear = 4.1 * u, 2.7 * u                   # between two labels; between a label and another pin's dot
    home = [(p['lon'] + 180, 90 - p['lat']) for p in pins]
    pos = [[x, y - 2.8 * u] for x, y in home]
    for _ in range(3000):
        moved = False
        for i in range(len(pos)):
            for j in range(i + 1, len(pos)):
                dx, dy = pos[j][0] - pos[i][0], pos[j][1] - pos[i][1]
                d = (dx * dx + dy * dy) ** 0.5
                if d < gap:
                    if d < 1e-6:
                        dx, dy, d = 1.0, 0.3 * (1 if i % 2 else -1), 1.05
                    push = (gap - d) / 2 + 0.01 * u
                    pos[i][0] -= dx / d * push; pos[i][1] -= dy / d * push
                    pos[j][0] += dx / d * push; pos[j][1] += dy / d * push
                    moved = True
            for k, (x, y) in enumerate(home):
                dx, dy = pos[i][0] - x, pos[i][1] - y
                d = (dx * dx + dy * dy) ** 0.5
                if k != i and d < clear:
                    d = d or 1e-6
                    pos[i][0] += dx / d * (clear - d); pos[i][1] += dy / d * (clear - d)
                    moved = True
            pos[i][0] = min(east + 180 - 2.2 * u, max(west + 180 + 2.2 * u, pos[i][0]))
            pos[i][1] = min(90 - south - 2.2 * u, max(90 - north + 2.2 * u, pos[i][1]))
        if not moved:
            break
    return pos


# ---------- questions made from the pins ----------

def cloze(pin):
    """A sentence from the card with one number taken out, or None if the card has no number that works."""
    for sentence in re.split(r'(?<=[.!?])\s+', pin['summary']):
        if re.search(MONTHS, sentence):
            continue
        for m in re.finditer(r'(?<![\w.,-])(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)(?![\w-])(?!,\d)(?!\.\d)', sentence):
            after = sentence[m.end():].lstrip().split(' ')[0].strip('.,;:').lower()
            plain = re.fullmatch(r'\d{3,4}', m.group(1))
            if after == 'bc' or sentence[:m.start()].rstrip().endswith('AD') or (plain and after not in UNITS):
                continue                                        # a year: too easy to mix up with the event's date
            return {'text': sentence[:m.start()] + '________' + sentence[m.end():], 'answer': m.group(1), 'pin': pin}
    return None


def gives_away(pin):
    """True when the event's title already names its place, which would make a "where" question pointless."""
    title = pin['title'].lower()
    return any(len(w) >= 4 and w in title for w in re.findall(r"[a-zà-ÿā-ž']+", pin['place'].lower())
               if w not in ('near', 'city', 'coast', 'island', 'islands', 'river', 'the', 'and', 'north', 'south', 'ocean'))


def build_questions(era, pins, rng):
    by_year = sorted(pins, key=lambda p: (p['year'], p['n']))
    q = {}
    # worksheet 1
    picks = rng.sample(pins, 6)
    letters = 'ABCDEF'
    dates = picks[:]
    rng.shuffle(dates)
    q['match_date'] = {'events': picks, 'dates': dates, 'answers': [dates.index(p) + 1 for p in picks]}
    distinct = [p for i, p in enumerate(by_year) if i == 0 or p['year'] != by_year[i - 1]['year']]
    order = rng.sample(distinct, 6)
    q['order'] = {'shown': order, 'answer': sorted(order, key=lambda p: p['year'])}
    blanks, seen = [], set()
    for p in rng.sample(pins, len(pins)):
        c = cloze(p)
        if c and c['answer'] not in seen:
            seen.add(c['answer']); blanks.append(c)
        if len(blanks) == 6:
            break
    bank = [c['answer'] for c in blanks]
    rng.shuffle(bank)
    q['cloze'] = {'items': blanks, 'bank': bank}
    # worksheet 2
    fair = [p for p in pins if not gives_away(p)]
    rows = rng.sample(fair if len(fair) >= 8 else pins, 8)
    tf = []
    for i, p in enumerate(rows):
        if i % 2 == 0:
            tf.append({'pin': p, 'place': p['place'], 'true': True})
        else:
            other = rng.choice([o for o in pins if o['tags'][0] != p['tags'][0]] or [o for o in pins if o is not p])
            tf.append({'pin': p, 'place': other['place'], 'true': False})
    rng.shuffle(tf)
    q['right_place'] = tf
    q['plot'] = sorted(rng.sample(pins, min(10, len(pins))), key=lambda p: p['n'])
    # quiz: ten questions, one right answer each
    quiz, used = [], set()

    def options(right, wrong):
        opts = [right] + wrong
        rng.shuffle(opts)
        return opts, 'abcd'[opts.index(right)]

    pool = rng.sample(pins, len(pins))
    for p in pool:
        if len(quiz) == 4:
            break
        wrong = [date_of(o) for o in pins if date_of(o) != date_of(p)]
        wrong = rng.sample(sorted(set(wrong)), 3)
        opts, ans = options(date_of(p), wrong)
        quiz.append({'q': 'When was this? %s' % p['title'], 'opts': opts, 'ans': ans}); used.add(p['id'])
    for p in pool:
        if len(quiz) == 7:
            break
        if p['id'] in used or gives_away(p):
            continue
        wrong = rng.sample(sorted(set(o['place'] for o in pins if o['place'] != p['place'])), 3)
        opts, ans = options(p['place'], wrong)
        quiz.append({'q': 'Where was this? %s' % p['title'], 'opts': opts, 'ans': ans}); used.add(p['id'])
    tries = 0
    while len(quiz) < 10 and tries < 200:
        tries += 1
        four = rng.sample(distinct, 4)
        if tries < 150 and any(p['id'] in used for p in four):
            continue                                            # prefer events the quiz has not asked about yet
        first = min(four, key=lambda p: p['year'])
        opts = [p['title'] for p in four]
        if any(sorted(opts) == sorted(old['opts']) for old in quiz):
            continue
        quiz.append({'q': 'Which of these happened first?', 'opts': opts, 'ans': 'abcd'[four.index(first)]})
        used.update(p['id'] for p in four)
    q['quiz'] = quiz
    return q


# ---------- pages ----------

CSS = """
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: 'Nunito Sans', sans-serif; font-size: 10.5pt; line-height: 1.42; color: #0A1330; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { position: relative; width: 210mm; height: 297mm; padding: 14mm 15mm 17mm; page-break-after: always; overflow: hidden; }
h1, h2, h3 { font-family: 'Baloo 2', sans-serif; margin: 0; line-height: 1.12; }
h1 { font-size: 23pt; font-weight: 800; }
h2 { font-size: 13.5pt; font-weight: 700; margin: 5mm 0 1.5mm; }
p { margin: 0 0 2.2mm; }
.tag { display: inline-block; font-weight: 700; font-size: 8.5pt; letter-spacing: .09em; padding: .6mm 2.6mm; border-radius: 99px; background: var(--era); color: #0A1330; margin-bottom: 1.5mm; }
.rule { height: 1.4mm; background: var(--era); border-radius: 99px; margin: 2mm 0 4mm; }
.foot { position: absolute; left: 15mm; right: 15mm; bottom: 8mm; display: flex; justify-content: space-between; gap: 4mm; white-space: nowrap; font-size: 7pt; color: #4A5673; border-top: .25mm solid #C9D1E0; padding-top: 1.6mm; }
.lead { font-size: 11pt; color: #27324F; }
.map { display: block; width: 100%; border: .3mm solid #8C97AB; border-radius: 2mm; }
.key { columns: 2; column-gap: 7mm; margin-top: 3mm; font-size: 9.2pt; line-height: 1.34; }
.key div { break-inside: avoid; padding-left: 7.5mm; text-indent: -7.5mm; margin-bottom: .7mm; }
.key b.n, .n { display: inline-block; min-width: 5.6mm; height: 5.6mm; line-height: 5.1mm; text-align: center; text-indent: 0; border: .3mm solid #0A1330; border-radius: 99px; font-weight: 700; font-size: 8.4pt; margin-right: 1.6mm; background: #fff; }
.strip { display: block; width: 100%; margin: 1mm 0 3mm; }
.cards { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 5mm; height: 236mm; }
.card { border: .45mm dashed #6F7C99; border-radius: 3mm; padding: 4.5mm 5mm 4mm; border-top: 2.4mm solid var(--era); display: flex; flex-direction: column; }
.card h3 { font-size: 15.5pt; font-weight: 700; margin: 1.5mm 0 1mm; }
.card .when { font-weight: 700; font-size: 11pt; }
.card .where { font-size: 10.2pt; color: #4A5673; margin-bottom: 2.5mm; }
.card .text { font-size: 11.6pt; line-height: 1.42; }
.card .trail { margin-top: auto; padding-top: 1.5mm; font-size: 8.4pt; color: #4A5673; border-top: .25mm dotted #8C97AB; }
table { width: 100%; border-collapse: collapse; margin: 1mm 0 2mm; }
th, td { border: .3mm solid #8C97AB; padding: 1.5mm 2.2mm; text-align: left; vertical-align: top; font-size: 9.8pt; }
th { background: #EEF1F7; font-weight: 700; }
td.blank { width: 22mm; }
.lines div { border-bottom: .3mm solid #8C97AB; height: 8mm; }
.bank { border: .4mm solid var(--era); border-radius: 2.5mm; padding: 1.8mm 3mm; font-weight: 700; margin: 1mm 0 2.5mm; }
ol.q { margin: 0; padding-left: 5.5mm; }
ol.q > li { margin-bottom: 2mm; }
.opts { display: grid; grid-template-columns: 1fr 1fr; gap: .5mm 6mm; margin-top: .6mm; font-size: 9.8pt; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; }
.score { float: right; border: .4mm solid #0A1330; border-radius: 2.5mm; padding: 1.5mm 4mm; font-weight: 700; }
.box { border: .4mm solid #8C97AB; border-radius: 2.5mm; padding: 3mm 4mm; margin-top: 3mm; }
.ans { font-size: 9.6pt; line-height: 1.4; }
.ans h2 { margin-top: 3.5mm; font-size: 12pt; }
.cover { padding: 0; background: #0F1C3F; color: #F7F9FC; }
.cover .band { padding: 16mm 17mm 0; }
.cover .eyebrow { font-weight: 700; letter-spacing: .12em; font-size: 9.5pt; color: var(--era); }
.cover h1 { font-size: 44pt; margin: 3mm 0 1mm; }
.cover .dates { font-family: 'Baloo 2', sans-serif; font-weight: 700; font-size: 20pt; color: var(--era); }
.cover img { display: block; width: 136mm; height: 136mm; margin: 6mm auto 5mm; }
.cover .chips { display: flex; justify-content: center; gap: 3mm; flex-wrap: wrap; padding: 0 12mm; }
.cover .chips span { border: .4mm solid #5B6CA8; border-radius: 99px; padding: 1.2mm 4.5mm; font-weight: 700; font-size: 10pt; }
.cover .works { text-align: center; margin-top: 6mm; font-size: 10.5pt; color: #C7D2EE; }
.cover .brand { position: absolute; left: 0; right: 0; bottom: 11mm; text-align: center; font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: 15pt; color: #F4B942; }
.url { font-weight: 700; font-size: 12pt; }
"""


def fonts_css(fonts):
    out = []
    for family, pkg, weights in (("Baloo 2", 'baloo-2', (700, 800)), ("Nunito Sans", 'nunito-sans', (400, 600, 700))):
        for w in weights:
            for subset in ('latin', 'latin-ext'):
                path = os.path.join(fonts, '@fontsource', pkg, 'files', '%s-%s-%d-normal.woff2' % (pkg, subset, w))
                if os.path.exists(path):
                    rng = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD' if subset == 'latin' else 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'
                    out.append("@font-face{font-family:'%s';font-weight:%d;src:url('file://%s') format('woff2');unicode-range:%s}" % (family, w, os.path.abspath(path), rng))
    return '\n'.join(out)


def build_pack(era, pins, trails, land, out, fonts):
    pins = sorted(pins, key=lambda p: p['_order'])
    for n, p in enumerate(pins, 1):
        p['n'] = n
    by_id = {p['id']: p for p in pins}
    rng = random.Random('history-pack-' + era['id'])
    q = build_questions(era, pins, rng)
    era_trails = [t for t in trails if sum(1 for i in t['pins'] if i in by_id) >= (1 if t.get('route') else 2)]
    name, dates = era['name'], '%s to %s' % (year_text(era['from']), year_text(era['to']))
    title = 'History Through Time: %s Pack' % name
    world = (-180, 180, -90 if any(p['lat'] < -58 for p in pins) else -60, 85)
    close = [p for p in pins if in_box(p, CLOSE_UP)]
    close = close if len(close) >= 6 else []
    page_of = {}
    pages = []

    def page(tag, heading, body, cls=''):
        pages.append((tag, heading, body, cls))

    # 2 the era at a glance
    span = era['to'] - era['from']
    strip = ['<svg class="strip" viewBox="0 0 180 17" xmlns="http://www.w3.org/2000/svg"><line x1="2" y1="8" x2="178" y2="8" stroke="#0A1330" stroke-width=".5"/>']
    for k in range(6):
        y = era['from'] + span * k / 5
        y = int(round(y / 10.0) * 10) if k not in (0, 5) else (era['from'] if k == 0 else era['to'])
        x = 2 + 176 * (y - era['from']) / span
        anchor = 'start' if k == 0 else ('end' if k == 5 else 'middle')
        strip.append('<line x1="%.1f" y1="6" x2="%.1f" y2="10" stroke="#0A1330" stroke-width=".4"/><text x="%.1f" y="15.5" text-anchor="%s" style="font:600 3.1px Nunito Sans,sans-serif">%s</text>' % (x, x, x, anchor, year_text(y if y else 1)))
    for p in pins:
        x = 2 + 176 * (p['year'] - era['from']) / span
        strip.append('<circle cx="%.1f" cy="8" r="1.5" fill="%s" stroke="#0A1330" stroke-width=".3"/>' % (x, era['colour']))
    strip.append('</svg>')
    rows = ''.join('<div><b class="n">%d</b><b>%s</b> %s</div>' % (p['n'], e(date_of(p)), e(p['title'])) for p in pins)
    page('LEARN', '%s: the era at a glance' % name,
         '<p class="lead">The %s era runs from %s. This pack has %d events from around the world, in date order. Each dot on the line below is one of them.</p>%s'
         '<h2>The %d events</h2><div class="key">%s</div>'
         '<div class="box"><b>Think about it:</b> where on the line are the dots closest together? What might that tell you about what we know of this era?</div>'
         % (name, dates, len(pins), ''.join(strip), len(pins), rows))

    # 3 the map
    trail_note = ''
    if era_trails:
        trail_note = '<p style="margin-top:2.5mm"><b>Dotted lines are trails:</b> %s. A trail joins events that tell one story. Routes are approximate.</p>' % e(', '.join(t['name'] for t in era_trails))
    keyrows = ''.join('<div><b class="n">%d</b><b>%s</b> %s</div>' % (p['n'], e(p['title']), e(p['place'])) for p in pins)
    page('LEARN', 'The map: where it happened',
         '<p>Every pin is one event from the %s era. Find each number in the key.%s</p>%s%s<div class="key">%s</div>'
         % (name, ' The pins inside the dashed box are close together, so they are numbered on the close-up on page 4.' if close else '',
            map_svg(land, pins, era_trails, by_id, era['colour'], view=world, plain=set(p['id'] for p in close),
                    outline=CLOSE_UP if close else None, outline_note='Close-up on page 4'), trail_note, keyrows))
    if close:
        closerows = ''.join('<div><b class="n">%d</b><b>%s</b> %s</div>' % (p['n'], e(p['title']), e(p['place'])) for p in close)
        page('LEARN', 'The map: close-up',
             '<p>%s, where %d of this era\'s events happened. The grid lines are 10 degrees apart.</p>%s<div class="key">%s</div>'
             % (CLOSE_UP_NAME, len(close), map_svg(land, pins, era_trails, by_id, era['colour'], view=CLOSE_UP, grid_labels=True), closerows))

    # 4.. fact cards
    for i in range(0, len(pins), 4):
        cards = ''
        for p in pins[i:i + 4]:
            on = [t['name'] for t in trails if p['id'] in t['pins']]
            cards += ('<div class="card"><div><span class="n">%d</span><span class="when">%s</span></div><h3>%s</h3><div class="where">%s</div>'
                      '<div class="text">%s</div>%s</div>'
                      % (p['n'], e(date_of(p)), e(p['title']), e(p['place']), e(p['summary']),
                         '<div class="trail">Trail: %s</div>' % e(', '.join(on)) if on else ''))
        page('LEARN', 'Fact cards %d to %d' % (i + 1, min(i + 4, len(pins))),
             '<p style="margin-bottom:3mm">Cut out the cards, or keep the page whole. Each card matches a pin on the History Through Time globe.</p><div class="cards">%s</div>' % cards)

    # plot the pins
    plot_rows = ''.join('<tr><td><span class="n">%d</span> %s</td><td>%s</td><td>%s</td></tr>' % (p['n'], e(p['title']), e(p['place']), coord_text(p)) for p in q['plot'])
    page_of['plot'] = len(pages) + 2
    page('PRACTISE', 'Plot the pins',
         '<p>Lines of latitude run across the map and lines of longitude run up and down. Use them to find each place below. Mark it with a dot and write its number beside it. Then check with the map%s.</p>%s'
         '<table><tr><th>Event</th><th>Place</th><th>Latitude, longitude</th></tr>%s</table>'
         % (' on page 3 and the close-up on page 4' if close else ' on page 3', map_svg(land, grid_labels=True, view=world), plot_rows))

    # worksheet 1
    md = q['match_date']
    left = ''.join('<tr><td><b>%s</b> %s</td></tr>' % ('ABCDEF'[i], e(p['title'])) for i, p in enumerate(md['events']))
    right = ''.join('<tr><td><b>%d</b> %s</td></tr>' % (i + 1, e(date_of(p))) for i, p in enumerate(md['dates']))
    answers_line = ' &nbsp; '.join('%s → ___' % c for c in 'ABCDEF')
    order_list = ' · '.join(e(p['title']) for p in q['order']['shown'])
    cl = q['cloze']
    cloze_items = ''.join('<li><b>%s:</b> %s</li>' % (e(c['pin']['title']), e(c['text'])) for c in cl['items'])
    page_of['w1'] = len(pages) + 2
    page('PRACTISE', 'Worksheet 1: dates and facts',
         '<h2>1. Match each event to its date</h2><div class="two"><table>%s</table><table>%s</table></div><p>%s</p>'
         '<h2>2. Put these in order, earliest first</h2><p>%s</p><div class="lines">%s</div>'
         '<h2>3. Fill in the missing numbers</h2><p>Use the fact cards. Choose from the box.</p><div class="bank">%s</div><ol class="q">%s</ol>'
         % (left, right, answers_line, order_list,
            ''.join('<div></div>' for _ in range(3)), ' &nbsp;·&nbsp; '.join(e(b) for b in cl['bank']), cloze_items))

    # worksheet 2
    rp = ''.join('<tr><td>%d. %s</td><td>%s</td><td class="blank"></td></tr>' % (i + 1, e(r['pin']['title']), e(r['place'])) for i, r in enumerate(q['right_place']))
    page_of['w2'] = len(pages) + 2
    page('PRACTISE', 'Worksheet 2: places and ideas',
         '<h2>1. Right place or wrong place?</h2><p>Write ✓ if the event happened in the place shown. Write ✗ if it did not, and give the right place.</p>'
         '<table><tr><th>Event</th><th>Place</th><th>✓ or ✗</th></tr>%s</table>'
         '<h2>2. Choose a fact card</h2><p>Pick one event from this era. What happened? Why do you think it mattered?</p><div class="lines">%s</div>'
         '<h2>3. Then and now</h2><p>Name one thing from the %s era that people still use, visit or remember today, and say how you know.</p><div class="lines">%s</div>'
         % (rp, ''.join('<div></div>' for _ in range(5)), name, ''.join('<div></div>' for _ in range(3))))

    # quiz
    items = ''
    for qq in q['quiz']:
        items += '<li>%s<div class="opts">%s</div></li>' % (e(qq['q']), ''.join('<span>%s) %s</span>' % ('abcd'[i], e(o)) for i, o in enumerate(qq['opts'])))
    page_of['quiz'] = len(pages) + 2
    page('TEST', 'Quiz',
         '<div class="score">Score: ____ / %d</div><p>Circle the right answer.</p><ol class="q" style="clear:both">%s</ol>'
         '<div class="box"><b>Exit ticket:</b> which event from the %s era do you think changed the world the most? Give one reason.<div class="lines"><div></div><div></div></div></div>'
         % (len(q['quiz']), items, name))

    # answers
    pno, w1, w2, qz = page_of, page_of['w1'], page_of['w2'], page_of['quiz']
    ans = '<h2>Page 2 – think about it</h2><p>Answers will vary. The dots are usually closest together where more is known, or where a lot happened in a short time.</p>'
    ans += '<h2>Page %d – plot the pins</h2><p>Check each dot against the numbered map on page 3%s.</p>' % (pno['plot'], ' and the close-up on page 4' if close else '')
    ans += '<h2>Page %d – worksheet 1</h2><p><b>1.</b> %s</p><p><b>2.</b> %s</p><p><b>3.</b> %s</p>' % (
        w1, ' · '.join('%s → %d (%s)' % ('ABCDEF'[i], a, e(date_of(md['events'][i]))) for i, a in enumerate(md['answers'])),
        ' → '.join('%s (%s)' % (e(p['title']), e(date_of(p))) for p in q['order']['answer']),
        ' · '.join('%d. %s' % (i + 1, e(c['answer'])) for i, c in enumerate(cl['items'])))
    ans += '<h2>Page %d – worksheet 2</h2><p><b>1.</b> %s</p><p><b>2 and 3.</b> Answers will vary. Look for a fact from the card and a reason in the pupil\'s own words.</p>' % (
        w2, ' · '.join('%d. %s' % (i + 1, '✓' if r['true'] else '✗ – %s' % e(r['pin']['place'])) for i, r in enumerate(q['right_place'])))
    ans += '<h2>Page %d – quiz</h2><p>%s</p><p>Exit ticket: answers will vary. Accept any event from the pack with a sensible reason.</p>' % (
        qz, ' · '.join('%d. %s) %s' % (i + 1, qq['ans'], e(qq['opts']['abcd'.index(qq['ans'])])) for i, qq in enumerate(q['quiz'])))
    page('ANSWERS', 'Answers', '<div class="ans">%s</div>' % ans)

    # the last page
    last = ('<h1>Explore it yourself</h1><div class="rule"></div><p class="lead">Open the free History Through Time globe. Slide the timeline to the %s era, spin the Earth and tap the glowing pins. '
            'Every pin matches a fact card in this pack.</p><p class="url">https://%s</p>'
            '<h1 style="margin-top:14mm">Terms of use</h1><div class="rule"></div>'
            '<p>This pack is for one teacher. You may print and copy it for your own classroom or for home use with your own children or pupils.</p>'
            '<p>Please do not share, resell or upload this pack, or any part of it, to any website, shared drive or file-sharing service. Colleagues are welcome to buy their own copy.</p>'
            '<p>© Ellis Knowledge Studio. All rights reserved.</p><p>Map outlines: Natural Earth (public domain).</p>'
            '<p style="margin-top:6mm"><b>More packs:</b> ellisknowledgestudio.com/educational-resources</p>' % (name, TOOL_URL))

    cover_img = os.path.join(out, 'covers', era['id'] + '.png')
    doc = ['<!DOCTYPE html><html lang="en-GB"><head><meta charset="UTF-8"><title>%s</title><style>%s\n%s\n:root{--era:%s}</style></head><body>' % (e(title), fonts_css(fonts), CSS, era['colour'])]
    doc.append('<div class="page cover"><div class="band"><div class="eyebrow">ELLIS KNOWLEDGE STUDIO · HISTORY THROUGH TIME PACK</div><h1>%s</h1><div class="dates">%s</div></div>'
               '<img src="file://%s" alt=""><div class="chips"><span>KS2/KS3 History</span><span>Ages 7-14</span><span>%d events</span><span>Learn · Practise · Test · Answers</span></div>'
               '<div class="works">Works with the free History Through Time globe at %s</div><div class="brand">Ellis Knowledge Studio</div></div>'
               % (e(name), e(dates), os.path.abspath(cover_img), len(pins), TOOL_URL))
    for n, (tag, heading, body, cls) in enumerate(pages, 2):
        doc.append('<div class="page %s"><span class="tag">%s</span><h1>%s</h1><div class="rule"></div>%s<div class="foot"><span>%s · © Ellis Knowledge Studio</span><span>%s</span><span>Page %d</span></div></div>'
                   % (cls, tag, e(heading), body, e(title), TOOL_URL, n))
    doc.append('<div class="page">%s<div class="foot"><span>%s · © Ellis Knowledge Studio</span><span>%s</span><span>Page %d</span></div></div></body></html>' % (last, e(title), TOOL_URL, len(pages) + 2))
    os.makedirs(os.path.join(out, 'html'), exist_ok=True)
    fname = 'History Through Time - %s Pack - A4' % name
    open(os.path.join(out, 'html', fname + '.html'), 'w', encoding='utf-8').write(''.join(doc))
    return {'era': era['id'], 'file': fname, 'pins': len(pins), 'pages_inside': len(pages), 'pages_total': len(pages) + 2,
            'quiz': len(q['quiz']), 'cloze': len(cl['items'])}


def main():
    out, fonts = sys.argv[1], sys.argv[2]
    if os.path.abspath(out).startswith(ROOT + os.sep):
        sys.exit('OUT must be outside the repo: the packs are paid products and the repo is public.')
    pins, trails, land, eras = load()
    for i, p in enumerate(pins):
        p['_order'] = i
    report = [build_pack(era, [p for p in pins if p['era'] == era['id']], trails, land, out, fonts) for era in eras]
    json.dump(report, open(os.path.join(out, 'packs.json'), 'w'), indent=1)
    for r in report:
        print('%-12s %2d pins, %2d pages inside (+ cover and terms), quiz %d, blanks %d' % (r['era'], r['pins'], r['pages_inside'], r['quiz'], r['cloze']))


if __name__ == '__main__':
    main()
