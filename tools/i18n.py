#!/usr/bin/env python3
"""Translations for the classroom site.

Every English page lives at <dir>/index.html. Its translation into a language lives
one folder down, at <dir>/<lang>/index.html (e.g. it/binary/es/index.html). The
homepage's translations live at /<lang>/ (Italian uses /italiano/ because /it/ is
the IT & Computing section).

The tool lifts only the words out of a page (visible text, a few attributes, and
human-readable strings inside the page's own scripts), so a translation never has
to rewrite any code:

  python3 tools/i18n.py plan [--budget 9000]          what to translate next (JSON)
  python3 tools/i18n.py extract <en page> > units.json  words to translate
  python3 tools/i18n.py apply <en page> <lang> <translations.json>
                                                      write the translated page
  python3 tools/i18n.py refresh                       language tags, links to same-language
                                                      pages, site nav + language menu
  python3 tools/i18n.py check                         fail if anything is inconsistent
  python3 tools/i18n.py status                        pages done per language

translations.json is {"<unit id>": "<translation>", ...}. Keep placeholders such as
<1>...</1> and <2/> exactly (they stand for the page's own tags), keep {braces},
numbers and code as they are, and return a unit unchanged when it is really code
(an id, a class name, a key) rather than words a reader sees.
"""
import hashlib, html, json, os, posixpath, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://classroom.ellisknowledgestudio.com"

# Order = the order languages are rolled out in.
LANGS = [("es", "Español"), ("fr", "Français"), ("el", "Ελληνικά"),
         ("de", "Deutsch"), ("it", "Italiano"), ("nl", "Nederlands"), ("pt", "Português"),
         ("pl", "Polski")]
LANG_NAMES = dict(LANGS + [("en", "English")])
CODES = [c for c, _ in LANGS]
HOME_SEG = {"it": "italiano"}          # /it/ is already the IT & Computing section
HOME_SEGS = {HOME_SEG.get(c, c): c for c in CODES}
SKIP_DIRS = {".git", ".github", "eks2", "output", "templates", "fragments", "tools", "data",
             "assets", "node_modules"}
# English-only for now: the English-language section, Space Explorer (its words live
# in shared data files, not in the page), and Adult IT Skills (real commands, error
# messages and mission checks must stay in English).
EXCLUDE = ("english/", "space/explorer/", "adult-it/", "languages/")
# Folders whose other .html files are translated too, to <dir>/<lang>/<same name>:
# the framed tool and the element pages of the periodic table.
PART_DIRS = ("science/periodic-table/",)
SECTION_ORDER = ["", "it", "science", "math", "geography", "electricity", "telephony", "space", "history"]

NAV_START, NAV_END = "<!-- EKS-SITE-NAV:START -->", "<!-- EKS-SITE-NAV:END -->"


# ---------------------------------------------------------------- paths

def is_lang_dir(parent_rel, name):
    if parent_rel in ("", "."):
        return name in HOME_SEGS
    return name in CODES and os.path.isfile(os.path.join(ROOT, parent_rel, "index.html"))


def english_pages():
    out = []
    for dirpath, dirs, files in os.walk(ROOT):
        rel_dir = os.path.relpath(dirpath, ROOT).replace(os.sep, "/")
        rel_dir = "" if rel_dir == "." else rel_dir
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS and not d.startswith(".")
                         and not is_lang_dir(rel_dir, d))
        if "index.html" in files:
            out.append((rel_dir + "/" if rel_dir else "") + "index.html")
        if rel_dir + "/" in PART_DIRS:
            out += sorted(rel_dir + "/" + f for f in files if f.endswith(".html") and f != "index.html")
    return out


ASSET_SRC = re.compile(r'<script\b[^>]*\bsrc="/([a-z0-9_/-]+/assets/[a-z0-9_.-]+\.js)"')


def asset_users():
    """{asset rel: [english pages that load it]} for shared scripts of translatable pages."""
    out = {}
    for p in english_pages():
        if translatable(p):
            for a in ASSET_SRC.findall(read(p)):
                if exists(a):
                    out.setdefault(a, []).append(p)
    return out


def translatable(en_rel):
    return not en_rel.startswith(EXCLUDE)


def lang_rel(en_rel, lang):
    if en_rel.endswith(".js"):                     # shared script: <dir>/<lang>/<file>.js
        return os.path.dirname(en_rel) + "/" + lang + "/" + os.path.basename(en_rel)
    d = os.path.dirname(en_rel)
    if not d:
        return HOME_SEG.get(lang, lang) + "/index.html"
    return d + "/" + lang + "/" + os.path.basename(en_rel)


def en_of(rel):
    """(english rel, lang or None) for any page rel."""
    parts = rel.split("/")
    if len(parts) == 2 and parts[0] in HOME_SEGS:
        return "index.html", HOME_SEGS[parts[0]]
    if len(parts) >= 3 and parts[-2] in CODES and os.path.isfile(os.path.join(ROOT, *parts[:-2], "index.html")):
        return "/".join(parts[:-2] + parts[-1:]), parts[-2]
    return rel, None


def url_of(rel):
    d = os.path.dirname(rel)
    page = os.path.basename(rel)
    return SITE + "/" + (d + "/" if d else "") + ("" if page == "index.html" else page)


