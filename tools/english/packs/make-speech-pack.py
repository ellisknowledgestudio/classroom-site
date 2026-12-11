#!/usr/bin/env python3
"""Build the Speech Marks Studio Practice Pack (A4) as an HTML page, ready to print to PDF.

Every line of dialogue and every answer comes from english/speech-marks-studio/items.json, the same bank the
tool uses, so the pack and the tool always agree. Items are picked with a fixed shuffle and none is used twice.
The speaker-first rewrites, the comic-strip bubbles and the wrong versions in spot-the-mistake and the quiz are
all made from the bank by fixed rules, so their answers are worked out, not typed.

Usage (from the repo root), with OUT a folder OUTSIDE the repo (the pack is a paid product, the repo is public):
  python3 tools/english/packs/make-speech-pack.py OUT FONTS   # FONTS: node_modules with @fontsource/baloo-2, nunito-sans
  node tools/history/packs/render.js pdf OUT                  # OUT/pdf/Speech Marks Studio Practice Pack - A4.pdf

Page plan: cover; LEARN the speech rules; LEARN anatomy of a line of speech; PRACTISE add the speech marks;
PRACTISE punctuate it all; PRACTISE speaker first; PRACTISE split speech; PRACTISE comic strips 1 and 2;
PRACTISE new speaker, new line; PRACTISE spot the mistake; PRACTISE write your own dialogue; TEST quiz;
ANSWERS (two pages); practise on screen and terms of use.
"""
import importlib.util, json, os, random, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
TOOL_URL = 'classroom.ellisknowledgestudio.com/english/speech-marks-studio/'
TITLE = 'Speech Marks Studio Practice Pack'
ACCENT = '#F4B942'
OPEN, CLOSE, NL = '“', '”', '¶'
VERBS = {'said', 'asked', 'whispered', 'shouted', 'yelled', 'sighed', 'cried', 'replied', 'called', 'laughed', 'grumbled', 'snapped'}


def _load(name, rel):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, rel))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


history = _load('history_packs', 'tools/history/packs/make-packs.py')
wcp = _load('word_class_pack', 'tools/english/packs/make-word-class-pack.py')
e, qr_svg = wcp.e, wcp.qr_svg


def split(g):
    k = g.find(OPEN)
    return (g, '') if k < 0 else (g[:k], g[k:])


def text(words, gaps, keep=None, lower=(), newline='\n'):
    """The line with its marks. keep: the marks to show (None = all). lower: word indexes shown in small letters."""
    out, n = '', len(words)
    for i in range(n + 1):
        g = gaps[i]
        if keep is not None:
            g = ''.join(c for c in g if c in keep or c == NL)
        tr, ld = split(g.replace(NL, ''))
        out += tr
        if i < n:
            if i > 0:
                out += newline if NL in gaps[i] else ' '
            w = words[i]
            out += ld + (w[0].lower() + w[1:] if i in lower else w)
    return out


def full(it):
    return text(it['words'], it['gaps'])


def bare(it):
    return text(it['words'], it['gaps'], keep='', lower=it['caps'])


def with_gaps(it, gaps, words=None):
    return text(words or it['words'], gaps)


def variants(it):
    """Wrong versions of an item, each with a short reason."""
    out, g = [], list(it['gaps'])
    for i, s in enumerate(g):
        if ',' + CLOSE in s:
            h = list(g); h[i] = s.replace(',' + CLOSE, CLOSE + ',')
            out.append((with_gaps(it, h), 'The comma belongs inside the speech marks.'))
            h = list(g); h[i] = s.replace(',' + CLOSE, '.' + CLOSE)
            out.append((with_gaps(it, h), 'The reporting clause comes next, so the speech ends with a comma, not a full stop.'))
        if '?' + CLOSE in s:
            h = list(g); h[i] = s.replace('?' + CLOSE, ',' + CLOSE)
            out.append((with_gaps(it, h), 'The spoken words are a question, so they need a question mark.'))
        if '!' + CLOSE in s:
            h = list(g); h[i] = s.replace('!' + CLOSE, ',' + CLOSE)
            out.append((with_gaps(it, h), 'The spoken words show strong feeling, so they need an exclamation mark.'))
        if ',' + OPEN in s:
            h = list(g); h[i] = s.replace(',' + OPEN, OPEN)
            out.append((with_gaps(it, h), 'A comma is needed after the reporting clause, before the speech marks.'))
    for i in it['caps']:
        out.append((text(it['words'], g, lower=[i]), 'The first spoken word needs a capital letter.'))
    for i in it['cont']:
        words = list(it['words']); words[i] = words[i][0].upper() + words[i][1:]
        out.append((text(words, g), 'The speech carries on after the reporting clause, so it should not have a capital.'))
    return out


