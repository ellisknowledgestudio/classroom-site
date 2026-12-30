#!/usr/bin/env python3
"""Build the verb conjugator page from its template and verb tables.

  python3 tools/languages/build_conjugator.py

Checks the verb tables (tools/languages/check_verbs.js), then writes
languages/verb-conjugator/index.html with the tables inlined.
To change a verb form, edit tools/languages/verbs/<lang>.json and run this again.
Never edit the built page by hand.
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SLOT = "/*VERB_DATA*/"
LANGS = ["el", "es"]


def load(name):
    with open(os.path.join(HERE, "verbs", name + ".json"), encoding="utf-8") as f:
        return json.load(f)


def main():
    check = subprocess.run(["node", os.path.join(HERE, "check_verbs.js")])
    if check.returncode != 0:
        sys.exit("ERROR: verb tables failed the check; nothing was built")
    data = {lang: load(lang) for lang in LANGS}
    data["en"] = load("en")
    blob = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    if "`" in blob or "</" in blob:
        sys.exit("ERROR: verb tables contain a backtick or '</'")
    with open(os.path.join(HERE, "conjugator-template.html"), encoding="utf-8") as f:
        template = f.read()
    if template.count(SLOT) != 1:
        sys.exit("ERROR: template must contain %s exactly once" % SLOT)
    page = template.replace(SLOT, "var VERB_DATA = " + blob + ";")
    out_dir = os.path.join(ROOT, "languages", "verb-conjugator")
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
        f.write(page)
    print("built languages/verb-conjugator/index.html")


if __name__ == "__main__":
    main()
