"""Payhip links for translated packs.

The rule (James, 24 Dec 2026): a translated tool page links to its pack on Payhip only
when that translated pack is live on Payhip and is not on TPT. English pages never link
to Payhip, even when the English pack is sold there.

Add a row to tools/payhip_packs.json for each translated pack on Payhip:

  {"page": "electricity/ohms-law", "lang": "es", "payhip": "AbC12", "tpt": null, "live": true}

  payhip  the code at the end of https://payhip.com/b/<code>
  tpt     the TPT product number, or null when the pack is not live on TPT
  live    false while the Payhip product is still hidden (a hidden product is a dead link)

Then run `python3 tools/i18n.py refresh`. It adds, updates or removes the link, and
`python3 tools/i18n.py check` fails if a page and the list disagree.
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "payhip_packs.json")
START, END = "<!-- payhip-pack:start -->", "<!-- payhip-pack:end -->"
BLOCK_RE = re.compile(r"%s.*?%s\r?\n?" % (re.escape(START), re.escape(END)), re.S)
# Styled inline because pages have light and dark backgrounds and no shared stylesheet.
# The link goes just above the page's own shop line, or at the end of the page if it has none.
SPOTS = (re.compile(r'[ \t]*<(?:p|section) class="(?:shop|ek-shop|card shop)"'),
         re.compile(r"[ \t]*</main>"), re.compile(r"[ \t]*</body>"))
TEXT = {
    "es": "Consigue el paquete imprimible en español en Payhip →",
    "fr": "Obtenir le dossier d'exercices imprimable en français sur Payhip →",
    "el": "Βρείτε το εκτυπώσιμο πακέτο στα ελληνικά στο Payhip →",
    "de": "Das druckbare Übungspaket auf Deutsch bei Payhip ansehen →",
    "it": "Scopri il pacchetto stampabile in italiano su Payhip →",
    "nl": "Bekijk het printbare oefenpakket in het Nederlands op Payhip →",
    "pt": "Veja o pacote para imprimir em português na Payhip →",
    "pl": "Zobacz pakiet do druku po polsku na Payhip →",
}


def rows(path=DATA):
    with open(path, encoding="utf-8") as f:
        out = json.load(f)
    seen = set()
    for r in out:
        key = (r["page"], r["lang"])
        if set(r) != {"page", "lang", "payhip", "tpt", "live"}:
            raise ValueError("payhip_packs.json: wrong fields in %s" % (key,))
        if r["lang"] not in TEXT:
            raise ValueError("payhip_packs.json: %s is not a translation language (English never links to Payhip)" % (key,))
        if not re.fullmatch(r"\w{4,8}", r["payhip"]) or not (r["tpt"] is None or re.fullmatch(r"\d+", r["tpt"])):
            raise ValueError("payhip_packs.json: bad Payhip code or TPT number in %s" % (key,))
        if key in seen:
            raise ValueError("payhip_packs.json: %s is listed twice" % (key,))
        seen.add(key)
    return out


def links(data=None):
    """{(page, lang): Payhip code} for the packs that should be linked."""
    return {(r["page"], r["lang"]): r["payhip"] for r in (rows() if data is None else data)
            if r["live"] and r["tpt"] is None}


def place(h, en_rel, lang, wanted):
    """The page with its Payhip link added, updated or removed."""
    eol = "\r\n" if "\r\n" in h else "\n"
    h = BLOCK_RE.sub("", h)
    page = en_rel[:-len("/index.html")] if en_rel.endswith("/index.html") else None
    code = wanted.get((page, lang)) if lang else None
    if not code:
        return h
    block = (START + '<p class="eks-payhip" style="margin:24px 0;text-align:center">'
             '<a href="https://payhip.com/b/%s" target="_blank" rel="noopener" style="display:inline-block;padding:10px 20px;'
             'border-radius:12px;background:#f4b942;color:#0f1b3d;font-weight:700;text-decoration:none">%s</a></p>' % (code, TEXT[lang]) + END + eol)
    for spot in SPOTS:
        m = spot.search(h)
        if m:
            return h[:m.start()] + block + h[m.start():]
    raise ValueError("%s (%s): nowhere to put the Payhip link" % (en_rel, lang))
