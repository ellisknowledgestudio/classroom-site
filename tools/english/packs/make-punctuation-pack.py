#!/usr/bin/env python3
"""Build the Punctuation Fixer Practice Pack (A4) as an HTML page, ready to print to PDF.

Every sentence, passage and answer comes from english/punctuation-fixer/items.json, the same bank the tool
uses, so the pack and the tool always agree. Items are picked with a fixed shuffle and none is used twice.
The spot-the-mistake and quiz versions are made from correct items by fixed rules (drop a comma, add a comma
before "and", move a comma, swap the end mark), so their answers are worked out, not typed.

Usage (from the repo root), with OUT a folder OUTSIDE the repo (the pack is a paid product, the repo is public):
  python3 tools/english/packs/make-punctuation-pack.py OUT FONTS   # FONTS: node_modules with @fontsource/baloo-2, nunito-sans
  node tools/history/packs/render.js pdf OUT                       # OUT/pdf/Punctuation Fixer Practice Pack - A4.pdf

Page plan: cover; LEARN ending a sentence; LEARN commas; PRACTISE end marks; PRACTISE what kind of sentence;
PRACTISE commas in lists; PRACTISE commas after openers; PRACTISE fix the passage 1-3; PRACTISE spot the mistake;
PRACTISE write your own; TEST quiz; ANSWERS (two pages); practise on screen and terms of use.
"""
import importlib.util, json, os, random, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
TOOL_URL = 'classroom.ellisknowledgestudio.com/english/punctuation-fixer/'
TITLE = 'Punctuation Fixer Practice Pack'
ACCENT = '#F4B942'


def _load(name, rel):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, rel))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


history = _load('history_packs', 'tools/history/packs/make-packs.py')
wcp = _load('word_class_pack', 'tools/english/packs/make-word-class-pack.py')
e, qr_svg = wcp.e, wcp.qr_svg

END = {'statement', 'question', 'exclamation', 'command'}
COMMA_RULES = {'list', 'fronted', 'clause'}
RULE_COLOUR = {'statement': '#C98A00', 'question': '#C98A00', 'exclamation': '#C98A00', 'command': '#C98A00',
               'list': '#1F6FC9', 'fronted': '#1E8C57', 'clause': '#7350C9'}
MARK_NAME = {'.': 'full stop', '?': 'question mark', '!': 'exclamation mark', ',': 'comma'}
TYPE_NAME = {'statement': 'Statement', 'question': 'Question', 'exclamation': 'Exclamation', 'command': 'Command'}


def rules_of(it):
    return {g[2] for g in it['gaps']}


def bare(it, keep=(), box_end=False, hide_caps=True):
    """The item with its marks taken out (except gaps in keep). Hidden capitals are lower-cased."""
    out = []
    for i, w in enumerate(it['words']):
        if hide_caps and i in it['caps']:
            w = w[0].lower() + w[1:]
        piece = e(w)
        if i in keep and it['gaps'][i][0]:
            piece += e(it['gaps'][i][0])
        if box_end and i == len(it['words']) - 1:
            piece += '<span class="mbox"></span>'
        out.append(piece)
    return ' '.join(out)


def full(it, words=None, gaps=None, mark_added=True):
    """The item with every mark in place. Marks (and revealed capitals) are coloured in answer keys."""
    words, gaps = words or it['words'], gaps or it['gaps']
    out = []
    for i, w in enumerate(words):
        piece = e(w)
        if mark_added and i in it['caps']:
            piece = '<b class="add" style="color:%s">%s</b>%s' % (RULE_COLOUR['statement'], e(w[0]), e(w[1:]))
        m = gaps[i][0]
        if m:
            piece += ('<b class="add" style="color:%s">%s</b>' % (RULE_COLOUR.get(gaps[i][2], '#0A1330'), e(m))) if mark_added else e(m)
        out.append(piece)
    return ' '.join(out)


def plain(words, marks):
    return ' '.join(e(w) + e(m) for w, m in zip(words, marks))


def take(pool, n, used, test=lambda it: True):
    got = [it for it in pool if it['id'] not in used and test(it)][:n]
    if len(got) < n:
        sys.exit('Not enough items for a page (wanted %d, found %d)' % (n, len(got)))
    used.update(it['id'] for it in got)
    return got


