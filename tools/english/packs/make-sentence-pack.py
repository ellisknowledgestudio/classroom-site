#!/usr/bin/env python3
"""Build the Sentence Builder Practice Pack (A4) as an HTML page, ready to print to PDF.

Every sentence and answer comes from english/sentence-builder/items.json, the same bank the tool uses, so the
pack and the tool always agree. Items are picked with a fixed shuffle and none is used twice in the practice
pages (the clause cards reuse clauses, as they are for building with).

Usage (from the repo root), with OUT a folder OUTSIDE the repo (the pack is a paid product, the repo is public):
  python3 tools/english/packs/make-sentence-pack.py OUT FONTS   # FONTS: node_modules with @fontsource/baloo-2, nunito-sans
  node tools/history/packs/render.js pdf OUT                    # OUT/pdf/Sentence Builder Practice Pack - A4.pdf

Page plan: cover; LEARN clauses and sentence types; LEARN clause cards; PRACTISE simple, compound or complex;
PRACTISE find the clauses; PRACTISE join with and, but, or, so; PRACTISE choose the conjunction; PRACTISE flip it;
PRACTISE finish the sentence; PRACTISE upgrade the paragraph; TEST quiz; ANSWERS (two pages); practise on screen
and terms of use.
"""
import importlib.util, json, os, random, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
TOOL_URL = 'classroom.ellisknowledgestudio.com/english/sentence-builder/'
TITLE = 'Sentence Builder Practice Pack'
ACCENT = '#F4B942'
MAIN, SUB, CONJ = '#1F6FC9', '#1E8C57', '#C98A00'
COORD = ['and', 'but', 'or', 'so']
SUBORD = ['because', 'when', 'if', 'although', 'until', 'before', 'after', 'while']


def _load(name, rel):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, rel))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


history = _load('history_packs', 'tools/history/packs/make-packs.py')
wcp = _load('word_class_pack', 'tools/english/packs/make-word-class-pack.py')
e, qr_svg = wcp.e, wcp.qr_svg


def plain(segs):
    out = ''
    for i, s in enumerate(segs):
        out += (s['t'] if s['k'] == 'p' else (' ' if i else '') + s['t'])
    return out


def marked(segs):
    """Answer key: main clauses underlined in blue, subordinate clauses in green, conjunctions in gold."""
    out = ''
    for i, s in enumerate(segs):
        if s['k'] == 'p':
            out += e(s['t'])
            continue
        sp = ' ' if i else ''
        if s['k'] == 'c':
            out += sp + '<b style="color:%s">%s</b>' % (CONJ, e(s['t']))
        else:
            t = e(s['t'])
            if s.get('conj'):
                t = '<b style="color:%s">%s</b>%s' % (CONJ, e(s['conj']), e(s['t'][len(s['conj']):]))
            col = MAIN if s['k'] == 'm' else SUB
            out += sp + '<span style="border-bottom:.6mm solid %s">%s</span>' % (col, t)
    return out


