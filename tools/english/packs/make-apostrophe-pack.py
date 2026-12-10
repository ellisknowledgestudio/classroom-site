#!/usr/bin/env python3
"""Build the Apostrophe Trainer Practice Pack (A4) as an HTML page, ready to print to PDF.

Every sentence and answer comes from english/apostrophe-trainer/items.json, the same bank the tool uses,
so the pack and the tool always agree. Items are picked with a fixed shuffle and none is used twice.
The rewrite phrases and the fix-the-error sentences are made from items by fixed rules, so their answers
are worked out, not typed.

Usage (from the repo root), with OUT a folder OUTSIDE the repo (the pack is a paid product, the repo is public):
  python3 tools/english/packs/make-apostrophe-pack.py OUT FONTS   # FONTS: node_modules with @fontsource/baloo-2, nunito-sans
  node tools/history/packs/render.js pdf OUT                      # OUT/pdf/Apostrophe Trainer Practice Pack - A4.pdf

Page plan: cover; LEARN two jobs; LEARN rule cards; PRACTISE make the contraction; PRACTISE missing letters;
PRACTISE one owner or many; PRACTISE rewrite with an apostrophe; PRACTISE the traps; PRACTISE fix the errors;
PRACTISE write your own; POSTER common apostrophe errors; TEST quiz; ANSWERS (two pages); practise on screen
and terms of use.
"""
import importlib.util, json, os, random, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
TOOL_URL = 'classroom.ellisknowledgestudio.com/english/apostrophe-trainer/'
TITLE = 'Apostrophe Trainer Practice Pack'
ACCENT = '#F4B942'


def _load(name, rel):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, rel))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


history = _load('history_packs', 'tools/history/packs/make-packs.py')
wcp = _load('word_class_pack', 'tools/english/packs/make-word-class-pack.py')
e, qr_svg = wcp.e, wcp.qr_svg

WHY_NAME = {'c': 'Letters missing', 's': 'One owner', 'p': 'More than one owner', 'n': 'No apostrophe'}
WHY_CODE = {'c': 'L', 's': '1', 'p': 'M', 'n': 'N'}
COLOUR = {'c': '#1F6FC9', 's': '#1E8C57', 'p': '#7350C9', 'n': '#C8641A'}
# make the contraction: fixed full forms and their contractions
CONTRACT = [('do not', "don't"), ('cannot', "can't"), ('I am', "I'm"), ('we are', "we're"), ('it is', "it's"), ('they are', "they're"),
            ('will not', "won't"), ('should not', "shouldn't"), ('I have', "I've"), ('let us', "let's"), ('you are', "you're"), ('has not', "hasn't")]


def gap(it, fill=None, cls='blank'):
    a, b = it['sentence'].split('___')
    mid = '<span class="%s">%s</span>' % (cls, e(fill) if fill else '')
    return e(a) + mid + e(b)


def options(rng, it):
    opts = [it['answer']] + list(it['wrong'])
    rng.shuffle(opts)
    return opts


def owner_phrase(it):
    """'the bone belonging to one dog' -> 'the dog's bone', from a possession item. None if it does not work."""
    m = re.search(r'___ (\w+)', it['sentence'])
    if not m or m.group(1) in ('changing',):
        return None
    thing = m.group(1)
    who = it['clue'] or it['arg']
    who = re.sub(r'^for ', '', who)
    named = it['arg'][0].isupper()
    q = 'the %s belonging to %s' % (thing, who if not named else it['arg'])
    a = ('%s %s' % (it['answer'], thing)) if named else ('the %s %s' % (it['answer'], thing))
    return q, a


