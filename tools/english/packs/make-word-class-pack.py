#!/usr/bin/env python3
"""Build the Word Class Sorter Practice Pack (A4) as an HTML page, ready to print to PDF.

Every sentence and every answer comes from english/word-class-sorter/sentences.json, the same bank the tool
uses, so the pack and the tool always agree. Sentences are picked with a fixed shuffle and no sentence is used
twice, so the pack comes out the same every time until the bank changes. The word-class hunt passage is written
here, word by word with its class, so its answers are worked out too.

Usage (from the repo root), with OUT a folder OUTSIDE the repo (the pack is a paid product, the repo is public):
  python3 tools/english/packs/make-word-class-pack.py OUT FONTS   # FONTS: a node_modules folder holding
                                                                  # @fontsource/baloo-2 and @fontsource/nunito-sans
  node tools/history/packs/render.js pdf OUT                      # OUT/pdf/Word Class Sorter Practice Pack - A4.pdf

Needs: pip install qrcode.

Page plan: cover; LEARN the eight word classes; LEARN one word, many jobs (and the colour code);
PRACTISE sorting sheets 1-3 (the tool's levels 1-3); PRACTISE colour the sentence 1 and 2; PRACTISE same word,
different job; PRACTISE word-class hunt; PRACTISE build and change words; TEST quiz; ANSWERS (two pages);
explore it yourself and terms of use.
"""
import collections, html, importlib.util, io, json, os, random, sys

import qrcode
import qrcode.image.svg

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
TOOL_URL = 'classroom.ellisknowledgestudio.com/english/word-class-sorter/'
TITLE = 'Word Class Sorter Practice Pack'
ACCENT = '#F4B942'

# the page styles and fonts are shared with the History packs
_spec = importlib.util.spec_from_file_location('history_packs', os.path.join(ROOT, 'tools/history/packs/make-packs.py'))
history = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(history)

ORDER = ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'determiner']
LEVEL_CLASSES = {1: ORDER[:3], 2: ORDER[:5], 3: ORDER}
# the same colours as the tool's teacher mode
COLOUR = {'noun': '#6FB7FF', 'verb': '#FF6B6B', 'adjective': '#4CC38A', 'adverb': '#B79CFF',
          'pronoun': '#FF9F5A', 'preposition': '#5ED6D0', 'conjunction': '#F7D154', 'determiner': '#F48FB1'}
CODE = {'noun': 'N', 'verb': 'V', 'adjective': 'Adj', 'adverb': 'Adv', 'pronoun': 'Pro', 'preposition': 'Prep',
        'conjunction': 'Conj', 'determiner': 'Det'}
NAME = {c: c.capitalize() for c in ORDER}
# what each class does (the tool's own wording) and a quick test to try
INFO = {
    'noun': ('Names a person, place, thing or idea.', 'Can you put <i>the</i> or <i>a</i> in front of it?'),
    'verb': ('A doing or being word. It tells you what happens.', 'Can you change its tense? <i>walk → walked</i>'),
    'adjective': ('Describes a noun: what something is like.', 'Does it fit in <i>the ___ dog</i> or <i>it was very ___</i>?'),
    'adverb': ('Tells you how, when, where or how often.', 'Many end in <i>-ly</i>, but not all: <i>fast, soon, often</i>.'),
    'pronoun': ('Takes the place of a noun so you do not repeat it.', 'Can you swap a noun back in?'),
    'preposition': ('Links a noun to the sentence, often showing where or when.', 'Is a noun or pronoun right after it? <i>under the bed</i>'),
    'conjunction': ('Joins words, phrases or clauses.', 'Is it joining two ideas, each with its own verb?'),
    'determiner': ('Comes before a noun to say which one or how many.', 'Is a noun coming next? <i>the, my, every, two</i>'),
}

