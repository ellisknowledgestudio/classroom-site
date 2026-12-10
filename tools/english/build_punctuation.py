#!/usr/bin/env python3
"""Build english/punctuation-fixer/items.json from the bank below.

One line per item:  LEVEL | text
Write the text with its correct punctuation, and put a one-letter code straight after every mark:
  .s  statement (full stop)                 ?q  question (question mark)
  !e  exclamation: starts What or How (exclamation mark)
  .c  command (full stop or exclamation mark both accepted; write ! instead of . if you prefer it shown)
  ,l  comma between items in a list         ,f  comma after a fronted adverbial
  ,u  comma after a subordinate clause at the start (When..., Because..., If...)
Level 1: one sentence, only the end mark is asked for.
Level 2: one sentence, every gap is open (commas and the end mark).
Level 3: a short passage of 2-4 sentences; every gap is open and the capitals that start
         sentences are hidden until the pupil puts an end mark before them.
Names and "I" keep their capitals (see KEEP_CAPS).
The printable pack is built from the same JSON, so edit here, then run:
  python3 tools/english/build_punctuation.py
"""
import json, os, re, sys

CODES = {
    "s": (".", ".", "statement"), "q": ("?", "?", "question"), "e": ("!", "!", "exclamation"),
    "c": (".", ".!", "command"), "l": (",", ",", "list"), "f": (",", ",", "fronted"), "u": (",", ",", "clause"),
}
END_RULES = {"statement", "question", "exclamation", "command"}
KEEP_CAPS = {"I", "Tom", "Sam", "Mia", "Biscuit", "Ben", "Aisha", "Ravi", "Amy", "Ella", "Priya", "Scotland", "Saturday", "Friday"}

BANK = r"""
1|The dog barked at the postman.s
1|We went to the beach on Saturday.s
1|My brother likes playing football.s
1|The leaves turned orange in autumn.s
1|Grandma baked a chocolate cake.s
1|The train leaves at nine o'clock.s
1|Penguins cannot fly.s
1|Our class planted sunflowers.s
1|The moon was bright last night.s
1|I read my book before bed.s
1|Where did you put my scissors?q
1|Can you help me carry this box?q
1|What time does the film start?q
1|Have you seen my red jumper?q
1|Why is the sky blue?q
1|Who ate the last biscuit?q
1|Do you like swimming?q
1|When will the bus arrive?q
1|What a beautiful rainbow that is!e
1|How fast that cheetah runs!e
1|What a mess you have made!e
1|How tall you have grown!e
1|What an amazing goal that was!e
1|How cold the water is!e
1|Please close the door.c
1|Put your coat on.c
1|Wash your hands before lunch.c
1|Sit down quietly.c
1|Turn off the lights.c
1|Line up by the door.c
2|I packed a torch,l a map,l some sandwiches and a drink.s
2|We saw lions,l zebras,l giraffes and elephants at the zoo.s
2|Mum bought apples,l pears,l grapes and bananas.s
2|You will need scissors,l glue,l paper and pens.s
2|The flag was red,l white and blue.s
2|Would you like tea,l coffee or juice?q
2|Tom,l Ella,l Sam and Priya are in my team.s
2|We need eggs,l flour,l sugar and butter for the cake.s
2|My favourite colours are purple,l green and gold.s
2|Did you bring a pen,l a ruler and a rubber?q
2|Later that day,f we went to the park.s
2|After lunch,f the children played outside.s
2|Slowly,f the tortoise crossed the road.s
2|In the morning,f the birds began to sing.s
2|Without a sound,f the cat crept upstairs.s
2|As quick as a flash,f Ravi grabbed the ball.s
2|Last summer,f we visited Scotland.s
2|Under the bridge,f a troll was waiting.s
2|Every Friday,f we have a spelling test.s
2|When the bell rang,u everyone lined up.s
2|Because it was raining,u we stayed inside.s
2|If you finish early,u you can read a book.s
2|Although she was tired,u Amy kept running.s
2|While we were eating,u the phone rang.s
2|Before you leave,u check your bag.c
2|As soon as the sun came out,u we went outside.s
2|After school,f we bought milk,l bread and cheese.s
2|When will you finish your homework?q
2|The boy with the red hat ran all the way home.s
2|How brightly the stars are shining tonight!e
3|The rain stopped.s We ran outside to play.s Can you see the rainbow?q
3|Tom opened the box.s Inside,f he found a key,l a map and a coin.s What could they be for?q
3|It was late.s The house was dark and quiet.s Suddenly,f the door creaked open.s
3|Do you like pizza?q I love it.s My favourite toppings are cheese,l mushrooms and peppers.s
3|When the bell rang,u the class went out.s Sam ran to the field.s He wanted to play football.s
3|What a sunny day it is!e Let's go to the beach.c Don't forget your hat.c
3|The fox crept closer.s Its eyes shone in the dark.s Was it hungry?q
3|Last night,f there was a storm.s The wind howled and the rain lashed the windows.s I hid under my duvet.s
3|My dog is called Biscuit.s He loves walks,l treats and cuddles.s How lucky he is!e
3|Pick up your pencils.c Write your name at the top.c You have ten minutes.s
3|Because it was snowing,u school closed early.s We built a snowman.s Who made the best one?q
3|Mia looked at the map.s Where was the treasure?q After a while,f she found a big red cross.s
3|The rocket roared.s Slowly,f it lifted off the ground.s How amazing it looked!e
3|Where are my shoes?q I have looked everywhere.s Have you seen them?q
3|Ben and Aisha went camping.s They took a tent,l two torches and some marshmallows.s At night,f they told stories by the fire.s
3|If you are cold,u put on a jumper.c The heating is broken.s It should be fixed tomorrow.s
"""