def exists(rel):
    return os.path.isfile(os.path.join(ROOT, rel))


def versions(en_rel):
    """[(code, rel)] for English plus every existing translation."""
    v = [("en", en_rel)]
    for c in CODES:
        r = lang_rel(en_rel, c)
        if exists(r):
            v.append((c, r))
    return v


def read(rel):
    return open(os.path.join(ROOT, rel), encoding="utf-8", newline="").read()


def write(rel, text):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8", newline="").write(text)


# ---------------------------------------------------------------- HTML tokens

TOK = re.compile(r"<!--.*?-->|<(script|style|pre|textarea)\b[^>]*>.*?</\1\s*>|<[!/a-zA-Z][^>]*>|[^<]+|<", re.S | re.I)
INLINE = {"a", "b", "strong", "i", "em", "span", "small", "sup", "sub", "mark", "abbr", "u", "s",
          "q", "cite", "dfn", "time", "bdi", "ins", "del"}
VOID_INLINE = {"br", "wbr", "img"}
ATOMIC = {"code", "kbd", "samp", "var"}
ATTRS = ("alt", "title", "placeholder", "aria-label")
META_TEXT = re.compile(r'^<meta\b(?=[^>]*\b(?:name|property)\s*=\s*"(?:description|og:title|og:description|twitter:title|twitter:description)")', re.I)
LETTERS = re.compile(r"[^\W\d_]{2}")
PH = re.compile(r"</?\d+/?>")


def tagname(t):
    m = re.match(r"</?\s*([a-zA-Z][\w-]*)", t)
    return m.group(1).lower() if m else ""


def tokens(src):
    out = []
    for m in TOK.finditer(src):
        t = m.group(0)
        if t.startswith("<!--"):
            k = "comment"
        elif m.group(1):
            k = "raw"
        elif t.startswith("<") and len(t) > 1:
            k = "tag"
        else:
            k = "text"
        out.append([k, t])
    return out