# the word-class hunt passage: every word with its class, so the answers are worked out, not typed
HUNT = [
    [('On', 'preposition'), ('Saturday', 'noun'), (',', 'punct'), ('Maya', 'noun'), ('and', 'conjunction'), ('her', 'determiner'),
     ('brother', 'noun'), ('walked', 'verb'), ('to', 'preposition'), ('the', 'determiner'), ('old', 'adjective'), ('castle', 'noun'),
     ('on', 'preposition'), ('the', 'determiner'), ('hill', 'noun'), ('.', 'punct')],
    [('The', 'determiner'), ('wind', 'noun'), ('blew', 'verb'), ('fiercely', 'adverb'), (',', 'punct'), ('but', 'conjunction'),
     ('they', 'pronoun'), ('climbed', 'verb'), ('quickly', 'adverb'), ('.', 'punct')],
    [('Inside', 'preposition'), ('the', 'determiner'), ('gate', 'noun'), (',', 'punct'), ('they', 'pronoun'), ('found', 'verb'),
     ('a', 'determiner'), ('tiny', 'adjective'), ('door', 'noun'), ('.', 'punct')],
    [('Maya', 'noun'), ('opened', 'verb'), ('it', 'pronoun'), ('carefully', 'adverb'), ('and', 'conjunction'), ('peered', 'verb'),
     ('into', 'preposition'), ('the', 'determiner'), ('dark', 'adjective'), ('room', 'noun'), ('.', 'punct')],
    [('Suddenly', 'adverb'), (',', 'punct'), ('a', 'determiner'), ('small', 'adjective'), ('bat', 'noun'), ('flew', 'verb'),
     ('past', 'preposition'), ('them', 'pronoun'), ('!', 'punct')],
    [('Her', 'determiner'), ('brother', 'noun'), ('laughed', 'verb'), ('because', 'conjunction'), ('he', 'pronoun'), ('was', 'verb'),
     ('brave', 'adjective'), ('.', 'punct')],
    [('They', 'pronoun'), ('explored', 'verb'), ('every', 'determiner'), ('corner', 'noun'), ('until', 'conjunction'), ('the', 'determiner'),
     ('sun', 'noun'), ('set', 'verb'), ('.', 'punct')],
    [('Then', 'adverb'), ('they', 'pronoun'), ('happily', 'adverb'), ('hurried', 'verb'), ('down', 'preposition'), ('the', 'determiner'),
     ('hill', 'noun'), ('.', 'punct')],
]

# build and change words (fixed answers)
NOUN_TO_ADJ = [('danger', 'dangerous'), ('magic', 'magical'), ('friend', 'friendly'), ('colour', 'colourful'), ('sun', 'sunny')]
ADJ_TO_ADV = [('quick', 'quickly'), ('careful', 'carefully'), ('happy', 'happily'), ('gentle', 'gently'), ('brave', 'bravely')]
VERB_TO_NOUN = [('teach', 'teacher'), ('move', 'movement'), ('decide', 'decision'), ('enjoy', 'enjoyment'), ('paint', 'painter or painting')]


def e(text):
    return html.escape(str(text), quote=False)


def sentence_html(words, target=None):
    out = ''
    for i, (w, c) in enumerate(words):
        piece = '<u><b>%s</b></u>' % e(w) if i == target else e(w)
        out += piece if c == 'punct' or not out else ' ' + piece
    return out


def boxes_html(words, colour_of=None, codes=True):
    """Each word in a box to colour, with a line under it for the letter code. colour_of fills the box (answer keys)."""
    out = []
    for w, c in words:
        if c == 'punct':
            out.append('<span class="pt">%s</span>' % e(w))
            continue
        fill = colour_of(c) if colour_of else None
        style = ' style="background:%s"' % fill if fill else ''
        code = CODE[c] if (colour_of and fill and codes) else ''
        out.append('<span class="w"%s>%s<i>%s</i></span>' % (style, e(w), code))
    return '<div class="boxes">%s</div>' % ''.join(out)


def qr_svg(url):
    img = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, box_size=10, border=1)
    buf = io.BytesIO()
    img.save(buf)
    svg = buf.getvalue().decode('utf-8')
    return svg[svg.index('<svg'):]