def speech_first_parts(it):
    """For a level 1 item: (spoken words, end mark, reporting verb, speaker)."""
    k = next(i for i, g in enumerate(it['gaps']) if CLOSE in g)
    end = it['gaps'][k][0]
    tag = it['words'][k:]
    return it['words'][:k], end, tag[0], tag[1:]


def speaker_first(it):
    words, end, verb, who = speech_first_parts(it)
    who = ' '.join(who)
    who = who[0].upper() + who[1:]
    return '%s %s, %s%s%s%s' % (who, verb, OPEN, ' '.join(words), '.' if end == ',' else end, CLOSE)


def turns(it):
    """A level 4 conversation split into turns: (bubble text, speaker or None, the turn as written)."""
    lines, cur = [], []
    for i in range(len(it['words']) + 1):
        cur.append(i)
        if NL in it['gaps'][i] and len(cur) > 1:
            lines.append(cur); cur = [i]
    lines.append(cur)
    out = []
    for idx in lines:
        lo, hi = idx[0], idx[-1]
        words = it['words'][lo:hi] if hi > lo else []
        gaps = [it['gaps'][lo].split(NL)[-1]] + [it['gaps'][j] for j in range(lo + 1, hi)] + [it['gaps'][hi].split(NL)[0]]
        written = text(words, gaps)
        inside, seg, segs, tag = False, [], [], []
        for j, w in enumerate(words):
            for c in gaps[j]:
                if c == OPEN:
                    inside = True
            if inside:
                seg.append(w + ('' if CLOSE in gaps[j + 1] else gaps[j + 1].replace(OPEN, '')))
            else:
                tag.append(w)
            for c in gaps[j + 1]:
                if c == CLOSE:
                    inside = False
                    end = gaps[j + 1][gaps[j + 1].index(CLOSE) - 1]
                    segs.append(' '.join(seg) + ('.' if end == ',' else end)); seg = []
        speaker = ' '.join(tag[1:]) if tag and tag[0] in VERBS else None
        out.append((' '.join(segs), speaker, written))
    return out


