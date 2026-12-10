#!/usr/bin/env python3
"""Build english/sentence-builder/items.json from the banks below.

Level 1 (sentence types): one line per sentence, with its clauses marked:
    [m ...] a main clause    [s ...] a subordinate clause    {word} the conjunction
  The type is worked out from the marks: any [s] makes it complex, two or more [m] make it compound,
  otherwise it is simple.
Level 2 (join with and, but, or, so):   first sentence | second sentence | conjunctions that work
Level 3 (build a complex sentence):     main clause | subordinate idea | conjunctions that work
  The builder makes the joined sentence, and for level 3 the flipped version too
  (subordinate clause first, then a comma).
The printable pack is built from the same JSON, so edit here, then run:
  python3 tools/english/build_sentences_types.py
"""
import json, os, re, sys

KEEP_CAPS = {"I", "I'll", "Tom", "Ella", "Grandad", "Priya", "Amy", "Ben", "Leo", "Mum", "Dad", "Sam", "Mia", "Ravi"}
COORD = ["and", "but", "or", "so"]
SUBORD = ["because", "when", "if", "although", "until", "before", "after", "while"]

TYPES = r"""
[m The cat slept on the warm windowsill].
[m My brother plays the drums every Saturday].
[m The bus arrived late].
[m We visited the castle on Monday].
[m Huge waves crashed against the rocks].
[m Grandma knitted a red scarf].
[m The children built a sandcastle].
[m A fox ran across the field].
[m Mia finished her book in one day].
[m The plane landed safely].
[m I wanted to play outside] {but} [m it was raining].
[m Sam likes football] {and} [m his sister likes tennis].
[m You can have pasta] {or} [m you can have soup].
[m The shop was closed] {so} [m we went home].
[m The film was long] {but} [m it was exciting].
[m Dad cooked dinner] {and} [m Mum washed up].
[m We could walk] {or} [m we could take the bus].
[m It was very cold] {so} [m I wore my gloves].
[m The dog barked] {and} [m the cat hissed].
[m Ella practised hard] {but} [m she didn't win].
[m The dog barked] [s {because} it heard a noise].
[s {When} the bell rang], [m everyone lined up].
[m We stayed inside] [s {because} it was snowing].
[s {If} you finish early], [m you can read a book].
[m I brushed my teeth] [s {before} I went to bed].
[s {Although} it was late], [m we kept reading].
[m The baby slept] [s {while} we tidied up].
[m Tom waited] [s {until} the rain stopped].
[s {After} we ate lunch], [m we played football].
[m Ravi smiled] [s {when} he saw the present].
"""

JOIN = r"""
I was hungry.|I made a sandwich.|so
The sun was shining.|It was freezing cold.|but
We can watch a film.|We can play a board game.|or
Amy plays the piano.|Ben plays the violin.|and,but
The road was icy.|Dad drove slowly.|so
I studied hard.|I still found the test tricky.|but
You can walk to school.|You can ride your bike.|or
Mum bought apples.|She bought some bananas.|and
It started to rain.|We put up our umbrellas.|so
The puppy is small.|It is very strong.|but
Would you like juice?|Would you like milk?|or
The museum was closed.|We went to the park instead.|so
Leo loves maths.|His twin loves art.|and,but
The film was scary.|I watched it to the end.|but
We could have pizza.|We could have curry.|or
The battery was flat.|The torch didn't work.|so
The class sang a song.|The teacher played the guitar.|and
I knocked on the door.|Nobody answered.|but
The lake froze.|We went skating.|so
Priya ran to the station.|She missed the train.|but
"""

COMPLEX = r"""
We stayed indoors.|It was raining.|because
I'll help you.|I finish my homework.|when,after
You can go out.|You tidy your room.|if,when
She kept running.|She was tired.|although
We waited at the gate.|The bus arrived.|until
Wash your hands.|You eat.|before
The baby slept.|The storm raged outside.|while,although
I wore my coat.|It was cold.|because
The crowd cheered.|The team scored.|when
We can't go swimming.|The pool opens.|until
Tom was smiling.|He had lost the race.|although
Brush your teeth.|You go to bed.|before
The dog hid.|It heard the thunder.|when,because
I'll lend you my pen.|You give it back.|if
We had a picnic.|The sun was shining.|because,while
The shop closed.|We got there.|before
Grandad reads the paper.|He drinks his tea.|while
We played outside.|It got dark.|until
You'll feel better.|You have a rest.|if,after,when
Ella did her homework.|She watched TV.|before,after
"""