def pick(rng, pool, classes, n, used):
    """n sentences whose target words share out across classes in turn, none used before."""
    by_class = collections.defaultdict(list)
    for s in pool:
        if s['id'] not in used:
            by_class[s['words'][s['target']][1]].append(s)
    for c in by_class:
        rng.shuffle(by_class[c])
    chosen, k, misses = [], 0, 0
    while len(chosen) < n and misses < len(classes):
        c = classes[k % len(classes)]
        k += 1
        if by_class[c]:
            s = by_class[c].pop()
            chosen.append(s)
            used.add(s['id'])
            misses = 0
        else:
            misses += 1
    if len(chosen) < n:
        sys.exit('Not enough sentences in the bank for %s' % classes)
    return chosen


def build(out, fonts):
    bank = json.load(open(os.path.join(ROOT, 'english/word-class-sorter/sentences.json'), encoding='utf-8'))['sentences']
    rng = random.Random('word-class-sorter-pack')
    plain = [s for s in bank if not s.get('twist')]
    used = set()
    # sheet 3 starts its turns at the newer classes, so they get the extra sentences and some nouns are left for the quiz
    turns = {1: ORDER[:3], 2: ORDER[3:5] + ORDER[:3], 3: ORDER[5:] + ORDER[3:5] + ORDER[:3]}
    sorts = {lv: pick(rng, [s for s in plain if s['level'] <= lv], turns[lv], 12, used) for lv in (1, 2, 3)}
    quiz_s = pick(rng, plain, ORDER, 12, used)      # before the colour pages, so every class can be asked about
    # colour the sentence 1: level 1 sentences with at least one noun, verb and adjective
    col1_pool = [s for s in plain if s['level'] <= 2 and s['id'] not in used and {'noun', 'verb'} <= {c for _, c in s['words']}]
    rng.shuffle(col1_pool)
    col1_pool.sort(key=lambda s: ('adjective' not in {c for _, c in s['words']}, s['level']))   # adjectives first
    colour1 = col1_pool[:6]
    used.update(s['id'] for s in colour1)
    # colour the sentence 2: longer sentences with many different classes
    col2_pool = [s for s in plain if s['level'] >= 2 and s['id'] not in used]
    col2_pool.sort(key=lambda s: (-len({c for _, c in s['words']} - {'punct'}), s['id']))
    colour2 = col2_pool[:6]
    used.update(s['id'] for s in colour2)
    quiz = []
    for s in quiz_s:
        right = s['words'][s['target']][1]
        opts = [right] + rng.sample([c for c in ORDER if c != right], 3)
        rng.shuffle(opts)
        quiz.append({'s': s, 'opts': opts, 'ans': 'abcd'[opts.index(right)]})
    groups = collections.OrderedDict()
    for s in bank:
        if s.get('twist'):
            groups.setdefault(s['twist'], []).append(s)
    pairs = [g for g in groups.values() if len(g) == 2]
    examples = collections.defaultdict(collections.Counter)
    for s in bank:
        w, c = s['words'][s['target']]
        examples[c][w if w == 'I' else w.lower()] += 1

    pages = []

    def page(tag, heading, body):
        pages.append((tag, heading, body))

    # LEARN the eight classes
    cards = ''
    for c in ORDER:
        ex = ', '.join(w for w, _ in sorted(examples[c].items(), key=lambda kv: (-kv[1], kv[0]))[:5])
        cards += ('<div class="wc" style="border-top-color:%s"><div class="wch"><h3>%s</h3><span class="code" style="background:%s">%s</span></div>'
                  '<p>%s</p><p class="ex"><b>Examples:</b> %s</p><p class="tip"><b>Test it:</b> %s</p></div>'
                  % (COLOUR[c], NAME[c], COLOUR[c], CODE[c], INFO[c][0], e(ex), INFO[c][1]))
    page('LEARN', 'The eight word classes',
         '<p class="lead">Every word in a sentence has a job. The job is its <b>word class</b>. Learn these eight and you can sort almost any word. '
         'The coloured code in each box is used all through this pack.</p><div class="wcgrid">%s</div>' % cards)

    # LEARN one word, many jobs
    tricky = [('run', 'noun or verb?'), ('fast', 'adjective or adverb?'), ('after', 'preposition or conjunction?'), ('that', 'determiner or pronoun?')]
    rows = ''
    for word, q in tricky:
        a, b = groups[word]
        rows += '<tr><td><b>%s</b><br><span class="sm">%s</span></td><td>%s<br><span class="sm">%s</span></td><td>%s<br><span class="sm">%s</span></td></tr>' % (
            e(word), q, sentence_html(a['words'], a['target']), NAME[a['words'][a['target']][1]],
            sentence_html(b['words'], b['target']), NAME[b['words'][b['target']][1]])
    key = ''.join('<span class="sw"><span style="background:%s"></span>%s = %s</span>' % (COLOUR[c], CODE[c], NAME[c]) for c in ORDER)
    page('LEARN', 'One word, many jobs',
         '<p class="lead">A word\'s class depends on the job it does in <i>this</i> sentence. The same word can change class when its job changes.</p>'
         '<table><tr><th>Word</th><th>Job 1</th><th>Job 2</th></tr>%s</table>'
         '<h2>Three questions to ask</h2><ol class="q"><li><b>Is a noun coming next?</b> Then <i>that, this, after, before</i> are probably a determiner or a preposition.</li>'
         '<li><b>Is a whole idea with its own verb coming next?</b> Then <i>after, before, until, when</i> are conjunctions.</li>'
         '<li><b>Is it describing a noun or a verb?</b> Describing a noun makes it an adjective. Telling you how a verb happens makes it an adverb.</li></ol>'
         '<h2>The colour code</h2><p>Use these colours (or write the code) on the colouring pages.</p><div class="key8">%s</div>'
         '<div class="box"><b>Teacher notes:</b> sorting sheets 1, 2 and 3 match levels 1, 2 and 3 of the free Word Class Sorter, so pupils can practise on screen '
         'and then on paper. Every sentence comes from the tool\'s own sentence bank. Pages print well in black and white: pupils can write the codes instead of colouring.</div>'
         % (rows, key))

    # PRACTISE sorting sheets
    sort_pages = {}
    for lv in (1, 2, 3):
        cls = LEVEL_CLASSES[lv]
        items = ''.join('<li>%s</li>' % sentence_html(s['words'], s['target']) for s in sorts[lv])
        bins = ''.join('<div class="bin" style="border-color:%s"><div class="binh" style="background:%s">%s</div></div>' % (COLOUR[c], COLOUR[c], NAME[c]) for c in cls)
        sort_pages[lv] = len(pages) + 2
        page('PRACTISE', 'Sorting sheet %d: %s' % (lv, ', '.join(NAME[c].lower() for c in cls[:-1]) + ' and ' + NAME[cls[-1]].lower() if lv < 3 else 'all eight classes'),
             '<p>Read each sentence. Look at the <u><b>underlined</b></u> word. Write it in the right bin, with its number.</p>'
             '<ol class="q sl">%s</ol><div class="bins b%d">%s</div>' % (items, len(cls), bins))

    # PRACTISE colour the sentence
    three = ''.join('<span class="sw"><span style="background:%s"></span>%s = %s</span>' % (COLOUR[c], CODE[c], NAME[c]) for c in ORDER[:3])
    colour_pages = {1: len(pages) + 2}
    page('PRACTISE', 'Colour the sentence 1',
         '<p>Colour every <b>noun</b> blue, every <b>verb</b> red and every <b>adjective</b> green. Leave the other words white. '
         'No colours? Write the code on the line under the word.</p><div class="key8">%s</div>%s'
         % (three, ''.join('<div class="cs"><span class="n">%d</span>%s</div>' % (i + 1, boxes_html(s['words'])) for i, s in enumerate(colour1))))
    colour_pages[2] = len(pages) + 2
    page('PRACTISE', 'Colour the sentence 2',
         '<p>Now every word has a colour. Use the full colour code to colour each word, or write its code on the line.</p><div class="key8">%s</div>%s'
         % (key, ''.join('<div class="cs"><span class="n">%d</span>%s</div>' % (i + 1, boxes_html(s['words'])) for i, s in enumerate(colour2))))

    # PRACTISE twist
    trows = ''
    for i, (a, b) in enumerate(pairs):
        trows += '<tr><td class="tw"><b>%s</b></td><td>%s</td><td class="blank"></td><td>%s</td><td class="blank"></td></tr>' % (
            e(a['words'][a['target']][0].lower()), sentence_html(a['words'], a['target']), sentence_html(b['words'], b['target']))
    twist_page = len(pages) + 2
    page('PRACTISE', 'Same word, different job',
         '<p>Each word below is used twice. Write the word class of the <u><b>underlined</b></u> word in each sentence. Look at the job it is doing.</p>'
         '<table class="twt"><tr><th>Word</th><th>Sentence 1</th><th>Class</th><th>Sentence 2</th><th>Class</th></tr>%s</table>' % trows)

    # PRACTISE word-class hunt
    passage = ' '.join(sentence_html(s) for s in HUNT)
    hunt_rows = ''.join('<tr><td><span class="dot" style="background:%s"></span><b>%s</b></td><td></td></tr>' % (COLOUR[c], NAME[c]) for c in ORDER)
    hunt_page = len(pages) + 2
    page('PRACTISE', 'Word-class hunt',
         '<p>Read the story. Hunt for words from each class and write <b>three</b> of each in the table. Can you find more?</p>'
         '<div class="passage"><h3>The castle on the hill</h3><p>%s</p></div><table class="hunt"><tr><th>Word class</th><th>Three words I found</th></tr>%s</table>'
         '<div class="box"><b>Challenge:</b> which class did you find the most of? Why do you think that class comes up so often?</div>' % (passage, hunt_rows))

    # PRACTISE build and change words
    def grid(pairs_, a, b):
        return '<table class="chg"><tr><th>%s</th><th>%s</th></tr>%s</table>' % (a, b, ''.join('<tr><td>%s</td><td class="blank2"></td></tr>' % e(x) for x, _ in pairs_))
    build_page = len(pages) + 2
    page('PRACTISE', 'Build and change words',
         '<h2>1. Change the class</h2><p>Add or change the ending to make a new word.</p>'
         '<div class="three">%s%s%s</div>'
         '<h2>2. Write your own sentences</h2>'
         '<ol class="q"><li>Write a sentence with a noun, a verb and an adjective. Underline each one.<div class="lines"><div></div></div></li>'
         '<li>Write a sentence with an adverb that tells us <b>how</b> something happened.<div class="lines"><div></div></div></li>'
         '<li>Join two ideas with the conjunction <b>because</b>, <b>when</b> or <b>but</b>.<div class="lines"><div></div></div></li>'
         '<li>Use <b>light</b> as a noun in one sentence and as an adjective in another.<div class="lines"><div></div><div></div></div></li></ol>'
         % (grid(NOUN_TO_ADJ, 'Noun', 'Adjective'), grid(ADJ_TO_ADV, 'Adjective', 'Adverb'), grid(VERB_TO_NOUN, 'Verb', 'Noun')))

    # TEST quiz
    items = ''.join('<li>%s<div class="opts">%s</div></li>' % (sentence_html(q['s']['words'], q['s']['target']),
                    ''.join('<span>%s) %s</span>' % ('abcd'[i], NAME[o]) for i, o in enumerate(q['opts']))) for q in quiz)
    quiz_page = len(pages) + 2
    page('TEST', 'Quiz',
         '<div class="score">Score: ____ / %d</div><p>What word class is the <u><b>underlined</b></u> word? Circle the right answer.</p><ol class="q quiz" style="clear:both">%s</ol>'
         '<div class="box"><b>Exit ticket:</b> which word class do you find hardest to spot? Write one tip to help you next time.<div class="lines"><div></div></div></div>'
         % (len(quiz), items))

    # ANSWERS
    a1 = ''
    for lv in (1, 2, 3):
        byc = collections.OrderedDict((c, []) for c in LEVEL_CLASSES[lv])
        for i, s in enumerate(sorts[lv]):
            w, c = s['words'][s['target']]
            byc[c].append('%d. %s' % (i + 1, e(w)))
        a1 += '<h2>Page %d – sorting sheet %d</h2><p>%s</p>' % (sort_pages[lv], lv, ' &nbsp;·&nbsp; '.join(
            '<b>%s:</b> %s' % (NAME[c], ', '.join(v)) for c, v in byc.items() if v))
    a1 += '<h2>Page %d – colour the sentence 1</h2><p class="sm">Nouns blue, verbs red, adjectives green. Other words stay white.</p>%s' % (
        colour_pages[1], ''.join('<div class="cs sm2"><span class="n">%d</span>%s</div>' % (i + 1, boxes_html(s['words'], lambda c: COLOUR[c] if c in ORDER[:3] else None))
                                 for i, s in enumerate(colour1)))
    a2 = '<h2>Page %d – colour the sentence 2</h2>%s' % (colour_pages[2], ''.join(
        '<div class="cs sm2"><span class="n">%d</span>%s</div>' % (i + 1, boxes_html(s['words'], lambda c: COLOUR[c])) for i, s in enumerate(colour2)))
    a2 += '<h2>Page %d – same word, different job</h2><p>%s</p>' % (twist_page, ' &nbsp;·&nbsp; '.join(
        '<b>%s:</b> %s, %s' % (e(a['words'][a['target']][0].lower()), NAME[a['words'][a['target']][1]].lower(), NAME[b['words'][b['target']][1]].lower()) for a, b in pairs))
    found = collections.OrderedDict((c, []) for c in ORDER)
    for s in HUNT:
        for w, c in s:
            if c != 'punct' and w.lower() not in [x.lower() for x in found[c]]:
                found[c].append(w)
    a2 += '<h2>Page %d – word-class hunt</h2><p>Every word in the story, by class (any three of each are correct):</p><p>%s</p>' % (hunt_page, ' &nbsp;·&nbsp; '.join(
        '<b>%s:</b> %s' % (NAME[c], ', '.join(e(w) for w in v)) for c, v in found.items()))
    a2 += '<h2>Page %d – build and change words</h2><p>%s</p><p>Part 2: answers will vary. Check each sentence uses the word class asked for.</p>' % (build_page, ' &nbsp;·&nbsp; '.join(
        '%s → %s' % (x, y) for x, y in NOUN_TO_ADJ + ADJ_TO_ADV + VERB_TO_NOUN))
    a2 += '<h2>Page %d – quiz</h2><p>%s</p><p>Exit ticket: answers will vary.</p>' % (quiz_page, ' &nbsp;·&nbsp; '.join(
        '%d. %s) %s' % (i + 1, q['ans'], NAME[q['opts']['abcd'.index(q['ans'])]]) for i, q in enumerate(quiz)))
    page('ANSWERS', 'Answers', '<div class="ans">%s</div>' % a1)
    page('ANSWERS', 'Answers (continued)', '<div class="ans">%s</div>' % a2)

    qr = qr_svg('https://' + TOOL_URL)
    last = ('<h1>Practise on screen</h1><div class="rule"></div><div class="qrrow"><div class="qr">%s</div><div><p class="lead">Open the free Word Class Sorter. '
            'Drag each highlighted word into its bin, try the twist round, and switch on teacher mode to colour a whole sentence on the whiteboard. '
            'Every sentence in this pack comes from the tool.</p><p class="url">https://%s</p></div></div>'
            '<h1 style="margin-top:14mm">Terms of use</h1><div class="rule"></div>'
            '<p>This pack is for one teacher. You may print and copy it for your own classroom or for home use with your own children or pupils.</p>'
            '<p>Please do not share, resell or upload this pack, or any part of it, to any website, shared drive or file-sharing service. Colleagues are welcome to buy their own copy.</p>'
            '<p>© Ellis Knowledge Studio. All rights reserved.</p>'
            '<p style="margin-top:6mm"><b>More packs:</b> ellisknowledgestudio.com/educational-resources</p>' % (qr, TOOL_URL))

    show = next(s for s in bank if s['id'] == 'L3-107')
    tiles = ''.join('<span class="tile" style="background:%s">%s<i>%s</i></span>' % (COLOUR[c], e(w), NAME[c]) if c != 'punct'
                    else '<span class="tp">%s</span>' % e(w) for w, c in show['words'])
    chips8 = ''.join('<span style="background:%s">%s</span>' % (COLOUR[c], NAME[c]) for c in ORDER)
    css = history.CSS + EXTRA_CSS
    doc = ['<!DOCTYPE html><html lang="en-GB"><head><meta charset="UTF-8"><title>%s</title><style>%s\n%s\n:root{--era:%s}</style></head><body>' % (
        TITLE, history.fonts_css(fonts), css, ACCENT)]
    doc.append('<div class="page cover"><div class="band"><div class="eyebrow">ELLIS KNOWLEDGE STUDIO · ENGLISH PRACTICE PACK</div><h1>Word Class Sorter</h1>'
               '<div class="dates">Nouns, verbs, adjectives and more</div></div><div class="tiles">%s</div><div class="chips8">%s</div>'
               '<div class="chips"><span>KS2 Grammar</span><span>Ages 7-11</span><span>3 levels</span><span>Learn · Practise · Test · Answers</span></div>'
               '<div class="works"><div class="cqr">%s</div>Works with the free Word Class Sorter at %s</div><div class="brand">Ellis Knowledge Studio</div></div>'
               % (tiles, chips8, qr, TOOL_URL))
    for n, (tag, heading, body) in enumerate(pages, 2):
        doc.append('<div class="page"><span class="tag">%s</span><h1>%s</h1><div class="rule"></div>%s<div class="foot"><span>%s · © Ellis Knowledge Studio</span><span>%s</span><span>Page %d</span></div></div>'
                   % (tag, e(heading), body, TITLE, TOOL_URL, n))
    doc.append('<div class="page">%s<div class="foot"><span>%s · © Ellis Knowledge Studio</span><span>%s</span><span>Page %d</span></div></div></body></html>' % (last, TITLE, TOOL_URL, len(pages) + 2))
    os.makedirs(os.path.join(out, 'html'), exist_ok=True)
    fname = '%s - A4' % TITLE
    open(os.path.join(out, 'html', fname + '.html'), 'w', encoding='utf-8').write(''.join(doc))
    report = {'file': fname, 'pages_inside': len(pages), 'pages_total': len(pages) + 2,
              'sorting': {lv: [s['id'] for s in sorts[lv]] for lv in sorts}, 'colour1': [s['id'] for s in colour1],
              'colour2': [s['id'] for s in colour2], 'quiz': [(q['s']['id'], q['ans']) for q in quiz], 'twist_pairs': len(pairs)}
    json.dump(report, open(os.path.join(out, 'word-class-pack.json'), 'w'), indent=1)
    return report