def build(out, fonts):
    items = json.load(open(os.path.join(ROOT, 'english/sentence-builder/items.json'), encoding='utf-8'))['items']
    rng = random.Random('sentence-builder-pack')
    pools = {lv: [it for it in items if it['level'] == lv] for lv in (1, 2, 3)}
    for lv in pools:
        rng.shuffle(pools[lv])
    used = set()

    def take(pool, n, test=lambda it: True):
        got = [it for it in pool if it['id'] not in used and test(it)][:n]
        if len(got) < n:
            sys.exit('Not enough items for a page (wanted %d, found %d)' % (n, len(got)))
        used.update(it['id'] for it in got)
        return got

    typ = lambda t: (lambda it: it['type'] == t)
    quiz_types = take(pools[1], 2, typ('simple')) + take(pools[1], 2, typ('compound')) + take(pools[1], 2, typ('complex'))
    sort = take(pools[1], 4, typ('simple')) + take(pools[1], 4, typ('compound')) + take(pools[1], 4, typ('complex'))
    rng.shuffle(sort)
    clauses = take(pools[1], 4, typ('compound')) + take(pools[1], 4, typ('complex'))
    rng.shuffle(clauses)
    quiz_conj = take(pools[2], 3) + take(pools[3], 3)
    joins = take(pools[2], 10)
    choose = take(pools[3], 10)
    flips = take(pools[3], 6)
    quiz = [('type', it) for it in quiz_types] + [('conj', it) for it in quiz_conj]
    rng.shuffle(quiz)
    qrows = []
    for kind, it in quiz:
        if kind == 'type':
            opts = ['simple', 'compound', 'complex']
            qrows.append({'kind': kind, 'it': it, 'q': plain(it['segs']), 'opts': [o.capitalize() for o in opts], 'ans': 'abc'[opts.index(it['type'])]})
        else:
            group = COORD if it['level'] == 2 else SUBORD
            right = it['ok'][0]
            opts = [right] + rng.sample([c for c in group if c not in it['ok']], 2)
            rng.shuffle(opts)
            first, second = (it['a'], it['b']) if it['level'] == 2 else (it['main'], it['sub'])
            q = '%s ________ %s' % (first[:-1] if first[-1] in '.?!' else first, second[0].lower() + second[1:] if second.split(' ')[0] not in ('I', "I'll") else second)
            qrows.append({'kind': kind, 'it': it, 'q': q, 'opts': opts, 'ans': 'abc'[opts.index(right)]})

    pages = []

    def page(tag, heading, body):
        pages.append((tag, heading, body))

    def li(lst):
        return '<ol class="ansl">%s</ol>' % ''.join('<li>%s</li>' % x for x in lst)

    page('LEARN', 'Clauses and sentence types',
         '<p class="lead">A <b>clause</b> is a group of words with a verb in it. How many clauses a sentence has, and how they are joined, tells you what type of sentence it is.</p>'
         '<div class="two"><div class="rc" style="border-color:%s"><h3 style="color:%s">Main clause</h3><p>Makes sense on its own. It could be a sentence by itself.</p><p class="ex">we stayed inside</p></div>'
         '<div class="rc" style="border-color:%s"><h3 style="color:%s">Subordinate clause</h3><p>Starts with a subordinating conjunction and does <b>not</b> make sense on its own.</p><p class="ex">because it was snowing</p></div></div>'
         '<table class="types"><tr><th>Type</th><th>What it has</th><th>Example</th></tr>'
         '<tr><td><b>Simple</b></td><td>one main clause</td><td>%s</td></tr>'
         '<tr><td><b>Compound</b></td><td>two main clauses joined by <b>and, but, or, so</b></td><td>%s</td></tr>'
         '<tr><td><b>Complex</b></td><td>a main clause and a subordinate clause</td><td>%s</td></tr></table>'
         '<h2>Joining words</h2><div class="two"><div class="box" style="margin:0"><b>Coordinating conjunctions</b> join two main clauses:<br><span class="cj">and</span> adds &nbsp; '
         '<span class="cj">but</span> contrasts &nbsp; <span class="cj">or</span> gives a choice &nbsp; <span class="cj">so</span> shows a result</div>'
         '<div class="box" style="margin:0"><b>Subordinating conjunctions</b> start a subordinate clause:<br>%s</div></div>'
         '<div class="box"><b>Comma rule:</b> when the subordinate clause comes <b>first</b>, put a comma after it. <i>When the bell rang, everyone lined up.</i></div>'
         % (MAIN, MAIN, SUB, SUB, marked(pools[1][0]['segs']) if pools[1][0]['type'] == 'simple' else 'The bus arrived late.',
            'The shop was closed <b style="color:%s">so</b> we went home.' % CONJ, 'We stayed inside <b style="color:%s">because</b> it was snowing.' % CONJ,
            ' '.join('<span class="cj">%s</span>' % c for c in SUBORD)))

    card_src = choose[:5]
    cards = ''.join('<div class="ccard m">%s</div>' % e(it['main'][:-1]) for it in card_src)
    cards += ''.join('<div class="ccard s">%s</div>' % e(it['sub'][0].lower() + it['sub'][1:-1] if it['sub'].split(' ')[0] not in ('I',) else it['sub'][:-1]) for it in card_src)
    cards += ''.join('<div class="ccard c">%s</div>' % c for c in ['because', 'when', 'if', 'although', 'until', 'before', 'after', 'while', 'and', 'but'])
    page('LEARN', 'Clause cards',
         '<p>Cut out the cards. Join a <b style="color:%s">main clause</b> and a <b style="color:%s">subordinate idea</b> with a <b style="color:%s">conjunction</b> card. '
         'Can you make a sentence that makes sense? Can you flip it round, with the subordinate clause first?</p><div class="cards3">%s</div>' % (MAIN, SUB, CONJ, cards))

    nums = {}
    nums['sort'] = len(pages) + 2
    page('PRACTISE', 'Simple, compound or complex?',
         '<p>Read each sentence. Tick the type of sentence it is.</p><table class="kt"><tr><th>Sentence</th><th>Simple</th><th>Compound</th><th>Complex</th></tr>%s</table>'
         % ''.join('<tr><td>%d. %s</td><td class="tk"></td><td class="tk"></td><td class="tk"></td></tr>' % (n + 1, e(plain(it['segs']))) for n, it in enumerate(sort)))
    nums['clauses'] = len(pages) + 2
    page('PRACTISE', 'Find the clauses',
         '<p>Underline each <b style="color:%s">main clause</b> in blue and each <b style="color:%s">subordinate clause</b> in green. Circle the <b style="color:%s">conjunction</b>. '
         'Then write whether the sentence is compound or complex.</p><ol class="q big">%s</ol>'
         % (MAIN, SUB, CONJ, ''.join('<li>%s <span class="tbox">compound / complex</span></li>' % e(plain(it['segs'])) for it in clauses)))
    nums['join'] = len(pages) + 2
    page('PRACTISE', 'Join with and, but, or, so',
         '<p>Join each pair into one compound sentence. Choose <b>and</b>, <b>but</b>, <b>or</b> or <b>so</b>. Think: adding, contrast, choice or result?</p><ol class="q">%s</ol>'
         % ''.join('<li>%s &nbsp;+&nbsp; %s<div class="lines"><div></div></div></li>' % (e(it['a']), e(it['b'])) for it in joins))
    nums['choose'] = len(pages) + 2
    page('PRACTISE', 'Choose the conjunction',
         '<p>Fill each gap with a conjunction from the box to make a complex sentence. Some gaps have more than one good answer.</p><div class="bank">%s</div><ol class="q big">%s</ol>'
         % (' &nbsp;·&nbsp; '.join(SUBORD), ''.join('<li>%s <span class="blank"></span> %s</li>' % (e(it['main'][:-1]), e(it['sub'][0].lower() + it['sub'][1:] if it['sub'].split(' ')[0] not in ('I',) else it['sub'])) for it in choose)))
    nums['flip'] = len(pages) + 2
    page('PRACTISE', 'Flip it',
         '<p>Rewrite each complex sentence with the subordinate clause first. Remember the comma after it!</p>'
         '<p class="eg2"><b>Example:</b> We stayed indoors because it was raining. → <b>Because it was raining, we stayed indoors.</b></p><ol class="q">%s</ol>'
         % ''.join('<li>%s<div class="lines"><div></div></div></li>' % e(it['joined'][it['ok'][0]]) for it in flips))
    starters = ['Although it was raining,', 'When the alarm went off,', 'If I could fly,', 'Because the bus was late,', 'Before the sun came up,',
                'While everyone was asleep,', 'After the match finished,', 'Until the teacher arrived,']
    nums['finish'] = len(pages) + 2
    page('PRACTISE', 'Finish the sentence',
         '<p>Each subordinate clause needs a main clause to finish the sentence. Add one that makes sense, then underline the main clause.</p><ol class="q">%s</ol>'
         '<h2>Now start your own</h2><p>Write two complex sentences of your own that start with a subordinate clause.</p><div class="lines"><div></div><div></div></div>'
         % ''.join('<li>%s<div class="lines"><div></div></div></li>' % e(s) for s in starters))
    para = ('Sam woke up. It was Saturday. The sun was shining. He wanted to go to the beach. His bike had a flat tyre. '
            'He asked his dad for help. They fixed it together. Sam cycled to the beach. He swam in the sea. It was cold.')
    nums['upgrade'] = len(pages) + 2
    page('PRACTISE', 'Upgrade the paragraph',
         '<p>This paragraph is all simple sentences, so it sounds choppy. Rewrite it using at least <b>two compound</b> and <b>three complex</b> sentences. '
         'You may change the order of the ideas.</p><div class="passage pfp"><p>%s</p></div><div class="lines tall">%s</div>'
         '<div class="box"><b>Check:</b> ☐ two compound sentences (and, but, or, so) ☐ three complex sentences (because, when, if, although...) ☐ a comma after any subordinate clause that comes first</div>'
         % (e(para), ''.join('<div></div>' for _ in range(11))))
    nums['quiz'] = len(pages) + 2
    page('TEST', 'Quiz',
         '<div class="score">Score: ____ / %d</div><p>For a sentence, circle its type. For a gap, circle the best conjunction.</p><ol class="q quiz" style="clear:both">%s</ol>'
         '<div class="box"><b>Exit ticket:</b> explain the difference between a main clause and a subordinate clause.<div class="lines"><div></div></div></div>'
         % (len(qrows), ''.join('<li>%s<div class="opts o3">%s</div></li>' % (e(q['q']), ''.join('<span>%s) %s</span>' % ('abc'[k], e(o)) for k, o in enumerate(q['opts']))) for q in qrows)))

    a1 = '<h2>Page %d – simple, compound or complex?</h2><p>%s</p>' % (nums['sort'], ' &nbsp;·&nbsp; '.join('%d. %s' % (n + 1, it['type']) for n, it in enumerate(sort)))
    a1 += '<h2>Page %d – find the clauses</h2><p class="sm">Main clauses in blue, subordinate clauses in green, conjunctions in gold.</p>%s' % (
        nums['clauses'], li(['%s <b>(%s)</b>' % (marked(it['segs']), it['type']) for it in clauses]))
    a1 += '<h2>Page %d – join with and, but, or, so</h2>%s' % (nums['join'], li([' <span class="sm">or</span> '.join(e(it['joined'][c]) for c in it['ok']) for it in joins]))
    a2 = '<h2>Page %d – choose the conjunction</h2>%s' % (nums['choose'], li([' <span class="sm">or</span> '.join(e(it['joined'][c]) for c in it['ok']) for it in choose]))
    a2 += '<h2>Page %d – flip it</h2>%s' % (nums['flip'], li([e(it['flipped'][it['ok'][0]]) for it in flips]))
    a2 += '<h2>Pages %d and %d – finish the sentence, upgrade the paragraph</h2><p>Answers will vary. Check that each main clause makes sense on its own, that the conjunction fits the meaning, and that a comma follows a subordinate clause at the start.</p>' % (nums['finish'], nums['upgrade'])
    a2 += '<h2>Page %d – quiz</h2><p>%s</p><p>Exit ticket: a main clause makes sense on its own; a subordinate clause starts with a word like because or when and does not make sense on its own.</p>' % (
        nums['quiz'], ' &nbsp;·&nbsp; '.join('%d. %s) %s' % (n + 1, q['ans'], e(q['opts']['abc'.index(q['ans'])])) for n, q in enumerate(qrows)))
    page('ANSWERS', 'Answers', '<div class="ans">%s</div>' % a1)
    page('ANSWERS', 'Answers (continued)', '<div class="ans">%s</div>' % a2)

    qr = qr_svg('https://' + TOOL_URL)
    last = ('<h1>Practise on screen</h1><div class="rule"></div><div class="qrrow"><div class="qr">%s</div><div><p class="lead">Open the free Sentence Builder. '
            'Sort sentences into simple, compound and complex, join clauses with the right conjunction, and watch the main and subordinate clauses light up. '
            'Every sentence in this pack comes from the tool.</p><p class="url">https://%s</p></div></div>'
            '<h1 style="margin-top:14mm">Terms of use</h1><div class="rule"></div>'
            '<p>This pack is for one teacher. You may print and copy it for your own classroom or for home use with your own children or pupils.</p>'
            '<p>Please do not share, resell or upload this pack, or any part of it, to any website, shared drive or file-sharing service. Colleagues are welcome to buy their own copy.</p>'
            '<p>© Ellis Knowledge Studio. All rights reserved.</p>'
            '<p style="margin-top:6mm"><b>More packs:</b> ellisknowledgestudio.com/educational-resources</p>' % (qr, TOOL_URL))
    demo = next(it for it in items if it['level'] == 3 and it['ok'][0] == 'because')
    cover = ('<div class="cbuild"><span class="cc m">%s</span><span class="cc c">because</span><span class="cc s">%s</span></div>'
             '<div class="cres">%s</div>' % (e(demo['main'][:-1]), e(demo['sub'][0].lower() + demo['sub'][1:-1]), e(demo['joined']['because'])))
    css = history.CSS + wcp.EXTRA_CSS + EXTRA_CSS
    doc = ['<!DOCTYPE html><html lang="en-GB"><head><meta charset="UTF-8"><title>%s</title><style>%s\n%s\n:root{--era:%s}</style></head><body>' % (
        TITLE, history.fonts_css(fonts), css, ACCENT)]
    doc.append('<div class="page cover"><div class="band"><div class="eyebrow">ELLIS KNOWLEDGE STUDIO · ENGLISH PRACTICE PACK</div><h1>Sentence Builder</h1>'
               '<div class="dates">Simple, compound and complex sentences</div></div>%s'
               '<div class="chips"><span>KS2/KS3 Grammar</span><span>Ages 8-13</span><span>Clause cards</span><span>Learn · Practise · Test · Answers</span></div>'
               '<div class="works"><div class="cqr">%s</div>Works with the free Sentence Builder at %s</div><div class="brand">Ellis Knowledge Studio</div></div>'
               % (cover, qr, TOOL_URL))
    for n, (tag, heading, body) in enumerate(pages, 2):
        doc.append('<div class="page"><span class="tag">%s</span><h1>%s</h1><div class="rule"></div>%s<div class="foot"><span>%s · © Ellis Knowledge Studio</span><span>%s</span><span>Page %d</span></div></div>'
                   % (tag, e(heading), body, TITLE, TOOL_URL, n))
    doc.append('<div class="page">%s<div class="foot"><span>%s · © Ellis Knowledge Studio</span><span>%s</span><span>Page %d</span></div></div></body></html>' % (last, TITLE, TOOL_URL, len(pages) + 2))
    os.makedirs(os.path.join(out, 'html'), exist_ok=True)
    fname = '%s - A4' % TITLE
    open(os.path.join(out, 'html', fname + '.html'), 'w', encoding='utf-8').write(''.join(doc))
    report = {'file': fname, 'pages_inside': len(pages), 'pages_total': len(pages) + 2, 'used': sorted(used),
              'quiz': [(q['it']['id'], q['kind'], q['q'], q['opts'], q['ans']) for q in qrows]}
    json.dump(report, open(os.path.join(out, 'sentence-pack.json'), 'w'), indent=1, ensure_ascii=False)
    return report