def build(out, fonts):
    items = json.load(open(os.path.join(ROOT, 'english/apostrophe-trainer/items.json'), encoding='utf-8'))['items']
    rng = random.Random('apostrophe-trainer-pack')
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

    poss = lambda it: it['why'] in 'sp'
    quiz = take(pools[1], 4) + take(pools[2], 1, lambda it: it['why'] == 'n') + take(pools[2], 3, poss) + take(pools[3], 4, lambda it: it['why'] in 'cn')
    rng.shuffle(quiz)
    missing = take(pools[1], 12)
    owners = take(pools[2], 3, lambda it: it['why'] == 'n') + take(pools[2], 7, poss)
    rng.shuffle(owners)
    rewrite = take(pools[2] + pools[3], 10, lambda it: poss(it) and owner_phrase(it))
    traps = take(pools[3], 10, lambda it: it['why'] in 'cn')
    fix_src = take(pools[3], 8)
    fixes = []
    for k, it in enumerate(fix_src):
        wrong = None if k in (2, 6) else it['wrong'][0]
        fixes.append((it, wrong))

    pages = []

    def page(tag, heading, body):
        pages.append((tag, heading, body))

    # LEARN two jobs
    page('LEARN', 'The apostrophe has two jobs',
         '<p class="lead">An apostrophe looks like a comma floating at the top of a word: <b>\'</b>. It only ever does two jobs.</p>'
         '<div class="two"><div class="rc" style="border-color:%s"><h3 style="color:%s">Job 1: letters are missing</h3>'
         '<p>When we squash two words together to make a <b>contraction</b>, the apostrophe goes exactly where the letters were taken out.</p>'
         '<p class="ex">do not → do<b>n\'t</b><br>I am → I<b>\'m</b><br>it is → it<b>\'s</b><br>will not → <b>won\'t</b> (a tricky one)</p></div>'
         '<div class="rc" style="border-color:%s"><h3 style="color:%s">Job 2: something belongs</h3>'
         '<p>To show that something belongs to someone (<b>possession</b>), add an apostrophe to the owner.</p>'
         '<p class="ex">the bone of one dog → the <b>dog\'s</b> bone<br>the kennels of lots of dogs → the <b>dogs\'</b> kennels<br>the playground of the children → the <b>children\'s</b> playground</p></div></div>'
         '<h2>Where does it go when something belongs?</h2>'
         '<table><tr><th>Owner</th><th>Rule</th><th>Example</th></tr>'
         '<tr><td>One owner</td><td>add <b>\'s</b></td><td>the cat\'s tail · Tom\'s coat</td></tr>'
         '<tr><td>More than one owner, plural ends in s</td><td>add <b>\'</b> after the s</td><td>the cats\' bowls · the girls\' toilets</td></tr>'
         '<tr><td>More than one owner, plural does not end in s</td><td>add <b>\'s</b></td><td>the children\'s toys · the men\'s room</td></tr></table>'
         '<div class="box"><b>Never use an apostrophe just to make a plural.</b> One apple, two apples. Not two apple\'s! '
         'And remember the trap words: <b>its, your, whose</b> and <b>their</b> show belonging with no apostrophe at all.</div>'
         % (COLOUR['c'], COLOUR['c'], COLOUR['s'], COLOUR['s']))

    # LEARN rule cards
    cards = [('c', 'Missing letters', 'The apostrophe goes exactly where letters are missing.', "don't · can't · I'm · we're · won't"),
             ('s', 'One owner', "Add an apostrophe, then s.", "the dog's bone · Priya's birthday"),
             ('p', 'More than one owner', "Plural ends in s: apostrophe after the s. Plural without s: add 's.", "the dogs' kennels · the children's playground"),
             ('n', 'Plurals', 'A word that just means more than one never has an apostrophe.', 'carrots for sale · three brothers'),
             ('n', 'Its or it\'s?', "its = belonging to it. it's = it is or it has.", "The dog wagged its tail. It's raining."),
             ('n', 'Your, whose, their', "No apostrophe for belonging. you're = you are, who's = who is, they're = they are.", "your coat · Who's there? · their lunch")]
    page('LEARN', 'Rule cards',
         '<p style="margin-bottom:3mm">Cut out the cards to keep on your desk, or keep the page whole.</p><div class="rcards">%s</div>'
         % ''.join('<div class="rcard" style="border-top-color:%s"><h3 style="color:%s">%s</h3><p>%s</p><p class="ex">%s</p></div>' % (COLOUR[k], COLOUR[k], h, p, e(x)) for k, h, p, x in cards))

    nums = {}
    nums['make'] = len(pages) + 2
    rows = ''.join('<tr><td>%d. %s</td><td class="blank2"></td></tr>' % (n + 1, e(full)) for n, (full, _) in enumerate(CONTRACT))
    page('PRACTISE', 'Make the contraction',
         '<p>Squash each pair of words into one. Put the apostrophe where the letters are missing.</p>'
         '<table class="kt"><tr><th>Two words</th><th>Contraction</th></tr>%s</table>'
         '<div class="box"><b>Look out:</b> one of these changes more than just a letter or two. Which one?</div>' % rows)
    nums['missing'] = len(pages) + 2
    page('PRACTISE', 'Missing letters',
         '<p>Circle the correct spelling to fill each gap.</p><ol class="q big">%s</ol>'
         % ''.join('<li>%s<div class="choice">%s</div></li>' % (gap(it), ' &nbsp; '.join('<span>%s</span>' % e(o) for o in options(rng, it))) for it in missing))
    nums['owners'] = len(pages) + 2
    page('PRACTISE', 'One owner or many?',
         '<p>Circle the correct spelling. Then tick why: <b>one owner</b>, <b>more than one owner</b>, or <b>no apostrophe</b> (just a plural).</p>'
         '<table class="kt"><tr><th>Sentence</th><th>Circle one</th><th>1</th><th>M</th><th>N</th></tr>%s</table>'
         '<p class="sm">1 = one owner · M = more than one owner · N = no apostrophe</p>'
         % ''.join('<tr><td>%d. %s%s</td><td class="opt3">%s</td><td class="tk"></td><td class="tk"></td><td class="tk"></td></tr>'
                   % (n + 1, gap(it), ' <span class="sm">(%s)</span>' % e(it['clue']) if it['clue'] else '', ' &nbsp; '.join(e(o) for o in options(rng, it)))
                   for n, it in enumerate(owners)))
    nums['rewrite'] = len(pages) + 2
    page('PRACTISE', 'Rewrite with an apostrophe',
         '<p>Rewrite each phrase in a shorter way, using an apostrophe to show who the thing belongs to.</p>'
         '<p class="eg2"><b>Example:</b> the bone belonging to one dog → <b>the dog\'s bone</b></p>'
         '<table class="kt"><tr><th>Long way</th><th>Short way, with an apostrophe</th></tr>%s</table>'
         % ''.join('<tr><td>%d. %s</td><td class="blank4"></td></tr>' % (n + 1, e(owner_phrase(it)[0])) for n, it in enumerate(rewrite)))
    nums['traps'] = len(pages) + 2
    page('PRACTISE', 'The traps',
         '<p>Circle the correct word. <b>Tip:</b> try reading it as <i>it is</i>, <i>you are</i>, <i>who is</i> or <i>they are</i>. If that makes sense, you need the apostrophe.</p>'
         '<ol class="q big">%s</ol>' % ''.join('<li>%s<div class="choice">%s</div></li>' % (gap(it), ' &nbsp; '.join('<span>%s</span>' % e(o) for o in options(rng, it))) for it in traps))
    nums['fix'] = len(pages) + 2
    frows = ''.join('<li>%s%s<div class="lines"><div></div></div></li>' % (gap(it, wrong or it['answer'], 'plain'),
                    ' <span class="sm">(%s)</span>' % e(it['clue']) if it['clue'] else '') for it, wrong in fixes)
    page('PRACTISE', 'Fix the errors',
         '<p>Most of these sentences have an apostrophe mistake. Write the sentence out correctly. If a sentence is already right, write <b>✓ correct</b>.</p>'
         '<ol class="q">%s</ol>' % frows)
    nums['write'] = len(pages) + 2
    tasks = ['a sentence with <b>don\'t</b> and <b>can\'t</b> in it.', 'a sentence about something that belongs to <b>one</b> friend.',
             'a sentence about something that belongs to <b>lots of</b> teachers.', 'a sentence using <b>children\'s</b>.',
             'one sentence using <b>its</b> and another using <b>it\'s</b>.', 'one sentence using <b>your</b> and another using <b>you\'re</b>.']
    page('PRACTISE', 'Write your own',
         '<p>Write each sentence. Check every apostrophe: is a letter missing, or does something belong?</p><ol class="q">%s</ol>'
         % ''.join('<li>Write %s<div class="lines"><div></div><div></div></div></li>' % t for t in tasks))
    nums['poster'] = len(pages) + 2
    errs = [('✗ apple\'s for sale', '✓ apples for sale', 'Plurals never need an apostrophe.'),
            ('✗ The dog wagged it\'s tail.', '✓ The dog wagged its tail.', 'its = belonging to it. it\'s = it is.'),
            ('✗ Is this you\'re coat?', '✓ Is this your coat?', 'you\'re = you are.'),
            ('✗ the dog\'s kennels (lots of dogs)', '✓ the dogs\' kennels', 'More than one owner ending in s: apostrophe after the s.'),
            ('✗ the childrens\' toys', '✓ the children\'s toys', 'children is already plural: add \'s.'),
            ('✗ do\'nt', '✓ don\'t', 'The apostrophe goes where the letter is missing: do not.'),
            ('✗ I could of come.', '✓ I could have come. / I could\'ve come.', 'could\'ve sounds like "could of", but it means could have.'),
            ('✗ Whose there?', '✓ Who\'s there?', 'who\'s = who is.')]
    page('POSTER', 'Common apostrophe errors',
         '<p class="lead">Pin this up! The eight apostrophe mistakes people make most often, and how to fix them.</p><div class="poster">%s</div>'
         % ''.join('<div class="pe"><div class="bad">%s</div><div class="good">%s</div><div class="why">%s</div></div>' % (e(b), e(g), e(w)) for b, g, w in errs))
    nums['quiz'] = len(pages) + 2
    qopts = [options(rng, it) for it in quiz]
    page('TEST', 'Quiz',
         '<div class="score">Score: ____ / %d</div><p>Circle the word that fits the gap.</p><ol class="q quiz" style="clear:both">%s</ol>'
         '<div class="box"><b>Exit ticket:</b> explain the difference between <b>its</b> and <b>it\'s</b> in your own words.<div class="lines"><div></div></div></div>'
         % (len(quiz), ''.join('<li>%s%s<div class="opts o3">%s</div></li>' % (gap(it), ' <span class="sm">(%s)</span>' % e(it['clue']) if it['clue'] else '',
                                                                               ''.join('<span>%s) %s</span>' % ('abc'[k], e(o)) for k, o in enumerate(op)))
                                for it, op in zip(quiz, qopts))))

    # ANSWERS
    def li(lst):
        return '<ol class="ansl">%s</ol>' % ''.join('<li>%s</li>' % x for x in lst)
    a1 = '<h2>Page %d – make the contraction</h2><p>%s</p><p class="sm">The one that changes more: will not → won\'t.</p>' % (
        nums['make'], ' &nbsp;·&nbsp; '.join('%d. %s' % (n + 1, e(c)) for n, (_, c) in enumerate(CONTRACT)))
    a1 += '<h2>Page %d – missing letters</h2>%s' % (nums['missing'], li(['%s <span class="sm">(%s)</span>' % (gap(it, it['answer'], 'answ'), e(it['arg'])) for it in missing]))
    a1 += '<h2>Page %d – one owner or many?</h2>%s' % (nums['owners'], li(['%s · <b>%s</b>' % (gap(it, it['answer'], 'answ'), WHY_CODE[it['why']]) for it in owners]))
    a1 += '<h2>Page %d – rewrite with an apostrophe</h2>%s' % (nums['rewrite'], li([e(owner_phrase(it)[1]) for it in rewrite]))
    a2 = '<h2>Page %d – the traps</h2>%s' % (nums['traps'], li(['%s <span class="sm">(%s)</span>' % (gap(it, it['answer'], 'answ'), WHY_NAME[it['why']].lower() + (': ' + e(it['arg']) if it['why'] == 'c' else '')) for it in traps]))
    a2 += '<h2>Page %d – fix the errors</h2>%s' % (nums['fix'], li(['✓ correct' if not wrong else gap(it, it['answer'], 'answ') for it, wrong in fixes]))
    a2 += '<h2>Page %d – write your own</h2><p>Answers will vary. Check that every apostrophe is either showing missing letters or showing who something belongs to.</p>' % nums['write']
    a2 += '<h2>Page %d – quiz</h2><p>%s</p><p>Exit ticket: <i>its</i> means belonging to it; <i>it\'s</i> is short for <i>it is</i> or <i>it has</i>.</p>' % (
        nums['quiz'], ' &nbsp;·&nbsp; '.join('%d. %s) %s' % (n + 1, 'abc'[op.index(it['answer'])], e(it['answer'])) for n, (it, op) in enumerate(zip(quiz, qopts))))
    page('ANSWERS', 'Answers', '<div class="ans">%s</div>' % a1)
    page('ANSWERS', 'Answers (continued)', '<div class="ans">%s</div>' % a2)

    qr = qr_svg('https://' + TOOL_URL)
    last = ('<h1>Practise on screen</h1><div class="rule"></div><div class="qrrow"><div class="qr">%s</div><div><p class="lead">Open the free Apostrophe Trainer. '
            'Pick the spelling that fits, then say why the apostrophe is there. Three levels: missing letters, one owner or many, and the traps. '
            'Every sentence in this pack comes from the tool.</p><p class="url">https://%s</p></div></div>'
            '<h1 style="margin-top:14mm">Terms of use</h1><div class="rule"></div>'
            '<p>This pack is for one teacher. You may print and copy it for your own classroom or for home use with your own children or pupils.</p>'
            '<p>Please do not share, resell or upload this pack, or any part of it, to any website, shared drive or file-sharing service. Colleagues are welcome to buy their own copy.</p>'
            '<p>© Ellis Knowledge Studio. All rights reserved.</p>'
            '<p style="margin-top:6mm"><b>More packs:</b> ellisknowledgestudio.com/educational-resources</p>' % (qr, TOOL_URL))
    pairs = [("dog's", 'one dog'), ("dogs'", 'lots of dogs'), ("it's", 'it is'), ('its', 'belonging to it')]
    cover = ''.join('<span class="cw"><b>%s</b><i>%s</i></span>' % (e(a), e(b)) for a, b in pairs)
    css = history.CSS + wcp.EXTRA_CSS + EXTRA_CSS
    doc = ['<!DOCTYPE html><html lang="en-GB"><head><meta charset="UTF-8"><title>%s</title><style>%s\n%s\n:root{--era:%s}</style></head><body>' % (
        TITLE, history.fonts_css(fonts), css, ACCENT)]
    doc.append('<div class="page cover"><div class="band"><div class="eyebrow">ELLIS KNOWLEDGE STUDIO · ENGLISH PRACTICE PACK</div><h1>Apostrophe Trainer</h1>'
               '<div class="dates">Contractions, possession and the its/it\'s trap</div></div><div class="cwords">%s</div>'
               '<div class="chips"><span>KS2/KS3 Punctuation</span><span>Ages 8-14</span><span>Rule cards + poster</span><span>Learn · Practise · Test · Answers</span></div>'
               '<div class="works"><div class="cqr">%s</div>Works with the free Apostrophe Trainer at %s</div><div class="brand">Ellis Knowledge Studio</div></div>'
               % (cover, qr, TOOL_URL))
    for n, (tag, heading, body) in enumerate(pages, 2):
        doc.append('<div class="page"><span class="tag">%s</span><h1>%s</h1><div class="rule"></div>%s<div class="foot"><span>%s · © Ellis Knowledge Studio</span><span>%s</span><span>Page %d</span></div></div>'
                   % (tag, e(heading), body, TITLE, TOOL_URL, n))
    doc.append('<div class="page">%s<div class="foot"><span>%s · © Ellis Knowledge Studio</span><span>%s</span><span>Page %d</span></div></div></body></html>' % (last, TITLE, TOOL_URL, len(pages) + 2))
    os.makedirs(os.path.join(out, 'html'), exist_ok=True)
    fname = '%s - A4' % TITLE
    open(os.path.join(out, 'html', fname + '.html'), 'w', encoding='utf-8').write(''.join(doc))
    practice = len(CONTRACT) + len(missing) + len(owners) + len(rewrite) + len(traps) + len(fixes)
    report = {'file': fname, 'pages_inside': len(pages), 'pages_total': len(pages) + 2, 'practice_items': practice, 'used': sorted(used),
              'quiz': [(it['id'], 'abc'[op.index(it['answer'])], op) for it, op in zip(quiz, qopts)],
              'rewrite': [(it['id'],) + owner_phrase(it) for it in rewrite], 'fixes': [(it['id'], wrong) for it, wrong in fixes]}
    json.dump(report, open(os.path.join(out, 'apostrophe-pack.json'), 'w'), indent=1)
    return report