EXTRA_CSS = """
.sm { font-size: 8.6pt; color: #4A5673; }
.wcgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 3.2mm 5mm; }
.wc { border: .35mm solid #C9D1E0; border-top: 2.4mm solid; border-radius: 2.5mm; padding: 2.4mm 3.6mm 2mm; font-size: 9.6pt; line-height: 1.34; }
.wc p { margin: 0 0 1.2mm; }
.wch { display: flex; justify-content: space-between; align-items: center; }
.wc h3 { font-size: 14pt; }
.code, .w i { font-style: normal; }
.code { font-weight: 800; font-size: 9pt; padding: .3mm 2.4mm; border-radius: 99px; }
.wc .ex { color: #27324F; }
.wc .tip { font-size: 9pt; color: #4A5673; }
.key8 { display: flex; flex-wrap: wrap; gap: 1.6mm 5mm; margin: 1.5mm 0 3mm; font-size: 9.4pt; font-weight: 600; }
.sw { display: inline-flex; align-items: center; gap: 1.6mm; }
.sw span { display: inline-block; width: 6mm; height: 4mm; border: .3mm solid #0A1330; border-radius: 1mm; }
.dot { display: inline-block; width: 3.4mm; height: 3.4mm; border-radius: 99px; border: .25mm solid #0A1330; margin-right: 2mm; vertical-align: -.4mm; }
ol.sl > li { margin-bottom: 1.5mm; font-size: 11pt; }
.bins { display: grid; gap: 3mm; margin-top: 3mm; }
.bins.b3 { grid-template-columns: 1fr 1fr 1fr; } .bins.b3 .bin { height: 62mm; }
.bins.b5 { grid-template-columns: 1fr 1fr 1fr; } .bins.b5 .bin { height: 42mm; }
.bins.b8 { grid-template-columns: 1fr 1fr 1fr 1fr; } .bins.b8 .bin { height: 40mm; }
.bin { border: .6mm solid; border-radius: 2.5mm; overflow: hidden; }
.binh { font-family: 'Baloo 2', sans-serif; font-weight: 700; font-size: 11.5pt; padding: .8mm 3mm; color: #0A1330; }
.cs { display: flex; align-items: flex-start; gap: 2.5mm; margin: 3.5mm 0 5mm; }
.cs .n { flex: none; margin-top: 2mm; }
.boxes { display: flex; flex-wrap: wrap; gap: 2mm 2mm; align-items: flex-end; }
.w { display: inline-flex; flex-direction: column; align-items: center; min-width: 14mm; border: .4mm solid #0A1330; border-radius: 1.6mm; padding: 1.6mm 2.4mm .8mm; font-size: 12.5pt; font-weight: 600; }
.w i { display: block; width: 100%; min-height: 5mm; border-top: .25mm dashed #8C97AB; margin-top: 1.2mm; font-size: 8.5pt; text-align: center; font-weight: 800; padding-top: .3mm; }
.pt { font-size: 14pt; font-weight: 700; padding-bottom: 6mm; }
.sm2 { margin: 1.2mm 0 1.8mm; }
.sm2 .w { font-size: 9.5pt; padding: .8mm 1.6mm .3mm; min-width: 9mm; }
.sm2 .w i { min-height: 3.2mm; font-size: 7pt; margin-top: .5mm; }
.sm2 .pt { font-size: 11pt; padding-bottom: 3.6mm; }
.sm2 .n { margin-top: .8mm; }
.twt td, .twt th { font-size: 10.6pt; padding: 2.4mm 2mm; }
.twt td.tw { white-space: nowrap; }
.twt td.blank { width: 21mm; }
.passage { border: .4mm solid var(--era); border-radius: 3mm; padding: 3.5mm 5mm; margin: 2mm 0 4mm; font-size: 12.5pt; line-height: 1.75; background: #FFFBF0; }
.passage h3 { font-size: 14pt; margin-bottom: 1.5mm; }
.hunt td { height: 11.5mm; vertical-align: middle; }
.hunt td:first-child { width: 42mm; }
.three { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 5mm; }
.chg td { height: 9mm; vertical-align: middle; font-size: 10.5pt; }
.chg td.blank2 { width: 55%; }
.ans h2 { margin-top: 3mm; }
.quiz .opts { grid-template-columns: repeat(4, 1fr); }
.quiz > li { margin-bottom: 2.6mm; }
.qrrow { display: flex; gap: 7mm; align-items: center; }
.qr svg, .cqr svg { display: block; width: 100%; height: 100%; }
.qr { flex: none; width: 38mm; height: 38mm; }
.cover .dates { font-size: 17pt; }
.tiles { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: 3mm; padding: 22mm 14mm 10mm; }
.tile { display: inline-flex; flex-direction: column; align-items: center; color: #0A1330; border-radius: 3mm; padding: 3mm 4.5mm 2mm; font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: 24pt; line-height: 1.1; }
.tile i { font-family: 'Nunito Sans', sans-serif; font-style: normal; font-weight: 700; font-size: 8.5pt; letter-spacing: .04em; text-transform: uppercase; }
.tp { color: #F7F9FC; font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: 26pt; padding-bottom: 6mm; }
.chips8 { display: flex; flex-wrap: wrap; justify-content: center; gap: 2.5mm; padding: 4mm 18mm 10mm; }
.chips8 span { color: #0A1330; border-radius: 99px; padding: 1.4mm 4.5mm; font-weight: 800; font-size: 11pt; }
.cover .works { display: flex; flex-direction: column; align-items: center; gap: 3mm; margin-top: 12mm; }
.cqr { width: 30mm; height: 30mm; background: #fff; padding: 1.5mm; border-radius: 2mm; }
"""


def main():
    out, fonts = sys.argv[1], sys.argv[2]
    if os.path.abspath(out).startswith(ROOT + os.sep):
        sys.exit('OUT must be outside the repo: the pack is a paid product and the repo is public.')
    r = build(out, fonts)
    print('%s: %d pages inside (+ cover and terms), %d pages in all' % (r['file'], r['pages_inside'], r['pages_total']))


if __name__ == '__main__':
    main()
