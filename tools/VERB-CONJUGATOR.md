# Verb Conjugator (stick people) — design

Date: 30 Dec 2026. Status: design approved 30 Dec 2026. Page built and tested; James gave the all-clear on the forms on 30 Dec 2026; hub card, homepage card and nav link added the same day.

## What it is and why

A free classroom-site tool for people learning a language. You pick a verb and a tense, and six
panels show who is doing it: stick people act the verb out, with the conjugated form beside them.
The pictures carry the meaning, so the learner connects the ending to the person without
translating in their head. It starts with **Greek and Spanish**. James is learning Greek, and
Greek is where the idea helps most, because Greek normally drops the subject word and the ending
alone says who is acting.

## Goals

- Greek and Spanish at launch, built so further languages are added as data, not new code.
- 20 common verbs, 6 persons, 3 tenses per language. Every form written out and checked by hand.
- One picture language shared by all languages.
- The language being learned is large; a small English line sits underneath and can be hidden.

## Not in the first version

Audio, quizzes, negatives, questions, a companion pack, paid extras, and helper languages other
than English. None of these should need rework later: verb sets are separate data, so extra sets
(possibly paid) can be added or gated afterwards.

## What must not happen

- A wrong verb form going live. A conjugator that is wrong is worse than none.
- Pictures that need reading to understand. If a scene needs a caption, redraw it.

## Approaches considered

1. **Hand-checked verb tables, figures drawn in code (chosen).** Accurate, light, one plain page
   like the other tools, same figures for every language. Costs: each new verb is typed by hand.
2. **Rules engine that builds endings from the stem.** Scales to hundreds of verbs, but the
   commonest verbs are the irregular ones in both languages, so it would get the launch set wrong.
3. **A ready-made image or clip per verb and person.** Inconsistent look, heavy pages, hundreds of
   files.

James chose 1 (30 Dec 2026).

## Where it lives

- New subject folder `languages/` with a hub page, and the tool at `languages/verb-conjugator/`.
- One self-contained `index.html`, following the existing tool rules checked by
  `tools/add-tool.py` (GA4 tag once, canonical link, no backticks in scripts).
- Hub card and homepage count added with `tools/add-tool.py`. The homepage needs a new Languages
  subject entry, since the subject is new.
- Page stays English-only for now (like the English section); add it to the not-translated list
  in `tools/I18N.md`.

## The screen

```
[ Ελληνικά | Español ]      Verb: [ play ▾ ]      [ Past | Present | Future ]

  (o)*          (o)->          (o)  .         "I"  "you"  "he/she"
  παίζω         παίζεις        παίζει
  I play        you play       he/she plays

 (o)*(o)(o)   (o)(o)(o)->    (o)(o)(o) .      "we" "you all" "they"
  παίζουμε      παίζετε        παίζουν
  we play       you all play   they play
                                            [ ] show English   [ ] show Latin letters (Greek)
```

## Picture language

- **Who:** "I" is one highlighted figure. "You" is a figure facing the viewer with a pointing
  hand at it. "He/she" is one plain figure set to the side. "We" is a group that includes the
  highlighted figure. "You all" is a group being pointed at. "They" is a plain group set apart.
- **When:** present in full colour; past faded with a calendar page flipped back; future as a
  dotted outline inside a thought bubble.
- **What:** one pose plus one prop per verb, with a short looping movement.
- The ending of each form is highlighted in colour.

## Launch verbs

| Meaning | Greek | Spanish | Picture |
|---|---|---|---|
| be | είμαι | ser / estar | name badge / standing in a place |
| have | έχω | tener | holding a ball |
| want | θέλω | querer | reaching for a thought-bubble ice cream |
| can | μπορώ | poder | lifting a weight |
| know | ξέρω | saber | lightbulb |
| do/make | κάνω | hacer | stacking blocks |
| go | πηγαίνω | ir | walking to a house |
| come | έρχομαι | venir | walking towards the viewer |
| say | λέω | decir | speech bubble |
| see | βλέπω | ver | dotted eye-line |
| give | δίνω | dar | handing over a present |
| take | παίρνω | tomar | receiving it |
| play | παίζω | jugar | kicking a ball |
| eat | τρώω | comer | spoon and bowl |
| drink | πίνω | beber | cup |
| sleep | κοιμάμαι | dormir | lying down, Zzz |
| run | τρέχω | correr | running |
| read | διαβάζω | leer | book |
| write | γράφω | escribir | pencil and paper |
| work | δουλεύω | trabajar | desk and laptop |

"Like" is left out of the launch set on purpose: in both languages it works backwards
(μου αρέσει, me gusta), so it needs its own treatment later.

## Language rules

- **Greek:** present, simple past (έπαιξα), future (θα παίξω). Stress marks always shown.
  Optional line in Latin letters. Verbs listed under their "I" form (Greek has no "to play" form).
  A few verbs have only one past (είμαι → ήμουν, έχω → είχα, ξέρω → ήξερα); show that form.
  θέλω and μπορώ also show their everyday past (ήθελα, μπορούσα), because θέλησα and μπόρεσα
  mean something narrower than "I wanted" and "I could".
  The ongoing past (έπαιζα) comes in the next wave, shown as a looping scene against a
  once-and-done one.
- **Spanish:** Latin American, matching the site. No vosotros; "you all" is ustedes.
  Singular "you" is tú. Presente, pretérito, futuro. Ser and estar are two entries.
  Where the pretérito changes the meaning, the English line says so (supe = I found out,
  pude = I managed to).

## Checks before it goes live

- A script confirms every verb has all 18 forms per language and the page passes the
  `add-tool.py` checks.
- Greek and Spanish tables are read through by a fluent speaker before the hub card is added.

## Left to the builder

Exact figure drawing, colours and movement, in keeping with the site's existing look; layout on
phones (two columns of three panels); wording of the short intro and the hub card.