def mistake(it, kind):
    """A copy of the item's marks with one error of the given kind, or None if the item cannot take it."""
    marks = [g[0] for g in it['gaps']]
    rules = [g[2] for g in it['gaps']]
    if kind == 'drop':
        idx = [i for i, r in enumerate(rules) if r in ('fronted', 'clause')]
        if not idx:
            return None
        marks[idx[0]] = ''
        return marks, 'The comma after the opening %s is missing.' % ('adverbial' if rules[idx[0]] == 'fronted' else 'clause')
    if kind == 'and':
        idx = [i for i, r in enumerate(rules) if r == 'listand']
        if not idx:
            return None
        marks[idx[0]] = ','
        return marks, 'There should be no comma before "%s" at the end of a list.' % it['words'][idx[0] + 1]
    if kind == 'end':
        last = len(marks) - 1
        r = rules[last]
        if r == 'command':
            return None
        marks[last] = '.' if r in ('question', 'exclamation') else '?'
        return marks, 'It is %s, so it needs %s.' % ({'statement': 'a statement', 'question': 'a question', 'exclamation': 'an exclamation'}[r],
                                                     {'statement': 'a full stop', 'question': 'a question mark', 'exclamation': 'an exclamation mark'}[r])
    if kind == 'move':
        idx = [i for i, r in enumerate(rules) if r in COMMA_RULES]
        if not idx:
            return None
        i = idx[0]
        if i + 1 >= len(marks) - 1 or marks[i + 1]:
            return None
        marks[i], marks[i + 1] = '', ','
        return marks, None
    return None