EXTRA_CSS = """
.rc { border: .5mm solid; border-left-width: 2.4mm; border-radius: 2.5mm; padding: 3mm 4.5mm; }
.rc h3 { font-size: 14pt; margin-bottom: 1mm; }
.rc p { margin: 0 0 1.4mm; }
.rc .ex { font-size: 11pt; line-height: 1.6; }
.rcards { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(3, 1fr); gap: 5mm; height: 228mm; }
.rcard { border: .45mm dashed #6F7C99; border-top: 2.6mm solid; border-radius: 3mm; padding: 5mm; display: flex; flex-direction: column; }
.rcard h3 { font-size: 17pt; margin-bottom: 2mm; }
.rcard p { font-size: 12pt; line-height: 1.45; }
.rcard .ex { margin-top: auto; font-weight: 700; font-size: 12pt; }
.blank, .plain, .answ { display: inline-block; }
.blank { min-width: 26mm; border-bottom: .4mm solid #0A1330; height: 1em; }
.answ { font-weight: 800; color: #1E8C57; }
.plain { font-weight: 400; }
ol.big > li { font-size: 12.5pt; line-height: 1.9; margin-bottom: 1.6mm; }
.choice { font-size: 11.5pt; margin: -.5mm 0 0 2mm; color: #27324F; }
.choice span { display: inline-block; border: .3mm solid #8C97AB; border-radius: 99px; padding: .2mm 4mm; margin-right: 2mm; font-weight: 700; }
.kt td, .kt th { font-size: 10.6pt; padding: 2.4mm 2.4mm; vertical-align: middle; }
.kt td.blank2 { width: 55%; }
.kt td.blank4 { width: 50%; }
.kt td.opt3 { white-space: nowrap; font-weight: 700; width: 42mm; }
.kt td.tk { width: 8mm; }
.eg2 { background: #FFFBF0; border: .4mm solid var(--era); border-radius: 2.5mm; padding: 2mm 4mm; }
.poster { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; margin-top: 2mm; }
.pe { border: .5mm solid #C9D1E0; border-radius: 3mm; padding: 3.5mm 4mm; }
.pe .bad { font-size: 13pt; font-weight: 700; color: #C0392B; text-decoration: line-through; text-decoration-thickness: .3mm; }
.pe .good { font-size: 13.5pt; font-weight: 800; color: #1E8C57; margin: 1mm 0; }
.pe .why { font-size: 10pt; color: #4A5673; }
.quiz .opts.o3 { grid-template-columns: repeat(3, 1fr); }
.quiz > li { margin-bottom: 2.4mm; }
.ansl { margin: 0 0 1mm; padding-left: 5.5mm; }
.ansl li { margin-bottom: .5mm; }
.cwords { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; padding: 22mm 22mm 12mm; }
.cw { display: flex; flex-direction: column; align-items: center; border: .8mm solid #F4B942; border-radius: 4mm; padding: 6mm 4mm; }
.cw b { font-family: 'Baloo 2', sans-serif; font-size: 40pt; line-height: 1; color: #F4B942; }
.cw i { font-style: normal; font-weight: 700; font-size: 11pt; color: #C7D2EE; margin-top: 2mm; }
"""


def main():
    out, fonts = sys.argv[1], sys.argv[2]
    if os.path.abspath(out).startswith(ROOT + os.sep):
        sys.exit('OUT must be outside the repo: the pack is a paid product and the repo is public.')
    r = build(out, fonts)
    print('%s: %d pages inside (+ cover and terms), %d pages in all, %d practice items' % (r['file'], r['pages_inside'], r['pages_total'], r['practice_items']))


if __name__ == '__main__':
    main()