def low(s):
    w = s.split(" ", 1)[0].rstrip(".,?!")
    return s if w in KEEP_CAPS else s[0].lower() + s[1:]


def cap(s):
    return s[0].upper() + s[1:]


def strip_end(s):
    return s[:-1] if s[-1] in ".?!" else s


def parse_type(line, n):
    segs, pos = [], 0
    for m in re.finditer(r"\[([ms]) (.*?)\]|([^\[]+)", line):
        if m.group(1):
            kind, body = m.group(1), m.group(2)
            cm = re.search(r"\{(\w+)\}", body)
            conj = cm.group(1) if cm else ""
            segs.append({"k": kind, "t": body.replace("{%s}" % conj, conj) if conj else body, "conj": conj})
        else:
            txt = m.group(3)
            cm = re.search(r"\{(\w+)\}", txt)
            if cm:
                before, after = txt.split(cm.group(0), 1)
                if before.strip(" "):
                    segs.append({"k": "p", "t": before.strip(" ")})
                segs.append({"k": "c", "t": cm.group(1)})
                if after.strip(" "):
                    segs.append({"k": "p", "t": after.strip(" ")})
            elif txt.strip(" "):
                segs.append({"k": "p", "t": txt.strip(" ")})
    mains = sum(1 for s in segs if s["k"] == "m")
    kind = "complex" if any(s["k"] == "s" for s in segs) else "compound" if mains >= 2 else "simple"
    if not mains:
        sys.exit("Type line %d has no main clause" % n)
    if kind == "compound" and not any(s["k"] == "c" for s in segs):
        sys.exit("Type line %d: compound sentences need a joining word" % n)
    return {"id": "B1-%03d" % n, "level": 1, "type": kind, "segs": segs}


def main():
    items = []
    for n, line in enumerate((l.strip() for l in TYPES.strip().splitlines() if l.strip()), 1):
        items.append(parse_type(line, n))
    for n, line in enumerate((l.strip() for l in JOIN.strip().splitlines() if l.strip()), 1):
        a, b, ok = line.split("|")
        ok = ok.split(",")
        if any(c not in COORD for c in ok):
            sys.exit("Join line %d: %r" % (n, ok))
        items.append({"id": "B2-%03d" % n, "level": 2, "a": a, "b": b, "ok": ok,
                      "joined": {c: "%s %s %s" % (strip_end(a), c, low(b)) for c in ok}})
    for n, line in enumerate((l.strip() for l in COMPLEX.strip().splitlines() if l.strip()), 1):
        main_c, sub, ok = line.split("|")
        ok = ok.split(",")
        if any(c not in SUBORD for c in ok):
            sys.exit("Complex line %d: %r" % (n, ok))
        items.append({"id": "B3-%03d" % n, "level": 3, "main": main_c, "sub": sub, "ok": ok,
                      "joined": {c: "%s %s %s" % (strip_end(main_c), c, low(sub)) for c in ok},
                      "flipped": {c: "%s %s, %s" % (cap(c), strip_end(low(sub)), low(main_c)) for c in ok}})
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    out = os.path.join(root, "english/sentence-builder/items.json")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        f.write('{"version":1,"items":[\n' + ",\n".join(json.dumps(i, ensure_ascii=False, separators=(",", ":")) for i in items) + "\n]}\n")
    by = {}
    for i in items:
        by[i["level"]] = by.get(i["level"], 0) + 1
    types = {}
    for i in items:
        if i["level"] == 1:
            types[i["type"]] = types.get(i["type"], 0) + 1
    print("wrote %d items %s, types %s, to %s" % (len(items), by, types, os.path.relpath(out, root)))


if __name__ == "__main__":
    main()