def build(out, fonts):
    items = json.load(open(os.path.join(ROOT, 'english/speech-marks-studio/items.json'), encoding='utf-8'))['items']
    rng = random.Random('speech-marks-studio-pack')
    pools = {lv: [it for it in items if it['level'] == lv] for lv in (1, 2, 3, 4)}
    for lv in pools:
        rng.shuffle(pools[lv])
    used = set()

    def take(pool, n, test=lambda it: True):
        got = [it for it in pool if it['id'] not in used and test(it)][:n]
        if len(got) < n:
            sys.exit('Not enough items for a page (wanted %d, found %d)' % (n, len(got)))
        used.update(it['id'] for it in got)
        return got

    two = lambda it: len(variants(it)) >= 2
    quiz = take(pools[1], 4, two) + take(pools[2], 4, two) + take(pools[3], 4, two)
    rng.shuffle(quiz)
    qv = []
    for it in quiz:
        wrong = rng.sample(variants(it), 2)
        opts = [(full(it), True)] + [(w, False) for w, _ in wrong]
        rng.shuffle(opts)
        qv.append((it, [o for o, _ in opts], 'abc'[[ok for _, ok in opts].index(True)]))
    spot_src = take(pools[1], 2, two) + take(pools[2], 3, two) + take(pools[3], 3, two)
    rng.shuffle(spot_src)
    spot = []
    for k, it in enumerate(spot_src):
        spot.append((it, None if k in (2, 5) else rng.choice(variants(it))))
    add_marks = take(pools[1], 5)
    flip = take(pools[1], 6)
    punct = take(pools[1], 3) + take(pools[2], 5)
    rng.shuffle(punct)
    split_items = take(pools[3], 6)
    named = lambda it: all(sp for _, sp, _ in turns(it))
    comics = take(pools[4], 4, named)
    layout = take(pools[4], 2)

    pages = []

    def page(tag, heading, body):
        pages.append((tag, heading, body))

    def li(lst):
        return '<ol class="ansl">%s</ol>' % ''.join('<li>%s</li>' % x for x in lst)

    page('LEARN', 'The speech rules',
         '<p class="lead">When you write down exactly what someone says, you use <b>speech marks</b> (also called <b>inverted commas</b>). Six rules cover almost every line of dialogue.</p>'
         '<div class="rules6">'
         '<div class="r6"><span class="n">1</span><b>Speech marks go around the spoken words only.</b><p class="ex">“I love this song,” said Priya.</p></div>'
         '<div class="r6"><span class="n">2</span><b>The punctuation at the end of the speech goes inside the speech marks.</b><p class="ex">“Where are my shoes?” asked Ella.</p></div>'
         '<div class="r6"><span class="n">3</span><b>Speech first: end it with a comma (or ? or !), not a full stop.</b><p class="ex">“The bus is late,” grumbled Dad.</p></div>'
         '<div class="r6"><span class="n">4</span><b>Speaker first: put a comma after the reporting clause, and start the speech with a capital.</b><p class="ex">Mum asked, “Where are my keys?”</p></div>'
         '<div class="r6"><span class="n">5</span><b>Split speech: if one sentence is interrupted, the second half carries on in small letters.</b><p class="ex">“Come on,” said Dad, “we\'re late.”</p></div>'
         '<div class="r6"><span class="n">6</span><b>New speaker, new line.</b><p class="ex">“Are you ready?” asked Mum.<br>“Nearly,” said Tom.</p></div></div>'
         '<div class="box"><b>Teacher notes:</b> the pages follow the four levels of the free Speech Marks Studio: speech first, speaker first, split speech, and new speaker, new line. '
         'Every line comes from the tool. This pack uses curly speech marks (“ ”); single inverted commas (‘ ’) are just as correct if your school uses them.</div>')

    page('LEARN', 'Anatomy of a line of speech',
         '<p class="lead">Every mark has a job. Here are two lines, taken apart.</p>'
         '<div class="anat"><div class="aline">%s</div><div class="alabels"><span><b>“</b> opening speech marks before the first spoken word</span>'
         '<span><b>,</b> a comma inside, because the reporting clause comes next</span><span><b>”</b> closing speech marks after the comma</span>'
         '<span><b>said Tom</b> the reporting clause: who spoke and how</span><span><b>.</b> a full stop ends the whole sentence</span></div></div>'
         '<div class="anat"><div class="aline">Mum asked, “Where are my keys?”</div><div class="alabels"><span><b>Mum asked</b> the reporting clause comes first this time</span>'
         '<span><b>,</b> a comma after the reporting clause</span><span><b>W</b> a capital for the first spoken word</span>'
         '<span><b>?”</b> the question mark goes inside the speech marks, and ends the sentence</span></div></div>'
         '<h2>Words to use instead of "said"</h2><div class="saids">%s</div>'
         % (e('“I\'m hungry,” said Tom.'), ''.join('<span>%s</span>' % w for w in ['asked', 'replied', 'whispered', 'shouted', 'yelled', 'cried', 'called', 'laughed', 'grumbled', 'sighed', 'snapped', 'muttered', 'announced', 'groaned', 'giggled', 'explained'])))

    nums = {}
    nums['add'] = len(pages) + 2
    page('PRACTISE', 'Add the speech marks',
         '<p>The commas, question marks and full stops are already there. Add the opening and closing speech marks.</p><ol class="q big wide">%s</ol>'
         '<div class="box"><b>Check:</b> are your speech marks around the spoken words only, with the comma or question mark inside?</div>'
         % ''.join('<li>%s</li>' % e(text(it['words'], it['gaps'], keep=',.?!')) for it in add_marks))
    nums['punct'] = len(pages) + 2
    page('PRACTISE', 'Punctuate it all',
         '<p>These lines have no punctuation at all. Add the speech marks, the comma or end mark inside them, the full stop at the end, and any missing capital letter.</p>'
         '<ol class="q big wide">%s</ol>' % ''.join('<li>%s</li>' % e(bare(it)) for it in punct))
    nums['flip'] = len(pages) + 2
    page('PRACTISE', 'Speaker first',
         '<p>Rewrite each line so the speaker comes first. Remember the comma after the reporting clause, and change the comma at the end of the speech to a full stop.</p>'
         '<p class="eg2"><b>Example:</b> “I\'m hungry,” said Tom. → <b>Tom said, “I\'m hungry.”</b></p><ol class="q">%s</ol>'
         % ''.join('<li>%s<div class="lines"><div></div></div></li>' % e(full(it)) for it in flip))
    nums['split'] = len(pages) + 2
    page('PRACTISE', 'Split speech',
         '<p>Each line is split by a reporting clause. Punctuate it. Think: is the second part the <b>same</b> sentence carrying on (small letter), or a <b>new</b> sentence (capital letter)?</p>'
         '<ol class="q big wide">%s</ol>' % ''.join('<li>%s</li>' % e(bare(it)) for it in split_items))
    for k in (0, 1):
        nums['comic%d' % k] = len(pages) + 2
        strips = ''
        for it in comics[2 * k:2 * k + 2]:
            panels = ''.join('<div class="panel"><div class="bubble">%s</div><div class="who">%s</div></div>' % (e(b), e(sp[0].upper() + sp[1:])) for b, sp, _ in turns(it))
            strips += '<div class="strip">%s</div><div class="lines">%s</div>' % (panels, ''.join('<div></div>' for _ in turns(it)))
        page('PRACTISE', 'Comic strip %d' % (k + 1),
             '<p>Turn each comic strip into written dialogue. Use speech marks, a reporting clause (who said it), and a new line for each new speaker.</p>%s' % strips)
    nums['layout'] = len(pages) + 2
    page('PRACTISE', 'New speaker, new line',
         '<p>Each conversation has been written as one long paragraph. Rewrite it with a new line every time a different person starts speaking.</p>%s'
         % ''.join('<div class="passage pfp"><span class="n">%d</span><p>%s</p></div><div class="lines">%s</div>' % (
             n + 1, e(text(it['words'], it['gaps'], newline=' ')), ''.join('<div></div>' for _ in range(4))) for n, it in enumerate(layout)))
    nums['spot'] = len(pages) + 2
    page('PRACTISE', 'Spot the mistake',
         '<p>Some of these lines are punctuated correctly and some have one mistake. Write <b>✓</b> if it is right. If it is wrong, write <b>✗</b> and write it out correctly.</p>'
         '<table class="kt"><tr><th>Line</th><th>✓ or ✗</th></tr>%s</table><h2>My corrections</h2><div class="lines">%s</div>'
         % (''.join('<tr><td>%d. %s</td><td class="blank"></td></tr>' % (n + 1, e(v[0] if v else full(it))) for n, (it, v) in enumerate(spot)), ''.join('<div></div>' for _ in range(6))))
    nums['write'] = len(pages) + 2
    page('PRACTISE', 'Write your own dialogue',
         '<p>Choose one of these ideas and write a conversation of at least six lines between two characters.</p>'
         '<ul class="ideas"><li>Two friends find a mysterious box in the park.</li><li>A pupil explains to the teacher why their homework is late.</li>'
         '<li>An astronaut talks to mission control.</li><li>A dragon tries to order lunch at a café.</li></ul>'
         '<div class="lines tall">%s</div><div class="box"><b>Checklist:</b> ☐ speech marks around spoken words ☐ punctuation inside the speech marks '
         '☐ a comma or ? or ! before the reporting clause ☐ a capital for the first spoken word ☐ new speaker, new line ☐ at least three words instead of "said"</div>'
         % ''.join('<div></div>' for _ in range(13)))
    nums['quiz'] = len(pages) + 2
    page('TEST', 'Quiz',
         '<div class="score">Score: ____ / 12</div><p>Which line is punctuated correctly? Circle a, b or c.</p><ol class="q quiz" style="clear:both">%s</ol>'
         % ''.join('<li><div class="opts o1">%s</div></li>' % ''.join('<span>%s) %s</span>' % ('abc'[k], e(o)) for k, o in enumerate(op)) for it, op, _ in qv))

    br = lambda s: e(s).replace('\n', '<br>')
    a1 = '<h2>Page %d – add the speech marks</h2>%s' % (nums['add'], li([e(full(it)) for it in add_marks]))
    a1 += '<h2>Page %d – punctuate it all</h2>%s' % (nums['punct'], li([e(full(it)) for it in punct]))
    a1 += '<h2>Page %d – speaker first</h2>%s' % (nums['flip'], li([e(speaker_first(it)) for it in flip]))
    a1 += '<h2>Page %d – split speech</h2>%s' % (nums['split'], li([e(full(it)) for it in split_items]))
    a2 = ''
    for k in (0, 1):
        a2 += '<h2>Page %d – comic strip %d</h2>%s<p class="sm">Any reporting verb that fits is fine, as long as the punctuation is right.</p>' % (
            nums['comic%d' % k], k + 1, ''.join('<p>%s</p>' % br(full(it)) for it in comics[2 * k:2 * k + 2]))
    a2 += '<h2>Page %d – new speaker, new line</h2>%s' % (nums['layout'], ''.join('<p>%d.<br>%s</p>' % (n + 1, br(full(it))) for n, it in enumerate(layout)))
    a2 += '<h2>Page %d – spot the mistake</h2>%s' % (nums['spot'], li(['✓' if not v else '✗ %s <span class="sm">(%s)</span>' % (e(full(it)), v[1]) for it, v in spot]))
    a2 += '<h2>Page %d – quiz</h2><p>%s</p>' % (nums['quiz'], ' &nbsp;·&nbsp; '.join('%d. %s' % (n + 1, a) for n, (_, _, a) in enumerate(qv)))
    page('ANSWERS', 'Answers', '<div class="ans">%s</div>' % a1)
    page('ANSWERS', 'Answers (continued)', '<div class="ans">%s</div>' % a2)

    qr = qr_svg('https://' + TOOL_URL)
    last = ('<h1>Practise on screen</h1><div class="rule"></div><div class="qrrow"><div class="qr">%s</div><div><p class="lead">Open the free Speech Marks Studio. '
            'Tap a gap and add the marks in order, tap a word to give it a capital, and every mark is checked with the rule behind it. Four levels, from speech first to '
            'new speaker, new line. Every line in this pack comes from the tool.</p><p class="url">https://%s</p></div></div>'
            '<h1 style="margin-top:14mm">Terms of use</h1><div class="rule"></div>'
            '<p>This pack is for one teacher. You may print and copy it for your own classroom or for home use with your own children or pupils.</p>'
            '<p>Please do not share, resell or upload this pack, or any part of it, to any website, shared drive or file-sharing service. Colleagues are welcome to buy their own copy.</p>'
            '<p>© Ellis Knowledge Studio. All rights reserved.</p>'
            '<p style="margin-top:6mm"><b>More packs:</b> ellisknowledgestudio.com/educational-resources</p>' % (qr, TOOL_URL))
    demo = comics[0]
    cover_panels = ''.join('<div class="cpanel"><div class="bubble">%s</div><div class="who">%s</div></div>' % (e(b), e(sp[0].upper() + sp[1:])) for b, sp, _ in turns(demo))
    css = history.CSS + wcp.EXTRA_CSS + EXTRA_CSS
    doc = ['<!DOCTYPE html><html lang="en-GB"><head><meta charset="UTF-8"><title>%s</title><style>%s\n%s\n:root{--era:%s}</style></head><body>' % (
        TITLE, history.fonts_css(fonts), css, ACCENT)]
    doc.append('<div class="page cover"><div class="band"><div class="eyebrow">ELLIS KNOWLEDGE STUDIO · ENGLISH PRACTICE PACK</div><h1>Speech Marks Studio</h1>'
               '<div class="dates">Punctuating dialogue, step by step</div></div><div class="cstrip">%s</div><div class="cline">%s</div>'
               '<div class="chips"><span>KS2 Punctuation</span><span>Ages 8-12</span><span>Comic strips</span><span>Learn · Practise · Test · Answers</span></div>'
               '<div class="works"><div class="cqr">%s</div>Works with the free Speech Marks Studio at %s</div><div class="brand">Ellis Knowledge Studio</div></div>'
               % (cover_panels, br(full(demo)), qr, TOOL_URL))
    for n, (tag, heading, body) in enumerate(pages, 2):
        doc.append('<div class="page"><span class="tag">%s</span><h1>%s</h1><div class="rule"></div>%s<div class="foot"><span>%s · © Ellis Knowledge Studio</span><span>%s</span><span>Page %d</span></div></div>'
                   % (tag, e(heading), body, TITLE, TOOL_URL, n))
    doc.append('<div class="page">%s<div class="foot"><span>%s · © Ellis Knowledge Studio</span><span>%s</span><span>Page %d</span></div></div></body></html>' % (last, TITLE, TOOL_URL, len(pages) + 2))
    os.makedirs(os.path.join(out, 'html'), exist_ok=True)
    fname = '%s - A4' % TITLE
    open(os.path.join(out, 'html', fname + '.html'), 'w', encoding='utf-8').write(''.join(doc))
    report = {'file': fname, 'pages_inside': len(pages), 'pages_total': len(pages) + 2, 'used': sorted(used),
              'quiz': [(it['id'], a, op) for it, op, a in qv], 'spot': [(it['id'], v[0] if v else None) for it, v in spot],
              'flip': [(it['id'], speaker_first(it)) for it in flip], 'comics': [(it['id'], turns(it)) for it in comics]}
    json.dump(report, open(os.path.join(out, 'speech-pack.json'), 'w'), indent=1, ensure_ascii=False)
    return report


