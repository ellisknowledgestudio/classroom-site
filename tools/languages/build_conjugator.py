#!/usr/bin/env python3
"""Build the verb conjugator page from its template and verb tables.

  python3 tools/languages/build_conjugator.py

Checks the verb tables (tools/languages/check_verbs.js), then writes
languages/verb-conjugator/index.html with the tables inlined, and
tools/languages/_review-sheet.html, a printable table of every form for a fluent
speaker to read through.
To change a verb form, edit tools/languages/verbs/<lang>.json and run this again.
Never edit the built page by hand. The build re-runs tools/site_nav.py so the page keeps its nav bar.
"""
import html, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SLOT = "/*VERB_DATA*/"
LANGS = ["el", "es"]


def load(name):
    with open(os.path.join(HERE, "verbs", name + ".json"), encoding="utf-8") as f:
        return json.load(f)


PERSONS = ["I", "you", "he/she", "we", "you all", "they"]
TENSES = [("past", "Past"), ("present", "Present"), ("future", "Future")]
LATINISE_JS = """
var src = require('fs').readFileSync(0, 'utf8').split('\\u0000');
var engine = new Function(src[0] + '; return latinise;')();
console.log(JSON.stringify(JSON.parse(src[1]).map(engine)));
"""


def latin_lines(template, words):
    """Latin-letter lines from the page's own latinise(), so sheet and page always agree."""
    engine = re.search(r'<script id="engine">(.*?)</script>', template, re.S).group(1)
    run = subprocess.run(["node", "-e", LATINISE_JS], input=engine + "\u0000" + json.dumps(words),
                         capture_output=True, text=True, encoding="utf-8")
    if run.returncode != 0:
        sys.exit("ERROR: could not make the Latin-letter lines: " + run.stderr)
    return dict(zip(words, json.loads(run.stdout)))


def review_sheet(data, template):
    greek = [f.replace("|", "") for v in data["el"]["verbs"] for t, _ in TENSES for f in v["forms"][t]]
    latin = latin_lines(template, sorted(set(greek)))
    e = html.escape
    out = ["<!DOCTYPE html>", '<html lang="en-GB">', "<head>", '<meta charset="UTF-8">',
           '<meta name="robots" content="noindex">',
           "<title>Verb Conjugator review sheet</title>", "<style>",
           "body{font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#111;margin:14mm}",
           "h1{font-size:20px;margin:0 0 4px}h2{font-size:17px;margin:18px 0 6px;border-bottom:2px solid #111}",
           "p{margin:0 0 8px}table.verb{border-collapse:collapse;width:100%;margin:0 0 10px;page-break-inside:avoid}",
           "caption{text-align:left;font-weight:bold;font-size:14px;padding:4px 0}",
           "th,td{border:1px solid #888;padding:3px 6px;text-align:left;vertical-align:top}",
           "th{background:#eee}th.p{width:14%}.f{font-size:15px}.f b{color:#b35c00}",
           ".lat{font-style:italic;color:#444}.en{color:#666;font-size:11px}",
           "@page{size:A4;margin:12mm}@media print{body{margin:0}}", "</style>", "</head>", "<body>",
           "<h1>Verb Conjugator review sheet</h1>",
           "<p>Every form the tool shows. Please mark anything that is wrong or sounds unnatural. "
           "The orange letters are the ending the tool highlights.</p>"]
    for lang in LANGS:
        out.append('<section lang="%s">' % lang)
        out.append("<h2>%s</h2>" % e(data[lang]["name"]))
        for v in data[lang]["verbs"]:
            en = data["en"][v["id"]]
            out.append('<table class="verb" data-verb="%s">' % e(v["id"]))
            out.append("<caption>%s (%s)</caption>" % (e(v["headword"]), e(en["present"][0][2:])))
            out.append("<thead><tr><th class=\"p\"></th>%s</tr></thead><tbody>"
                       % "".join("<th>%s</th>" % label for _, label in TENSES))
            for i, person in enumerate(PERSONS):
                cells = []
                for t, _ in TENSES:
                    stem, ending = v["forms"][t][i].split("|")
                    form = e(stem + ending) if stem == "" else "%s<b>%s</b>" % (e(stem), e(ending))
                    lat = '<div class="lat">%s</div>' % e(latin[stem + ending]) if lang == "el" else ""
                    line = v.get("en", {}).get(t, en[t])[i]
                    cells.append('<td><div class="f">%s</div>%s<div class="en">%s</div></td>' % (form, lat, e(line)))
                out.append('<tr><th class="p">%s</th>%s</tr>' % (person, "".join(cells)))
            out.append("</tbody></table>")
        out.append("</section>")
    out += ["</body>", "</html>", ""]
    return "\n".join(out)


def main():
    check = subprocess.run(["node", os.path.join(HERE, "check_verbs.js")])
    if check.returncode != 0:
        sys.exit("ERROR: verb tables failed the check; nothing was built")
    data = {lang: load(lang) for lang in LANGS}
    data["en"] = load("en")
    blob = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    if "`" in blob or "</" in blob:
        sys.exit("ERROR: verb tables contain a backtick or '</'")
    with open(os.path.join(HERE, "_conjugator-template.html"), encoding="utf-8") as f:
        template = f.read()
    if template.count(SLOT) != 1:
        sys.exit("ERROR: template must contain %s exactly once" % SLOT)
    page = template.replace(SLOT, "var VERB_DATA = " + blob + ";")
    out_dir = os.path.join(ROOT, "languages", "verb-conjugator")
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
        f.write(page)
    print("built languages/verb-conjugator/index.html")
    with open(os.path.join(HERE, "_review-sheet.html"), "w", encoding="utf-8") as f:
        f.write(review_sheet(data, template))
    print("built tools/languages/_review-sheet.html")
    # The site nav bar is added by tools/site_nav.py, so put it back on the fresh page.
    nav = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "site_nav.py")], capture_output=True, text=True)
    if nav.returncode != 0:
        sys.exit("ERROR: tools/site_nav.py failed:\n" + nav.stdout + nav.stderr)


if __name__ == "__main__":
    main()
