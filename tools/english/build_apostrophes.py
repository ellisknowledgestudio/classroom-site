#!/usr/bin/env python3
"""Build english/apostrophe-trainer/items.json from the bank below.

One line per item:  LEVEL | sentence with ___ | right answer | wrong;wrong | why | clue (optional)
  why:  c:<full form>   contraction: letters are missing (c:do not)
        s:<owner>       possession, one owner (s:dog)
        p:<owners>      possession, more than one owner (p:dogs, p:children)
        n:<kind>        no apostrophe: plural | its | your | whose | their
  clue: shown in brackets after the sentence, e.g. "lots of dogs", so the number of owners is clear.
Level 1: contractions.  Level 2: possession (one owner or more) and plain plurals.
Level 3: the traps: its/it's, your/you're, whose/who's, their/they're, plurals with no apostrophe, and a mix.
The printable pack is built from the same JSON, so edit here, then run:
  python3 tools/english/build_apostrophes.py
"""
import json, os, sys

BANK = r"""
1|I ___ find my shoes.|can't|cant;ca'nt|c:cannot
1|We ___ going to the park later.|we're|were;wer'e|c:we are
1|She ___ like spiders.|doesn't|does'nt;doesnt|c:does not
1|___ raining again.|It's|Its;Its'|c:it is
1|They ___ finished yet.|haven't|have'nt;havent|c:have not
1|___ so hungry.|I'm|Im;I'am|c:I am
1|You ___ believe what happened.|won't|wo'nt;wont|c:will not
1|He ___ been to France.|hasn't|has'nt;hasnt|c:has not
1|___ my best friend.|She's|Shes;Shes'|c:she is
1|We ___ have a dog.|don't|do'nt;dont|c:do not
1|___ go to the beach!|Let's|Lets;Le'ts|c:let us
1|You ___ touch the oven.|shouldn't|should'nt;shouldnt|c:should not
1|___ coming to my party.|They're|Their;Theyre|c:they are
1|I ___ help it.|couldn't|could'nt;couldnt|c:could not
1|___ been a long day.|It's|Its;Its'|c:it has
1|Dad ___ be pleased.|wouldn't|would'nt;wouldnt|c:would not
1|___ the matter?|What's|Whats;Wha'ts|c:what is
1|___ seen that film twice.|I've|Ive;I'have|c:I have
1|The shop ___ open on Sundays.|isn't|is'nt;isnt|c:is not
1|___ be there at six.|We'll|Well;We'ill|c:we will
1|___ better hurry.|You'd|Youd;You'ld|c:you had
1|There ___ any biscuits left.|aren't|are'nt;arent|c:are not
2|The ___ bone was buried in the garden.|dog's|dogs';dogs|s:dog|one dog
2|The ___ kennels were cleaned.|dogs'|dog's;dogs|p:dogs|lots of dogs
2|My ___ bike has a flat tyre.|sister's|sisters';sisters|s:sister|one sister
2|The ___ toilets are down the corridor.|girls'|girl's;girls|p:girls|for lots of girls
2|The ___ playground is closed.|children's|childrens';childrens|p:children|for lots of children
2|I put the ___ in the basket.|apples|apple's;apples'|n:plural
2|The ___ tail was very fluffy.|cat's|cats';cats|s:cat|one cat
2|The ___ nests were high in the trees.|birds'|bird's;birds|p:birds|lots of birds
2|___ coat is on the peg.|Tom's|Toms;Toms'|s:Tom
2|We saw three ___ at the farm.|horses|horse's;horses'|n:plural
2|The ___ voices filled the hall.|teachers'|teacher's;teachers|p:teachers|lots of teachers
2|The ___ changing room is on the left.|men's|mens';mens|p:men|for men
2|My ___ car is red.|uncle's|uncles';uncles|s:uncle|one uncle
2|The ___ stripes are black and white.|zebra's|zebras';zebras|s:zebra|one zebra
2|The ___ shoes were lined up by the door.|babies'|baby's;babies|p:babies|lots of babies
2|Grandma has two ___.|cats|cat's;cats'|n:plural
2|The ___ wheels squeaked.|bike's|bikes';bikes|s:bike|one bike
2|The ___ homework was marked.|pupils'|pupil's;pupils|p:pupils|lots of pupils
2|___ birthday is in May.|Priya's|Priyas;Priyas'|s:Priya
2|The ___ leaves turned brown.|tree's|trees';trees|s:tree|one tree
2|The beach was covered in ___.|shells|shell's;shells'|n:plural
2|The ___ laughter was very loud.|people's|peoples';peoples|p:people|lots of people
2|My ___ glasses broke.|teacher's|teachers';teachers|s:teacher|one teacher
2|The ___ manes blew in the wind.|horses'|horse's;horses|p:horses|lots of horses
3|The dog wagged ___ tail.|its|it's;its'|n:its
3|___ time for lunch.|It's|Its;Its'|c:it is
3|The tree lost all ___ leaves.|its|it's;its'|n:its
3|I think ___ going to snow.|it's|its;its'|c:it is
3|Is this ___ pencil case?|your|you're;yo'ur|n:your
3|___ my best friend.|You're|Your;Youre|c:you are
3|Don't forget ___ coat.|your|you're;yours'|n:your
3|___ knocking at the door?|Who's|Whose;Whos|c:who is
3|___ bag is this?|Whose|Who's;Whos'|n:whose
3|The children ate ___ lunch.|their|they're;theyre|n:their
3|___ going on holiday tomorrow.|They're|Their;Theyre|c:they are
3|Fresh ___ for sale!|carrots|carrot's;carrots'|n:plural
3|My mum has three ___.|brothers|brother's;brothers'|n:plural
3|We ate ___ and chips.|sausages|sausage's;sausages'|n:plural
3|The ___ lid was stuck.|jar's|jars';jars|s:jar|one jar
3|___ hat blew away.|Ben's|Bens;Bens'|s:Ben
3|The ___ trainers were muddy.|boys'|boy's;boys|p:boys|lots of boys
3|That ___ fair!|isn't|is'nt;isnt|c:is not
3|The ___ bowls were empty.|cats'|cat's;cats|p:cats|two cats
3|The book has lost ___ cover.|its|it's;its'|n:its
3|___ finished her homework.|She's|Shes;Shes'|c:she has
3|Do you know ___ coat this is?|whose|who's;whos|n:whose
3|___ been raining all day.|It's|Its;Its'|c:it has
3|The ___ footprints went across the snow.|fox's|foxes';foxs|s:fox|one fox
"""