EXTRA_CSS = """
.rules6 { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; margin-bottom: 3mm; }
.r6 { border: .4mm solid #C9D1E0; border-top: 2mm solid var(--era); border-radius: 2.5mm; padding: 3mm 4mm; font-size: 10.5pt; }
.r6 .n { margin-bottom: 1.5mm; }
.r6 .ex { margin: 2mm 0 0; font-size: 12pt; font-weight: 600; }
.anat { border: .4mm solid #C9D1E0; border-radius: 3mm; padding: 4mm 5mm; margin-bottom: 5mm; }
.aline { font-family: 'Baloo 2', sans-serif; font-weight: 700; font-size: 24pt; text-align: center; margin-bottom: 2mm; }
.alabels { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5mm 5mm; font-size: 10pt; }
.alabels b { display: inline-block; min-width: 7mm; color: #C98A00; font-size: 12pt; }
.saids { display: flex; flex-wrap: wrap; gap: 2mm; }
.saids span { border: .35mm solid var(--era); border-radius: 99px; padding: .6mm 4mm; font-weight: 700; }
ol.big > li { font-size: 13pt; line-height: 2.2; margin-bottom: 1.4mm; }
ol.wide > li { line-height: 2.6; margin-bottom: 3mm; word-spacing: 2.5mm; }
.eg2 { background: #FFFBF0; border: .4mm solid var(--era); border-radius: 2.5mm; padding: 2mm 4mm; }
.strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; margin: 3mm 0 2mm; }
.panel { border: .6mm solid #0A1330; border-radius: 2mm; height: 46mm; padding: 3mm; display: flex; flex-direction: column; justify-content: space-between; background: #F7F9FC; }
.bubble { position: relative; background: #fff; border: .45mm solid #0A1330; border-radius: 4mm; padding: 2mm 3mm; font-size: 11pt; font-weight: 700; line-height: 1.3; }
.bubble::after { content: ''; position: absolute; left: 6mm; bottom: -3.2mm; border: 1.6mm solid transparent; border-top: 2mm solid #0A1330; }
.who { font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: 13pt; text-align: right; }
.lines.tall div { height: 9mm; }
.pfp { display: flex; gap: 3mm; align-items: flex-start; font-size: 12.5pt; line-height: 1.9; margin: 3mm 0 2mm; }
.pfp p { margin: 0; }
.pfp .n { flex: none; margin-top: 1.5mm; }
.ideas { margin: 0 0 2mm; }
.kt td, .kt th { font-size: 10.6pt; padding: 2.2mm 2.4mm; vertical-align: middle; }
.quiz .opts.o1 { grid-template-columns: 1fr; gap: .5mm; font-size: 10.4pt; }
.quiz > li { margin-bottom: 2.6mm; }
.ansl { margin: 0 0 1mm; padding-left: 5.5mm; }
.ansl li { margin-bottom: .5mm; }
.ans p { margin-bottom: 1.6mm; }
.cstrip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; padding: 18mm 16mm 6mm; }
.cpanel { border: .7mm solid #F4B942; border-radius: 3mm; height: 58mm; padding: 4mm; display: flex; flex-direction: column; justify-content: space-between; }
.cpanel .bubble { color: #0A1330; font-size: 12pt; }
.cpanel .who { color: #F4B942; }
.cline { margin: 4mm 18mm 10mm; padding: 5mm 7mm; background: #16234E; border-radius: 4mm; font-size: 13pt; line-height: 1.7; font-weight: 600; }
"""


def main():
    out, fonts = sys.argv[1], sys.argv[2]
    if os.path.abspath(out).startswith(ROOT + os.sep):
        sys.exit('OUT must be outside the repo: the pack is a paid product and the repo is public.')
    r = build(out, fonts)
    print('%s: %d pages inside (+ cover and terms), %d pages in all' % (r['file'], r['pages_inside'], r['pages_total']))


if __name__ == '__main__':
    main()