def build(out, fonts):
    items = json.load(open(os.path.join(ROOT, 'english/punctuation-fixer/items.json'), encoding='utf-8'))['items']
    rng = random.Random('punctuation-fixer-pack')
    pools = {lv: [it for it in items if it['level'] == lv] for lv in (1, 2, 3)}
    for lv in pools:
        rng.shuffle(pools[lv])
    used = set()

    def end_rule(it):
        return it['gaps'][-1][2]

    # level 1 pages: a balanced mix of the four kinds
    def mix(n, kinds):
        got = []
        for k in range(n):
            want = kinds[k % len(kinds)]
            got += take(pools[1], 1, used, lambda it, w=want: end_rule(it) == w)
        rng.shuffle(got)
        return got
    quiz_end = mix(6, ['statement', 'question', 'exclamation'])
    ends = mix(12, ['statement', 'question', 'command', 'exclamation', 'statement', 'command'])
    kinds = mix(10, ['statement', 'question', 'exclamation', 'command'])
    lists = take(pools[2], 6, used, lambda it: rules_of(it) & COMMA_RULES == {'list'})
    openers = take(pools[2], 8, used, lambda it: rules_of(it) & {'fronted', 'clause'} and 'list' not in rules_of(it))
    spot = []
    for kind in ['drop', 'and', 'end', 'drop', 'and', 'end', None, None]:
        cand = [it for it in pools[2] + pools[1] if it['id'] not in used and (kind is None or mistake(it, kind))]
        it = cand[0]
        used.add(it['id'])
        spot.append((it, mistake(it, kind) if kind else None))
    rng.shuffle(spot)
    quiz_comma = []
    for it in [x for x in pools[2] if x['id'] not in used]:
        moved = mistake(it, 'move')
        dropped = mistake(it, 'drop') or mistake(it, 'and')
        if moved and dropped and len(quiz_comma) < 6:
            used.add(it['id'])
            versions = [([g[0] for g in it['gaps']], True), (moved[0], False), (dropped[0], False)]
            rng.shuffle(versions)
            quiz_comma.append({'it': it, 'opts': [plain(it['words'], v) for v, _ in versions], 'ans': 'abc'[[ok for _, ok in versions].index(True)]})
    if len(quiz_comma) < 6:
        sys.exit('Not enough items for the comma quiz')
    passages = [take(pools[3], n, used) for n in (3, 3, 4)]

    pages = []

    def page(tag, heading, body):
        pages.append((tag, heading, body))

    # LEARN ending a sentence
    eg = {r: next(it for it in items if it['level'] == 1 and end_rule(it) == r) for r in ['statement', 'question', 'exclamation', 'command']}
    cards = ''
    for r, mk, what in [('statement', '.', 'tells you something.'), ('question', '?', 'asks something.'),
                        ('exclamation', '!', 'starts with <b>What</b> or <b>How</b>, has a verb, and shows strong feeling.'),
                        ('command', '. or !', 'tells someone to do something. Use ! if it is urgent.')]:
        cards += ('<div class="wc" style="border-top-color:%s"><div class="wch"><h3>%s</h3><span class="bigmark">%s</span></div><p>A %s %s</p><p class="ex">%s</p></div>'
                  % (ACCENT, TYPE_NAME[r], mk, TYPE_NAME[r].lower(), what, full(eg[r], mark_added=False)))
    page('LEARN', 'Ending a sentence',
         '<p class="lead">Every sentence starts with a <b>capital letter</b> and ends with a <b>full stop</b>, a <b>question mark</b> or an <b>exclamation mark</b>. '
         'Which one you need depends on what kind of sentence it is.</p><div class="wcgrid">%s</div>'
         '<h2>Capital letters</h2><p>After you end a sentence, the next word starts a new sentence, so it needs a capital letter. '
         'Names of people and places, days of the week and the word <b>I</b> always have capitals.</p>'
         '<div class="box"><b>Read it aloud:</b> where does your voice stop and drop? That is usually where a sentence ends. '
         'If your voice goes up at the end, it is often a question.</div>' % cards)

    # LEARN commas
    eg_l = next(it for it in items if 'list' in rules_of(it) and it['level'] == 2)
    eg_f = next(it for it in items if 'fronted' in rules_of(it) and it['level'] == 2)
    eg_c = next(it for it in items if 'clause' in rules_of(it) and it['level'] == 2)
    page('LEARN', 'Using commas',
         '<p class="lead">A comma shows a short pause inside a sentence. This pack practises three of its most important jobs.</p>'
         '<div class="rule3"><div class="rc" style="border-color:%s"><h3 style="color:%s">1. Commas in a list</h3><p>Put a comma between the items in a list. '
         'The last two items are joined by <b>and</b> or <b>or</b>, with <b>no comma</b> before it.</p><p class="ex">%s</p></div>'
         '<div class="rc" style="border-color:%s"><h3 style="color:%s">2. After a fronted adverbial</h3><p>A fronted adverbial is a word or phrase at the start of a sentence that tells you '
         '<b>when</b>, <b>where</b> or <b>how</b>. Put a comma after it.</p><p class="ex">%s</p></div>'
         '<div class="rc" style="border-color:%s"><h3 style="color:%s">3. After an opening clause</h3><p>Some sentences start with a subordinate clause beginning with a word like '
         '<b>When</b>, <b>Because</b>, <b>If</b>, <b>Although</b> or <b>While</b>. Put a comma where that clause ends and the main part of the sentence begins.</p><p class="ex">%s</p></div></div>'
         '<div class="box"><b>Teacher notes:</b> the practice sheets follow the free Punctuation Fixer: level 1 (end marks), level 2 (commas) and level 3 (fix the passage). '
         'Every sentence and passage comes from the tool, so pupils can practise on screen and then on paper. In the answer keys, the marks pupils add are shown in colour: '
         '<b style="color:%s">end marks and capitals</b>, <b style="color:%s">list commas</b>, <b style="color:%s">fronted adverbial commas</b> and <b style="color:%s">clause commas</b>.</div>'
         % (RULE_COLOUR['list'], RULE_COLOUR['list'], full(eg_l), RULE_COLOUR['fronted'], RULE_COLOUR['fronted'], full(eg_f),
            RULE_COLOUR['clause'], RULE_COLOUR['clause'], full(eg_c), RULE_COLOUR['statement'], RULE_COLOUR['list'], RULE_COLOUR['fronted'], RULE_COLOUR['clause']))

    nums = {}
    nums['ends'] = len(pages) + 2
    page('PRACTISE', 'End marks',
         '<p>Write the missing mark in each box: a full stop <b>.</b>, a question mark <b>?</b> or an exclamation mark <b>!</b></p>'
         '<ol class="q big">%s</ol>' % ''.join('<li>%s</li>' % bare(it, box_end=True) for it in ends))
    nums['kinds'] = len(pages) + 2
    page('PRACTISE', 'What kind of sentence?',
         '<p>Is each sentence a statement, a question, an exclamation or a command? Write the kind, then add the mark it needs.</p>'
         '<table class="kt"><tr><th>Sentence</th><th>Kind of sentence</th><th>Mark</th></tr>%s</table>'
         '<div class="box"><b>Remember:</b> an exclamation starts with <b>What</b> or <b>How</b>. A command can end with a full stop or an exclamation mark.</div>'
         % ''.join('<tr><td>%d. %s</td><td class="blank3"></td><td class="blank"></td></tr>' % (n + 1, bare(it)) for n, it in enumerate(kinds)))
    nums['lists'] = len(pages) + 2
    page('PRACTISE', 'Commas in lists',
         '<p>Add the commas to each list, and the mark at the end. Remember: no comma before <b>and</b> or <b>or</b>.</p>'
         '<ol class="q big wide">%s</ol><h2>Now write your own</h2><p>Write a sentence listing four things you would pack for a holiday.</p><div class="lines"><div></div><div></div></div>'
         % ''.join('<li>%s</li>' % bare(it) for it in lists))
    nums['openers'] = len(pages) + 2
    page('PRACTISE', 'Commas after openers',
         '<p>Each sentence starts with a fronted adverbial or an opening clause. <b>Underline</b> the opener, add the comma after it, then add the mark at the end.</p>'
         '<ol class="q big wide">%s</ol>' % ''.join('<li>%s</li>' % bare(it) for it in openers))
    for k, group in enumerate(passages, 1):
        nums['pass%d' % k] = len(pages) + 2
        page('PRACTISE', 'Fix the passage %d' % k,
             '<p>These passages have lost their punctuation <b>and</b> some capital letters. Add the full stops, question marks, exclamation marks and commas. '
             'Then change a small letter to a capital wherever a new sentence starts.</p>%s'
             % ''.join('<div class="passage pfp"><span class="n">%s</span><p>%s</p></div>' % (n + 1, bare(it)) for n, it in enumerate(group)))
    nums['spot'] = len(pages) + 2
    rows = ''
    for n, (it, mk) in enumerate(spot):
        marks = mk[0] if mk else [g[0] for g in it['gaps']]
        rows += '<tr><td>%d. %s</td><td class="blank"></td></tr>' % (n + 1, plain(it['words'], marks))
    page('PRACTISE', 'Spot the mistake',
         '<p>Some of these sentences are punctuated correctly and some have one mistake. Write <b>✓</b> if the sentence is right. '
         'If it is wrong, write <b>✗</b> and write the sentence out correctly on the lines below.</p>'
         '<table class="kt"><tr><th>Sentence</th><th>✓ or ✗</th></tr>%s</table><h2>My corrections</h2><div class="lines">%s</div>'
         % (rows, ''.join('<div></div>' for _ in range(6))))
    nums['write'] = len(pages) + 2
    tasks = ['a <b>question</b> you would ask a famous person.', 'an <b>exclamation</b> that starts with <b>What</b>.', 'an <b>exclamation</b> that starts with <b>How</b>.',
             'a <b>command</b> telling someone how to make a sandwich.', 'a sentence with a <b>list</b> of three animals.',
             'a sentence that starts with the fronted adverbial <b>Early in the morning</b>.', 'a sentence that starts with <b>Because</b>.']
    page('PRACTISE', 'Write your own',
         '<p>Write each sentence. Check the capital letter, the end mark and any commas.</p><ol class="q">%s</ol>'
         % ''.join('<li>Write %s<div class="lines"><div></div></div></li>' % t for t in tasks))
    nums['quiz'] = len(pages) + 2
    qi = ''
    for it in quiz_end:
        qi += '<li>%s ___<div class="opts o3"><span>a) full stop .</span><span>b) question mark ?</span><span>c) exclamation mark !</span></div></li>' % bare(it)
    for q in quiz_comma:
        qi += '<li>Which sentence is punctuated correctly?<div class="opts o1">%s</div></li>' % ''.join('<span>%s) %s</span>' % ('abc'[k], o) for k, o in enumerate(q['opts']))
    page('TEST', 'Quiz',
         '<div class="score">Score: ____ / 12</div><p>Questions 1 to 6: which mark ends the sentence? Questions 7 to 12: which version is correct? Circle your answer.</p>'
         '<ol class="q quiz" style="clear:both">%s</ol>' % qi)

    # ANSWERS
    def li(lst):
        return '<ol class="ansl">%s</ol>' % ''.join('<li>%s</li>' % x for x in lst)
    a1 = '<h2>Page %d – end marks</h2>%s' % (nums['ends'], li([full(it) + (' <span class="sm">(or !)</span>' if end_rule(it) == 'command' else '') for it in ends]))
    a1 += '<h2>Page %d – what kind of sentence?</h2><p>%s</p>' % (nums['kinds'], ' &nbsp;·&nbsp; '.join(
        '%d. %s %s' % (n + 1, TYPE_NAME[end_rule(it)], '. or !' if end_rule(it) == 'command' else it['gaps'][-1][0]) for n, it in enumerate(kinds)))
    a1 += '<h2>Page %d – commas in lists</h2>%s' % (nums['lists'], li([full(it) for it in lists]))
    a1 += '<h2>Page %d – commas after openers</h2>%s<p class="sm">The opener to underline is everything before the coloured comma.</p>' % (nums['openers'], li([full(it) for it in openers]))
    a2 = ''
    for k, group in enumerate(passages, 1):
        a2 += '<h2>Page %d – fix the passage %d</h2>%s' % (nums['pass%d' % k], k, li([full(it) for it in group]))
    sp = []
    for n, (it, mk) in enumerate(spot):
        sp.append('✓' if not mk else '✗ %s <span class="sm">(%s)</span>' % (full(it), mk[1]))
    a2 += '<h2>Page %d – spot the mistake</h2>%s' % (nums['spot'], li(sp))
    a2 += '<h2>Page %d – write your own</h2><p>Answers will vary. Check for a capital letter, the right end mark, commas between list items and a comma after the opener.</p>' % nums['write']
    qa = ['%d. %s) %s' % (n + 1, {'.': 'a', '?': 'b', '!': 'c'}[it['gaps'][-1][0]], MARK_NAME[it['gaps'][-1][0]]) for n, it in enumerate(quiz_end)]
    qa += ['%d. %s)' % (n + 7, q['ans']) for n, q in enumerate(quiz_comma)]
    a2 += '<h2>Page %d – quiz</h2><p>%s</p>' % (nums['quiz'], ' &nbsp;·&nbsp; '.join(qa))
    page('ANSWERS', 'Answers', '<div class="ans">%s</div>' % a1)
    page('ANSWERS', 'Answers (continued)', '<div class="ans">%s</div>' % a2)

    qr = qr_svg('https://' + TOOL_URL)
    last = ('<h1>Practise on screen</h1><div class="rule"></div><div class="qrrow"><div class="qr">%s</div><div><p class="lead">Open the free Punctuation Fixer. '
            'Tap a gap, tap a mark, and every mark is checked straight away with a reason. Level 3 hides the capital letters until you end each sentence. '
            'Teacher mode shows every missing mark on the whiteboard. Every sentence in this pack comes from the tool.</p><p class="url">https://%s</p></div></div>'
            '<h1 style="margin-top:14mm">Terms of use</h1><div class="rule"></div>'
            '<p>This pack is for one teacher. You may print and copy it for your own classroom or for home use with your own children or pupils.</p>'
            '<p>Please do not share, resell or upload this pack, or any part of it, to any website, shared drive or file-sharing service. Colleagues are welcome to buy their own copy.</p>'
            '<p>© Ellis Knowledge Studio. All rights reserved.</p>'
            '<p style="margin-top:6mm"><b>More packs:</b> ellisknowledgestudio.com/educational-resources</p>' % (qr, TOOL_URL))
    cover_marks = ''.join('<span class="cm"><b>%s</b><i>%s</i></span>' % (m, n) for m, n in [('.', 'Full stop'), (',', 'Comma'), ('?', 'Question mark'), ('!', 'Exclamation mark')])
    demo = next(it for it in items if it['id'] == 'P3-062') if any(it['id'] == 'P3-062' for it in items) else passages[0][0]
    css = history.CSS + wcp.EXTRA_CSS + EXTRA_CSS
    doc = ['<!DOCTYPE html><html lang="en-GB"><head><meta charset="UTF-8"><title>%s</title><style>%s\n%s\n:root{--era:%s}</style></head><body>' % (
        TITLE, history.fonts_css(fonts), css, ACCENT)]
    doc.append('<div class="page cover"><div class="band"><div class="eyebrow">ELLIS KNOWLEDGE STUDIO · ENGLISH PRACTICE PACK</div><h1>Punctuation Fixer</h1>'
               '<div class="dates">Full stops, commas, question and exclamation marks</div></div><div class="cmarks">%s</div>'
               '<div class="cpass">%s</div>'
               '<div class="chips"><span>KS2 Punctuation</span><span>Ages 7-12</span><span>3 levels</span><span>Learn · Practise · Test · Answers</span></div>'
               '<div class="works"><div class="cqr">%s</div>Works with the free Punctuation Fixer at %s</div><div class="brand">Ellis Knowledge Studio</div></div>'
               % (cover_marks, full(demo).replace('color:#C98A00', 'color:#F4B942').replace('color:#1F6FC9', 'color:#6FB7FF').replace('color:#1E8C57', 'color:#4CC38A').replace('color:#7350C9', 'color:#B79CFF'), qr, TOOL_URL))
    for n, (tag, heading, body) in enumerate(pages, 2):
        doc.append('<div class="page"><span class="tag">%s</span><h1>%s</h1><div class="rule"></div>%s<div class="foot"><span>%s · © Ellis Knowledge Studio</span><span>%s</span><span>Page %d</span></div></div>'
                   % (tag, e(heading), body, TITLE, TOOL_URL, n))
    doc.append('<div class="page">%s<div class="foot"><span>%s · © Ellis Knowledge Studio</span><span>%s</span><span>Page %d</span></div></div></body></html>' % (last, TITLE, TOOL_URL, len(pages) + 2))
    os.makedirs(os.path.join(out, 'html'), exist_ok=True)
    fname = '%s - A4' % TITLE
    open(os.path.join(out, 'html', fname + '.html'), 'w', encoding='utf-8').write(''.join(doc))
    report = {'file': fname, 'pages_inside': len(pages), 'pages_total': len(pages) + 2,
              'used': sorted(used), 'quiz_end': [(it['id'], it['gaps'][-1][0]) for it in quiz_end],
              'quiz_comma': [(q['it']['id'], q['ans'], q['opts']) for q in quiz_comma],
              'spot': [(it['id'], bool(mk), plain(it['words'], mk[0]) if mk else None) for it, mk in spot]}
    json.dump(report, open(os.path.join(out, 'punctuation-pack.json'), 'w'), indent=1)
    return report


