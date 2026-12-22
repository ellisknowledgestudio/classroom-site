#!/usr/bin/env python3
"""The History Globe's cards and trails in other languages.

English is the source: history/assets/pins.json and trails.json. Each language has its own copy in
history/assets/<lang>/, with the same pins in the same order. Only the words differ (date, place, title,
summary, the link label and the trail name). Each entry keeps `src`, a stamp of the English words it was
translated from, so a changed or new English card shows up as work to do.

  python3 tools/history/globe_lang.py check            # what is missing, stale or broken
  python3 tools/history/globe_lang.py todo es          # the English cards to translate, as JSON
  python3 tools/history/globe_lang.py apply es t.json  # add translations: {"pins": {id: {...}}, "trails": {id: name}}
  python3 tools/history/globe_lang.py sync             # copy years, places on the map, `next` and links from English

A card that has no translation yet is left out of that language's globe until it has one.
tools/i18n.py runs `sync` and points the pages at these files in `refresh`, and runs `check` in `check`.
"""
import hashlib, json, os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ASSETS = os.path.join(ROOT, "history", "assets")
TEXT = ("date", "place", "title", "summary")
IN_ENGLISH = {"es": " (en inglés)", "fr": " (en anglais)", "el": " (στα αγγλικά)"}


def load(*parts):
    with open(os.path.join(ASSETS, *parts), encoding="utf-8") as f:
        return json.load(f)


def save(data, *parts):
    text = json.dumps(data, ensure_ascii=False, indent=1) + "\n"
    path = os.path.join(ASSETS, *parts)
    old = open(path, encoding="utf-8").read() if os.path.exists(path) else None
    if text == old:
        return False
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    return True


def langs():
    return [c for c in IN_ENGLISH if os.path.exists(os.path.join(ASSETS, c, "pins.json"))]


def stamp(*words):
    return hashlib.sha1("\n".join(w or "" for w in words).encode("utf-8")).hexdigest()[:10]


def pin_stamp(p):
    return stamp(*([p.get(k) for k in TEXT] + [(p.get("link") or {}).get("label")]))


def trail_stamp(t):
    return stamp(t["name"])


def link_for(en_link, label, lang):
    """The same page in this language when there is one. If not, the English page, and the label says so."""
    label = label.replace(IN_ENGLISH[lang], "")
    href = en_link["href"]
    if os.path.exists(os.path.join(ROOT, href.strip("/"), lang, "index.html")):
        return {"href": href.rstrip("/") + "/" + lang + "/", "label": label}
    return {"href": href, "label": label + IN_ENGLISH[lang]}


def build(lang, words, names):
    """words: {id: translated fields + src}; names: {id: {name, src}}. Everything else comes from English."""
    en_pins, en_trails = load("pins.json"), load("trails.json")
    have = [p["id"] for p in en_pins if p["id"] in words]
    after = {p["id"]: p.get("next") for p in en_pins}
    pins = []
    for p in en_pins:
        w = words.get(p["id"])
        if not w:
            continue
        nxt, seen = p.get("next"), set()
        while nxt and nxt not in words and nxt not in seen:      # skip a card not translated yet
            seen.add(nxt)
            nxt = after.get(nxt)
        out = {}
        for k, v in p.items():
            if k in TEXT:
                out[k] = w[k]
            elif k == "next":
                out[k] = nxt
            elif k == "link":
                out[k] = link_for(v, w["link"]["label"], lang) if v else v
            else:
                out[k] = v
        out["src"] = w["src"]
        pins.append(out)
    trails = []
    for t in en_trails:
        n = names.get(t["id"])
        if not n:
            continue
        out = dict(t, name=n["name"], src=n["src"])
        out["pins"] = [i for i in t["pins"] if i in have]
        if "route" in t:
            out["route"] = [s for s in t["route"] if not isinstance(s, str) or s in have]
        trails.append(out)
    return pins, trails


def current(lang):
    if not os.path.exists(os.path.join(ASSETS, lang, "pins.json")):
        return {}, {}
    return ({p["id"]: p for p in load(lang, "pins.json")}, {t["id"]: t for t in load(lang, "trails.json")})


def sync():
    n = 0
    for c in langs():
        pins, trails = build(c, *current(c))
        n += save(pins, c, "pins.json") + save(trails, c, "trails.json")
    return n


def todo(lang):
    words, names = current(lang)
    pins = [p for p in load("pins.json") if (words.get(p["id"]) or {}).get("src") != pin_stamp(p)]
    trails = [t for t in load("trails.json") if (names.get(t["id"]) or {}).get("src") != trail_stamp(t)]
    return pins, trails


def apply(lang, data):
    words, names = current(lang)
    en = {p["id"]: p for p in load("pins.json")}
    en_t = {t["id"]: t for t in load("trails.json")}
    for i, w in (data.get("pins") or {}).items():
        need = list(TEXT) + (["link"] if en[i].get("link") else [])
        for k in need:
            if not w.get(k):
                sys.exit("%s: %s has no %s" % (lang, i, k))
        words[i] = dict(w, src=pin_stamp(en[i]))
    for i, name in (data.get("trails") or {}).items():
        names[i] = {"name": name, "src": trail_stamp(en_t[i])}
    pins, trails = build(lang, words, names)
    save(pins, lang, "pins.json")
    save(trails, lang, "trails.json")


def check():
    """Returns (errors, work to do)."""
    errs, work = [], []
    for c in langs():
        words, names = current(c)
        pins, trails = build(c, words, names)
        if pins != load(c, "pins.json") or trails != load(c, "trails.json"):
            errs.append("history/assets/%s: globe cards out of step with English" % c)
        p, t = todo(c)
        if p or t:
            work.append("history globe, %s: %d card(s) and %d trail name(s) to translate" % (c, len(p), len(t)))
    return errs, work


def main(argv):
    if argv[:1] == ["check"]:
        errs, work = check()
        print("\n".join(errs + work) or "globe cards OK")
        sys.exit(1 if errs else 0)
    if argv[:1] == ["sync"]:
        print("updated %d file(s)" % sync())
    elif argv[:1] == ["todo"] and len(argv) == 2:
        p, t = todo(argv[1])
        out = {"pins": {x["id"]: dict({k: x.get(k) for k in TEXT}, **({"link": {"label": x["link"]["label"]}} if x.get("link") else {})) for x in p},
               "trails": {x["id"]: x["name"] for x in t}}
        print(json.dumps(out, ensure_ascii=False, indent=1))
    elif argv[:1] == ["apply"] and len(argv) == 3 and argv[1] in IN_ENGLISH:
        with open(argv[2], encoding="utf-8") as f:
            apply(argv[1], json.load(f))
        print("written: history/assets/%s/" % argv[1])
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
