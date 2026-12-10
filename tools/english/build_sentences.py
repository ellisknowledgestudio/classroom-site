#!/usr/bin/env python3
"""Build english/word-class-sorter/sentences.json from the bank below.

One line per sentence:  LEVEL | TWIST | tagged words
  word/tag  every word and punctuation mark is tagged; the target word starts with *
  tags: n noun, v verb, a adjective, r adverb, p pronoun, e preposition,
        c conjunction, d determiner, x punctuation
  TWIST: a short key (e.g. run) for sentences used in the twist round, where the same
         word changes class; '-' for none.
Level 1 targets nouns, verbs, adjectives. Level 2 adds adverbs and pronouns.
Level 3 adds prepositions, conjunctions and determiners.
The printable pack is built from the same JSON, so edit here, then run:
  python3 tools/english/build_sentences.py
"""
import json, os, sys

TAGS = {"n": "noun", "v": "verb", "a": "adjective", "r": "adverb", "p": "pronoun",
        "e": "preposition", "c": "conjunction", "d": "determiner", "x": "punct"}
ALLOWED = {1: {"n", "v", "a"}, 2: {"n", "v", "a", "r", "p"}, 3: set("nvarpecd")}

BANK = r"""
1|-|The/d *dog/n barked/v at/e the/d postman/n ./x
1|-|My/d sister/n *painted/v a/d picture/n ./x
1|-|We/p ate/v *crunchy/a apples/n ./x
1|-|The/d *teacher/n smiled/v ./x
1|-|Birds/n *sing/v in/e the/d morning/n ./x
1|-|The/d *tiny/a mouse/n hid/v ./x
1|-|Sam/n *kicked/v the/d ball/n ./x
1|-|A/d *huge/a wave/n crashed/v on/e the/d beach/n ./x
1|-|The/d children/n *laughed/v at/e the/d clown/n ./x
1|-|Grandad/n grows/v *tomatoes/n ./x
1|-|The/d soup/n was/v *hot/a ./x
1|-|*London/n is/v a/d busy/a city/n ./x
1|-|The/d baby/n *slept/v all/d afternoon/n ./x
1|-|I/p found/v a/d *shiny/a coin/n ./x
1|-|The/d *river/n flows/v to/e the/d sea/n ./x
1|-|Mia/n *wrote/v a/d letter/n ./x
1|-|The/d sky/n turned/v *grey/a ./x
1|-|The/d cat/n *chased/v a/d butterfly/n ./x
1|-|Dad/n bought/v some/d *fresh/a bread/n ./x
1|-|Our/d *class/n visited/v a/d farm/n ./x
1|-|The/d horse/n *galloped/v across/e the/d field/n ./x
1|-|That/p was/v a/d *brilliant/a idea/n !/x
1|-|The/d *castle/n stood/v on/e a/d hill/n ./x
1|-|Frogs/n *jump/v into/e the/d pond/n ./x
1|-|The/d *muddy/a boots/n stayed/v outside/r ./x
1|-|We/p *built/v a/d snowman/n ./x
1|-|The/d *library/n opens/v on/e Saturday/n ./x
1|-|The/d bus/n was/v *late/a ./x
1|-|Ella/n has/v a/d *purple/a bike/n ./x
1|-|The/d *wind/n howled/v ./x
1|run|I/p *run/v fast/r ./x
1|run|I/p went/v for/e a/d *run/n ./x
1|play|The/d children/n *play/v outside/r ./x
1|play|We/p watched/v a/d *play/n at/e school/n ./x
1|light|The/d *light/n flickered/v in/e the/d hall/n ./x
1|light|My/d bag/n is/v very/r *light/a ./x
1|paint|We/p *paint/v the/d fence/n every/d summer/n ./x
1|paint|The/d *paint/n dried/v quickly/r ./x
1|rain|The/d *rain/n soaked/v my/d coat/n ./x
1|rain|The/d clouds/n will/v *rain/v soon/r ./x
1|warm|The/d *warm/a sun/n shone/v ./x
1|warm|We/p *warm/v our/d hands/n by/e the/d fire/n ./x
2|-|The/d snail/n moved/v *slowly/r ./x
2|-|*She/p opened/v the/d door/n ./x
2|-|The/d choir/n sang/v *beautifully/r ./x
2|-|*They/p played/v football/n after/e school/n ./x
2|-|Tom/n whispered/v *quietly/r to/e his/d friend/n ./x
2|-|Can/v *you/p help/v me/p ?/x
2|-|The/d fireworks/n exploded/v *loudly/r ./x
2|-|Mum/n gave/v *us/p a/d sandwich/n ./x
2|-|*Yesterday/r we/p visited/v the/d museum/n ./x
2|-|The/d dog/n wagged/v its/d tail/n *happily/r ./x
2|-|*He/p finished/v his/d homework/n early/r ./x
2|-|The/d pirate/n *bravely/r climbed/v the/d mast/n ./x
2|-|That/d pencil/n is/v *mine/p ./x
2|-|The/d phone/n rang/v *suddenly/r ./x
2|-|*We/p will/v leave/v soon/r ./x
2|-|Our/d team/n *often/r wins/v ./x
2|-|Lily/n hugged/v *her/p ./x
2|-|The/d giant/n stomped/v *angrily/r through/e the/d forest/n ./x
2|-|*It/p is/v raining/v again/r ./x
2|-|The/d train/n arrived/v *late/r ./x
2|-|*Everyone/p clapped/v ./x
2|-|I/p *always/r brush/v my/d teeth/n ./x
2|-|Jack/n carefully/r lifted/v *it/p ./x
2|-|The/d owl/n hooted/v *softly/r ./x
2|-|The/d prize/n is/v *yours/p !/x
2|-|Max/n *never/r eats/v mushrooms/n ./x
2|-|*I/p love/v reading/v comics/n ./x
2|-|The/d sun/n set/v *slowly/r behind/e the/d hills/n ./x
2|-|Please/r come/v *here/r ./x
2|-|Grandma/n told/v *them/p a/d story/n ./x
2|-|The/d children/n waited/v *patiently/r ./x
2|-|*Somebody/p left/v the/d gate/n open/a ./x
2|fast|The/d *fast/a car/n zoomed/v past/r ./x
2|fast|The/d cheetah/n ran/v *fast/r ./x
2|hard|This/d puzzle/n is/v *hard/a ./x
2|hard|She/p worked/v *hard/r all/d day/n ./x
2|early|We/p caught/v the/d *early/a train/n ./x
2|early|We/p arrived/v *early/r ./x
2|well|I/p feel/v *well/a today/r ./x
2|well|Ravi/n sings/v *well/r ./x
2|daily|I/p read/v a/d *daily/a newspaper/n ./x
2|daily|The/d shop/n opens/v *daily/r ./x
3|-|The/d cat/n slept/v *under/e the/d table/n ./x
3|-|I/p wanted/v a/d biscuit/n *but/c the/d tin/n was/v empty/a ./x
3|-|*The/d bells/n rang/v at/e noon/n ./x
3|-|We/p walked/v *along/e the/d river/n ./x
3|-|You/p can/v have/v cake/n *or/c fruit/n ./x
3|-|*Every/d child/n got/v a/d sticker/n ./x
3|-|The/d keys/n are/v *in/e my/d pocket/n ./x
3|-|I/p stayed/v inside/r *because/c it/p was/v cold/a ./x
3|-|*Those/d shoes/n are/v too/r small/a ./x
3|-|The/d plane/n flew/v *above/e the/d clouds/n ./x
3|-|Ben/n *and/c Aisha/n built/v a/d den/n ./x
3|-|*An/d elephant/n drank/v from/e the/d lake/n ./x
3|-|The/d ball/n rolled/v *down/e the/d hill/n ./x
3|-|We/p will/v play/v outside/r *if/c it/p is/v sunny/a ./x
3|-|*Several/d ducks/n swam/v past/r ./x
3|-|She/p sat/v *between/e her/d parents/n ./x
3|-|I/p was/v tired/a *so/c I/p went/v to/e bed/n ./x
3|-|*My/d brother/n plays/v the/d drums/n ./x
3|-|The/d spider/n crawled/v *across/e the/d ceiling/n ./x
3|-|*Although/c it/p was/v late/a ,/x we/p kept/v reading/v ./x
3|-|*Two/d foxes/n crossed/v the/d road/n ./x
3|-|We/p hid/v *behind/e the/d sofa/n ./x
3|-|*When/c the/d bell/n rang/v ,/x everyone/p cheered/v ./x
3|-|*Some/d leaves/n fell/v onto/e the/d path/n ./x
3|-|The/d boat/n sailed/v *towards/e the/d island/n ./x
3|-|I/p like/v apples/n *but/c I/p prefer/v pears/n ./x
3|-|*Which/d coat/n is/v yours/p ?/x
3|-|The/d squirrel/n ran/v *up/e the/d tree/n ./x
3|-|We/p waited/v *until/c the/d rain/n stopped/v ./x
3|-|*Each/d player/n wore/v a/d number/n ./x
3|after|We/p went/v swimming/v *after/e lunch/n ./x
3|after|We/p went/v swimming/v *after/c we/p had/v eaten/v ./x
3|before|Wash/v your/d hands/n *before/e dinner/n ./x
3|before|Wash/v your/d hands/n *before/c you/p eat/v ./x
3|that|*That/d bike/n is/v new/a ./x
3|that|I/p want/v *that/p !/x
3|this|*This/d book/n is/v funny/a ./x
3|this|Can/v you/p carry/v *this/p ?/x
3|since|I/p have/v lived/v here/r *since/e 2019/n ./x
3|since|We/p stayed/v indoors/r *since/c it/p was/v snowing/v ./x
"""