EXTRA_CSS = """
.rc { border: .5mm solid; border-left-width: 2.4mm; border-radius: 2.5mm; padding: 3mm 4.5mm; }
.rc h3 { font-size: 14pt; margin-bottom: 1mm; }
.rc p { margin: 0 0 1.4mm; }
.rc .ex { font-size: 12pt; font-weight: 700; }
.types td, .types th { font-size: 10.5pt; padding: 2mm 2.6mm; }
.cj { display: inline-block; border: .35mm solid #C98A00; color: #8A5E00; border-radius: 99px; padding: 0 2.6mm; margin: .6mm .4mm; font-weight: 800; }
.cards3 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; margin-top: 3mm; }
.ccard { border: .45mm dashed #6F7C99; border-radius: 2.5mm; height: 24mm; display: flex; align-items: center; justify-content: center; text-align: center; padding: 2mm 3mm; font-weight: 700; font-size: 11pt; line-height: 1.3; }
.ccard.m { border-top: 2mm solid #1F6FC9; }
.ccard.s { border-top: 2mm solid #1E8C57; }
.ccard.c { border-top: 2mm solid #C98A00; font-family: 'Baloo 2', sans-serif; font-size: 15pt; color: #8A5E00; }
.kt td, .kt th { font-size: 10.6pt; padding: 2.4mm 2.4mm; vertical-align: middle; }
.kt td.tk { width: 19mm; }
ol.big > li { font-size: 12.5pt; line-height: 2.1; margin-bottom: 2mm; }
.tbox { display: inline-block; font-size: 9.5pt; border: .3mm solid #8C97AB; border-radius: 99px; padding: 0 3mm; color: #4A5673; margin-left: 2mm; line-height: 1.6; }
.blank { display: inline-block; min-width: 28mm; border-bottom: .4mm solid #0A1330; height: 1em; }
.bank { border: .4mm solid var(--era); border-radius: 2.5mm; padding: 1.8mm 3mm; font-weight: 700; margin: 1mm 0 3mm; text-align: center; }
.eg2 { background: #FFFBF0; border: .4mm solid var(--era); border-radius: 2.5mm; padding: 2mm 4mm; }
.pfp { font-size: 12pt; line-height: 1.8; background: #FFFBF0; }
.pfp p { margin: 0; }
.lines.tall div { height: 9.5mm; }
.quiz .opts.o3 { grid-template-columns: repeat(3, 1fr); }
.quiz > li { margin-bottom: 2.6mm; }
.ansl { margin: 0 0 1mm; padding-left: 5.5mm; }
.ansl li { margin-bottom: .7mm; line-height: 1.5; }
.cbuild { display: flex; justify-content: center; align-items: center; gap: 4mm; padding: 26mm 12mm 8mm; flex-wrap: wrap; }
.cc { border-radius: 3mm; padding: 5mm 6mm; font-weight: 800; font-size: 15pt; color: #0A1330; }
.cc.m { background: #6FB7FF; } .cc.s { background: #4CC38A; } .cc.c { background: #F4B942; font-family: 'Baloo 2', sans-serif; font-size: 20pt; }
.cres { text-align: center; margin: 6mm 20mm 14mm; padding: 5mm; background: #16234E; border-radius: 4mm; font-size: 16pt; font-weight: 700; }
"""


def main():
    out, fonts = sys.argv[1], sys.argv[2]
    if os.path.abspath(out).startswith(ROOT + os.sep):
        sys.exit('OUT must be outside the repo: the pack is a paid product and the repo is public.')
    r = build(out, fonts)
    print('%s: %d pages inside (+ cover and terms), %d pages in all' % (r['file'], r['pages_inside'], r['pages_total']))


if __name__ == '__main__':
    main()