EXTRA_CSS = """
.bigmark { font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: 20pt; color: #0A1330; line-height: 1; }
.wc .ex { font-size: 10.5pt; font-weight: 600; margin-top: 1.5mm; }
.rule3 { display: grid; gap: 4mm; }
.rc { border: .5mm solid; border-left-width: 2.4mm; border-radius: 2.5mm; padding: 3mm 4.5mm; }
.rc h3 { font-size: 14pt; margin-bottom: 1mm; }
.rc p { margin: 0 0 1.4mm; }
.rc .ex { font-size: 11.5pt; font-weight: 600; }
b.add { font-weight: 800; }
ol.big > li { font-size: 13pt; line-height: 2.25; margin-bottom: 1.2mm; }
ol.wide > li { line-height: 2.6; margin-bottom: 3mm; word-spacing: 2.5mm; }
.mbox { display: inline-block; width: 7mm; height: 7mm; border: .45mm solid #0A1330; border-radius: 1.2mm; vertical-align: -1.5mm; margin-left: 1.5mm; }
.kt td, .kt th { font-size: 10.6pt; padding: 2.2mm 2.4mm; vertical-align: middle; }
.kt td.blank3 { width: 38mm; }
.pfp { display: flex; gap: 3mm; align-items: flex-start; font-size: 13pt; line-height: 2.4; word-spacing: 2.5mm; background: #fff; margin: 3mm 0 5mm; }
.pfp p { margin: 0; }
.pfp .n { flex: none; margin-top: 2.5mm; }
.ansl { margin: 0 0 1mm; padding-left: 5.5mm; }
.ansl li { margin-bottom: .6mm; }
.quiz .opts.o3 { grid-template-columns: repeat(3, 1fr); }
.quiz .opts.o1 { grid-template-columns: 1fr; gap: .4mm; }
.quiz > li { margin-bottom: 2.2mm; }
.cmarks { display: flex; justify-content: center; gap: 5mm; padding: 20mm 10mm 8mm; }
.cm { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 36mm; height: 40mm; border: .8mm solid #F4B942; border-radius: 4mm; }
.cm b { font-family: 'Baloo 2', sans-serif; font-size: 60pt; line-height: .9; color: #F4B942; }
.cm i { font-style: normal; font-weight: 700; font-size: 9pt; color: #C7D2EE; margin-top: 2mm; }
.cpass { margin: 6mm 22mm 12mm; padding: 6mm 8mm; background: #16234E; border-radius: 4mm; font-size: 15pt; line-height: 1.7; font-weight: 600; text-align: center; }
"""


def main():
    out, fonts = sys.argv[1], sys.argv[2]
    if os.path.abspath(out).startswith(ROOT + os.sep):
        sys.exit('OUT must be outside the repo: the pack is a paid product and the repo is public.')
    r = build(out, fonts)
    print('%s: %d pages inside (+ cover and terms), %d pages in all' % (r['file'], r['pages_inside'], r['pages_total']))


if __name__ == '__main__':
    main()