def main():
    out, seen = [], {}
    for i, line in enumerate(l for l in BANK.strip().splitlines() if l.strip()):
        level, twist, toks = line.split("|", 2)
        level = int(level)
        words, target = [], None
        for t in toks.split():
            w, _, tag = t.rpartition("/")
            if tag not in TAGS or not w:
                sys.exit("bad token %r in line %d" % (t, i + 1))
            if w.startswith("*"):
                if target is not None:
                    sys.exit("two targets in line %d" % (i + 1))
                w = w[1:]; target = len(words)
            words.append([w, TAGS[tag]])
        if target is None:
            sys.exit("no target in line %d" % (i + 1))
        tcls = words[target][1]
        if tcls[0] not in "nvarpecd" or {"noun": "n", "verb": "v", "adjective": "a", "adverb": "r", "pronoun": "p",
                                          "preposition": "e", "conjunction": "c", "determiner": "d"}[tcls] not in ALLOWED[level]:
            sys.exit("line %d: target class %s not allowed at level %d" % (i + 1, tcls, level))
        item = {"id": "L%d-%03d" % (level, i + 1), "level": level, "words": words, "target": target}
        if twist != "-":
            item["twist"] = twist
            seen.setdefault(twist, set()).add(tcls)
        out.append(item)
    for k, v in seen.items():
        if len(v) < 2:
            sys.exit("twist %s does not change class" % k)
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    dest = os.path.join(root, "english", "word-class-sorter", "sentences.json")
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest, "w", encoding="utf-8") as f:
        f.write('{"version":1,"sentences":[\n' + ",\n".join(json.dumps(s, ensure_ascii=False, separators=(",", ":")) for s in out) + "\n]}\n")
    by = {}
    for s in out:
        by.setdefault(s["level"], {}).setdefault(s["words"][s["target"]][1], 0)
        by[s["level"]][s["words"][s["target"]][1]] += 1
    print(len(out), "sentences;", len(seen), "twist groups")
    for l in sorted(by):
        print(" level", l, by[l])

if __name__ == "__main__":
    main()
