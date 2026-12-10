#!/usr/bin/env python3
"""Build english/speech-marks-studio/items.json from the bank below.

One line per item:  LEVEL | text written with its correct punctuation
Use curly speech marks (inverted commas) “ and ”. In level 4, put ¶ where a new speaker starts a new line.
Level 1: the speech comes first (“I'm hungry,” said Tom.)
Level 2: the reporting clause comes first (Mum asked, “Where are my keys?”). The capital at the start of the
         speech is hidden: the pupil taps the word to capitalise it.
Level 3: split speech and two-sentence speech (“Come on,” said Dad, “we're late.”). Hidden capitals again,
         and the second half of a split sentence correctly stays lower case.
Level 4: new speaker, new line. All the marks are given; the pupil finds where each new line starts.
For each gap between words the builder works out the marks it needs, in order, and the rule for each mark,
so the tool can say exactly why a mark goes where it does. The printable pack uses the same JSON:
  python3 tools/english/build_speech.py
"""
import json, os, sys

OPEN, CLOSE, NL = "“", "”", "¶"
TRAIL = ",.?!" + CLOSE
KEEP_CAPS = {"I", "I'm", "I've", "I'll", "Tom", "Sam", "Mia", "Ben", "Amy", "Ella", "Priya", "Ravi", "Mum", "Dad", "Grandma", "Grandad", "Gran", "Mrs", "Khan"}

BANK = r"""
1|“I'm hungry,” said Tom.
1|“It's time for bed,” said Mum.
1|“Where are my shoes?” asked Ella.
1|“Look out!” shouted Sam.
1|“I love this song,” said Priya.
1|“Can I have a biscuit?” asked Ben.
1|“The bus is late,” grumbled Dad.
1|“What a goal!” cried the coach.
1|“We won the match,” said Amy.
1|“Please sit down,” said the teacher.
1|“Is it raining?” asked Grandma.
1|“Help me!” yelled the boy.
1|“My tooth is wobbly,” said Mia.
1|“That was brilliant,” laughed Ravi.
1|“Have you finished?” asked Mrs Khan.
1|“Stop that noise!” snapped the giant.
1|“I can see the sea,” said Ella.
1|“Who ate my cake?” asked the bear.
1|“The film starts at six,” said Tom.
1|“Hurry up!” called Dad.
2|Mum asked, “Where are my keys?”
2|The teacher said, “Open your books.”
2|Sam shouted, “Watch out!”
2|Ella whispered, “The baby is asleep.”
2|Dad asked, “Who left the door open?”
2|Priya cried, “What a mess!”
2|The pilot announced, “We are landing soon.”
2|Ben said, “My dog can do tricks.”
2|Grandma asked, “Would you like some soup?”
2|The captain yelled, “Abandon ship!”
2|Amy said, “It is my birthday today.”
2|The robot beeped, “Hello, human.”
2|Mia asked, “Can we go to the park?”
2|The shopkeeper said, “That will be two pounds.”
2|Ravi groaned, “Not again!”
2|The guide said, “Stay together.”
2|Tom said, “I'm going to be late.”
2|Gran said, “Your hands are freezing.”
3|“Come on,” said Dad, “we're late.”
3|“If you hurry,” said Mum, “you can catch the bus.”
3|“I think,” whispered Ella, “someone is outside.”
3|“I'm tired,” said Tom. “Can we stop?”
3|“This is my house,” said the fox. “Come inside.”
3|“Where,” asked the teacher, “is your homework?”
3|“Don't touch that,” warned the guard, “it's very old.”
3|“Hello,” said the alien. “Take me to your leader.”
3|“The answer,” said Priya, “is twelve.”
3|“Run!” yelled Ben. “The bull is coming!”
3|“When the bell rings,” said Mrs Khan, “line up quietly.”
3|“I found it,” said Mia. “It was under the bed.”
3|“Look,” said Grandad, “a rainbow.”
3|“We should go,” said Amy. “It's getting dark.”
4|“Are you ready?” asked Mum. ¶ “Nearly,” said Tom. “I can't find my shoe.” ¶ “It's under the table,” said Mum.
4|“What's that noise?” whispered Ella. ¶ “It's only the wind,” said Dad. ¶ “Are you sure?” asked Ella.
4|“Can I help?” asked the shopkeeper. ¶ “Yes please,” said Ben. “I need some batteries.” ¶ “They're on the top shelf,” she said.
4|“Pass the ball!” shouted Sam. ¶ “I'm trying!” yelled Priya. ¶ “Shoot!” cried the coach.
4|“Where are we going?” asked Mia. ¶ “It's a surprise,” said Grandma. ¶ “Is it the zoo?” ¶ “You'll have to wait and see.”
4|“I've lost my homework,” said Ravi. ¶ “Again?” sighed the teacher. ¶ “The dog ate it,” said Ravi.
4|“Who wants pizza?” asked Dad. ¶ “Me!” shouted the twins. ¶ “Then wash your hands,” said Dad.
4|“Is this your bag?” asked the driver. ¶ “Yes, thank you,” said Amy. “I nearly forgot it.” ¶ “Have a good day,” he said.
"""