TOKEN = re.compile(r"^(.*?)([.,?!])([a-z])$")


def parse(level, text, n):
    words, gaps = [], []
    for tok in text.split():
        m = TOKEN.match(tok)
        if m:
            word, mark, code = m.groups()
            if code not in CODES:
                sys.exit("Item %d: unknown code %r in %r" % (n, code, tok))
            pref, ok, rule = CODES[code]
            if mark not in ok:
                sys.exit("Item %d: mark %r does not fit code %r in %r" % (n, mark, code, tok))
            words.append(word)
            gaps.append([mark, ok, rule])
        else:
            if re.search(r"[.,?!]$", tok):
                sys.exit("Item %d: mark without a code in %r" % (n, tok))
            words.append(tok)
            gaps.append(None)
    if gaps[-1] is None or gaps[-1][2] not in END_RULES:
        sys.exit("Item %d must end with an end mark" % n)
    # a gap with no mark before 'and' / 'or' in a sentence with list commas gets its own hint
    has_list = any(g and g[2] == "list" for g in gaps)
    for i, g in enumerate(gaps):
        if g is None:
            nxt = words[i + 1].lower() if i + 1 < len(words) else ""
            gaps[i] = ["", "", "listand" if has_list and nxt in ("and", "or") else "none"]
    ends = sum(1 for g in gaps if g[2] in END_RULES)
    if level < 3 and ends != 1:
        sys.exit("Item %d: levels 1 and 2 need exactly one sentence" % n)
    if level == 3 and not 2 <= ends <= 4:
        sys.exit("Item %d: level 3 passages need 2-4 sentences" % n)
    if level == 1 and any(g[0] for g in gaps[:-1]):
        sys.exit("Item %d: level 1 items have only an end mark" % n)
    caps = []
    for i in range(1, len(words)):
        if gaps[i - 1][2] in END_RULES:
            if not words[i][0].isupper():
                sys.exit("Item %d: %r starts a sentence, so it needs a capital" % (n, words[i]))
            if level == 3 and words[i] not in KEEP_CAPS:
                caps.append(i)
    return {"id": "P%d-%03d" % (level, n), "level": level, "words": words, "gaps": gaps, "caps": caps}


def main():
    items = []
    for n, line in enumerate((l for l in BANK.strip().splitlines() if l.strip()), 1):
        level, text = line.split("|", 1)
        items.append(parse(int(level), text.strip(), n))
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    out = os.path.join(root, "english/punctuation-fixer/items.json")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        f.write('{"version":1,"items":[\n' + ",\n".join(json.dumps(i, ensure_ascii=False, separators=(",", ":")) for i in items) + "\n]}\n")
    by = {}
    for i in items:
        by[i["level"]] = by.get(i["level"], 0) + 1
    print("wrote %d items %s to %s" % (len(items), by, os.path.relpath(out, root)))


if __name__ == "__main__":
    main()
