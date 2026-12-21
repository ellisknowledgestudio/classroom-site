#!/usr/bin/env python3
"""Add (or register) a classroom tool: page + hub card + homepage count, then check it.

Usage:
  python3 tools/add-tool.py SUBJECT FOLDER "Card title" "Card text ending with Ages X-Y." [--page path/to/index.html] [--grid NAME]

- With --page, copies that file to SUBJECT/FOLDER/index.html (it must already contain the GA4 tag).
- Without --page, the tool folder must already exist in the repo (e.g. it is live but missing from the hub).
- Adds the card as the last item in SUBJECT/index.html's <div class="grid">, unless a card for the same
  href is already there.
- With --grid NAME (hubs with several named grids, e.g. adult-it), adds the card to
  <div class="grid" data-grid="NAME"> instead. If that grid holds a "Coming soon" placeholder
  <article class="card soon" data-soon="FOLDER">, the live card replaces it; otherwise the card goes
  after the last live card. The card text may end "Ages 16+." as well as "Ages X-Y.".
- Updates "N free tool(s) to explore" for SUBJECT on the homepage to the number of cards in the hub
  (with --grid: the live link cards in all of the hub's named grids; "Coming soon" cards never count).
- Adds/refreshes the shared site nav bar (tools/site_nav.py) on every page, including the new one.
- Fails loudly if anything looks wrong, so nothing half-done gets committed.
"""
import re, sys, shutil, os, html

GA_ID = "G-BKF789W3RD"

def fail(msg):
    sys.exit("ERROR: " + msg)

def check_page(path, subject, folder):
    h = open(path, encoding="utf-8").read()
    if h.count("gtag('config', '%s')" % GA_ID) != 1:
        fail("%s must contain gtag('config', '%s') exactly once" % (path, GA_ID))
    if h.count("googletagmanager.com/gtag/js?id=%s" % GA_ID) != 1:
        fail("%s must load the %s gtag script exactly once" % (path, GA_ID))
    others = set(re.findall(r"G-[A-Z0-9]{8,}", h)) - {GA_ID}
    if others:
        fail("%s contains other GA4 IDs: %s" % (path, ", ".join(sorted(others))))
    if re.search(r"Paste your[^>]*GA4", h, re.I):
        fail("%s still has a GA4 placeholder comment" % path)
    canon = "https://classroom.ellisknowledgestudio.com/%s/%s/" % (subject, folder)
    if ('rel="canonical" href="%s"' % canon) not in h:
        fail("%s canonical link should be %s" % (path, canon))
    if "`" in re.sub(r"<style>.*?</style>", "", h, flags=re.S):
        fail("%s contains a backtick (template literals are not allowed)" % path)

NAMED_GRID = r'(<div class="grid" data-grid="%s">)(.*?)(\n[ \t]*</div>)'

def add_to_named_grid(hub, h, grid, folder, href, title, text):
    """Put the card in <div class="grid" data-grid="GRID">; return (hub html, live card count)."""
    m = re.search(NAMED_GRID % re.escape(grid), h, re.S)
    if not m:
        names = re.findall(r'<div class="grid" data-grid="([^"]*)">', h)
        fail('could not find <div class="grid" data-grid="%s"> in %s (grids there: %s)' % (grid, hub, ", ".join(names) or "none"))
    grids = re.findall(NAMED_GRID % r'[^"]*', h, re.S)
    if any(('href="%s"' % href) in g[1] for g in grids):
        print("card already in", hub)
    else:
        body = m.group(2)
        card = '\n    <a class="card" href="%s"><h3>%s</h3><p>%s</p></a>' % (href, html.escape(title, quote=False), html.escape(text, quote=False))
        soon = re.search(r'\n[ \t]*<article class="card soon" data-soon="%s">.*?</article>' % re.escape(folder), body, re.S)
        if soon:
            body = body[:soon.start()] + card + body[soon.end():]
            print("replaced the Coming soon card in", hub)
        else:
            last = None
            for last in re.finditer(r'\n[ \t]*<a class="card".*?</a>', body, re.S):
                pass
            at = last.end() if last else 0
            body = body[:at] + card + body[at:]
            print("added card to", hub)
        h = h[:m.start(2)] + body + h[m.end(2):]
        open(hub, "w", encoding="utf-8").write(h)
    n = sum(len(re.findall(r'<a class="card"', g[1])) for g in re.findall(NAMED_GRID % r'[^"]*', h, re.S))
    return h, n

