#!/usr/bin/env python3
"""Shared site navigation bar for the classroom site.

Puts the same nav bar on the homepage, every subject hub and every tool page, so
visitors can always get back to the classroom home, jump to another subject, or
go to the other Ellis Knowledge Studio sites (main site, shop, chess, studio, web).

Usage:
  python3 tools/site_nav.py            # add or refresh the bar on every English page
  python3 tools/site_nav.py --check    # fail if any English page is missing it / out of date

The subject list is read from the homepage's subject cards, so a new subject added
to the homepage appears in the bar on the next run. The bar sits between
<!-- EKS-SITE-NAV:START --> and <!-- EKS-SITE-NAV:END --> markers and is replaced
wholesale each run, so edit it here, never by hand in the pages.
Translated pages (see tools/i18n.py) get the bar in their own language, linking to
same-language hubs where they exist, plus a language menu when a page has translations.
"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import i18n  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
START, END = "<!-- EKS-SITE-NAV:START -->", "<!-- EKS-SITE-NAV:END -->"
SKIP_DIRS = {".git", ".github", "eks2", "output", "templates", "fragments", "tools", "data", "assets", "node_modules"}
# Pages whose own layout covers the top of the screen get the bar at the bottom instead.
BOTTOM_PAGES = {"space/how-far-is-far/index.html"}

OTHER_SITES = [
    ("Main site", "https://ellisknowledgestudio.com/"),
    ("Shop", "https://ellisknowledgestudio.com/educational-resources"),
    ("Chess", "https://chess.ellisknowledgestudio.com/"),
    ("Studio", "https://studio.ellisknowledgestudio.com/"),
    ("Web", "https://web.ellisknowledgestudio.com/"),
]

CSS = """<style>
#eks-sitenav,#eks-sitenav *{box-sizing:border-box}
#eks-sitenav{position:relative;z-index:40;max-width:1100px;margin:10px auto 18px;padding:8px 12px;background:#0A1330;border:1px solid #26356b;border-radius:14px;font:700 14px/1.3 'Nunito Sans',system-ui,-apple-system,'Segoe UI',sans-serif;color:#F7F9FC;text-align:left;letter-spacing:normal;text-transform:none}
#eks-sitenav.eksn-bottom{margin:40px auto 110px}
#eks-sitenav .eksn-row{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px}
#eks-sitenav .eksn-row+.eksn-row{margin-top:6px;padding-top:6px;border-top:1px solid #1f2d5c}
#eks-sitenav a{display:inline-block;color:#C7D2EE;text-decoration:none;padding:4px 10px;border-radius:999px;border:1px solid transparent;white-space:nowrap;font:inherit;background:none}
#eks-sitenav a:hover,#eks-sitenav a:focus-visible{color:#F7F9FC;border-color:#2C3B72;background:#16234E}
#eks-sitenav a[aria-current="page"]{color:#0A1330;background:#F4B942;border-color:#F4B942}
#eks-sitenav .eksn-brand{color:#F4B942;font-family:'Baloo 2','Nunito Sans',system-ui,sans-serif;font-weight:800;font-size:16px;padding-left:4px}
#eks-sitenav .eksn-label{white-space:nowrap;color:#7F8FBF;font-size:12px;text-transform:uppercase;letter-spacing:.06em;margin:0 4px 0 6px}
#eks-sitenav .eksn-push{margin-left:auto}
@media (max-width:640px){#eks-sitenav{margin:8px 8px 16px}#eks-sitenav.eksn-bottom{margin:32px 8px 110px}#eks-sitenav .eksn-subjects{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}#eks-sitenav .eksn-subjects::-webkit-scrollbar{display:none}#eks-sitenav .eksn-push{flex-basis:100%;margin:2px 0 0 4px}#eks-sitenav a{padding:4px 8px}}
#eks-sitenav .eksn-lang{position:relative;display:inline-block}
#eks-sitenav .eksn-lang summary{list-style:none;cursor:pointer;color:#F4B942;padding:4px 10px;border-radius:999px;border:1px solid #2C3B72;white-space:nowrap}
#eks-sitenav .eksn-lang summary::-webkit-details-marker{display:none}
#eks-sitenav .eksn-lang[open] summary,#eks-sitenav .eksn-lang summary:hover{border-color:#F4B942}
#eks-sitenav .eksn-langlist{position:absolute;right:0;top:calc(100% + 6px);z-index:60;display:flex;flex-direction:column;min-width:150px;padding:6px;background:#0A1330;border:1px solid #2C3B72;border-radius:12px;box-shadow:0 10px 24px rgba(0,0,0,.4)}
#eks-sitenav .eksn-langlist a{border-radius:8px}
@media (max-width:900px){#eks-sitenav .eksn-langlist{left:0;right:auto;max-width:calc(100vw - 32px)}}
@media print{#eks-sitenav{display:none}}
</style>"""


def subjects():
    home = open(os.path.join(ROOT, "index.html"), encoding="utf-8", newline="").read()
    found = re.findall(r'<a class="card" href="/([a-z0-9-]+)/">.*?<h3>(.*?)</h3>', home, re.S)
    if not found:
        sys.exit("ERROR: no subject cards found on the homepage")
    return found  # [(slug, label-html)]


STRINGS = json.load(open(os.path.join(ROOT, "tools", "i18n_strings.json"), encoding="utf-8"))


def lang_menu(en_rel, lang):
    vs = i18n.versions(en_rel)
    if len(vs) < 2:
        return ""
    cur = lang or "en"
    items = "".join('<a href="%s" lang="%s" hreflang="%s"%s>%s</a>' % (
        i18n.url_of(r), c, c, ' aria-current="true"' if c == cur else "", i18n.LANG_NAMES[c]) for c, r in vs)
    label = STRINGS.get(cur, STRINGS["en"]).get("language", "Language")
    return ('<details class="eksn-lang"><summary aria-label="%s">&#127760; %s</summary>'
            '<div class="eksn-langlist">%s</div></details>') % (html.escape(label), i18n.LANG_NAMES[cur], items)


def build(subject_slug, is_home, bottom, lang=None, en_rel="index.html"):
    subs = subjects()
    t = STRINGS.get(lang or "en", STRINGS["en"])
    smap = t.get("subjects_map", {})

    def here(en_target):
        """URL of a page in this page's language if it exists, else English."""
        if lang and i18n.translatable(en_target):
            r = i18n.lang_rel(en_target, lang)
            if i18n.exists(r):
                return i18n.url_of(r)
        return i18n.url_of(en_target)
    a = lambda href, label, cur=False, cls="": '<a%s href="%s"%s>%s</a>' % (
        ' class="%s"' % cls if cls else "", href, ' aria-current="page"' if cur else "", label)
    home = here("index.html")
    row1 = [a(home, "Ellis Knowledge Classroom", False, "eksn-brand"),
            a(home, html.escape(t["home"]), is_home),
            '<span class="eksn-label eksn-push">%s</span>' % html.escape(t["more"])]
    row1 += [a(h, html.escape(t.get(l, l))) for l, h in OTHER_SITES]
    menu = lang_menu(en_rel, lang)
    if menu:
        row1.append(menu)
    row2 = ['<span class="eksn-label">%s</span>' % html.escape(t["subjects"])]
    row2 += [a(here("%s/index.html" % s), html.escape(smap[s]) if s in smap else l, s == subject_slug) for s, l in subs]
    nav = ('<nav id="eks-sitenav"%s aria-label="%s">\n  <div class="eksn-row">%s</div>\n'
           '  <div class="eksn-row eksn-subjects">%s</div>\n</nav>') % (
        ' class="eksn-bottom"' if bottom else "", html.escape(t.get("site", "Site")), "".join(row1), "".join(row2))
    return "%s\n%s\n%s\n%s" % (START, CSS, nav, END)


def pages():
    for dirpath, dirs, files in os.walk(ROOT):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        if "index.html" in files:
            yield os.path.relpath(os.path.join(dirpath, "index.html"), ROOT).replace(os.sep, "/")


def apply(rel):
    """Return the page text with the bar added or refreshed."""
    path = os.path.join(ROOT, rel)
    h = open(path, encoding="utf-8", newline="").read()
    en_rel, lang = i18n.en_of(rel)
    is_home = en_rel == "index.html"
    subject = None if is_home else en_rel.split("/")[0]
    bottom = en_rel in BOTTOM_PAGES
    eol = "\r\n" if "\r\n" in h else "\n"
    block = build(subject, is_home, bottom, lang, en_rel).replace("\n", eol)
    h = re.sub(r"(\r?\n)?%s.*?%s(\r?\n)?" % (re.escape(START), re.escape(END)), lambda m: eol, h, flags=re.S)
    if bottom:
        i = h.rfind("</body>")
        if i < 0:
            sys.exit("ERROR: no </body> in %s" % rel)
        return h[:i] + block + eol + h[i:]
    m = re.search(r"<body[^>]*>", h)
    if not m:
        sys.exit("ERROR: no <body> in %s" % rel)
    return h[:m.end()] + eol + block + h[m.end():]


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    check = "--check" in argv
    bad = []
    for rel in pages():
        path = os.path.join(ROOT, rel)
        old = open(path, encoding="utf-8", newline="").read()
        new = apply(rel)
        if new != old:
            if check:
                bad.append(rel)
            else:
                open(path, "w", encoding="utf-8", newline="").write(new)
                print("nav ->", rel)
    if check and bad:
        sys.exit("ERROR: site nav missing or out of date on: " + ", ".join(bad) + "\nRun: python3 tools/site_nav.py")
    print("OK")


if __name__ == "__main__":
    main()