NO_KINDS = {"plural", "its", "your", "whose", "their"}


def explain(answer, why, arg):
    a = answer
    if why == "c":
        return "<b>%s</b> is short for <b>%s</b>. The apostrophe shows where letters are missing." % (a, arg)
    if why == "s":
        return "There is one owner (%s), so add an apostrophe and then s: <b>%s</b>." % (arg, a)
    if why == "p":
        if arg.endswith("s"):
            return "There is more than one owner. <b>%s</b> already ends in s, so the apostrophe goes after the s: <b>%s</b>." % (arg, a)
        return "<b>%s</b> is a plural that does not end in s, so add an apostrophe and then s: <b>%s</b>." % (arg, a)
    return {
        "plural": "<b>%s</b> just means more than one. Nothing belongs to it and no letters are missing, so there is no apostrophe." % a,
        "its": "<b>its</b> with no apostrophe means belonging to it. <b>it's</b> always means <i>it is</i> or <i>it has</i>.",
        "your": "<b>your</b> means belonging to you. <b>you're</b> always means <i>you are</i>.",
        "whose": "<b>whose</b> asks who something belongs to. <b>who's</b> always means <i>who is</i> or <i>who has</i>.",
        "their": "<b>their</b> means belonging to them. <b>they're</b> always means <i>they are</i>.",
    }[arg]


def main():
    items = []
    for n, line in enumerate((l for l in BANK.strip().splitlines() if l.strip()), 1):
        parts = line.split("|")
        if len(parts) not in (5, 6):
            sys.exit("Line %d: expected 5 or 6 fields" % n)
        level, sentence, answer, wrong, why = parts[:5]
        clue = parts[5] if len(parts) == 6 else ""
        kind, arg = why.split(":", 1)
        wrong = wrong.split(";")
        if sentence.count("___") != 1:
            sys.exit("Line %d: the sentence needs exactly one ___" % n)
        if kind not in "cspn" or (kind == "n" and arg not in NO_KINDS):
            sys.exit("Line %d: bad why %r" % (n, why))
        if answer in wrong or len(set(wrong)) != 2:
            sys.exit("Line %d: need two different wrong options" % n)
        if (kind == "n") == ("'" in answer):
            sys.exit("Line %d: %r does not match why %r" % (n, answer, why))
        if kind == "s" and answer != arg + "'s":
            sys.exit("Line %d: one owner %r should give %r's" % (n, arg, arg))
        if kind == "p" and answer != (arg + "'" if arg.endswith("s") else arg + "'s"):
            sys.exit("Line %d: owners %r do not give %r" % (n, arg, answer))
        items.append({"id": "A%d-%03d" % (int(level), n), "level": int(level), "sentence": sentence, "clue": clue,
                      "answer": answer, "wrong": wrong, "why": kind, "arg": arg, "explain": explain(answer, kind, arg)})
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    out = os.path.join(root, "english/apostrophe-trainer/items.json")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        f.write('{"version":1,"items":[\n' + ",\n".join(json.dumps(i, ensure_ascii=False, separators=(",", ":")) for i in items) + "\n]}\n")
    by = {}
    for i in items:
        by[i["level"]] = by.get(i["level"], 0) + 1
    print("wrote %d items %s to %s" % (len(items), by, os.path.relpath(out, root)))


if __name__ == "__main__":
    main()
