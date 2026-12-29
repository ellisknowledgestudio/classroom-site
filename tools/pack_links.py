"""Links from the English tool pages to their printable packs.

The list is tools/pack_links.json, one row per tool page:

  {"page": "it/binary", "pack": "Binary Numbers", "free": false,
   "shop": "https://ellisknowledgestudio.com/...",
   "tes": "https://www.tes.com/teaching-resource/<name>-<number>",
   "tpt": "https://www.teacherspayteachers.com/Product/<name>-<number>"}

Leave a store as null when the pack is not on sale there. The order is James's own shop
first, then Tes, then TPT. English pages never link to Payhip (see tools/payhip_packs.py).
A row with "pack": null has no pack yet and gets a plain link to the shop.

`python3 tools/i18n.py refresh` adds, updates or removes the links, and
`python3 tools/i18n.py check` fails if a page and the list disagree.

The block is not part of the words to translate, so adding or changing a pack link never
makes a translated page out of date, and it is never copied into a translation.
"""
import html, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "pack_links.json")
START, END = "<!-- pack-link:start -->", "<!-- pack-link:end -->"
BLOCK_RE = re.compile(r"%s.*?%s\r?\n?" % (re.escape(START), re.escape(END)), re.S)
# Just above the page's own shop line, or near the end of a page that has none.
SPOTS = (re.compile(r'[ \t]*<(?:p|section) class="(?:shop|ek-shop|tp-shop|card shop)"'),
         re.compile(r"[ \t]*<footer\b"), re.compile(r"[ \t]*</body>"))
STORES = (("shop", "Our shop", r"https://ellisknowledgestudio\.com/[a-z0-9-]+"),
          ("tes", "Tes", r"https://www\.tes\.com/teaching-resource/[a-z0-9-]+-\d+"),
          ("tpt", "TPT", r"https://www\.teacherspayteachers\.com/Product/[A-Za-z0-9-]+-\d+"))
SHOP = "https://ellisknowledgestudio.com/educational-resources"
# Styled inline because pages have light and dark backgrounds and no shared stylesheet.
BUTTON = ("display:inline-block;margin:4px;padding:10px 20px;border-radius:12px;background:#f4b942;"
          "color:#0f1b3d;font-weight:700;text-decoration:none")


def rows(path=DATA):
    with open(path, encoding="utf-8") as f:
        out = json.load(f)
    seen = set()
    for r in out:
        page = r.get("page")
        if set(r) != {"page", "pack", "free", "shop", "tes", "tpt"}:
            raise ValueError("pack_links.json: wrong fields in %s" % page)
        if page in seen:
            raise ValueError("pack_links.json: %s is listed twice" % page)
        seen.add(page)
        for key, _, pattern in STORES:
            if r[key] is not None and not re.fullmatch(pattern, r[key]):
                raise ValueError("pack_links.json: bad %s address for %s" % (key, page))
        if bool(r["pack"]) != any(r[key] for key, _, _ in STORES):
            raise ValueError("pack_links.json: %s needs a pack name and at least one store, or neither" % page)
    return out


def links(data=None):
    return {r["page"]: r for r in (rows() if data is None else data)}


def tagged(url, page):
    """Our own shop's links say which tool sent the visitor, for Google Analytics."""
    return "%s?utm_source=classroom&utm_medium=tool&utm_campaign=%s" % (url, page.replace("/", "-"))


def button(url, text):
    return '<a href="%s" target="_blank" rel="noopener" style="%s">%s</a>' % (html.escape(url), BUTTON, text)


def block(r):
    if not r["pack"]:
        inner = button(tagged(SHOP, r["page"]), "Browse printable packs in the shop →")
    else:
        inner = "<strong>%s printable pack: %s</strong><br>" % ("Free" if r["free"] else "Get the", html.escape(r["pack"], quote=False))
        inner += "".join(button(tagged(r[k], r["page"]) if k == "shop" else r[k], name) for k, name, _ in STORES if r[k])
    # Some tools print worksheets: keep the links off the paper.
    return START + '<style>@media print{.eks-packlink{display:none!important}}</style><div class="eks-packlink" style="position:relative;z-index:2;margin:24px 0;text-align:center">' + inner + "</div>" + END


def strip(h):
    return BLOCK_RE.sub("", h)


def place(h, en_rel, lang, wanted):
    """The page with its pack links added, updated or removed. Translations never have the block."""
    eol = "\r\n" if "\r\n" in h else "\n"
    h = strip(h)
    page = en_rel[:-len("/index.html")] if en_rel.endswith("/index.html") else None
    r = None if lang else wanted.get(page)
    if not r:
        return h
    for spot in SPOTS:
        found = list(spot.finditer(h))
        if found:
            m = found[-1]
            return h[:m.start()] + block(r) + eol + h[m.start():]
    raise ValueError("%s: nowhere to put the pack link" % en_rel)