def rule_of(seq, j):
    c, nxt = seq[j], seq[j + 1] if j + 1 < len(seq) else ""
    if c == OPEN:
        return "open"
    if c == CLOSE:
        return "close"
    if c == NL:
        return "newline"
    if c == ",":
        return "speechcomma" if nxt == CLOSE else "reportcomma" if nxt == OPEN else "innercomma"
    if c == ".":
        return "speechend" if nxt == CLOSE else "narrend"
    if c == "?":
        return "speechq" if nxt == CLOSE else "narrq"
    if c == "!":
        return "speechx" if nxt == CLOSE else "narrx"
    sys.exit("unknown mark %r" % c)


def parse(level, text, n):
    words, gaps = [], [""]
    for tok in text.split():
        if tok == NL:
            gaps[-1] += NL
            continue
        lead = ""
        while tok and tok[0] == OPEN:
            lead += OPEN
            tok = tok[1:]
        trail = ""
        while tok and tok[-1] in TRAIL:
            trail = tok[-1] + trail
            tok = tok[:-1]
        if not tok or OPEN in tok or CLOSE in tok or '"' in tok:
            sys.exit("Item %d: cannot read %r" % (n, tok))
        gaps[-1] += lead
        words.append(tok)
        gaps.append(trail)
    if gaps[0] != OPEN and level != 2:
        sys.exit("Item %d: levels 1, 3 and 4 start with the speech" % n)
    if text.count(OPEN) != text.count(CLOSE):
        sys.exit("Item %d: speech marks do not pair up" % n)
    rules = [[rule_of(g, j) for j in range(len(g))] for g in gaps]
    caps, cont = [], []
    for i, w in enumerate(words):
        if gaps[i].endswith(OPEN) and i > 0:
            if w[0].isupper():
                if level in (2, 3) and w not in KEEP_CAPS:
                    caps.append(i)
            else:
                cont.append(i)
    if (NL in text) != (level == 4):
        sys.exit("Item %d: only level 4 uses ¶" % n)
    if level == 2 and not any(r == "reportcomma" for g in rules for r in g):
        sys.exit("Item %d: level 2 needs a comma before the speech" % n)
    return {"id": "S%d-%03d" % (level, n), "level": level, "words": words, "gaps": gaps, "rules": rules, "caps": caps, "cont": cont}


def main():
    items = []
    for n, line in enumerate((l for l in BANK.strip().splitlines() if l.strip()), 1):
        level, text = line.split("|", 1)
        items.append(parse(int(level), text.strip(), n))
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    out = os.path.join(root, "english/speech-marks-studio/items.json")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        f.write('{"version":1,"items":[\n' + ",\n".join(json.dumps(i, ensure_ascii=False, separators=(",", ":")) for i in items) + "\n]}\n")
    by = {}
    for i in items:
        by[i["level"]] = by.get(i["level"], 0) + 1
    print("wrote %d items %s to %s" % (len(items), by, os.path.relpath(out, root)))


if __name__ == "__main__":
    main()