def esc_text(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\xa0", "&nbsp;")


def esc_attr(s):
    return esc_text(s).replace('"', "&quot;")


def norm(s):
    return re.sub(r"\s+", " ", s).strip()


# ---------------------------------------------------------------- JS strings

JS_CODE_BEFORE = re.compile(
    r"(getElementById|querySelector(All)?|getElementsBy\w+|classList\.\w+|addEventListener|removeEventListener|"
    r"setAttribute|getAttribute|removeAttribute|hasAttribute|createElement|createElementNS|matches|closest|"
    r"dispatchEvent|Event|getContext|setProperty|getPropertyValue|require|import|matchMedia|localStorage\.\w+|gtag|"
    r"indexOf|split|join|replace|match|test|toFixed|getItem|setItem|removeItem|postMessage)\s*\(\s*((['\"][^'\"]*['\"]|[\w.$]+)\s*,\s*)*$"
    r"|(className|id|type|href|src|rel|tagName|nodeName|cursor|display|position|font|color|background|fill|stroke|"
    r"fillStyle|strokeStyle|textAlign|textBaseline|lineCap|lineJoin|globalCompositeOperation|direction|mode|key|code)\s*[=:]\s*$"
    r"|\bcase\s*$|\btypeof\s+[\w.]+\s*[!=]==?\s*$|\.(key|code|type|which|tagName|nodeName|name|id|className|dataset\.\w+)\s*[!=]==?\s*$")
JS_STOP = {"true", "false", "null", "none", "auto", "block", "inline", "flex", "grid", "hidden", "visible", "absolute",
           "relative", "fixed", "center", "left", "right", "top", "bottom", "middle", "bold", "normal", "round",
           "butt", "square", "pointer", "default", "number", "string", "object", "function", "undefined", "click",
           "input", "change", "keydown", "keyup", "load", "resize", "scroll", "submit", "touchstart", "touchend",
           "mousedown", "mouseup", "mousemove", "pointerdown", "pointerup", "pointermove", "smooth", "polite",
           "assertive", "div", "span", "svg", "circle", "rect", "path", "line", "text", "polygon", "polyline",
           "ellipse", "button", "img", "canvas", "option", "li", "ul", "ol", "p", "td", "tr", "th", "on", "off",
           "active", "selected", "correct", "wrong", "show", "hide", "open", "disabled", "checked", "evenodd"}
REGEX_BEFORE = set("(,=:[!&|?{};+-*%<>~^")


def js_strings(code):
    """Yield (start, end, quote, raw) for every '...' or "..." string literal."""
    i, n = 0, len(code)
    last = ""     # last significant char
    lastword = ""
    while i < n:
        c = code[i]
        if c in " \t\r\n":
            i += 1
            continue
        if c == "/" and i + 1 < n and code[i + 1] == "/":
            j = code.find("\n", i)
            i = n if j < 0 else j
            continue
        if c == "/" and i + 1 < n and code[i + 1] == "*":
            j = code.find("*/", i + 2)
            i = n if j < 0 else j + 2
            continue
        if c in "'\"":
            j = i + 1
            while j < n and code[j] != c:
                if code[j] == "\\":
                    j += 1
                elif code[j] == "\n":
                    break
                j += 1
            yield i, j + 1, c, code[i + 1:j]
            i = j + 1
            last, lastword = c, ""
            continue
        if c == "`":
            j, depth = i + 1, 0
            while j < n:
                if code[j] == "\\":
                    j += 2
                    continue
                if code[j] == "`" and depth == 0:
                    break
                if code.startswith("${", j):
                    depth += 1
                elif code[j] == "}" and depth:
                    depth -= 1
                j += 1
            i = j + 1
            last, lastword = "`", ""
            continue
        if c == "/" and (last == "" or last in REGEX_BEFORE or lastword in ("return", "typeof", "case", "in", "of", "void", "delete", "throw")):
            j, cls = i + 1, False
            while j < n and code[j] != "\n":
                if code[j] == "\\":
                    j += 2
                    continue
                if code[j] == "[":
                    cls = True
                elif code[j] == "]":
                    cls = False
                elif code[j] == "/" and not cls:
                    break
                j += 1
            i = j + 1
            while i < n and code[i].isalpha():
                i += 1
            last, lastword = "/", ""
            continue
        if c.isalnum() or c in "_$":
            j = i
            while j < n and (code[j].isalnum() or code[j] in "_$"):
                j += 1
            lastword = code[i:j]
            last = "a"
            i = j
            continue
        last, lastword = c, ""
        i += 1


def js_decode(raw):
    out, i = [], 0
    while i < len(raw):
        c = raw[i]
        if c != "\\":
            out.append(c)
            i += 1
            continue
        nx = raw[i + 1:i + 2]
        if nx == "u" and re.match(r"[0-9a-fA-F]{4}", raw[i + 2:i + 6]):
            out.append(chr(int(raw[i + 2:i + 6], 16)))
            i += 6
        elif nx == "x" and re.match(r"[0-9a-fA-F]{2}", raw[i + 2:i + 4]):
            out.append(chr(int(raw[i + 2:i + 4], 16)))
            i += 4
        else:
            out.append({"n": "\n", "t": "\t", "r": "\r", "b": "\b", "f": "\f", "v": "\v", "0": "\0"}.get(nx, nx))
            i += 2
    return "".join(out)


def js_encode(s, q):
    s = s.replace("\\", "\\\\").replace(q, "\\" + q).replace("\n", "\\n").replace("\r", "\\r").replace("\t", "\\t")
    return s.replace("</", "<\\/").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")


_ATTR_VALUES = set()


# Words on screen that look like code to js_is_text (they match a class, id or key), by page.
# "*" = every page. Add to this list when a translated page still shows an English word.
SCREEN_WORDS = {
    "electricity/assets/circuit-ui.js": ["ON", "OFF"],
    "it/binary/index.html": ["not in this code"],
    "it/boolean-logic/index.html": [" input", " row"],
    "it/cyber-threats/index.html": ["infected", "protected", "at risk", "Computer "],
    "it/databases-sql/index.html": [" record", "String"],
    "it/floating-point/index.html": [" right", " left"],
    "it/how-computers-work/index.html": ["Input"],
    "it/networks/index.html": [" number", " and "],
    "it/pixels-images/index.html": [" row"],
    "it/python-lists-functions/index.html": ["an empty line"],
    "it/robot-algorithms/index.html": ["Grid ", "Left", "Right"],
    "space/moon-phases/index.html": ["Middle"],
    "space/solar-system/index.html": ["Rocky planet", "Gas giant", "Ice giant"],
    "telephony/mobile-networks/index.html": ["None"],
    "telephony/trader-voice/index.html": ["Off"],
}
_PAGE = ""


def js_is_text(s, before, after):
    if (s in SCREEN_WORDS.get(_PAGE, ()) or s in SCREEN_WORDS.get("*", ())) \
            and not re.search(r"(className\s*\+?=|indexOf\(|classList\.\w+\()\s*$", before):
        return True
    if s.strip() in _ATTR_VALUES:
        return False                                   # matches an id/class/data-/value in the page: a key
    if re.fullmatch(r"\s*(&\w+;|&#\d+;)\s*", s) or s.lstrip().startswith("[") and "=" in s:
        return False                                   # entity map or CSS selector
    t = re.sub(r"<[^>]*>", " ", s)
    if not LETTERS.search(t):
        return False
    # ". Your move." and "...h6, challenging the bishop" are sentences; "./x", "#id" and ".cls" are not
    if re.search(r"https?://|^[./#](?!\s+[A-Za-z(\d]|\.\.\S+ [a-z]|\.\.\S+, [a-z])|\.(html|png|jpe?g|svg|js|css|mp3|mp4|webp|json)\b", s):
        return False
    if re.search(r"[;{}]|\b(px|rgba?|hsla?)\(|^\s*-?\d", s) and not re.search(r"[.!?]\s*$", t):
        if re.search(r":\s*[^ ]+;|[{}]|\brgba?\(|\d(px|em|rem|%)\b", s):
            return False
    b = before.rstrip()
    a = after.lstrip()
    if JS_CODE_BEFORE.search(b):
        return False
    if re.search(r"\$\(\s*[\w.]+\s*\+$", b):
        return False                                   # an id built from pieces: $(px + "Text")
    if a.startswith(":") and (b.endswith("{") or b.endswith(",")):
        return False                                   # object key
    if re.fullmatch(r"[a-z0-9]+([_-][a-z0-9]+)+", s) or re.fullmatch(r"[a-z]+[A-Z]\w*", s):
        return False                                   # snake/kebab/camel identifiers
    if s.strip() in JS_STOP or s.isupper() and s.lower() in JS_STOP and s not in ("ON", "OFF"):
        return False                                   # "show" is a key; "Show " and "ON" are words on screen
    if re.fullmatch(r"[a-z]+( [a-z-]+)*", s):
        if not re.search(r"[\[,(:?]$|\+$|return$", b):
            return False                               # bare lowercase words outside data
        if re.search(r"class(Name|List)|\.id\s*=|setAttribute\(|\.style\b|createElement", b[-70:]):
            return False                               # very likely a class name or id
    return True


# ---------------------------------------------------------------- the one walker

def placeholderise(pieces):
    """pieces: list of ('t', text) or ('g', tagtext). Return (unit text, {num: tag})."""
    out, mp, stack, n = [], {}, [], 0
    for kind, s in pieces:
        if kind == "t":
            out.append(s)
            continue
        name = tagname(s)
        if s.startswith("</"):
            k = None
            for idx in range(len(stack) - 1, -1, -1):
                if stack[idx][0] == name:
                    k = stack.pop(idx)[1]
                    break
            if k is None:
                n += 1
                k = n
            out.append("</%d>" % k)
            mp["</%d>" % k] = s
        elif name in VOID_INLINE or name in ATOMIC or s.endswith("/>"):
            n += 1
            out.append("<%d/>" % n)
            mp["<%d/>" % n] = s
        else:
            n += 1
            stack.append((name, n))
            out.append("<%d>" % n)
            mp["<%d>" % n] = s
    return "".join(out), mp


def unplaceholderise(text, mp, escape):
    out, pos = [], 0
    for m in PH.finditer(text):
        out.append(escape(text[pos:m.start()]))
        out.append(mp.get(m.group(0), ""))
        pos = m.end()
    out.append(escape(text[pos:]))
    return "".join(out)


def trim_run(pieces):
    """Indexes (a, b) of the part of a run worth translating: no whitespace, <br> or
    a single wrapping tag pair at the edges."""
    a, b = 0, len(pieces)
    ws = lambda p: p[0] == "t" and not p[1].strip()
    while True:
        while a < b and ws(pieces[a]):
            a += 1
        while b > a and ws(pieces[b - 1]):
            b -= 1
        if a < b and pieces[a][0] == "g" and tagname(pieces[a][1]) in ("br", "wbr"):
            a += 1
            continue
        if b > a and pieces[b - 1][0] == "g" and tagname(pieces[b - 1][1]) in ("br", "wbr"):
            b -= 1
            continue
        if b - a >= 2 and pieces[a][0] == "g" and pieces[b - 1][0] == "g":
            o, c = pieces[a][1], pieces[b - 1][1]
            name = tagname(o)
            if not o.startswith("</") and c.startswith("</") and tagname(c) == name and name not in ATOMIC:
                depth, ok = 0, True
                for k in range(a, b):
                    if pieces[k][0] == "g" and tagname(pieces[k][1]) == name:
                        depth += -1 if pieces[k][1].startswith("</") else 1
                        if depth == 0 and k != b - 1:
                            ok = False
                            break
                if ok:
                    a += 1
                    b -= 1
                    continue
        return a, b


def walk(src, fn):
    """Rebuild src, calling fn(key, kind, ctx) for each translatable unit.
    fn returns the translation or None (keep the original bytes)."""
    toks = tokens(src)
    in_nav = False
    global _ATTR_VALUES
    _ATTR_VALUES = set()
    for t in toks:
        if t[0] == "tag":
            for name, v in re.findall(r'\s([\w:-]+)\s*=\s*"([^"]*)"', t[1]):
                if name.lower() not in ATTRS and name.lower() not in ("content", "href", "src", "style"):
                    _ATTR_VALUES.add(v.strip())
                    _ATTR_VALUES.update(v.split())

    def unit(key, kind, ctx=""):
        return fn(key, kind, ctx) if key else None

    # attributes inside tags
    for t in toks:
        if t[0] == "comment":
            if NAV_START in t[1]:
                in_nav = True
            if NAV_END in t[1]:
                in_nav = False
            continue
        if in_nav or t[0] != "tag" or t[1].startswith("</"):
            continue
        tag = t[1]
        names = list(ATTRS) + (["content"] if META_TEXT.match(tag) else [])

        def rep(m):
            val = html.unescape(m.group(3))
            key = norm(val)
            if not LETTERS.search(key):
                return m.group(0)
            tr = unit(key, "attr")
            return m.group(0) if tr is None else '%s%s="%s"' % (m.group(1), m.group(2), esc_attr(tr))
        t[1] = re.sub(r'(\s)(%s)\s*=\s*"([^"]*)"' % "|".join(names), rep, tag)

    out, i, in_nav, skip_depth = [], 0, False, 0
    n = len(toks)
    while i < n:
        k, s = toks[i]
        if k == "comment":
            if NAV_START in s:
                in_nav = True
            if NAV_END in s:
                in_nav = False
            out.append(s)
            i += 1
            continue
        if in_nav:
            out.append(s)
            i += 1
            continue
        if k == "raw":
            out.append(do_raw(s, unit))
            i += 1
            continue
        if k == "tag" and not (tagname(s) in INLINE or tagname(s) in VOID_INLINE or tagname(s) in ATOMIC) or k == "tag" and tagname(s) in ("title",):
            out.append(s)
            i += 1
            continue
        # collect an inline run
        pieces, j = [], i
        while j < n:
            kk, ss = toks[j]
            if kk == "text":
                pieces.append(("t", ss))
                j += 1
            elif kk == "tag" and tagname(ss) in ATOMIC and not ss.startswith("</"):
                name, depth, e = tagname(ss), 0, j
                while e < n:
                    if toks[e][0] == "tag" and tagname(toks[e][1]) == name:
                        depth += -1 if toks[e][1].startswith("</") else (0 if toks[e][1].endswith("/>") else 1)
                        if depth <= 0:
                            break
                    e += 1
                pieces.append(("g", "".join(x[1] for x in toks[j:e + 1])))
                j = e + 1
            elif kk == "tag" and (tagname(ss) in INLINE or tagname(ss) in VOID_INLINE):
                pieces.append(("g", ss))
                j += 1
            else:
                break
        if j == i:      # lone tag that couldn't start a run
            out.append(s)
            i += 1
            continue
        orig = "".join(p[1] for p in pieces)
        a, b = trim_run(pieces)
        core = pieces[a:b]
        text_only = "".join(p[1] for p in core if p[0] == "t")
        if not core or not LETTERS.search(html.unescape(text_only)):
            out.append(orig)
            i = j
            continue
        lead = "".join(p[1] for p in pieces[:a])
        trail = "".join(p[1] for p in pieces[b:])
        core_pieces = [(kk, html.unescape(ss) if kk == "t" else ss) for kk, ss in core]
        if core_pieces[0][0] == "t":
            raw0 = core[0][1]
            lead += raw0[:len(raw0) - len(raw0.lstrip())]
            core_pieces[0] = ("t", core_pieces[0][1].lstrip())
        if core_pieces[-1][0] == "t":
            raw1 = core[-1][1]
            trail = raw1[len(raw1.rstrip()):] + trail
            core_pieces[-1] = ("t", core_pieces[-1][1].rstrip())
        utext, mp = placeholderise(core_pieces)
        key = norm(utext)
        tr = unit(key, "html")
        if tr is None:
            out.append(orig)
        else:
            out.append(lead + unplaceholderise(tr, mp, esc_text) + trail)
        i = j
    return "".join(out)


def do_raw(s, unit):
    m = re.match(r"(<script\b([^>]*)>)(.*)(</script\s*>)$", s, re.S | re.I)
    if not m:
        return s          # style, pre, textarea: untouched
    attrs = m.group(2)
    if re.search(r"\bsrc\s*=", attrs) or "googletagmanager" in s or "gtag(" in m.group(3)[:200]:
        return s
    typ = re.search(r'type\s*=\s*"([^"]+)"', attrs)
    if typ and typ.group(1).lower() not in ("text/javascript", "application/javascript", "module", "application/ld+json"):
        return s
    code = m.group(3)
    ld = bool(typ and "ld+json" in typ.group(1).lower())
    out, pos = [], 0
    for a, b, q, raw in js_strings(code):
        val = js_decode(raw)
        if ld:
            if not re.search(r'"(name|description|headline|text|alternateName|abstract)"\s*:\s*$', code[max(0, a - 40):a]):
                continue
        elif not js_is_text(val, code[max(0, a - 80):a], code[b:b + 20]):
            continue
        lead = val[:len(val) - len(val.lstrip())]
        trail = val[len(val.rstrip()):]
        core = val.strip()
        if "<" in core and re.search(r"<[a-zA-Z/][^>]*>", core):
            parts = re.split(r"(<[a-zA-Z/][^>]*>)", core)
            pieces = [("g" if p.startswith("<") and re.match(r"<[a-zA-Z/]", p) else "t", p) for p in parts if p]
            utext, mp = placeholderise(pieces)
        else:
            utext, mp = core, {}
        if not LETTERS.search(PH.sub(" ", utext)):
            continue
        ctx = ""
        if len(utext.split()) <= 3:
            ctx = norm(code[max(0, a - 50):a] + "«»" + code[b:b + 25])
        tr = unit(utext, "js", ctx)
        if tr is None:
            continue
        new = lead + unplaceholderise(tr, mp, lambda x: x) + trail
        out.append(code[pos:a])
        out.append(q + js_encode(new, q) + q)
        pos = b
    out.append(code[pos:])
    return m.group(1) + "".join(out) + m.group(4)


# ---------------------------------------------------------------- extract / apply

def walk_js(en_rel, src, fn):
    """Same as walk() for a shared .js file; ids/classes of the pages using it count as keys."""
    global _ATTR_VALUES
    vals = set()
    for p in asset_users().get(en_rel, []):
        walk(read(p), lambda *a: None)
        vals |= _ATTR_VALUES
    _ATTR_VALUES = vals
    out = do_raw("<script>" + src + "</script>", lambda key, kind, ctx="": fn(key, kind, ctx) if key else None)
    return out[len("<script>"):-len("</script>")]


def translate_file(en_rel, src, fn):
    return walk_js(en_rel, src, fn) if en_rel.endswith(".js") else walk(src, fn)


_UNITS = {}


def units_of(en_rel):
    global _PAGE
    _PAGE = en_rel
    if en_rel in _UNITS:
        return _UNITS[en_rel]
    seen = {}

    def fn(key, kind, ctx):
        if key not in seen:
            seen[key] = (kind, ctx)
        elif ctx and not seen[key][1]:
            seen[key] = (seen[key][0], ctx)
        return None
    translate_file(en_rel, pack_links().strip(read(en_rel)), fn)
    _UNITS[en_rel] = seen
    return seen


def source_hash(en_rel):
    return hashlib.sha1("\n".join(sorted(units_of(en_rel))).encode("utf-8")).hexdigest()[:12]


def words(en_rel):
    return sum(len(PH.sub(" ", k).split()) for k in units_of(en_rel))


def cmd_extract(en_rel):
    us = units_of(en_rel)
    items = []
    for n, (k, (kind, ctx)) in enumerate(us.items(), 1):
        d = {"id": "u%d" % n, "t": k}
        if kind == "js" and ctx:
            d["code"] = ctx
        items.append(d)
    json.dump({"page": en_rel, "url": url_of(en_rel), "source": source_hash(en_rel), "units": items},
              sys.stdout, ensure_ascii=False, indent=0)
    print()


def cmd_apply(en_rel, lang, tr_path, allow_missing=False):
    if lang not in CODES:
        sys.exit("ERROR: unknown language %s" % lang)
    if not en_rel.endswith(".js") and not translatable(en_rel):
        sys.exit("ERROR: %s is English-only (EXCLUDE)" % en_rel)
    us = list(units_of(en_rel).items())
    ids = {"u%d" % n: k for n, (k, _) in enumerate(us, 1)}
    tr = json.load(open(tr_path, encoding="utf-8"))
    tr = {k: v for k, v in tr.items() if not k.startswith("_")}
    problems = []
    table = {}
    for uid, key in ids.items():
        if uid not in tr:
            if not allow_missing:
                problems.append("missing %s: %r" % (uid, key[:60]))
            continue
        val = tr[uid]
        if not isinstance(val, str):
            problems.append("%s is not a string" % uid)
            continue
        if sorted(PH.findall(key)) != sorted(PH.findall(val)):
            problems.append("%s placeholders differ: %r -> %r" % (uid, key[:80], val[:80]))
            continue
        table[key] = val
    extra = set(tr) - set(ids)
    if extra:
        problems.append("unknown ids (page changed since extract?): " + ", ".join(sorted(extra)[:10]))
    if problems:
        sys.exit("ERROR: " + "\n  ".join(problems))
    src = pack_links().strip(read(en_rel))
    rel = lang_rel(en_rel, lang)
    if en_rel.endswith(".js"):
        out = walk_js(en_rel, src, lambda key, kind, ctx: table.get(key))
        out = "/* eks-i18n: %s; source %s (translated from /%s) */\n" % (lang, source_hash(en_rel), en_rel) + out
        write(rel, out)
        print("wrote", rel, "(%d units)" % len(table))
        return
    out = walk(src, lambda key, kind, ctx: table.get(key))
    out = re.sub(r'<html\b([^>]*)\blang="[^"]*"', lambda m: '<html%slang="%s"' % (m.group(1), lang), out, count=1)
    if not re.search(r"<html\b[^>]*\blang=", out):
        out = re.sub(r"<html\b", '<html lang="%s"' % lang, out, count=1)
    rel = lang_rel(en_rel, lang)
    base = os.path.dirname(en_rel)

    def absolute(m):
        v = m.group(3)
        if re.match(r"([a-z]+:|/|#|\?|\{|\$)", v):
            return m.group(0)
        return m.group(1) + m.group(2) + "/" + posixpath.normpath(posixpath.join(base, v)).lstrip("./") + m.group(2)
    out = re.sub(r'(\s(?:href|src|action|data-src)=)(["\'])([^"\'<>]+)\2', absolute, out)
    out, k = re.subn(r'(<link rel="canonical" href=")[^"]*(")', lambda m: m.group(1) + url_of(rel) + m.group(2), out, count=1)
    if not k:
        out = out.replace("</title>", '</title>\n<link rel="canonical" href="%s">' % url_of(rel), 1)
    out = re.sub(r'(<meta property="og:url" content=")[^"]*(")', lambda m: m.group(1) + url_of(rel) + m.group(2), out, count=1)
    out = re.sub(r'\s*<meta name="eks-i18n"[^>]*>', "", out)
    meta = '<meta name="eks-i18n" content="%s; source %s">' % (lang, source_hash(en_rel))
    out = re.sub(r'(<meta charset="[^"]*">)', lambda m: m.group(1) + "\n" + meta, out, count=1)
    write(rel, out)
    print("wrote", rel, "(%d units)" % len(table))


# ---------------------------------------------------------------- refresh

ALT_RE = re.compile(r'[ \t]*<link rel="alternate" hreflang="[^"]*" href="[^"]*">\r?\n?')
LANG_LINK_RE = re.compile(r'<a class="lang"[^>]*>.*?</a>', re.S)
HREF_RE = re.compile(r'(href=\\?["\'])(https://classroom\.ellisknowledgestudio\.com)?(/[a-z0-9/_-]*?)(/?)(#[^"\'\\]*)?(\\?["\'])')


PART_RE = re.compile(r'(\b(?:href|src)=["\'](?:https://classroom\.ellisknowledgestudio\.com)?)/((?:%s)(?:[a-z]{2}/)?[a-z0-9-]+\.html)(["\'])'
                     % "|".join(map(re.escape, PART_DIRS)))


def part_link(m, lang):
    """A link to a part page: the same-language file where there is one."""
    en, _ = en_of(m.group(2))
    own = lang_rel(en, lang)
    return m.group(1) + "/" + (own if exists(own) else en) + m.group(3)


def target_page(path):
    """'/it/binary' -> 'it/binary/index.html' if that English page exists."""
    p = path.strip("/")
    rel = (p + "/" if p else "") + "index.html"
    rel, _ = en_of(rel)
    return rel if exists(rel) else None


# The History Globe reads its cards and trails from JSON files, one set per language (tools/history/globe_lang.py).
GLOBE_DATA_RE = re.compile(r'(data-(?:pins|trails)=")/history/assets/(?:[a-z]{2}/)?((?:pins|trails)\.json)(")')


def globe_data(m, lang):
    own = "history/assets/%s/%s" % (lang, m.group(2))
    return m.group(1) + "/" + (own if exists(own) else "history/assets/" + m.group(2)) + m.group(3)


def globe_lang():
    sys.path.insert(0, os.path.join(ROOT, "tools", "history"))
    import globe_lang as g
    return g


def payhip():
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    import payhip_packs
    return payhip_packs


def pack_links():
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    import pack_links as p
    return p


def refresh_page(rel, en_rel, lang, payhip_links, pack_rows):
    h = read(rel)
    old = h
    eol = "\r\n" if "\r\n" in h else "\n"
    h = LANG_LINK_RE.sub("", h)
    if lang:
        def link(m):
            tp = target_page(m.group(3))
            if not tp or not translatable(tp):
                return m.group(0)
            dest = lang_rel(tp, lang)
            dest = dest if exists(dest) else tp
            return m.group(1) + url_of(dest) + (m.group(5) or "") + m.group(6)
        parts = re.split("(%s.*?%s)" % (re.escape(NAV_START), re.escape(NAV_END)), h, flags=re.S)
        h = "".join(p if p.startswith(NAV_START) else HREF_RE.sub(link, p) for p in parts)
        h = PART_RE.sub(lambda m: part_link(m, lang), h)

        def script(m):
            path = m.group(2)
            en_path = re.sub(r"/[a-z]{2}/([^/]+\.js)$", r"/\1", path)
            dest = lang_rel(en_path, lang)
            return m.group(1) + "/" + (dest if exists(dest) else en_path) + m.group(3)
        h = re.sub(r'(<script\b[^>]*\bsrc=")/([a-z0-9_/-]+/assets/(?:[a-z]{2}/)?[a-z0-9_.-]+\.js)(")', script, h)
        h = GLOBE_DATA_RE.sub(lambda m: globe_data(m, lang), h)
    vs = versions(en_rel)
    h = ALT_RE.sub("", h)
    if len(vs) > 1:
        lines = ['<link rel="alternate" hreflang="%s" href="%s">' % (c, url_of(r)) for c, r in vs]
        lines.append('<link rel="alternate" hreflang="x-default" href="%s">' % url_of(en_rel))
        block = eol.join(lines)
        h, k = re.subn(r'(<link rel="canonical" href="[^"]*">)', lambda m: m.group(1) + eol + block, h, count=1)
        if not k:
            h = h.replace("</title>", "</title>" + eol + block, 1)
    h = payhip().place(h, en_rel, lang, payhip_links)
    h = pack_links().place(h, en_rel, lang, pack_rows)
    if h != old:
        write(rel, h)
        return True
    return False


def all_pages():
    for en in english_pages():
        yield en, en, None
        for c in CODES:
            r = lang_rel(en, c)
            if exists(r):
                yield r, en, c


def cmd_refresh():
    globe_lang().sync()
    n = 0
    payhip_links = payhip().links()
    pack_rows = pack_links().links()
    for rel, en, lang in all_pages():
        if refresh_page(rel, en, lang, payhip_links, pack_rows):
            n += 1
            print("i18n ->", rel)
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    import site_nav
    site_nav.main([])
    print("refreshed %d page(s)" % n)


# ---------------------------------------------------------------- status / plan / check

def page_state(en_rel, lang):
    r = lang_rel(en_rel, lang)
    if not exists(r):
        return "missing"
    m = re.search(r'(?:<meta name="eks-i18n" content="|/\* eks-i18n: )[^;"]*; source ([0-9a-f]+)', read(r))
    if not m:
        return "done"        # older hand-made translation (some Greek pages)
    return "done" if m.group(1) == source_hash(en_rel) else "stale"


def ordered(pages):
    def key(p):
        sec = p.split("/")[0] if "/" in p else ""
        si = SECTION_ORDER.index(sec) if sec in SECTION_ORDER else len(SECTION_ORDER)
        return (si, p.count("/") - (1 if "/assets/" in p else 0), p)
    return sorted(pages, key=key)


def work_items():
    return ordered([p for p in english_pages() if translatable(p)] + list(asset_users()))


def cmd_status():
    pages = work_items()
    print("%d translatable English pages and shared scripts" % len(pages))
    for c, name in LANGS:
        st = [page_state(p, c) for p in pages]
        print("%-3s %-11s done %3d  stale %3d  missing %3d" % (c, name, st.count("done"), st.count("stale"), st.count("missing")))


def cmd_plan(budget):
    pages = work_items()
    states = {c: {p: page_state(p, c) for p in pages} for c in CODES}
    current = next((c for c in CODES if "missing" in states[c].values()), None)
    # Work in CODES order: every language already begun (its homepage exists), then the next
    # one to begin. So a finished language's catch-up pages come before the one in progress.
    begun = [c for c in CODES if exists(lang_rel("index.html", c))]
    upcoming = next((c for c in CODES if c not in begun and "missing" in states[c].values()), None)
    todo = [(c, p, states[c][p]) for c in CODES if c in begun or c == upcoming
            for p in pages if states[c][p] != "done"]
    batch, total = [], 0
    for c, p, st in todo:
        w = words(p)
        if batch and total + w > budget:
            break
        batch.append({"lang": c, "page": p, "state": st, "words": w, "writes": lang_rel(p, c)})
        total += w
        if total >= budget:
            break
    left = {c: sum(1 for p in pages if states[c][p] != "done") for c in CODES}
    json.dump({"current_language": current, "batch": batch, "batch_words": total,
               "pages_left": left}, sys.stdout, ensure_ascii=False, indent=1)
    print()


def cmd_check():
    errs = []
    payhip_links = payhip().links()
    pack_rows = pack_links().links()
    pages = set()
    for rel, en, lang in all_pages():
        h = read(rel)
        vs = versions(en)
        pages.add((en[:-len("/index.html")] if en.endswith("/index.html") else en, lang))
        if payhip().place(h, en, lang, payhip_links) != h:
            errs.append("%s: Payhip pack link does not match tools/payhip_packs.json" % rel)
        if pack_links().place(h, en, lang, pack_rows) != h:
            errs.append("%s: pack links do not match tools/pack_links.json" % rel)
        if not lang and "payhip.com" in h:
            errs.append("%s: English pages do not link to Payhip" % rel)
        if lang:
            if not re.search(r'<html\b[^>]*\blang="%s"' % lang, h):
                errs.append("%s: html lang is not %s" % (rel, lang))
            if '<link rel="canonical" href="%s">' % url_of(rel) not in h:
                errs.append("%s: canonical should be %s" % (rel, url_of(rel)))
        if len(vs) > 1:
            for c, r in vs:
                if '<link rel="alternate" hreflang="%s" href="%s">' % (c, url_of(r)) not in h:
                    errs.append("%s: missing hreflang %s" % (rel, c))
        if LANG_LINK_RE.search(h):
            errs.append("%s: old one-language toggle still there" % rel)
        if lang and any(m.group(0) != globe_data(m, lang) for m in GLOBE_DATA_RE.finditer(h)):
            errs.append("%s: the globe is not reading its own language's cards" % rel)
    for page, lang in sorted(set(payhip_links) - pages):
        errs.append("tools/payhip_packs.json: no page %s in %s" % (page, lang))
    for page in sorted(set(pack_rows) - {p for p, lang in pages if not lang}):
        errs.append("tools/pack_links.json: no page %s" % page)
    globe_errs, globe_work = globe_lang().check()
    errs += globe_errs
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    import site_nav
    try:
        site_nav.main(["--check"])
    except SystemExit as e:
        if e.code not in (None, 0):
            errs.append(str(e.code))
    if errs:
        sys.exit("ERROR:\n  " + "\n  ".join(errs[:40]) + "\nRun: python3 tools/i18n.py refresh")
    print("i18n OK")
    for w in globe_work:
        print("To do: " + w + " (tools/history/globe_lang.py todo <lang>)")


def main(argv):
    if not argv:
        sys.exit(__doc__)
    cmd = argv[0]
    if cmd == "extract":
        cmd_extract(argv[1])
    elif cmd == "apply":
        cmd_apply(argv[1], argv[2], argv[3], "--allow-missing" in argv)
    elif cmd == "refresh":
        cmd_refresh()
    elif cmd == "status":
        cmd_status()
    elif cmd == "plan":
        b = 9000
        if "--budget" in argv:
            b = int(argv[argv.index("--budget") + 1])
        cmd_plan(b)
    elif cmd == "check":
        cmd_check()
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