def main():
    args = sys.argv[1:]
    page = None
    if "--page" in args:
        i = args.index("--page"); page = args[i + 1]; del args[i:i + 2]
    grid = None
    if "--grid" in args:
        i = args.index("--grid")
        if i + 1 >= len(args):
            fail("--grid needs a name, e.g. --grid linux")
        grid = args[i + 1]; del args[i:i + 2]
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", grid):
            fail("grid name must be lower case words joined by hyphens: %r" % grid)
    if len(args) != 4:
        fail(__doc__)
    subject, folder, title, text = args
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", folder):
        fail("folder name must be lower case words joined by hyphens: %r" % folder)
    if not re.search(r"Ages (\d+-\d+|\d+\+)\.$", text):
        fail("card text must end with 'Ages X-Y.' or 'Ages X+.'")
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.chdir(root)

    dest = os.path.join(subject, folder, "index.html")
    if page:
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        shutil.copyfile(page, dest)
    elif not os.path.isfile(dest):
        fail("%s does not exist; pass --page" % dest)
    check_page(dest, subject, folder)

    hub = os.path.join(subject, "index.html")
    if not os.path.isfile(hub):
        fail("hub %s does not exist (new subjects need their hub page created first)" % hub)
    h = open(hub, encoding="utf-8").read()
    href = "/%s/%s/" % (subject, folder)
    if grid:
        h, n = add_to_named_grid(hub, h, grid, folder, href, title, text)
    else:
        m = re.search(r'(<div class="grid">)(.*?)(\n[ \t]*</div>)', h, re.S)
        if not m:
            hint = " (this hub has named grids: pass --grid NAME)" if 'data-grid="' in h else ""
            fail('could not find <div class="grid"> ... </div> in %s%s' % (hub, hint))
        if ('href="%s"' % href) not in m.group(2):
            card = '    <a class="card" href="%s"><h3>%s</h3><p>%s</p></a>' % (href, html.escape(title, quote=False), html.escape(text, quote=False))
            h = h[:m.end(2)] + "\n" + card + h[m.end(2):]
            open(hub, "w", encoding="utf-8").write(h)
            print("added card to", hub)
        else:
            print("card already in", hub)
        m = re.search(r'<div class="grid">(.*?)\n[ \t]*</div>', h, re.S)
        n = len(re.findall(r'<a class="card"', m.group(1)))

    home = "index.html"
    hh = open(home, encoding="utf-8").read()
    pat = r'(<a class="card" href="/%s/">.*?<p>)(\d+) free tools? to explore(</p>)' % re.escape(subject)
    if not re.search(pat, hh, re.S):
        fail("could not find the %s count on the homepage" % subject)
    word = "tool" if n == 1 else "tools"
    hh2 = re.sub(pat, lambda mm: "%s%d free %s to explore%s" % (mm.group(1), n, word, mm.group(3)), hh, count=1, flags=re.S)
    if hh2 != hh:
        open(home, "w", encoding="utf-8").write(hh2)
        print("homepage %s count -> %d" % (subject, n))
    sys.path.insert(0, os.path.join(root, "tools"))
    import site_nav
    for rel in site_nav.pages():
        new = site_nav.apply(rel)
        if new != open(rel, encoding="utf-8", newline="").read():
            open(rel, "w", encoding="utf-8", newline="").write(new)
            print("site nav ->", rel)
    print("OK", dest)

if __name__ == "__main__":
    main()
