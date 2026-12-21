/* Ellis Knowledge Studio: practice terminal engine (Adult IT Skills).
 *
 * One shared engine for the Linux (and later PowerShell) tools in /adult-it/.
 * Plain ES5-style JavaScript, no build step, no dependencies.
 *
 *   Core (no DOM needed, also runs in node for testing):
 *     EKSTerminal.VFS        in-memory file system with owners and permission bits
 *     EKSTerminal.Shell      one session: mode, file system, cwd, history, exit status
 *     EKSTerminal.modes      per-mode command registries ("bash" today, "powershell" later)
 *     EKSTerminal.defineMode / defineCommand / runPipeline   the extension points
 *   Page side:
 *     EKSTerminal.mount(element, options)   terminal + missions panel
 *
 * Rule for anything added here: what the learner sees must match the real system.
 * If something is not supported, say so with ctx.note() rather than faking it.
 * Notes for builders: tools/ADULT-IT.md (not published). Tests: tools/adult-it-tests/.
 */
(function (root) {
  'use strict';

  var T = {};
  T.version = '1.0.0';

  var ESC = String.fromCharCode(27);
  var BQ = String.fromCharCode(96);            /* the grave accent, kept out of the source on purpose */
  var LQ = '\u2018', RQ = '\u2019';            /* curly quotes used by some GNU messages */
  var NOTE_TAG = '[practice terminal]';

  var ERR = {
    ENOENT: 'No such file or directory',
    ENOTDIR: 'Not a directory',
    EACCES: 'Permission denied',
    EISDIR: 'Is a directory',
    EEXIST: 'File exists',
    ENOTEMPTY: 'Directory not empty',
    EPERM: 'Operation not permitted',
    EINVAL: 'Invalid argument'
  };

  /* ------------------------------------------------------------------ helpers */

  function oct(s) { return parseInt(s, 8); }
  function has(obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); }
  function rep(ch, n) { var s = ''; while (n-- > 0) { s += ch; } return s; }
  function padL(s, n) { s = String(s); return rep(' ', n - s.length) + s; }
  function padR(s, n) { s = String(s); return s + rep(' ', n - s.length); }
  function sgr(code, text) { return ESC + '[' + code + 'm' + text + ESC + '[0m'; }
  function stripAnsi(s) { return String(s).replace(/\x1b\[[0-9;]*[A-Za-z]/g, ''); }
  function cmpC(a, b) { return a < b ? -1 : (a > b ? 1 : 0); }   /* C locale order: capitals before lower case */
  function byteLen(s) {
    var n = 0, i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      if (c < 0x80) { n += 1; }
      else if (c < 0x800) { n += 2; }
      else if (c >= 0xD800 && c <= 0xDBFF) { n += 4; i++; }
      else { n += 3; }
    }
    return n;
  }
  function splitLines(text) {
    /* Lines without their newline. A final newline does not make an extra empty line. */
    if (text === '') { return []; }
    var parts = text.split('\n');
    if (parts[parts.length - 1] === '') { parts.pop(); }
    return parts;
  }
  function joinPath(dir, name) {
    if (dir === '') { return name; }
    return dir.charAt(dir.length - 1) === '/' ? dir + name : dir + '/' + name;
  }
  function baseName(path) {
    var p = path.replace(/\/+$/, '');
    if (p === '') { return '/'; }
    return p.substring(p.lastIndexOf('/') + 1);
  }

  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var DAYS_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function two(n) { return n < 10 ? '0' + n : String(n); }

  /* ------------------------------------------------------------------ file system */

  function VFS(opts) {
    opts = opts || {};
    this.clock = opts.clock || function () { return new Date(); };
    this.umask = oct('022');
    this.root = this.node('dir', oct('755'), 'root', 'root');
    this.root.parent = this.root;
  }

  VFS.prototype.node = function (type, mode, owner, group, mtime) {
    var n = { type: type, mode: mode, owner: owner, group: group, mtime: mtime || this.clock(), parent: null, name: '' };
    if (type === 'dir') { n.children = Object.create(null); } else { n.content = ''; }
    return n;
  };

  VFS.prototype.parts = function (path) {
    var raw = path.split('/'), out = [], i;
    for (i = 0; i < raw.length; i++) { if (raw[i] !== '') { out.push(raw[i]); } }
    return out;
  };

  /* May this user read (r), write (w) or enter/run (x) the node? */
  VFS.prototype.can = function (node, cred, what) {
    var bits, mask = what === 'r' ? 4 : (what === 'w' ? 2 : 1);
    if (cred.user === 'root') { return true; }
    if (node.owner === cred.user) { bits = (node.mode >> 6) & 7; }
    else if (node.group === cred.group) { bits = (node.mode >> 3) & 7; }
    else { bits = node.mode & 7; }
    return (bits & mask) !== 0;
  };

  /* Walk a path. Returns {node, parent, name} or {err}. When only the last part is
     missing, returns {node:null, parent, name, err:'ENOENT'} so callers can create it. */
  VFS.prototype.lookup = function (path, cwd, cred) {
    var cur = this.root, parts, i, p, child, last;
    if (path === '') { return { node: null, err: 'ENOENT' }; }
    parts = path.charAt(0) === '/' ? this.parts(path) : this.parts(cwd).concat(this.parts(path));
    last = parts.length - 1;
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      if (cur.type !== 'dir') { return { node: null, err: 'ENOTDIR' }; }
      if (!this.can(cur, cred, 'x')) { return { node: null, err: 'EACCES' }; }
      if (p === '.') { continue; }
      if (p === '..') { cur = cur.parent; continue; }
      child = cur.children[p];
      if (!child) {
        if (i === last) { return { node: null, parent: cur, name: p, err: 'ENOENT' }; }
        return { node: null, err: 'ENOENT' };
      }
      cur = child;
    }
    if (/\/$/.test(path) && cur.type !== 'dir') { return { node: null, err: 'ENOTDIR' }; }
    return { node: cur, parent: cur.parent, name: cur.name };
  };

  VFS.prototype.pathOf = function (node) {
    var names = [];
    while (node !== this.root) { names.unshift(node.name); node = node.parent; }
    return '/' + names.join('/');
  };

  VFS.prototype.attach = function (parent, name, node) {
    node.parent = parent; node.name = name;
    parent.children[name] = node;
    parent.mtime = this.clock();
    return node;
  };

  VFS.prototype.detach = function (node) {
    delete node.parent.children[node.name];
    node.parent.mtime = this.clock();
  };

  VFS.prototype.names = function (dir) {
    return Object.keys(dir.children).sort(cmpC);
  };

  VFS.prototype.isInside = function (node, ancestor) {
    while (true) {
      if (node === ancestor) { return true; }
      if (node === this.root) { return false; }
      node = node.parent;
    }
  };

  VFS.prototype.clone = function (node, cred) {
    var copy = this.node(node.type, node.mode & ~this.umask, cred.user, cred.group), k;
    if (node.type === 'dir') {
      for (k in node.children) { this.attach(copy, k, this.clone(node.children[k], cred)); }
    } else { copy.content = node.content; }
    return copy;
  };

  /* Create or overwrite a file. Returns an error code or null. */
  VFS.prototype.write = function (path, cwd, cred, content, append) {
    var r = this.lookup(path, cwd, cred), n;
    if (r.node) {
      if (r.node.type === 'dir') { return 'EISDIR'; }
      if (!this.can(r.node, cred, 'w')) { return 'EACCES'; }
      r.node.content = append ? r.node.content + content : content;
      r.node.mtime = this.clock();
      return null;
    }
    if (!r.parent) { return r.err; }
    if (/\/$/.test(path)) { return 'EISDIR'; }
    if (!this.can(r.parent, cred, 'w')) { return 'EACCES'; }
    n = this.node('file', oct('666') & ~this.umask, cred.user, cred.group);
    n.content = content;
    this.attach(r.parent, r.name, n);
    return null;
  };

  VFS.prototype.read = function (path, cwd, cred) {
    var r = this.lookup(path, cwd, cred);
    if (!r.node) { return { err: r.err }; }
    if (r.node.type === 'dir') { return { err: 'EISDIR' }; }
    if (!this.can(r.node, cred, 'r')) { return { err: 'EACCES' }; }
    return { content: r.node.content, node: r.node };
  };

  VFS.prototype.size = function (node) { return node.type === 'dir' ? 4096 : byteLen(node.content); };
  VFS.prototype.blocks = function (node) {       /* in 1K units, as ls reports them */
    if (node.type === 'dir') { return 4; }
    return Math.ceil(byteLen(node.content) / 4096) * 4;
  };
  VFS.prototype.links = function (node) {
    var n = 1, k;
    if (node.type !== 'dir') { return 1; }
    n = 2;
    for (k in node.children) { if (node.children[k].type === 'dir') { n++; } }
    return n;
  };

  /* Build a tree from a plain description. See T.file and T.dir. */
  T.file = function (content, opts) { opts = opts || {}; opts.type = 'file'; opts.content = content || ''; return { __eks: opts }; };
  T.dir = function (children, opts) { opts = opts || {}; opts.type = 'dir'; opts.children = children || {}; return { __eks: opts }; };

  VFS.prototype.build = function (parent, spec, owner, group) {
    var name, item, o, n, now = this.clock().getTime();
    for (name in spec) {
      if (!has(spec, name)) { continue; }
      item = spec[name];
      if (typeof item === 'string') { o = { type: 'file', content: item }; }
      else if (item && item.__eks) { o = item.__eks; }
      else { o = { type: 'dir', children: item }; }
      n = parent.children[name];
      if (!n) {
        n = this.node(o.type, o.mode !== undefined ? o.mode : (o.type === 'dir' ? oct('755') : oct('644')),
          o.owner || owner, o.group || o.owner || group);
        this.attach(parent, name, n);
      }
      n.mtime = new Date(now - (o.ageMinutes !== undefined ? o.ageMinutes : 60 * 24 * 3) * 60000);
      if (o.type === 'dir') { this.build(n, o.children || {}, o.owner || owner, o.group || o.owner || group); }
      else { n.content = o.content; }
      parent.mtime = new Date(Math.max(parent.mtime.getTime(), n.mtime.getTime()));
    }
  };

  T.VFS = VFS;

  /* ------------------------------------------------------------------ modes and pipeline */

  T.modes = {};

  /* A mode is one kind of shell. It supplies:
       init(shell, opts)             build the starting file system and environment
       prompt(shell)                 prompt text (may contain colour codes)
       execute(shell, line, io)      parse and run one line, return the exit status
       complete(shell, line, cursor) Tab completion: {line, cursor, list}
       combine(chunks)               join what one pipeline stage emitted into the next stage's input
       render(value)                 turn an emitted value into text for the screen
       commands                      name -> command definition
     bash passes text between stages, so combine joins strings and render is the identity.
     A PowerShell mode would emit objects, combine them into an array and render them as a table. */
  T.defineMode = function (name, def) {
    def.name = name;
    def.commands = def.commands || Object.create(null);
    T.modes[name] = def;
    return def;
  };

  T.defineCommand = function (modeName, name, def) {
    def.name = name;
    T.modes[modeName].commands[name] = def;
    return def;
  };

  /* Run stages left to right. Each stage is {run(ctx) -> status}.
     ctx.input is whatever the previous stage emitted (null for the first stage);
     ctx.emit(value) sends a value on; ctx.last is true for the final stage.
     The final stage's values go to the screen via mode.render, unless the stage sets
     ctx.sink = function (value) {...} (bash does this for > and >> redirection). */
  T.runPipeline = function (mode, stages, io) {
    var input = null, status = 0, i;
    function runStage(stage, isLast) {
      var chunks = [];
      var ctx = {
        input: input, last: isLast, sink: null,
        emit: function (v) { if (isLast && !ctx.sink) { io.screen(mode.render(v)); } else { chunks.push(v); } }
      };
      var st = stage.run(ctx);
      var value = mode.combine(chunks);
      if (ctx.sink) { ctx.sink(value); value = mode.combine([]); }
      input = value;
      return st;
    }
    for (i = 0; i < stages.length; i++) { status = runStage(stages[i], i === stages.length - 1); }
    return status;
  };

  /* ------------------------------------------------------------------ shell session */

  function Shell(opts) {
    opts = opts || {};
    this.modeName = opts.mode || 'bash';
    this.mode = T.modes[this.modeName];
    if (!this.mode) { throw new Error('EKSTerminal: unknown mode ' + this.modeName); }
    this.user = opts.user || 'learner';
    this.group = this.user;
    this.host = opts.host || 'ellis';
    this.home = '/home/' + this.user;
    this.clock = opts.clock || function () { return new Date(); };
    this.fs = new VFS({ clock: this.clock });
    this.cwd = this.home;
    this.oldpwd = null;
    this.history = [];
    this.status = 0;
    this.columns = opts.columns || 80;
    this.env = {};
    this.lastCommands = [];
    this.mode.init(this, opts);
    if (opts.home) { this.fs.build(this.fs.lookup(this.home, '/', { user: 'root' }).node, opts.home, this.user, this.group); }
    if (opts.setup) { opts.setup(this); }
  }

  Shell.prototype.cred = function () { return { user: this.user, group: this.group }; };
  Shell.prototype.prompt = function () { return this.mode.prompt(this); };
  Shell.prototype.complete = function (line, cursor) { return this.mode.complete(this, line, cursor); };

  /* Run one line. Returns {output, status, clear}. output may contain colour codes. */
  Shell.prototype.run = function (line) {
    var self = this, buf = [], res = { clear: false };
    var io = {
      screen: function (s) { buf.push(String(s)); },
      err: function (s) { buf.push(String(s)); },
      note: function (s) { buf.push(sgr('33', NOTE_TAG + ' ' + s) + '\n'); },
      clear: function () { buf.length = 0; res.clear = true; }
    };
    this.lastCommands = [];
    if (/\S/.test(line)) {
      if (this.mode.remember) { this.mode.remember(this, line); } else { this.history.push(line); }
      self.status = this.mode.execute(this, line, io);
    }
    res.output = buf.join('');
    res.status = this.status;
    return res;
  };

  /* Small conveniences for mission checks. */
  Shell.prototype.exists = function (path) { return !!this.fs.lookup(path, this.cwd, { user: 'root' }).node; };
  Shell.prototype.isDir = function (path) { var n = this.fs.lookup(path, this.cwd, { user: 'root' }).node; return !!n && n.type === 'dir'; };
  Shell.prototype.isFile = function (path) { var n = this.fs.lookup(path, this.cwd, { user: 'root' }).node; return !!n && n.type === 'file'; };
  Shell.prototype.readFile = function (path) { var r = this.fs.read(path, this.cwd, { user: 'root' }); return r.err ? null : r.content; };
  Shell.prototype.modeOf = function (path) {
    var n = this.fs.lookup(path, this.cwd, { user: 'root' }).node;
    return n ? (n.mode & oct('777')).toString(8) : null;
  };

  T.Shell = Shell;

  /* ================================================================== bash mode */

  var bash = T.defineMode('bash', {
    combine: function (chunks) { return chunks.join(''); },
    render: function (value) { return value; }
  });

  bash.init = function (shell) {
    var fs = shell.fs, rootCred = { user: 'root', group: 'root' }, home;
    fs.build(fs.root, {
      etc: T.dir({
        hostname: T.file(shell.host + '\n', { ageMinutes: 60 * 24 * 200 }),
        hosts: T.file('127.0.0.1\tlocalhost\n127.0.1.1\t' + shell.host + '\n', { ageMinutes: 60 * 24 * 200 }),
        'os-release': T.file('NAME="Practice Linux"\nID=practice\nPRETTY_NAME="Ellis Knowledge Studio practice terminal"\n', { ageMinutes: 60 * 24 * 200 }),
        passwd: T.file('root:x:0:0:root:/root:/bin/bash\n' + shell.user + ':x:1000:1000:' + shell.user + ':/home/' + shell.user + ':/bin/bash\n', { ageMinutes: 60 * 24 * 200 }),
        shadow: T.file('root:*:20000:0:99999:7:::\n' + shell.user + ':*:20000:0:99999:7:::\n', { mode: oct('640'), group: 'shadow', ageMinutes: 60 * 24 * 200 })
      }, { ageMinutes: 60 * 24 * 30 }),
      home: T.dir({}, { ageMinutes: 60 * 24 * 200 }),
      opt: T.dir({}, { ageMinutes: 60 * 24 * 200 }),
      root: T.dir({}, { mode: oct('700'), ageMinutes: 60 * 24 * 30 }),
      tmp: T.dir({}, { mode: oct('1777'), ageMinutes: 30 }),
      usr: T.dir({ local: T.dir({}, { ageMinutes: 60 * 24 * 200 }), share: T.dir({}, { ageMinutes: 60 * 24 * 200 }) }, { ageMinutes: 60 * 24 * 200 }),
      'var': T.dir({
        log: T.dir({
          syslog: T.file('Dec 21 09:00:01 ' + shell.host + ' CRON[812]: (root) CMD (run-parts /etc/cron.hourly)\n', { mode: oct('640'), group: 'adm', ageMinutes: 20 })
        }, { ageMinutes: 20 })
      }, { ageMinutes: 60 * 24 * 200 })
    }, 'root', 'root');
    home = fs.node('dir', oct('755'), shell.user, shell.group);
    fs.attach(fs.lookup('/home', '/', rootCred).node, shell.user, home);
    fs.build(home, {
      '.bash_logout': T.file('# ~/.bash_logout: run when a login shell exits.\n', { ageMinutes: 60 * 24 * 40 }),
      '.bashrc': T.file('# ~/.bashrc: settings for interactive bash shells.\nHISTCONTROL=ignoreboth\nHISTSIZE=1000\nalias ls=\'ls --color=auto\'\nalias grep=\'grep --color=auto\'\n', { ageMinutes: 60 * 24 * 40 }),
      '.profile': T.file('# ~/.profile: run by the login shell.\nif [ -f "$HOME/.bashrc" ]; then\n    . "$HOME/.bashrc"\nfi\n', { ageMinutes: 60 * 24 * 40 })
    }, shell.user, shell.group);
    shell.env = { HOME: shell.home, USER: shell.user, LOGNAME: shell.user, SHELL: '/bin/bash', LANG: 'C.UTF-8', HOSTNAME: shell.host, TERM: 'xterm-256color' };
  };

  bash.prompt = function (shell) {
    var p = shell.cwd;
    if (p === shell.home) { p = '~'; }
    else if (p.indexOf(shell.home + '/') === 0) { p = '~' + p.substring(shell.home.length); }
    return sgr('01;32', shell.user + '@' + shell.host) + ':' + sgr('01;34', p) + '$ ';
  };

  /* History the way a default Ubuntu or Debian .bashrc keeps it (HISTCONTROL=ignoreboth):
     lines starting with a space and immediate repeats are not stored. */
  bash.remember = function (shell, line) {
    var h = shell.history, t = line.replace(/\s+$/, '');
    if (/^\s/.test(line)) { return; }
    if (h.length && h[h.length - 1] === t) { return; }
    h.push(t);
  };

  /* ------------------------------------------------------------------ bash: reading a line */

  /* Split a line into words and operators. A word is a list of parts {t: text, q: 0 none, 1 literal, 2 double quoted}. */
  function tokenize(line) {
    var tokens = [], i = 0, n = line.length, c, word = null, buf, j, m;
    function part(t, q) { if (!word) { word = []; } word.push({ t: t, q: q }); }
    function endWord() { if (word) { tokens.push({ type: 'w', parts: word }); word = null; } }
    function op(v) { endWord(); tokens.push({ type: 'o', v: v }); }
    while (i < n) {
      c = line.charAt(i);
      if (c === ' ' || c === '\t') { endWord(); i++; continue; }
      if (c === '#' && !word) { break; }
      if (c === "'") {
        j = line.indexOf("'", i + 1);
        if (j < 0) { return { unsupported: 'That line has an opening \' with no closing \'. Real bash would wait for the rest on a new line; here, finish the quote and try again.' }; }
        part(line.substring(i + 1, j), 1); i = j + 1; continue;
      }
      if (c === '"') {
        buf = ''; j = i + 1; part('', 2);
        while (j < n && line.charAt(j) !== '"') {
          if (line.charAt(j) === '\\' && j + 1 < n && ('\\"$' + BQ).indexOf(line.charAt(j + 1)) >= 0) {
            if (buf) { part(buf, 2); buf = ''; }
            part(line.charAt(j + 1), 1); j += 2; continue;
          }
          if (line.charAt(j) === BQ || (line.charAt(j) === '$' && line.charAt(j + 1) === '(')) {
            return { unsupported: 'Command substitution, $(...) or ' + BQ + '...' + BQ + ', is not supported here.' };
          }
          buf += line.charAt(j); j++;
        }
        if (j >= n) { return { unsupported: 'That line has an opening " with no closing ". Real bash would wait for the rest on a new line; here, finish the quote and try again.' }; }
        if (buf) { part(buf, 2); }
        i = j + 1; continue;
      }
      if (c === '\\') {
        if (i + 1 >= n) { return { unsupported: 'A line ending in \\ continues on the next line in real bash. That is not supported here.' }; }
        part(line.charAt(i + 1), 1); i += 2; continue;
      }
      if (c === BQ || (c === '$' && line.charAt(i + 1) === '(')) {
        return { unsupported: 'Command substitution, $(...) or ' + BQ + '...' + BQ + ', is not supported here.' };
      }
      if (c === '(' || c === ')') { return { unsupported: 'Subshells and grouping with ( ) are not supported here.' }; }
      if (c === '|') { if (line.charAt(i + 1) === '|') { op('||'); i += 2; } else { op('|'); i++; } continue; }
      if (c === '&') {
        if (line.charAt(i + 1) === '&') { op('&&'); i += 2; continue; }
        if (line.charAt(i + 1) === '>') { return { unsupported: 'Redirecting error messages (&>) is not supported here yet.' }; }
        return { unsupported: 'Background jobs (&) are not supported here.' };
      }
      if (c === ';') { if (line.charAt(i + 1) === ';') { op(';;'); i += 2; } else { op(';'); i++; } continue; }
      if (c === '<') {
        if (line.charAt(i + 1) === '<') { return { unsupported: 'Here-documents (<<) are not supported here.' }; }
        op('<'); i++; continue;
      }
      if (c === '>') {
        if (line.charAt(i + 1) === '&') { return { unsupported: 'Redirecting to another stream (>&) is not supported here yet.' }; }
        if (line.charAt(i + 1) === '>') { op('>>'); i += 2; } else { op('>'); i++; }
        continue;
      }
      if (!word && /[0-9]/.test(c)) {
        m = /^[0-9]+[<>]/.exec(line.substring(i));
        if (m) { return { unsupported: 'Redirecting a numbered stream (such as 2> for error messages) is not supported here yet.' }; }
      }
      /* plain run of ordinary characters */
      j = i;
      while (j < n && (' \t\'"\\|&;<>()' + BQ).indexOf(line.charAt(j)) < 0 && !(line.charAt(j) === '$' && line.charAt(j + 1) === '(')) { j++; }
      if (/\{[^{}\s]*(,|\.\.)[^{}\s]*\}/.test(line.substring(i, j))) {
        return { unsupported: 'Brace expansion, such as {a,b} or {1..5}, is not supported here.' };
      }
      part(line.substring(i, j), 0); i = j;
    }
    endWord();
    return { tokens: tokens };
  }

  /* Tokens -> list of {before: ';' | '&&' | '||' | null, cmds: [{words, redirs}]}. */
  function parse(tokens) {
    var list = [], cur = { before: null, cmds: [] }, cmd = { words: [], redirs: [] }, i, t, nx;
    function bad(tok) { return { syntax: tok }; }
    function cmdEmpty() { return cmd.words.length === 0 && cmd.redirs.length === 0; }
    for (i = 0; i < tokens.length; i++) {
      t = tokens[i];
      if (t.type === 'w') { cmd.words.push(t); continue; }
      if (t.v === '>' || t.v === '>>' || t.v === '<') {
        nx = tokens[i + 1];
        if (!nx) { return bad('newline'); }
        if (nx.type !== 'w') { return bad(nx.v); }
        cmd.redirs.push({ op: t.v, target: nx }); i++; continue;
      }
      if (cmdEmpty() || t.v === ';;') { return bad(t.v); }
      cur.cmds.push(cmd); cmd = { words: [], redirs: [] };
      if (t.v === '|') { if (i === tokens.length - 1) { return { unfinished: '|' }; } continue; }
      list.push(cur);
      if (i === tokens.length - 1) {
        if (t.v === ';') { cur = null; break; }
        return { unfinished: t.v };
      }
      cur = { before: t.v, cmds: [] };
    }
    if (cur) {
      if (!cmdEmpty()) { cur.cmds.push(cmd); }
      if (cur.cmds.length) { list.push(cur); }
    }
    return { list: list };
  }

  function expandVars(text, shell) {
    return text.replace(/\$(\?|[A-Za-z_][A-Za-z0-9_]*|\{[A-Za-z_][A-Za-z0-9_]*\})/g, function (m, name) {
      if (name === '?') { return String(shell.status); }
      if (name.charAt(0) === '{') { name = name.substring(1, name.length - 1); }
      if (name === 'PWD') { return shell.cwd; }
      if (name === 'OLDPWD') { return shell.oldpwd || ''; }
      return has(shell.env, name) ? shell.env[name] : '';
    });
  }

  function globRegex(chars) {
    /* chars: [{c, sp}] for one path component. sp marks an unquoted * ? or [ */
    var re = '^', i = 0, j, cls, ch;
    while (i < chars.length) {
      ch = chars[i];
      if (ch.sp && ch.c === '*') { re += '.*'; i++; continue; }
      if (ch.sp && ch.c === '?') { re += '.'; i++; continue; }
      if (ch.sp && ch.c === '[') {
        j = i + 1; cls = '';
        if (j < chars.length && (chars[j].c === '!' || chars[j].c === '^')) { cls += '^'; j++; }
        if (j < chars.length && chars[j].c === ']') { cls += '\\]'; j++; }
        while (j < chars.length && chars[j].c !== ']') {
          cls += (chars[j].c === '\\' || chars[j].c === '[' || chars[j].c === '^') ? '\\' + chars[j].c : chars[j].c;
          j++;
        }
        if (j < chars.length) { re += '[' + cls + ']'; i = j + 1; continue; }
      }
      re += ch.c.replace(/[\\^$.*+?()[\]{}|\/]/g, '\\$&'); i++;
    }
    try { return new RegExp(re + '$'); } catch (e) { return null; }
  }

  /* Pathname expansion for one word given as [{c, sp}]. Returns matches or null if none. */
  function globExpand(chars, shell) {
    var comps = [[]], i, results = [], cred = shell.cred(), fs = shell.fs;
    for (i = 0; i < chars.length; i++) {
      if (chars[i].c === '/') { comps.push([]); } else { comps[comps.length - 1].push(chars[i]); }
    }
    function isSpecial(comp) { var k; for (k = 0; k < comp.length; k++) { if (comp[k].sp) { return true; } } return false; }
    function text(comp) { var s = '', k; for (k = 0; k < comp.length; k++) { s += comp[k].c; } return s; }
    function walk(node, idx, prefix) {
      var comp, names, re, k, child, lit, sep;
      if (idx >= comps.length) { results.push(prefix); return; }
      comp = comps[idx];
      if (comp.length === 0) {
        if (idx === 0) { walk(fs.root, 1, '/'); }                       /* absolute path */
        else if (idx === comps.length - 1) { if (node.type === 'dir') { results.push(/\/$/.test(prefix) ? prefix : prefix + '/'); } }
        else { walk(node, idx + 1, prefix); }                          /* doubled slash */
        return;
      }
      if (node.type !== 'dir' || !fs.can(node, cred, 'x')) { return; }
      sep = prefix === '' || /\/$/.test(prefix) ? '' : '/';
      if (!isSpecial(comp)) {
        lit = text(comp);
        child = lit === '.' ? node : (lit === '..' ? node.parent : node.children[lit]);
        if (child) { walk(child, idx + 1, prefix + sep + lit); }
        return;
      }
      if (!fs.can(node, cred, 'r')) { return; }
      re = globRegex(comp);
      if (!re) { return; }
      names = fs.names(node);
      for (k = 0; k < names.length; k++) {
        if (names[k].charAt(0) === '.' && !(comp[0].c === '.' && !comp[0].sp)) { continue; }
        if (re.test(names[k])) { walk(node.children[names[k]], idx + 1, prefix + sep + names[k]); }
      }
    }
    walk(fs.lookup(shell.cwd, '/', { user: 'root' }).node || fs.root, 0, '');
    return results.length ? results.sort(cmpC) : null;
  }

  /* One word token -> zero or more argument strings. */
  function expandWord(tok, shell) {
    var chars = [], i, p, t, k, special = false, anyQuoted = false, s = '', g;
    for (i = 0; i < tok.parts.length; i++) {
      p = tok.parts[i]; t = p.t;
      if (p.q) { anyQuoted = true; }
      if (p.q !== 1) { t = expandVars(t, shell); }
      if (i === 0 && p.q === 0 && t.charAt(0) === '~' && (t.length === 1 || t.charAt(1) === '/') ) {
        t = shell.home + t.substring(1);
      }
      for (k = 0; k < t.length; k++) {
        if (p.q === 0 && (t.charAt(k) === '*' || t.charAt(k) === '?' || t.charAt(k) === '[')) { special = true; chars.push({ c: t.charAt(k), sp: true }); }
        else { chars.push({ c: t.charAt(k), sp: false }); }
      }
    }
    for (k = 0; k < chars.length; k++) { s += chars[k].c; }
    if (s === '' && !anyQuoted) { return []; }
    if (special) { g = globExpand(chars, shell); if (g) { return g; } }
    return [s];
  }

  var REAL_BUT_MISSING = ('sudo su apt apt-get dpkg snap nano vi vim less more find locate ps top htop kill killall jobs fg bg ssh scp curl wget ping ip ifconfig tar gzip gunzip zip unzip df du free chown chgrp ln which type alias unalias export env printenv set unset source read test awk sed cut tr tee xargs diff file stat id groups uname uptime who w python python3 bash sh systemctl service journalctl crontab useradd passwd mount lsblk tree nl tac rev seq sleep basename dirname realpath printf cal bc git make gcc').split(' ');

  bash.execute = function (shell, line, io) {
    var tk = tokenize(line), parsed, i, status = shell.status, entry;
    if (tk.unsupported) { io.note(tk.unsupported); return 2; }
    if (/(^|[\s;|&])!(!|-?[0-9]+|[A-Za-z])/.test(line.replace(/'[^']*'/g, ''))) {
      io.note('History shortcuts such as !! and !5 are not supported here. Press the Up arrow to bring a command back instead.');
      return 1;
    }
    parsed = parse(tk.tokens);
    if (parsed.syntax) { io.err('bash: syntax error near unexpected token ' + BQ + parsed.syntax + "'\n"); return 2; }
    if (parsed.unfinished) {
      io.note('That line ends with ' + parsed.unfinished + ' so real bash would wait for the rest of the command on a new line. Type the whole command on one line here.');
      return 2;
    }
    for (i = 0; i < parsed.list.length; i++) {
      entry = parsed.list[i];
      if (entry.before === '&&' && status !== 0) { continue; }
      if (entry.before === '||' && status === 0) { continue; }
      status = runBashPipeline(shell, entry.cmds, io);
      shell.status = status;
    }
    return status;
  };

  function runBashPipeline(shell, cmds, io) {
    var stages = [], i;
    function stageFor(cmd) { return { run: function (p) { return runBashStage(shell, cmd, p, io); } }; }
    for (i = 0; i < cmds.length; i++) { stages.push(stageFor(cmds[i])); }
    return T.runPipeline(bash, stages, io);
  }

  function runBashStage(shell, cmd, p, io) {
    var argv = [], k, r, target, cred = shell.cred(), stdin = p.input, stdinKind = p.input === null ? null : 'pipe', rd, e;
    function sinkFor(path) { return function (value) { shell.fs.write(path, '/', cred, value, true); }; }
    for (k = 0; k < cmd.words.length; k++) { argv = argv.concat(expandWord(cmd.words[k], shell)); }
    /* open redirections before running, as bash does, so "sort f > f" really does empty f */
    for (k = 0; k < cmd.redirs.length; k++) {
      r = cmd.redirs[k];
      target = expandWord(r.target, shell);
      if (target.length !== 1) {
        io.err('bash: ' + r.target.parts.map(function (x) { return x.t; }).join('') + ': ambiguous redirect\n');
        return 1;
      }
      target = target[0];
      if (r.op === '<') {
        rd = shell.fs.read(target, shell.cwd, cred);
        if (rd.err) { io.err('bash: ' + target + ': ' + ERR[rd.err] + '\n'); return 1; }
        stdin = rd.content; stdinKind = 'file';
      } else {
        e = shell.fs.write(target, shell.cwd, cred, '', r.op === '>>');
        if (e) { io.err('bash: ' + target + ': ' + ERR[e] + '\n'); return 1; }
        p.sink = sinkFor(target.charAt(0) === '/' ? target : joinPath(shell.cwd, target));
      }
    }
    if (!argv.length) { return 0; }
    return runSimple(shell, argv, { stdin: stdin, stdinKind: stdinKind, tty: p.last && !p.sink && shell.tty !== false, out: p.emit, io: io });
  }

  function runSimple(shell, argv, c) {
    var name = argv[0], args = argv.slice(1), cmd, i, r, st;
    var ctx = {
      shell: shell, fs: shell.fs, cred: shell.cred(), name: name,
      stdin: c.stdin, stdinKind: c.stdinKind, tty: c.tty, columns: shell.columns,
      out: function (s) { c.out(s); },
      err: function (s) { c.io.err(s); },
      note: function (s) { c.io.note(s); },
      clear: function () { c.io.clear(); },
      lookup: function (p) { return shell.fs.lookup(p, shell.cwd, ctx.cred); }
    };
    shell.lastCommands.push(argv);
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(name)) {
      ctx.note('Setting shell variables (NAME=value) is not supported here yet.');
      return 1;
    }
    if (name.indexOf('/') >= 0) {
      r = ctx.lookup(name);
      if (!r.node) { ctx.err('bash: ' + name + ': ' + ERR[r.err] + '\n'); return r.err === 'EACCES' ? 126 : 127; }
      if (r.node.type === 'dir') { ctx.err('bash: ' + name + ': Is a directory\n'); return 126; }
      if (!shell.fs.can(r.node, ctx.cred, 'x')) { ctx.err('bash: ' + name + ': Permission denied\n'); return 126; }
      ctx.note('Running script files is not supported here yet.');
      return 126;
    }
    cmd = bash.commands[name];
    if (!cmd) {
      if (REAL_BUT_MISSING.indexOf(name) >= 0) {
        ctx.note("'" + name + "' is a real Linux command, but it is not part of this practice terminal. Type help to see what is.");
      } else {
        ctx.err('bash: ' + name + ': command not found\n');
      }
      return 127;
    }
    if (!cmd.noHelpFlag) {
      for (i = 0; i < args.length && args[i] !== '--'; i++) {
        if (args[i] === '--help') {
          if (cmd.builtin) { ctx.out(builtinHelp(cmd)); return 2; }
          ctx.out(helpText(cmd)); return 0;
        }
      }
    }
    st = cmd.run(args, ctx);
    return st || 0;
  }

  /* ------------------------------------------------------------------ bash: option parsing and help */

  /* spec: {short: {a: 'all', n: {key: 'lines', arg: true}}, long: {all: 'all', lines: {key: 'lines', arg: true}}}
     Returns {opts, rest} or null after printing a plain "not supported" message. */
  function parseOpts(args, spec, ctx, failStatus) {
    var opts = {}, rest = [], i, a, j, ch, d, eq, lname, val;
    function unsupported(flag) {
      ctx.err(ctx.name + ": option '" + flag + "' is not supported in this practice terminal\n" +
        "Try '" + ctx.name + " --help' to see the options you can use here.\n");
      ctx.failStatus = failStatus || 1;
      return null;
    }
    for (i = 0; i < args.length; i++) {
      a = args[i];
      if (a === '--') { rest = rest.concat(args.slice(i + 1)); break; }
      if (a.length > 2 && a.substring(0, 2) === '--') {
        eq = a.indexOf('=');
        lname = eq < 0 ? a.substring(2) : a.substring(2, eq);
        d = spec.long && has(spec.long, lname) ? spec.long[lname] : null;
        if (!d) { return unsupported('--' + lname); }
        if (typeof d === 'string') { opts[d] = true; }
        else if (d.ignore) { /* accepted, makes no difference here */ }
        else if (d.arg) {
          if (eq >= 0) { val = a.substring(eq + 1); }
          else if (i + 1 < args.length) { val = args[++i]; }
          else { ctx.err(ctx.name + ": option '--" + lname + "' requires an argument\nTry '" + ctx.name + " --help' for more information.\n"); ctx.failStatus = failStatus || 1; return null; }
          opts[d.key] = val;
        }
        continue;
      }
      if (a.length > 1 && a.charAt(0) === '-') {
        for (j = 1; j < a.length; j++) {
          ch = a.charAt(j);
          d = spec.short && has(spec.short, ch) ? spec.short[ch] : null;
          if (!d) { return unsupported('-' + ch); }
          if (typeof d === 'string') { opts[d] = true; continue; }
          if (j + 1 < a.length) { val = a.substring(j + 1); }
          else if (i + 1 < args.length) { val = args[++i]; }
          else { ctx.err(ctx.name + ": option requires an argument -- '" + ch + "'\nTry '" + ctx.name + " --help' for more information.\n"); ctx.failStatus = failStatus || 1; return null; }
          opts[d.key] = val;
          break;
        }
        continue;
      }
      rest.push(a);
    }
    return { opts: opts, rest: rest };
  }

  function tryHelp(ctx) { return "Try '" + ctx.name + " --help' for more information.\n"; }

  function optionLines(cmd, indent, gap) {
    var out = '', i, w = 0, o = (cmd.options || []).concat([['    --help', 'display this help and exit']]);
    for (i = 0; i < o.length; i++) { w = Math.max(w, o[i][0].length); }
    for (i = 0; i < o.length; i++) { out += indent + padR(o[i][0], w + gap) + o[i][1] + '\n'; }
    return out;
  }

  function helpText(cmd) {
    var s = 'Usage: ' + cmd.name + (cmd.usage ? ' ' + cmd.usage : '') + '\n' + cmd.desc + '\n';
    s += '\nOptions you can use in this practice terminal:\n' + optionLines(cmd, '  ', 2);
    s += '\nThis is a shortened help page. On a real system, ' + cmd.name + ' --help lists every option.\n';
    return s;
  }

  function builtinHelp(cmd) {
    return cmd.name + ': ' + cmd.synopsis + '\n    ' + cmd.desc.split('\n').join('\n    ') + '\n\n' +
      '    (Shortened for the practice terminal. ' + cmd.name + ' is built into bash, so its help comes from: help ' + cmd.name + ')\n';
  }

  function manPage(cmd) {
    var title = cmd.name.toUpperCase() + '(1)', mid = 'User Commands', width = 70, s, i, o = cmd.options || [];
    var gap = Math.max(2, width - title.length * 2 - mid.length), left = Math.floor(gap / 2);
    s = title + rep(' ', left) + mid + rep(' ', gap - left) + title + '\n\n';
    s += 'NAME\n       ' + cmd.name + ' - ' + cmd.what + '\n\n';
    s += 'SYNOPSIS\n       ' + cmd.name + (cmd.usage ? ' ' + cmd.usage : '') + '\n\n';
    s += 'DESCRIPTION\n       ' + cmd.desc.split('\n').join('\n       ') + '\n';
    for (i = 0; i < o.length; i++) { s += '\n       ' + o[i][0].replace(/^\s+/, '') + '\n              ' + o[i][1] + '\n'; }
    s += '\n       --help display this help and exit\n';
    s += '\nPRACTICE TERMINAL NOTE\n       This is a shortened manual page listing what works here. On a real\n' +
      '       system, man opens the full page in a pager: scroll with the arrow\n' +
      '       keys or Space, search with /word, and press q to quit.\n';
    return s;
  }

  function needInput(ctx) {
    ctx.note('With no file name, ' + ctx.name + ' reads from the keyboard until you press Ctrl+D. That is not supported here: give it a file name, or pipe something into it.');
    return 1;
  }

  /* Read each operand (or standard input) for the text filters. onErr gets (name, code). */
  function readInputs(ctx, files, onErr) {
    var list = [], i, r;
    if (!files.length) {
      if (ctx.stdin === null) { return null; }
      return [{ name: '-', label: '(standard input)', content: ctx.stdin, stdin: true }];
    }
    for (i = 0; i < files.length; i++) {
      if (files[i] === '-') {
        if (ctx.stdin === null) { return null; }
        list.push({ name: '-', label: '(standard input)', content: ctx.stdin, stdin: true });
        continue;
      }
      r = ctx.fs.read(files[i], ctx.shell.cwd, ctx.cred);
      if (r.err) { onErr(files[i], r.err); list.push({ name: files[i], failed: r.err }); }
      else { list.push({ name: files[i], content: r.content, node: r.node }); }
    }
    return list;
  }

  function cmd(name, def) { return T.defineCommand('bash', name, def); }

  /* ------------------------------------------------------------------ bash: built-in commands */

  cmd('pwd', {
    builtin: true, synopsis: 'pwd [-LP]', what: 'print name of current/working directory',
    desc: 'Print the name of the current working directory.',
    usage: '[OPTION]...', options: [],
    run: function (args, ctx) { ctx.out(ctx.shell.cwd + '\n'); return 0; }
  });

  cmd('cd', {
    builtin: true, synopsis: 'cd [-L|[-P [-e]] [-@]] [dir]',
    desc: 'Change the shell working directory.\n\nChange the current directory to DIR. With no DIR, go to your home\ndirectory. "cd -" goes back to the directory you were in before.',
    run: function (args, ctx) {
      var sh = ctx.shell, target, r, printIt = false, parts, out = [], i;
      if (args.length && args[0] === '--') { args = args.slice(1); }
      if (args.length > 1) { ctx.err('bash: cd: too many arguments\n'); return 1; }
      if (!args.length) { target = sh.home; }
      else if (args[0] === '-') {
        if (!sh.oldpwd) { ctx.err('bash: cd: OLDPWD not set\n'); return 1; }
        target = sh.oldpwd; printIt = true;
      } else { target = args[0]; }
      if (target === '') { return 0; }
      r = ctx.lookup(target);
      if (!r.node) { ctx.err('bash: cd: ' + target + ': ' + ERR[r.err] + '\n'); return 1; }
      if (r.node.type !== 'dir') { ctx.err('bash: cd: ' + target + ': Not a directory\n'); return 1; }
      if (!ctx.fs.can(r.node, ctx.cred, 'x')) { ctx.err('bash: cd: ' + target + ': Permission denied\n'); return 1; }
      parts = target.charAt(0) === '/' ? ctx.fs.parts(target) : ctx.fs.parts(sh.cwd).concat(ctx.fs.parts(target));
      for (i = 0; i < parts.length; i++) {
        if (parts[i] === '.') { continue; }
        if (parts[i] === '..') { out.pop(); continue; }
        out.push(parts[i]);
      }
      sh.oldpwd = sh.cwd;
      sh.cwd = '/' + out.join('/');
      if (printIt) { ctx.out(sh.cwd + '\n'); }
      return 0;
    }
  });

  cmd('echo', {
    builtin: true, noHelpFlag: true, synopsis: 'echo [-neE] [arg ...]', what: 'display a line of text',
    desc: 'Write arguments to the standard output.\n\nDisplay the ARGs, separated by a single space and followed by a\nnewline. -n leaves the newline off. -e turns on backslash escapes\nsuch as \\n (new line) and \\t (tab).',
    usage: '[SHORT-OPTION]... [STRING]...',
    options: [['-n', 'do not output the trailing newline'], ['-e', 'enable interpretation of backslash escapes']],
    run: function (args, ctx) {
      var nl = true, esc = false, i = 0, s, stop = false;
      while (i < args.length && /^-[neE]+$/.test(args[i])) {
        if (args[i].indexOf('n') >= 0) { nl = false; }
        if (args[i].indexOf('e') >= 0) { esc = true; }
        if (args[i].indexOf('E') >= 0 && args[i].lastIndexOf('E') > args[i].lastIndexOf('e')) { esc = false; }
        i++;
      }
      s = args.slice(i).join(' ');
      if (esc) {
        s = s.replace(/\\(c[\s\S]*|[\\abefnrtv])/g, function (m, k) {
          if (k.charAt(0) === 'c') { stop = true; return ''; }
          return { '\\': '\\', a: '\x07', b: '\b', e: ESC, f: '\f', n: '\n', r: '\r', t: '\t', v: '\x0B' }[k];
        });
      }
      ctx.out(s + (nl && !stop ? '\n' : ''));
      return 0;
    }
  });

  cmd('history', {
    builtin: true, synopsis: 'history [-c] [-d offset] [n] or history -anrw [filename] or history -ps arg [arg...]',
    desc: 'Display or manipulate the history list.\n\nDisplay the history list with line numbers. An argument of N lists\nonly the last N entries. -c clears the history list.',
    run: function (args, ctx) {
      var h = ctx.shell.history, start = 0, i, n;
      if (args.length && args[0] === '-c') { h.length = 0; return 0; }
      if (args.length && /^-/.test(args[0]) && !/^-?[0-9]+$/.test(args[0])) {
        ctx.note('Only history, history N and history -c are supported here.'); return 2;
      }
      if (args.length > 1) { ctx.err('bash: history: too many arguments\n'); return 1; }
      if (args.length) {
        if (!/^[0-9]+$/.test(args[0])) { ctx.err('bash: history: ' + args[0] + ': numeric argument required\n'); return 1; }
        n = parseInt(args[0], 10);
        start = Math.max(0, h.length - n);
      }
      for (i = start; i < h.length; i++) { ctx.out(padL(i + 1, 5) + '  ' + h[i] + '\n'); }
      return 0;
    }
  });

  cmd('help', {
    builtin: true, synopsis: 'help [-dms] [pattern ...]',
    desc: 'Display information about builtin commands.\n\nWith a name, such as help cd, show help for that shell builtin.',
    run: function (args, ctx) {
      var names, i, c, ext = [], bi = [];
      if (args.length) {
        c = bash.commands[args[0]] || null;
        if (!c || !c.builtin) {
          ctx.err('bash: help: no help topics match ' + BQ + args[0] + "'.  Try " + BQ + "help help' or " + BQ + 'man -k ' + args[0] + "' or " + BQ + 'info ' + args[0] + "'.\n");
          return 1;
        }
        ctx.out(builtinHelp(c)); return 0;
      }
      names = Object.keys(bash.commands).sort(cmpC);
      for (i = 0; i < names.length; i++) { if (bash.commands[names[i]].builtin) { bi.push(names[i]); } else { ext.push(names[i]); } }
      ctx.note('On real bash, help lists the shell builtins. Here it lists everything this practice terminal can run.');
      ctx.out('Shell builtins (get help with: help NAME)\n  ' + bi.join('  ') + '\n\n' +
        'Programs (get help with: NAME --help   or   man NAME)\n  ' + ext.join('  ') + '\n\n' +
        'Also: | pipes, > and >> output to a file, < input from a file, ; && ||,\n' +
        'wildcards * ? [abc], quotes, $HOME and ~, Tab completion and Up/Down history.\n');
      return 0;
    }
  });

  function exitNote(args, ctx) { ctx.note('exit would close a real terminal window or log you out. This practice terminal stays open.'); return 0; }
  cmd('exit', { builtin: true, synopsis: 'exit [n]', desc: 'Exit the shell.', run: exitNote });
  cmd('logout', { builtin: true, synopsis: 'logout [n]', desc: 'Exit a login shell.', run: exitNote });

  /* ------------------------------------------------------------------ bash: programs */

  function lsQuote(name, tty) {
    if (!tty) { return name; }
    if (!/[ !"$&'()*;<>?\[\\\]^\x60{|}]|^[~#]/.test(name)) { return name; }
    if (name.indexOf("'") < 0) { return "'" + name + "'"; }
    if (!/["$\\\x60]/.test(name)) { return '"' + name + '"'; }
    return "'" + name.replace(/'/g, "'\\''") + "'";
  }

  function permString(node) {
    var m = node.mode, s = node.type === 'dir' ? 'd' : '-', bits = 'rwxrwxrwx', i;
    for (i = 0; i < 9; i++) { s += (m & (256 >> i)) ? bits.charAt(i) : '-'; }
    if (m & oct('1000')) { s = s.substring(0, 9) + ((m & 1) ? 't' : 'T'); }
    return s;
  }
  T.permString = permString;

  function humanSize(n) {
    var units = ['', 'K', 'M', 'G', 'T'], u = 0, v = n, t;
    if (n < 1024) { return String(n); }
    while (v >= 1024 && u < units.length - 1) { v = v / 1024; u++; }
    if (v < 10) {
      t = Math.ceil(v * 10 - 1e-9) / 10;
      if (t < 10) { return t.toFixed(1) + units[u]; }
      v = t;
    }
    v = Math.ceil(v - 1e-9);
    if (v >= 1024 && u < units.length - 1) { return '1.0' + units[u + 1]; }
    return v + units[u];
  }

  function lsDate(d, now) {
    var six = 15778476 * 1000, recent = d.getTime() > now.getTime() - six && d.getTime() <= now.getTime();
    var day = d.getUTCDate();
    return MONTHS[d.getUTCMonth()] + ' ' + (day < 10 ? ' ' + day : day) + ' ' +
      (recent ? two(d.getUTCHours()) + ':' + two(d.getUTCMinutes()) : ' ' + d.getUTCFullYear());
  }

  function lsColour(node, text, tty) {
    if (!tty) { return text; }
    if (node.type === 'dir') {
      if ((node.mode & oct('1002')) === oct('1002')) { return sgr('30;42', text); }
      return sgr('01;34', text);
    }
    if (node.mode & oct('111')) { return sgr('01;32', text); }
    return text;
  }

  cmd('ls', {
    what: 'list directory contents', usage: '[OPTION]... [FILE]...',
    desc: 'List information about the FILEs (the current directory by default).\nEntries are sorted alphabetically unless -t, -S or -r is given.',
    options: [
      ['-a, --all', 'do not ignore entries starting with .'],
      ['-A, --almost-all', 'like -a, but do not list . and ..'],
      ['-d, --directory', 'list directories themselves, not their contents'],
      ['-h, --human-readable', 'with -l, print sizes like 1K 234M 2G'],
      ['-l', 'use a long listing format'],
      ['-r, --reverse', 'reverse order while sorting'],
      ['-R, --recursive', 'list subdirectories recursively'],
      ['-S', 'sort by file size, largest first'],
      ['-t', 'sort by time, newest first'],
      ['-1', 'list one file per line']
    ],
    run: function (args, ctx) {
      var p = parseOpts(args, {
        short: { a: 'a', A: 'A', l: 'l', h: 'h', d: 'd', r: 'r', R: 'R', S: 'S', t: 't', '1': 'one' },
        long: { all: 'a', 'almost-all': 'A', 'human-readable': 'h', directory: 'd', reverse: 'r', recursive: 'R', color: { ignore: true } }
      }, ctx, 2);
      var o, targets, files = [], dirs = [], status = 0, i, r, fs = ctx.fs, first = true, now = fs.clock();
      if (!p) { return ctx.failStatus; }
      o = p.opts; targets = p.rest.length ? p.rest : ['.'];

      function order(list) {
        list.sort(function (x, y) {
          var c = 0;
          if (o.t) { c = y.node.mtime.getTime() - x.node.mtime.getTime(); }
          else if (o.S) { c = fs.size(y.node) - fs.size(x.node); }
          if (c === 0) { c = cmpC(x.name, y.name); }
          return o.r ? -c : c;
        });
        return list;
      }

      function show(list, withTotal) {
        var names = [], anyQuoted = false, k, q, rows = [], w = [0, 0, 0, 0], total = 0, line, cols, widths, nrows, best, c, len, x, y, idx, lens = [];
        for (k = 0; k < list.length; k++) {
          q = lsQuote(list[k].name, ctx.tty);
          if (q !== list[k].name) { anyQuoted = true; }
          names.push(q);
        }
        if (anyQuoted) { for (k = 0; k < names.length; k++) { if (names[k] === list[k].name) { names[k] = ' ' + names[k]; } } }
        function painted(k2) {
          var lead = names[k2].charAt(0) === ' ' ? ' ' : '';
          return lead + lsColour(list[k2].node, names[k2].substring(lead.length), ctx.tty);
        }
        if (o.l) {
          for (k = 0; k < list.length; k++) {
            rows.push([String(fs.links(list[k].node)), list[k].node.owner, list[k].node.group,
              o.h ? humanSize(fs.size(list[k].node)) : String(fs.size(list[k].node))]);
            total += fs.blocks(list[k].node);
            for (c = 0; c < 4; c++) { w[c] = Math.max(w[c], rows[k][c].length); }
          }
          if (withTotal) { ctx.out('total ' + (o.h ? humanSize(total * 1024) : total) + '\n'); }
          for (k = 0; k < list.length; k++) {
            ctx.out(permString(list[k].node) + ' ' + padL(rows[k][0], w[0]) + ' ' + padR(rows[k][1], w[1]) + ' ' +
              padR(rows[k][2], w[2]) + ' ' + padL(rows[k][3], w[3]) + ' ' + lsDate(list[k].node.mtime, now) + ' ' + painted(k) + '\n');
          }
          return;
        }
        if (!ctx.tty || o.one) {
          for (k = 0; k < list.length; k++) { ctx.out(painted(k) + '\n'); }
          return;
        }
        if (!list.length) { return; }
        /* columns, filled downwards, the way GNU ls lays them out for a terminal */
        for (k = 0; k < names.length; k++) { lens.push(names[k].length); }
        best = null;
        for (cols = Math.min(names.length, Math.max(1, Math.floor(ctx.columns / 3))); cols >= 1; cols--) {
          nrows = Math.ceil(names.length / cols);
          widths = []; len = cols * 3;
          for (c = 0; c < cols; c++) { widths.push(3); }
          for (k = 0; k < names.length; k++) {
            c = Math.floor(k / nrows);
            x = lens[k] + (c === cols - 1 ? 0 : 2);
            if (x > widths[c]) { len += x - widths[c]; widths[c] = x; }
          }
          if (len < ctx.columns || cols === 1) { best = { rows: nrows, widths: widths }; break; }
        }
        for (y = 0; y < best.rows; y++) {
          line = '';
          for (x = 0; ; x++) {
            idx = x * best.rows + y;
            if (idx >= names.length) { break; }
            line += painted(idx);
            if (idx + best.rows < names.length) { line += rep(' ', best.widths[x] - lens[idx]); }
          }
          ctx.out(line + '\n');
        }
      }

      function listDir(label, node, header) {
        var entries = [], names, k, subs = [];
        if (!fs.can(node, ctx.cred, 'r')) {
          ctx.err("ls: cannot open directory '" + label + "': Permission denied\n"); status = 2; return;
        }
        if (!first) { ctx.out('\n'); }
        first = false;
        if (header) { ctx.out(lsQuote(label, ctx.tty) + ':\n'); }
        names = fs.names(node);
        if (o.a) { entries.push({ name: '.', node: node }); entries.push({ name: '..', node: node.parent }); }
        for (k = 0; k < names.length; k++) {
          if (names[k].charAt(0) === '.' && !o.a && !o.A) { continue; }
          entries.push({ name: names[k], node: node.children[names[k]] });
        }
        order(entries);
        show(entries, true);
        if (o.R) {
          for (k = 0; k < entries.length; k++) {
            if (entries[k].node.type === 'dir' && entries[k].name !== '.' && entries[k].name !== '..') { subs.push(entries[k]); }
          }
          for (k = 0; k < subs.length; k++) { listDir(joinPath(label, subs[k].name), subs[k].node, true); }
        }
      }

      for (i = 0; i < targets.length; i++) {
        r = ctx.lookup(targets[i]);
        if (!r.node) { ctx.err("ls: cannot access '" + targets[i] + "': " + ERR[r.err] + '\n'); status = 2; continue; }
        if (r.node.type === 'dir' && !o.d) { dirs.push({ name: targets[i], node: r.node }); }
        else { files.push({ name: targets[i], node: r.node }); }
      }
      order(files); order(dirs);
      if (files.length) { show(files, false); first = false; }
      for (i = 0; i < dirs.length; i++) {
        listDir(dirs[i].name, dirs[i].node, !!o.R || files.length > 0 || targets.length > 1);
      }
      return status;
    }
  });

  cmd('cat', {
    what: 'concatenate files and print on the standard output', usage: '[OPTION]... [FILE]...',
    desc: 'Concatenate FILE(s) to standard output.',
    options: [['-n, --number', 'number all output lines']],
    run: function (args, ctx) {
      var p = parseOpts(args, { short: { n: 'n' }, long: { number: 'n' } }, ctx, 1), status = 0, list, i, n = 0, text = '';
      if (!p) { return ctx.failStatus; }
      list = readInputs(ctx, p.rest, function (name, code) { ctx.err('cat: ' + name + ': ' + ERR[code] + '\n'); status = 1; });
      if (list === null) { return needInput(ctx); }
      for (i = 0; i < list.length; i++) {
        if (list[i].failed) { continue; }
        text += list[i].content;
      }
      if (p.opts.n) {
        text = text.replace(/[^\n]*\n|[^\n]+$/g, function (line) { n++; return padL(n, 6) + '\t' + line; });
      }
      ctx.out(text);
      return status;
    }
  });

  cmd('mkdir', {
    what: 'make directories', usage: '[OPTION]... DIRECTORY...',
    desc: 'Create the DIRECTORY(ies), if they do not already exist.',
    options: [['-p, --parents', 'no error if existing, make parent directories as needed']],
    run: function (args, ctx) {
      var p = parseOpts(args, { short: { p: 'p' }, long: { parents: 'p' } }, ctx, 1), status = 0, i, fs = ctx.fs;
      if (!p) { return ctx.failStatus; }
      if (!p.rest.length) { ctx.err('mkdir: missing operand\n' + tryHelp(ctx)); return 1; }
      function fail(path, code) { ctx.err('mkdir: cannot create directory ' + LQ + path + RQ + ': ' + ERR[code] + '\n'); status = 1; }
      function make(path) {
        var r = ctx.lookup(path);
        if (r.node) { if (p.opts.p && r.node.type === 'dir') { return true; } fail(path, 'EEXIST'); return false; }
        if (!r.parent) { fail(path, r.err); return false; }
        if (!fs.can(r.parent, ctx.cred, 'w')) { fail(path, 'EACCES'); return false; }
        fs.attach(r.parent, r.name, fs.node('dir', oct('777') & ~fs.umask, ctx.cred.user, ctx.cred.group));
        return true;
      }
      function makeAll(path) {
        var parts = fs.parts(path), cur = path.charAt(0) === '/' ? '/' : '', k;
        for (k = 0; k < parts.length; k++) {
          cur = cur === '' || cur === '/' ? cur + parts[k] : cur + '/' + parts[k];
          if (parts[k] === '.' || parts[k] === '..') { continue; }
          if (k < parts.length - 1 && ctx.lookup(cur).node && ctx.lookup(cur).node.type !== 'dir') { fail(cur, 'ENOTDIR'); return; }
          if (!make(cur)) { return; }
        }
      }
      for (i = 0; i < p.rest.length; i++) { if (p.opts.p) { makeAll(p.rest[i]); } else { make(p.rest[i]); } }
      return status;
    }
  });

  cmd('touch', {
    what: 'change file timestamps', usage: '[OPTION]... FILE...',
    desc: 'Update the access and modification times of each FILE to the current time.\nA FILE argument that does not exist is created empty.',
    options: [],
    run: function (args, ctx) {
      var p = parseOpts(args, {}, ctx, 1), status = 0, i, r, e;
      if (!p) { return ctx.failStatus; }
      if (!p.rest.length) { ctx.err('touch: missing file operand\n' + tryHelp(ctx)); return 1; }
      for (i = 0; i < p.rest.length; i++) {
        r = ctx.lookup(p.rest[i]);
        if (r.node) {
          if (r.node.owner !== ctx.cred.user && !ctx.fs.can(r.node, ctx.cred, 'w')) {
            ctx.err("touch: cannot touch '" + p.rest[i] + "': Permission denied\n"); status = 1; continue;
          }
          r.node.mtime = ctx.fs.clock(); continue;
        }
        e = r.parent ? ctx.fs.write(p.rest[i], ctx.shell.cwd, ctx.cred, '', false) : r.err;
        if (e === 'EISDIR') { ctx.err("touch: setting times of '" + p.rest[i] + "': No such file or directory\n"); status = 1; continue; }
        if (e) { ctx.err("touch: cannot touch '" + p.rest[i] + "': " + ERR[e] + '\n'); status = 1; }
      }
      return status;
    }
  });

  /* Shared by cp and mv: work out the destination for each source. */
  function planTargets(ctx, rest, verb) {
    var dest = rest[rest.length - 1], srcs = rest.slice(0, rest.length - 1), d = ctx.lookup(dest), destIsDir = !!d.node && d.node.type === 'dir';
    if (srcs.length > 1 && !destIsDir) {
      ctx.err(verb + ": target '" + dest + "': " + (d.node ? ERR.ENOTDIR : ERR[d.err]) + '\n');
      return null;
    }
    return { dest: dest, srcs: srcs, destIsDir: destIsDir };
  }

  cmd('cp', {
    what: 'copy files and directories', usage: '[OPTION]... SOURCE... DEST',
    desc: 'Copy SOURCE to DEST, or multiple SOURCE(s) into the directory DEST.',
    options: [['-r, -R, --recursive', 'copy directories recursively']],
    run: function (args, ctx) {
      var p = parseOpts(args, { short: { r: 'r', R: 'r' }, long: { recursive: 'r' } }, ctx, 1), plan, status = 0, i, fs = ctx.fs;
      if (!p) { return ctx.failStatus; }
      if (!p.rest.length) { ctx.err('cp: missing file operand\n' + tryHelp(ctx)); return 1; }
      if (p.rest.length === 1) { ctx.err("cp: missing destination file operand after '" + p.rest[0] + "'\n" + tryHelp(ctx)); return 1; }
      plan = planTargets(ctx, p.rest, 'cp');
      if (!plan) { return 1; }
      function copyOne(src) {
        var s = ctx.lookup(src), tpath = plan.destIsDir ? joinPath(plan.dest, baseName(src)) : plan.dest, t, k, names, copy;
        if (!s.node) { ctx.err("cp: cannot stat '" + src + "': " + ERR[s.err] + '\n'); return 1; }
        if (s.node.type === 'dir' && !p.opts.r) { ctx.err("cp: -r not specified; omitting directory '" + src + "'\n"); return 1; }
        t = ctx.lookup(tpath);
        if (t.node && t.node === s.node) { ctx.err("cp: '" + src + "' and '" + tpath + "' are the same file\n"); return 1; }
        if (!fs.can(s.node, ctx.cred, 'r')) {
          ctx.err("cp: cannot open '" + src + "' for reading: Permission denied\n"); return 1;
        }
        if (s.node.type === 'file') {
          if (t.node && t.node.type === 'dir') { ctx.err("cp: cannot overwrite directory '" + tpath + "' with non-directory\n"); return 1; }
          if (t.node) {
            if (!fs.can(t.node, ctx.cred, 'w')) { ctx.err("cp: cannot create regular file '" + tpath + "': Permission denied\n"); return 1; }
            t.node.content = s.node.content; t.node.mtime = fs.clock(); return 0;
          }
          if (!t.parent) { ctx.err("cp: cannot create regular file '" + tpath + "': " + ERR[t.err] + '\n'); return 1; }
          if (/\/$/.test(tpath)) { ctx.err("cp: cannot create regular file '" + tpath + "': Not a directory\n"); return 1; }
          if (!fs.can(t.parent, ctx.cred, 'w')) { ctx.err("cp: cannot create regular file '" + tpath + "': Permission denied\n"); return 1; }
          fs.attach(t.parent, t.name, fs.clone(s.node, ctx.cred));
          return 0;
        }
        if (t.node && t.node.type !== 'dir') { ctx.err("cp: cannot overwrite non-directory '" + tpath + "' with directory '" + src + "'\n"); return 1; }
        if ((t.node && fs.isInside(t.node, s.node)) || (!t.node && t.parent && fs.isInside(t.parent, s.node))) {
          ctx.err("cp: cannot copy a directory, '" + src + "', into itself, '" + tpath + "'\n"); return 1;
        }
        if (t.node) {
          if (!fs.can(t.node, ctx.cred, 'w')) { ctx.err("cp: cannot create directory '" + tpath + "': Permission denied\n"); return 1; }
          names = fs.names(s.node);
          for (k = 0; k < names.length; k++) {
            copy = fs.clone(s.node.children[names[k]], ctx.cred);
            if (t.node.children[names[k]] && t.node.children[names[k]].type === 'dir' && copy.type === 'dir') { mergeInto(t.node.children[names[k]], copy); }
            else { fs.attach(t.node, names[k], copy); }
          }
          return 0;
        }
        if (!t.parent) { ctx.err("cp: cannot create directory '" + tpath + "': " + ERR[t.err] + '\n'); return 1; }
        if (!fs.can(t.parent, ctx.cred, 'w')) { ctx.err("cp: cannot create directory '" + tpath + "': Permission denied\n"); return 1; }
        fs.attach(t.parent, t.name, fs.clone(s.node, ctx.cred));
        return 0;
      }
      function mergeInto(target, copy) {
        var k;
        for (k in copy.children) {
          if (target.children[k] && target.children[k].type === 'dir' && copy.children[k].type === 'dir') { mergeInto(target.children[k], copy.children[k]); }
          else { fs.attach(target, k, copy.children[k]); }
        }
      }
      for (i = 0; i < plan.srcs.length; i++) { if (copyOne(plan.srcs[i])) { status = 1; } }
      return status;
    }
  });

  cmd('mv', {
    what: 'move (rename) files', usage: '[OPTION]... SOURCE... DEST',
    desc: 'Rename SOURCE to DEST, or move SOURCE(s) into the directory DEST.',
    options: [],
    run: function (args, ctx) {
      var p = parseOpts(args, {}, ctx, 1), plan, status = 0, i, fs = ctx.fs;
      if (!p) { return ctx.failStatus; }
      if (!p.rest.length) { ctx.err('mv: missing file operand\n' + tryHelp(ctx)); return 1; }
      if (p.rest.length === 1) { ctx.err("mv: missing destination file operand after '" + p.rest[0] + "'\n" + tryHelp(ctx)); return 1; }
      plan = planTargets(ctx, p.rest, 'mv');
      if (!plan) { return 1; }
      function moveOne(src) {
        var s = ctx.lookup(src), tpath = plan.destIsDir ? joinPath(plan.dest, baseName(src)) : plan.dest, t;
        if (!s.node) { ctx.err("mv: cannot stat '" + src + "': " + ERR[s.err] + '\n'); return 1; }
        t = ctx.lookup(tpath);
        if (t.node && t.node === s.node) { ctx.err("mv: '" + src + "' and '" + tpath + "' are the same file\n"); return 1; }
        if (s.node.type === 'dir' && ((t.node && fs.isInside(t.node, s.node)) || (!t.node && t.parent && fs.isInside(t.parent, s.node)))) {
          ctx.err("mv: cannot move '" + src + "' to a subdirectory of itself, '" + tpath + "'\n"); return 1;
        }
        if (t.node) {
          if (s.node.type === 'dir' && t.node.type !== 'dir') { ctx.err("mv: cannot overwrite non-directory '" + tpath + "' with directory '" + src + "'\n"); return 1; }
          if (s.node.type !== 'dir' && t.node.type === 'dir') { ctx.err("mv: cannot overwrite directory '" + tpath + "' with non-directory\n"); return 1; }
          if (t.node.type === 'dir' && fs.names(t.node).length) { ctx.err("mv: cannot overwrite '" + tpath + "': Directory not empty\n"); return 1; }
        } else if (!t.parent) {
          ctx.err("mv: cannot move '" + src + "' to '" + tpath + "': " + ERR[t.err] + '\n'); return 1;
        } else if (/\/$/.test(tpath) && s.node.type !== 'dir') {
          ctx.err("mv: cannot move '" + src + "' to '" + tpath + "': Not a directory\n"); return 1;
        }
        if (s.node === fs.root || !fs.can(s.node.parent, ctx.cred, 'w') || !fs.can(t.node ? t.node.parent : t.parent, ctx.cred, 'w')) {
          ctx.err("mv: cannot move '" + src + "' to '" + tpath + "': Permission denied\n"); return 1;
        }
        if (t.node) { fs.detach(t.node); }
        fs.detach(s.node);
        fs.attach(t.node ? t.node.parent : t.parent, t.node ? t.node.name : t.name, s.node);
        return 0;
      }
      for (i = 0; i < plan.srcs.length; i++) { if (moveOne(plan.srcs[i])) { status = 1; } }
      return status;
    }
  });

  cmd('rm', {
    what: 'remove files or directories', usage: '[OPTION]... [FILE]...',
    desc: 'Remove (unlink) the FILE(s). There is no recycle bin: removed files are gone.',
    options: [['-f, --force', 'ignore nonexistent files and arguments, never prompt'], ['-r, -R, --recursive', 'remove directories and their contents recursively']],
    run: function (args, ctx) {
      var p = parseOpts(args, { short: { r: 'r', R: 'r', f: 'f' }, long: { recursive: 'r', force: 'f' } }, ctx, 1), status = 0, i, r, name, b, fs = ctx.fs;
      if (!p) { return ctx.failStatus; }
      if (!p.rest.length) { if (p.opts.f) { return 0; } ctx.err('rm: missing operand\n' + tryHelp(ctx)); return 1; }
      for (i = 0; i < p.rest.length; i++) {
        name = p.rest[i]; b = baseName(name);
        if (b === '.' || b === '..') { ctx.err("rm: refusing to remove '.' or '..' directory: skipping '" + name + "'\n"); status = 1; continue; }
        r = ctx.lookup(name);
        if (!r.node) {
          if (p.opts.f && (r.err === 'ENOENT' || r.err === 'ENOTDIR')) { continue; }
          ctx.err("rm: cannot remove '" + name + "': " + ERR[r.err] + '\n'); status = 1; continue;
        }
        if (r.node === fs.root) {
          if (p.opts.r) { ctx.err("rm: it is dangerous to operate recursively on '/'\nrm: use --no-preserve-root to override this failsafe\n"); }
          else { ctx.err("rm: cannot remove '/': Is a directory\n"); }
          status = 1; continue;
        }
        if (r.node.type === 'dir' && !p.opts.r) { ctx.err("rm: cannot remove '" + name + "': Is a directory\n"); status = 1; continue; }
        if (!fs.can(r.node.parent, ctx.cred, 'w')) { ctx.err("rm: cannot remove '" + name + "': Permission denied\n"); status = 1; continue; }
        if (!p.opts.f && r.node.type === 'file' && !fs.can(r.node, ctx.cred, 'w')) {
          ctx.note("Real rm would stop and ask: rm: remove write-protected regular file '" + name + "'? Answering questions is not supported here, so nothing was removed. Use rm -f to remove it without being asked.");
          status = 1; continue;
        }
        fs.detach(r.node);
      }
      return status;
    }
  });

  cmd('rmdir', {
    what: 'remove empty directories', usage: '[OPTION]... DIRECTORY...',
    desc: 'Remove the DIRECTORY(ies), if they are empty.',
    options: [],
    run: function (args, ctx) {
      var p = parseOpts(args, {}, ctx, 1), status = 0, i, r, code;
      if (!p) { return ctx.failStatus; }
      if (!p.rest.length) { ctx.err('rmdir: missing operand\n' + tryHelp(ctx)); return 1; }
      for (i = 0; i < p.rest.length; i++) {
        r = ctx.lookup(p.rest[i]); code = null;
        if (!r.node) { code = r.err; }
        else if (r.node.type !== 'dir') { code = 'ENOTDIR'; }
        else if (baseName(p.rest[i]) === '.') { code = 'EINVAL'; }
        else if (ctx.fs.names(r.node).length || baseName(p.rest[i]) === '..') { code = 'ENOTEMPTY'; }
        else if (r.node === ctx.fs.root || !ctx.fs.can(r.node.parent, ctx.cred, 'w')) { code = 'EACCES'; }
        if (code) { ctx.err("rmdir: failed to remove '" + p.rest[i] + "': " + ERR[code] + '\n'); status = 1; continue; }
        ctx.fs.detach(r.node);
      }
      return status;
    }
  });

  function headTail(which) {
    return function (args, ctx) {
      var a = [], i, count = 10, mode = 'plain', m, p, list, status = 0, shown = 0, lines, sel, multi;
      for (i = 0; i < args.length; i++) {      /* accept the old short form: head -5 */
        m = /^-([0-9]+)$/.exec(args[i]);
        if (m && args[i - 1] !== '-n' && args[i - 1] !== '--lines') { a.push('-n'); a.push(m[1]); } else { a.push(args[i]); }
      }
      p = parseOpts(a, { short: { n: { key: 'n', arg: true } }, long: { lines: { key: 'n', arg: true } } }, ctx, 1);
      if (!p) { return ctx.failStatus; }
      if (p.opts.n !== undefined) {
        m = /^([+-]?)([0-9]+)$/.exec(p.opts.n);
        if (!m) { ctx.err(which + ': invalid number of lines: ' + LQ + p.opts.n + RQ + '\n'); return 1; }
        count = parseInt(m[2], 10);
        if (which === 'head' && m[1] === '-') { mode = 'allbut'; }
        if (which === 'tail' && m[1] === '+') { mode = 'from'; }
      }
      list = readInputs(ctx, p.rest, function (name, code) {
        if (code === 'EISDIR') { return; }
        ctx.err(which + ": cannot open '" + name + "' for reading: " + ERR[code] + '\n'); status = 1;
      });
      if (list === null) { return needInput(ctx); }
      multi = list.length > 1;
      for (i = 0; i < list.length; i++) {
        if (list[i].failed && list[i].failed !== 'EISDIR') { continue; }
        if (multi) { ctx.out((shown ? '\n' : '') + '==> ' + (list[i].stdin ? 'standard input' : list[i].name) + ' <==\n'); }
        shown++;
        if (list[i].failed) { ctx.err(which + ": error reading '" + list[i].name + "': Is a directory\n"); status = 1; continue; }
        lines = list[i].content.match(/[^\n]*\n|[^\n]+$/g) || [];
        if (which === 'head') { sel = mode === 'allbut' ? lines.slice(0, Math.max(0, lines.length - count)) : lines.slice(0, count); }
        else { sel = mode === 'from' ? lines.slice(Math.max(0, count - 1)) : (count === 0 ? [] : lines.slice(-count)); }
        ctx.out(sel.join(''));
      }
      return status;
    };
  }

  cmd('head', {
    what: 'output the first part of files', usage: '[OPTION]... [FILE]...',
    desc: 'Print the first 10 lines of each FILE to standard output.\nWith more than one FILE, precede each with a header giving the file name.',
    options: [['-n, --lines=[-]NUM', 'print the first NUM lines instead of the first 10; with a leading -, print all but the last NUM lines']],
    run: headTail('head')
  });

  cmd('tail', {
    what: 'output the last part of files', usage: '[OPTION]... [FILE]...',
    desc: 'Print the last 10 lines of each FILE to standard output.\nWith more than one FILE, precede each with a header giving the file name.',
    options: [['-n, --lines=[+]NUM', 'output the last NUM lines instead of the last 10; or use -n +NUM to start at line NUM']],
    run: headTail('tail')
  });

  cmd('wc', {
    what: 'print newline, word, and byte counts for each file', usage: '[OPTION]... [FILE]...',
    desc: 'Print newline, word, and byte counts for each FILE, and a total line if\nmore than one FILE is specified. A word is a run of characters between spaces.',
    options: [['-c, --bytes', 'print the byte counts'], ['-m, --chars', 'print the character counts'], ['-l, --lines', 'print the newline counts'], ['-w, --words', 'print the word counts']],
    run: function (args, ctx) {
      var p = parseOpts(args, { short: { c: 'c', m: 'm', l: 'l', w: 'w' }, long: { bytes: 'c', chars: 'm', lines: 'l', words: 'w' } }, ctx, 1);
      var o, list, status = 0, i, width = 1, minW = 1, totalBytes = 0, tot = [0, 0, 0, 0], counts, nsel, firstFailed;
      if (!p) { return ctx.failStatus; }
      o = p.opts;
      if (!o.c && !o.m && !o.l && !o.w) { o.l = o.w = o.c = true; }
      nsel = (o.l ? 1 : 0) + (o.w ? 1 : 0) + (o.m ? 1 : 0) + (o.c ? 1 : 0);
      list = readInputs(ctx, p.rest, function () {});
      if (list === null) { return needInput(ctx); }
      firstFailed = list.length === 1 && nsel === 1;
      if (!firstFailed) {
        for (i = 0; i < list.length; i++) {
          if (list[i].failed && list[i].failed !== 'EISDIR') { continue; }
          if (list[i].failed === 'EISDIR' || (list[i].stdin && ctx.stdinKind !== 'file')) { minW = 7; }
          else { totalBytes += byteLen(list[i].content); }
        }
        for (; totalBytes >= 10; totalBytes = Math.floor(totalBytes / 10)) { width++; }
        if (width < minW) { width = minW; }
      }
      function row(c, label) {
        var cells = [];
        if (o.l) { cells.push(padL(c[0], width)); }
        if (o.w) { cells.push(padL(c[1], width)); }
        if (o.m) { cells.push(padL(c[2], width)); }
        if (o.c) { cells.push(padL(c[3], width)); }
        ctx.out(cells.join(' ') + (label ? ' ' + label : '') + '\n');
      }
      for (i = 0; i < list.length; i++) {
        if (list[i].failed === 'EISDIR') {
          ctx.err('wc: ' + list[i].name + ': Is a directory\n'); status = 1; row([0, 0, 0, 0], list[i].name); continue;
        }
        if (list[i].failed) { ctx.err('wc: ' + list[i].name + ': ' + ERR[list[i].failed] + '\n'); status = 1; continue; }
        counts = [(list[i].content.match(/\n/g) || []).length, (list[i].content.match(/\S+/g) || []).length,
          list[i].content.length, byteLen(list[i].content)];
        tot[0] += counts[0]; tot[1] += counts[1]; tot[2] += counts[2]; tot[3] += counts[3];
        row(counts, list[i].stdin && !p.rest.length ? '' : list[i].name);
      }
      if (list.length > 1) { row(tot, 'total'); }
      return status;
    }
  });

  var POSIX_CLASS = { alpha: 'A-Za-z', digit: '0-9', alnum: 'A-Za-z0-9', upper: 'A-Z', lower: 'a-z', space: ' \\t\\n\\r\\f\\v', blank: ' \\t', xdigit: '0-9A-Fa-f', punct: '!-\\/:-@\\[-\x60{-~' };

  /* Turn a grep pattern into a JavaScript one. kind: 'B' basic (default), 'E' extended (-E), 'F' fixed (-F). */
  function grepPattern(pat, kind) {
    var out = '', i = 0, n = pat.length, c, d, j, body, neg, k, atStart = true, depth = 0;
    function lit(ch) { return ch.replace(/[\\^$.*+?()[\]{}|\/]/g, '\\$&'); }
    if (kind === 'F') { return lit(pat); }
    while (i < n) {
      c = pat.charAt(i);
      if (c === '[') {
        j = i + 1; body = ''; neg = false;
        if (pat.charAt(j) === '^') { neg = true; j++; }
        if (pat.charAt(j) === ']') { body += '\\]'; j++; }
        while (j < n && pat.charAt(j) !== ']') {
          if (pat.substring(j, j + 2) === '[:') {
            k = pat.indexOf(':]', j + 2);
            if (k < 0) { throw new Error('GREP:Unmatched [, [^, [:, [., or [='); }
            if (!has(POSIX_CLASS, pat.substring(j + 2, k))) { throw new Error('GREP:Invalid character class name'); }
            body += POSIX_CLASS[pat.substring(j + 2, k)]; j = k + 2; continue;
          }
          d = pat.charAt(j);
          body += (d === '\\' || d === '[' || d === '^') ? '\\' + d : d;
          j++;
        }
        if (j >= n) { throw new Error(pat === '[' ? 'GREP:Invalid regular expression' : 'GREP:Unmatched [, [^, [:, [., or [='); }
        out += '[' + (neg ? '^' : '') + body + ']'; i = j + 1; atStart = false; continue;
      }
      if (c === '\\') {
        d = pat.charAt(i + 1);
        if (d === '') { throw new Error('GREP:Trailing backslash'); }
        if ('(){}|+?'.indexOf(d) >= 0) { out += kind === 'B' ? d : '\\' + d; atStart = kind === 'B' && (d === '(' || d === '|'); }
        else if ('wWsSbB'.indexOf(d) >= 0) { out += '\\' + d; atStart = false; }
        else if (d === '<' || d === '>') { out += '\\b'; atStart = false; }
        else if (/[1-9]/.test(d)) { out += '\\' + d; atStart = false; }
        else { out += lit(d); atStart = false; }
        i += 2; continue;
      }
      if (c === '*' && atStart) { out += '\\*'; i++; atStart = false; continue; }
      if (kind === 'B' && '(){}|+?'.indexOf(c) >= 0) { out += '\\' + c; i++; atStart = false; continue; }
      if (kind === 'E' && (c === '(' || c === '|')) { if (c === '(') { depth++; } out += c; i++; atStart = true; continue; }
      if (kind === 'E' && c === ')') { if (depth > 0) { depth--; out += ')'; } else { out += '\\)'; } i++; atStart = false; continue; }
      if ('.^$*'.indexOf(c) >= 0 || (kind === 'E' && '){}+?'.indexOf(c) >= 0)) { out += c; i++; atStart = c === '^'; continue; }
      out += lit(c); i++; atStart = false;
    }
    return out;
  }

  cmd('grep', {
    what: 'print lines that match patterns', usage: '[OPTION]... PATTERNS [FILE]...',
    desc: 'Search for PATTERNS in each FILE and print each line that matches.\nPut the pattern in single quotes if it contains spaces or symbols.\nExample: grep -i \'hello world\' menu.h main.c',
    options: [
      ['-c, --count', 'print only a count of selected lines per FILE'],
      ['-E, --extended-regexp', 'PATTERNS are extended regular expressions'],
      ['-F, --fixed-strings', 'PATTERNS are plain strings, not regular expressions'],
      ['-i, --ignore-case', 'ignore case distinctions in patterns and data'],
      ['-l, --files-with-matches', 'print only names of FILEs with selected lines'],
      ['-n, --line-number', 'print line number with output lines'],
      ['-r, --recursive', 'search every file under each directory'],
      ['-v, --invert-match', 'select non-matching lines'],
      ['-w, --word-regexp', 'match only whole words']
    ],
    run: function (args, ctx) {
      var p = parseOpts(args, {
        short: { c: 'c', E: 'E', F: 'F', i: 'i', l: 'l', n: 'n', r: 'r', R: 'r', v: 'v', w: 'w' },
        long: { count: 'c', 'extended-regexp': 'E', 'fixed-strings': 'F', 'ignore-case': 'i', 'files-with-matches': 'l', 'line-number': 'n', recursive: 'r', 'invert-match': 'v', 'word-regexp': 'w', color: { ignore: true }, colour: { ignore: true } }
      }, ctx, 2);
      var o, pat, files, re, src, anyMatch = false, anyErr = false, fs = ctx.fs, i, targets = [], multi;
      if (!p) { return ctx.failStatus; }
      o = p.opts;
      if (!p.rest.length) { ctx.err('Usage: grep [OPTION]... PATTERNS [FILE]...\n' + tryHelp(ctx)); return 2; }
      pat = p.rest[0]; files = p.rest.slice(1);
      if (pat.indexOf('\n') >= 0) { ctx.note('Patterns containing a new line are not supported here.'); return 2; }
      try {
        src = grepPattern(pat, o.F ? 'F' : (o.E ? 'E' : 'B'));
        if (o.w) { src = '(?<![A-Za-z0-9_])(?:' + src + ')(?![A-Za-z0-9_])'; }
        re = new RegExp(src, o.i ? 'gi' : 'g');
      } catch (e) {
        ctx.err('grep: ' + (/^GREP:/.test(e.message) ? e.message.substring(5) :
          (/unmatched '?\)/i.test(e.message) ? 'Unmatched ) or \\)' :
            (/group|parenthes/i.test(e.message) ? 'Unmatched ( or \\(' : 'Invalid regular expression'))) + '\n');
        return 2;
      }

      function searchText(text, label, withName) {
        var lines = splitLines(text), k, hit, count = 0, line, prefix, shown;
        for (k = 0; k < lines.length; k++) {
          line = lines[k];
          re.lastIndex = 0;
          hit = re.test(line);
          if (hit === !!o.v) { continue; }
          count++; anyMatch = true;
          if (o.c || o.l) { if (o.l) { break; } continue; }
          prefix = '';
          if (withName) { prefix += ctx.tty ? sgr('35', label) + sgr('36', ':') : label + ':'; }
          if (o.n) { prefix += ctx.tty ? sgr('32', String(k + 1)) + sgr('36', ':') : (k + 1) + ':'; }
          shown = line;
          if (ctx.tty && !o.v) {
            re.lastIndex = 0;
            shown = line.replace(re, function (m) { return m === '' ? '' : sgr('01;31', m); });
          }
          ctx.out(prefix + shown + '\n');
        }
        if (o.l) { if (count) { ctx.out((ctx.tty ? sgr('35', label) : label) + '\n'); } }
        else if (o.c) { ctx.out((withName ? (ctx.tty ? sgr('35', label) + sgr('36', ':') : label + ':') : '') + count + '\n'); }
      }

      function walk(node, label) {
        var names, k;
        if (node.type === 'file') {
          if (!fs.can(node, ctx.cred, 'r')) { ctx.err('grep: ' + label + ': Permission denied\n'); anyErr = true; return; }
          searchText(node.content, label, true); return;
        }
        if (!fs.can(node, ctx.cred, 'r') || !fs.can(node, ctx.cred, 'x')) { ctx.err('grep: ' + label + ': Permission denied\n'); anyErr = true; return; }
        names = fs.names(node);
        for (k = 0; k < names.length; k++) { walk(node.children[names[k]], label === null ? names[k] : joinPath(label, names[k])); }
      }

      if (!files.length) {
        if (o.r) { walk(ctx.lookup('.').node, null); return anyErr ? 2 : (anyMatch ? 0 : 1); }
        if (ctx.stdin === null) { return needInput(ctx); }
        searchText(ctx.stdin, '(standard input)', false);
        return anyMatch ? 0 : 1;
      }
      multi = files.length > 1;
      for (i = 0; i < files.length; i++) {
        if (files[i] === '-') {
          if (ctx.stdin === null) { return needInput(ctx); }
          searchText(ctx.stdin, '(standard input)', multi); continue;
        }
        targets = ctx.lookup(files[i]);
        if (!targets.node) { ctx.err('grep: ' + files[i] + ': ' + ERR[targets.err] + '\n'); anyErr = true; continue; }
        if (targets.node.type === 'dir') {
          if (!o.r) { ctx.err('grep: ' + files[i] + ': Is a directory\n'); anyErr = true; continue; }
          walk(targets.node, files[i].length > 1 ? files[i].replace(/\/+$/, '') : files[i]); continue;
        }
        if (!fs.can(targets.node, ctx.cred, 'r')) { ctx.err('grep: ' + files[i] + ': Permission denied\n'); anyErr = true; continue; }
        searchText(targets.node.content, files[i], multi);
      }
      return anyErr ? 2 : (anyMatch ? 0 : 1);
    }
  });

  function gatherLines(ctx, files, tool, missingMsg) {
    var status = { code: 0 }, list, lines = [], i;
    list = readInputs(ctx, files, function (name, code) { ctx.err(missingMsg(name, code)); status.code = 2; });
    if (list === null) { return null; }
    for (i = 0; i < list.length; i++) { if (!list[i].failed) { lines = lines.concat(splitLines(list[i].content)); } }
    return { lines: lines, status: status.code };
  }

  cmd('sort', {
    what: 'sort lines of text files', usage: '[OPTION]... [FILE]...',
    desc: 'Write sorted concatenation of all FILE(s) to standard output.\nIn this terminal\'s locale (C.UTF-8), capital letters sort before lower case.',
    options: [
      ['-f, --ignore-case', 'fold lower case to upper case characters'],
      ['-n, --numeric-sort', 'compare according to string numerical value'],
      ['-r, --reverse', 'reverse the result of comparisons'],
      ['-u, --unique', 'output only the first of lines that compare equal']
    ],
    run: function (args, ctx) {
      var p = parseOpts(args, { short: { f: 'f', n: 'n', r: 'r', u: 'u' }, long: { 'ignore-case': 'f', 'numeric-sort': 'n', reverse: 'r', unique: 'u' } }, ctx, 2);
      var g, o, items, i, out = [];
      if (!p) { return ctx.failStatus; }
      o = p.opts;
      g = gatherLines(ctx, p.rest, 'sort', function (name, code) {
        return code === 'EISDIR' ? 'sort: read failed: ' + name + ': Is a directory\n' : 'sort: cannot read: ' + name + ': ' + ERR[code] + '\n';
      });
      if (g === null) { return needInput(ctx); }
      if (g.status) { return g.status; }
      function num(s) { var m = /^[ \t]*(-?[0-9]*\.?[0-9]*)/.exec(s), v = parseFloat(m[1]); return isNaN(v) ? 0 : v; }
      function key(a, b) {
        var c = 0;
        if (o.n) { c = num(a) - num(b); c = c < 0 ? -1 : (c > 0 ? 1 : 0); }
        else if (o.f) { c = cmpC(a.toUpperCase(), b.toUpperCase()); }
        else { c = cmpC(a, b); }
        return c;
      }
      items = g.lines.map(function (s, idx) { return { s: s, i: idx }; });
      items.sort(function (a, b) {
        var c = key(a.s, b.s);
        if (c === 0 && !o.u && (o.n || o.f)) { c = cmpC(a.s, b.s); }
        if (o.r) { c = -c; }
        return c !== 0 ? c : a.i - b.i;
      });
      for (i = 0; i < items.length; i++) {
        if (o.u && out.length && key(out[out.length - 1], items[i].s) === 0) { continue; }
        out.push(items[i].s);
      }
      ctx.out(out.length ? out.join('\n') + '\n' : '');
      return 0;
    }
  });

  cmd('uniq', {
    what: 'report or omit repeated lines', usage: '[OPTION]... [INPUT]',
    desc: 'Filter adjacent matching lines from INPUT, writing to standard output.\nOnly lines next to each other are compared, so sort the input first.',
    options: [
      ['-c, --count', 'prefix lines by the number of occurrences'],
      ['-d, --repeated', 'only print duplicate lines, one for each group'],
      ['-i, --ignore-case', 'ignore differences in case when comparing'],
      ['-u, --unique', 'only print unique lines']
    ],
    run: function (args, ctx) {
      var p = parseOpts(args, { short: { c: 'c', d: 'd', i: 'i', u: 'u' }, long: { count: 'c', repeated: 'd', 'ignore-case': 'i', unique: 'u' } }, ctx, 1);
      var g, o, groups = [], i, s;
      if (!p) { return ctx.failStatus; }
      o = p.opts;
      if (p.rest.length > 1) { ctx.note('Writing uniq output to a second file name is not supported here. Use > instead.'); return 1; }
      g = gatherLines(ctx, p.rest, 'uniq', function (name, code) {
        return code === 'EISDIR' ? 'uniq: error reading ' + "'" + name + "'" + ': Is a directory\n' : 'uniq: ' + name + ': ' + ERR[code] + '\n';
      });
      if (g === null) { return needInput(ctx); }
      if (g.status) { return 1; }
      for (i = 0; i < g.lines.length; i++) {
        s = g.lines[i];
        if (groups.length && (o.i ? groups[groups.length - 1].s.toLowerCase() === s.toLowerCase() : groups[groups.length - 1].s === s)) { groups[groups.length - 1].n++; }
        else { groups.push({ s: s, n: 1 }); }
      }
      for (i = 0; i < groups.length; i++) {
        if (o.d && groups[i].n < 2) { continue; }
        if (o.u && groups[i].n > 1) { continue; }
        ctx.out((o.c ? padL(groups[i].n, 7) + ' ' : '') + groups[i].s + '\n');
      }
      return 0;
    }
  });

  /* Returns a function(oldMode, isDir) -> {mode, naive} or null if the text is not a valid mode. */
  function parseMode(text, umask) {
    var clauses, i, m, parsed = [], ops, k;
    if (/^[0-7]{1,4}$/.test(text)) {
      if (oct(text) > oct('777')) { return 'special'; }
      return function () { return { mode: oct(text), naive: oct(text) }; };
    }
    clauses = text.split(',');
    for (i = 0; i < clauses.length; i++) {
      m = /^([ugoa]*)((?:[-+=](?:[rwxXst]*|[ugo]))+)$/.exec(clauses[i]);
      if (!m) { return null; }
      if (/[st]/.test(m[2])) { return 'special'; }
      ops = m[2].match(/[-+=](?:[rwxX]+|[ugo])?/g);
      for (k = 0; k < ops.length; k++) { parsed.push({ who: m[1], op: ops[k].charAt(0), perms: ops[k].substring(1) }); }
    }
    function apply(old, isDir, useUmask) {
      var mode = old & oct('777'), j, c, bits, who, mask, b;
      for (j = 0; j < parsed.length; j++) {
        c = parsed[j]; bits = 0;
        if (c.perms === 'u') { bits = (mode >> 6) & 7; }
        if (c.perms === 'g') { bits = (mode >> 3) & 7; }
        if (c.perms === 'o') { bits = mode & 7; }
        if (c.perms.indexOf('r') >= 0) { bits |= 4; }
        if (c.perms.indexOf('w') >= 0) { bits |= 2; }
        if (c.perms.indexOf('x') >= 0 || (c.perms.indexOf('X') >= 0 && (isDir || (mode & oct('111'))))) { bits |= 1; }
        who = c.who === '' || c.who.indexOf('a') >= 0 ? 'ugo' : c.who;
        mask = 0; b = 0;
        if (who.indexOf('u') >= 0) { mask |= oct('700'); b |= bits << 6; }
        if (who.indexOf('g') >= 0) { mask |= oct('070'); b |= bits << 3; }
        if (who.indexOf('o') >= 0) { mask |= oct('007'); b |= bits; }
        if (c.who === '' && useUmask) { b &= ~umask; if (c.op === '=') { /* all three sets are still replaced */ } }
        if (c.op === '+') { mode |= b; }
        else if (c.op === '-') { mode &= ~b; }
        else { mode = (mode & ~mask) | b; }
      }
      return mode;
    }
    return function (old, isDir) { return { mode: apply(old, isDir, true), naive: apply(old, isDir, false) }; };
  }

  cmd('chmod', {
    what: 'change file mode bits', usage: '[OPTION]... MODE[,MODE]... FILE...\n  or:  chmod [OPTION]... OCTAL-MODE FILE...',
    desc: 'Change the mode (permissions) of each FILE to MODE.\nMODE is octal, such as 644 or 755, or symbolic: who (u g o a), then + - or =,\nthen permissions (r w x). Example: chmod u+x,go-w script.sh',
    options: [['-R, --recursive', 'change files and directories recursively']],
    run: function (args, ctx) {
      var rec = false, mode = null, files = [], i, a, fn, status = 0, surprise = false, fs = ctx.fs, endOpts = false;
      for (i = 0; i < args.length; i++) {
        a = args[i];
        if (endOpts) { if (mode === null) { mode = a; } else { files.push(a); } continue; }
        if (a === '--') { endOpts = true; continue; }
        if (a === '-R' || a === '--recursive') { rec = true; continue; }
        if (mode === null && /^-[rwxXstugoa,+=-]*$/.test(a) && a.length > 1) { mode = a; surprise = true; continue; }
        if (a.charAt(0) === '-' && a.length > 1) {
          ctx.err("chmod: option '" + a + "' is not supported in this practice terminal\nTry 'chmod --help' to see the options you can use here.\n"); return 1;
        }
        if (mode === null) { mode = a; } else { files.push(a); }
      }
      if (mode === null) { ctx.err('chmod: missing operand\n' + tryHelp(ctx)); return 1; }
      if (!files.length) { ctx.err('chmod: missing operand after ' + LQ + mode + RQ + '\n' + tryHelp(ctx)); return 1; }
      fn = parseMode(mode, fs.umask);
      if (fn === 'special') { ctx.note('The setuid, setgid and sticky bits (s, t, or a fourth octal digit) are not supported here.'); return 1; }
      if (!fn) { ctx.err('chmod: invalid mode: ' + LQ + mode + RQ + '\n' + tryHelp(ctx)); return 1; }
      function change(node, label) {
        var r, k, names;
        if (ctx.cred.user !== 'root' && node.owner !== ctx.cred.user) {
          ctx.err("chmod: changing permissions of '" + label + "': Operation not permitted\n"); status = 1;
        } else {
          r = fn(node.mode, node.type === 'dir');
          node.mode = (node.mode & ~oct('777')) | r.mode;
          if (surprise && r.mode !== r.naive) {
            ctx.err('chmod: ' + label + ': new permissions are ' + permString({ type: 'file', mode: r.mode }).substring(1) +
              ', not ' + permString({ type: 'file', mode: r.naive }).substring(1) + '\n'); status = 1;
          }
        }
        if (rec && node.type === 'dir') {
          if (!fs.can(node, ctx.cred, 'r') || !fs.can(node, ctx.cred, 'x')) { ctx.err("chmod: cannot read directory '" + label + "': Permission denied\n"); status = 1; return; }
          names = fs.names(node);
          for (k = 0; k < names.length; k++) { change(node.children[names[k]], joinPath(label, names[k])); }
        }
      }
      for (i = 0; i < files.length; i++) {
        a = ctx.lookup(files[i]);
        if (!a.node) { ctx.err("chmod: cannot access '" + files[i] + "': " + ERR[a.err] + '\n'); status = 1; continue; }
        change(a.node, files[i]);
      }
      return status;
    }
  });

  cmd('whoami', {
    what: 'print effective user name', usage: '[OPTION]...',
    desc: 'Print the user name associated with the current effective user ID.',
    options: [],
    run: function (args, ctx) {
      if (args.length) { ctx.err('whoami: extra operand ' + LQ + args[0] + RQ + '\n' + tryHelp(ctx)); return 1; }
      ctx.out(ctx.shell.user + '\n'); return 0;
    }
  });

  cmd('hostname', {
    what: "show or set the system's host name", usage: '',
    desc: 'Show the name of this computer on the network.',
    options: [],
    run: function (args, ctx) {
      if (args.length) { ctx.note('Only plain hostname, with no options, is supported here.'); return 1; }
      ctx.out(ctx.shell.host + '\n'); return 0;
    }
  });

  function formatDate(d, fmt) {
    var out = '', i, c, h12;
    function f(code) {
      switch (code) {
        case 'a': return DAYS[d.getUTCDay()];
        case 'A': return DAYS_FULL[d.getUTCDay()];
        case 'b': case 'h': return MONTHS[d.getUTCMonth()];
        case 'B': return MONTHS_FULL[d.getUTCMonth()];
        case 'd': return two(d.getUTCDate());
        case 'e': return padL(d.getUTCDate(), 2);
        case 'H': return two(d.getUTCHours());
        case 'I': h12 = d.getUTCHours() % 12; return two(h12 === 0 ? 12 : h12);
        case 'm': return two(d.getUTCMonth() + 1);
        case 'M': return two(d.getUTCMinutes());
        case 'p': return d.getUTCHours() < 12 ? 'AM' : 'PM';
        case 'S': return two(d.getUTCSeconds());
        case 's': return String(Math.floor(d.getTime() / 1000));
        case 'y': return two(d.getUTCFullYear() % 100);
        case 'Y': return String(d.getUTCFullYear());
        case 'Z': return 'UTC';
        case 'z': return '+0000';
        case 'F': return f('Y') + '-' + f('m') + '-' + f('d');
        case 'T': return f('H') + ':' + f('M') + ':' + f('S');
        case 'R': return f('H') + ':' + f('M');
        case 'D': return f('m') + '/' + f('d') + '/' + f('y');
        case 'n': return '\n';
        case 't': return '\t';
        case '%': return '%';
      }
      return null;
    }
    for (i = 0; i < fmt.length; i++) {
      c = fmt.charAt(i);
      if (c !== '%' || i === fmt.length - 1) { out += c; continue; }
      i++;
      c = f(fmt.charAt(i));
      if (c === null) { return { bad: '%' + fmt.charAt(i) }; }
      out += c;
    }
    return { text: out };
  }

  cmd('date', {
    what: 'print or set the system date and time', usage: '[OPTION]... [+FORMAT]',
    desc: 'Display the current date and time. This terminal\'s clock is set to UTC.\nWith +FORMAT, choose the layout. Example: date +%Y-%m-%d\nCommon codes: %Y year, %m month, %d day, %H hour, %M minute, %S second,\n%A weekday name, %B month name, %F same as %Y-%m-%d, %T same as %H:%M:%S.',
    options: [['-u, --utc', 'print Coordinated Universal Time (UTC)']],
    run: function (args, ctx) {
      var p = parseOpts(args, { short: { u: 'u' }, long: { utc: 'u', universal: 'u' } }, ctx, 1), r;
      if (!p) { return ctx.failStatus; }
      if (p.rest.length > 1) { ctx.err('date: extra operand ' + LQ + p.rest[1] + RQ + '\n' + tryHelp(ctx)); return 1; }
      if (p.rest.length && p.rest[0].charAt(0) !== '+') { ctx.err('date: invalid date ' + LQ + p.rest[0] + RQ + '\n'); return 1; }
      r = formatDate(ctx.fs.clock(), p.rest.length ? p.rest[0].substring(1) : '%a %b %e %H:%M:%S %Z %Y');
      if (r.bad) { ctx.note('The date format code ' + r.bad + ' is not supported here. See date --help for the ones that are.'); return 1; }
      ctx.out(r.text + '\n'); return 0;
    }
  });

  cmd('clear', {
    what: 'clear the terminal screen', usage: '',
    desc: 'Clear the terminal screen. Your command history is kept.\nThe keyboard shortcut Ctrl+L does the same thing.',
    options: [],
    run: function (args, ctx) { if (ctx.tty) { ctx.clear(); } return 0; }
  });

  var MAN_MAN = {
    name: 'man', what: 'an interface to the system reference manuals', usage: '[OPTION]... PAGE...',
    desc: 'man is the system\'s manual pager. Each PAGE argument is normally the name\nof a program. The manual page for that program is found and displayed.\nExample: man ls', options: []
  };
  var MAN_BASH = {
    name: 'bash', what: 'GNU Bourne-Again SHell', usage: '[options] [command_string | file]',
    desc: 'Bash is the shell: the program that reads the commands you type, runs them\nand shows you the result. Commands that are part of bash itself, such as cd,\necho and history, are called builtins. They have no manual page of their own:\nuse help NAME (for example help cd) to read about them.', options: []
  };

  cmd('man', {
    what: MAN_MAN.what, usage: MAN_MAN.usage, desc: MAN_MAN.desc, options: [],
    run: function (args, ctx) {
      var i, status = 0, c, name, shown = false;
      if (args.length && /^-/.test(args[0])) { ctx.note('man options such as ' + args[0] + ' are not supported here. Use: man NAME'); return 1; }
      if (args.length > 1 && /^[1-9]$/.test(args[0])) { args = args.slice(1); }
      if (!args.length) { ctx.err("What manual page do you want?\nFor example, try 'man man'.\n"); return 1; }
      for (i = 0; i < args.length; i++) {
        name = args[i];
        c = name === 'man' ? MAN_MAN : (name === 'bash' ? MAN_BASH : (bash.commands[name] || null));
        if (c && c.what && (!c.builtin || name === 'echo' || name === 'pwd')) {
          ctx.out((shown ? '\n' : '') + manPage(c)); shown = true; continue;
        }
        ctx.err('No manual entry for ' + name + '\n'); status = 16;
        if (c && c.builtin) { ctx.note(name + ' is built into bash, so it has no manual page of its own. Try: help ' + name); }
        else if (REAL_BUT_MISSING.indexOf(name) >= 0) { ctx.note('Real Linux does have a manual page for ' + name + '. It is not included in this practice terminal.'); }
      }
      return status;
    }
  });

  /* ------------------------------------------------------------------ bash: Tab completion */

  bash.complete = function (shell, line, cursor) {
    var before = line.substring(0, cursor), after = line.substring(cursor), i, start = 0, word, prior, isCmd, cands = [], names, k, dirPart, prefix, r, node, common, onlyDirs, first, raw, done;
    for (i = 0; i < before.length; i++) {
      if (before.charAt(i) === '\\') { i++; continue; }
      if (' \t|;&<>'.indexOf(before.charAt(i)) >= 0) { start = i + 1; }
    }
    word = before.substring(start);
    prior = before.substring(0, start).replace(/\s+$/, '');
    isCmd = (prior === '' || /[|;&]$/.test(prior)) && word.indexOf('/') < 0;
    function unesc(s) { return s.replace(/\\(.)/g, '$1'); }
    function esc(s) { return s.replace(/([ !"$&'()*;<>?\[\\\]^{|}\x60])/g, '\\$1'); }
    if (isCmd) {
      if (word === '') { return { line: line, cursor: cursor, list: [] }; }
      names = Object.keys(shell.mode.commands).sort(cmpC);
      for (k = 0; k < names.length; k++) { if (names[k].indexOf(word) === 0) { cands.push({ text: names[k], show: names[k], dir: false }); } }
      dirPart = '';
    } else {
      raw = unesc(word);
      dirPart = raw.lastIndexOf('/') >= 0 ? raw.substring(0, raw.lastIndexOf('/') + 1) : '';
      prefix = raw.substring(dirPart.length);
      r = shell.fs.lookup(dirPart === '' ? '.' : dirPart.replace(/^~(?=\/)/, shell.home), shell.cwd, shell.cred());
      node = r.node;
      if (!node || node.type !== 'dir' || !shell.fs.can(node, shell.cred(), 'r')) { return { line: line, cursor: cursor, list: [] }; }
      first = (/^\s*(\S+)/.exec(prior.replace(/^.*[|;&]\s*/, '')) || [])[1];
      onlyDirs = first === 'cd' || first === 'rmdir';
      names = shell.fs.names(node);
      for (k = 0; k < names.length; k++) {
        if (names[k].indexOf(prefix) !== 0) { continue; }
        if (names[k].charAt(0) === '.' && prefix.charAt(0) !== '.') { continue; }
        if (onlyDirs && node.children[names[k]].type !== 'dir') { continue; }
        cands.push({ text: names[k], show: names[k] + (node.children[names[k]].type === 'dir' ? '/' : ''), dir: node.children[names[k]].type === 'dir' });
      }
    }
    if (!cands.length) { return { line: line, cursor: cursor, list: [] }; }
    common = cands[0].text;
    for (k = 1; k < cands.length; k++) {
      i = 0;
      while (i < common.length && i < cands[k].text.length && common.charAt(i) === cands[k].text.charAt(i)) { i++; }
      common = common.substring(0, i);
    }
    done = esc(dirPart) + esc(common);
    if (cands.length === 1) { done += cands[0].dir ? '/' : (after.charAt(0) === ' ' ? '' : ' '); }
    return {
      line: before.substring(0, start) + done + after,
      cursor: start + done.length,
      list: cands.length > 1 ? cands.map(function (c) { return c.show; }) : []
    };
  };

  /* Lay names out in columns for the completion list, as bash does: equal-width columns, filled downwards. */
  T.columnise = function (names, width) {
    var max = 0, k, cols, rows, out = '', x, y, idx;
    if (!names.length) { return ''; }
    for (k = 0; k < names.length; k++) { max = Math.max(max, names[k].length); }
    max += 2;
    cols = Math.max(1, Math.floor(width / max));
    rows = Math.ceil(names.length / cols);
    for (y = 0; y < rows; y++) {
      for (x = 0; x < cols; x++) {
        idx = x * rows + y;
        if (idx >= names.length) { break; }
        out += idx + rows < names.length ? padR(names[idx], max) : names[idx];
      }
      out += '\n';
    }
    return out;
  };

  /* ================================================================== page side: terminal + missions */

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text !== undefined) { e.textContent = text; }
    return e;
  }

  /* Text with colour codes -> DOM nodes appended to parent. */
  function appendAnsi(parent, text) {
    var re = /\x1b\[([0-9;]*)m/g, last = 0, m, state = { bold: false, fg: null, bg: null }, codes, i, c;
    function push(s) {
      var span, cls = [];
      if (s === '') { return; }
      if (!state.bold && !state.fg && !state.bg) { parent.appendChild(document.createTextNode(s)); return; }
      if (state.bold) { cls.push('ekt-b'); }
      if (state.fg) { cls.push('ekt-f' + state.fg); }
      if (state.bg) { cls.push('ekt-g' + state.bg); }
      span = el('span', cls.join(' '), s);
      parent.appendChild(span);
    }
    text = text.replace(/\x1b\[K/g, '');
    while ((m = re.exec(text))) {
      push(text.substring(last, m.index));
      last = re.lastIndex;
      codes = m[1] === '' ? ['0'] : m[1].split(';');
      for (i = 0; i < codes.length; i++) {
        c = parseInt(codes[i], 10);
        if (c === 0) { state = { bold: false, fg: null, bg: null }; }
        else if (c === 1) { state.bold = true; }
        else if (c >= 30 && c <= 37) { state.fg = c; }
        else if (c >= 40 && c <= 47) { state.bg = c; }
      }
    }
    push(text.substring(last));
  }

  /* options: mode, storageKey, home (extra files for the home directory), setup(shell),
              missions [{title, task, hint, check(state, lastCommand, output, info), setup(state), success}],
              intro (first line shown in the terminal), label (accessible name) */
  T.mount = function (container, options) {
    options = options || {};
    var missions = options.missions || [];
    var storageKey = 'eks-terminal:' + (options.storageKey || (root.location ? root.location.pathname : 'default'));
    var shell, current = 0, finished = false, memo = {}, hist = -1, draft = '', lastTabLine = null, escArmed = false;
    var lineInfo = { usedTab: false, usedHistory: false };
    var partial = '';

    container.innerHTML = '';
    container.className = (container.className ? container.className + ' ' : '') + 'ekt';

    /* ---- missions panel */
    var panel = el('section', 'ekt-mission');
    panel.setAttribute('aria-label', 'Missions');
    var mHead = el('div', 'ekt-mhead');
    var mProg = el('span', 'ekt-progress');
    var mBar = el('div', 'ekt-bar'); var mBarFill = el('i'); mBar.appendChild(mBarFill); mBar.setAttribute('aria-hidden', 'true');
    mHead.appendChild(mProg); mHead.appendChild(mBar);
    var mTitle = el('h3', 'ekt-mtitle');
    var mTask = el('p', 'ekt-mtask');
    var mHint = el('p', 'ekt-hint'); mHint.hidden = true;
    var mBtns = el('div', 'ekt-mbtns');
    var bHint = el('button', 'ekt-btn', 'Show hint'); bHint.type = 'button'; bHint.setAttribute('aria-expanded', 'false');
    var bReset = el('button', 'ekt-btn ekt-btn-quiet', 'Reset'); bReset.type = 'button';
    mBtns.appendChild(bHint); mBtns.appendChild(bReset);
    var mFeed = el('p', 'ekt-feedback'); mFeed.setAttribute('role', 'status'); mFeed.setAttribute('aria-live', 'polite');
    panel.appendChild(mHead); panel.appendChild(mTitle); panel.appendChild(mTask); panel.appendChild(mHint); panel.appendChild(mBtns); panel.appendChild(mFeed);
    if (missions.length) { container.appendChild(panel); }

    /* ---- terminal */
    var term = el('div', 'ekt-term');
    var screen = el('div', 'ekt-screen');
    screen.setAttribute('role', 'log'); screen.setAttribute('aria-live', 'polite'); screen.setAttribute('aria-label', 'Terminal output');
    var row = el('div', 'ekt-row');
    var inputId = 'ekt-in-' + Math.floor(Math.random() * 1e9);
    var promptEl = el('label', 'ekt-prompt'); promptEl.setAttribute('for', inputId);
    var input = el('input', 'ekt-input');
    input.type = 'text'; input.id = inputId;
    input.setAttribute('autocomplete', 'off'); input.setAttribute('autocorrect', 'off'); input.setAttribute('autocapitalize', 'none');
    input.setAttribute('spellcheck', 'false'); input.setAttribute('enterkeyhint', 'send');
    input.setAttribute('aria-label', options.label || 'Practice terminal. Type a command and press Enter.');
    input.setAttribute('aria-describedby', inputId + '-keys');
    row.appendChild(promptEl); row.appendChild(input);
    term.appendChild(screen); term.appendChild(row);
    container.appendChild(term);

    var keys = el('div', 'ekt-keys');
    keys.setAttribute('role', 'group'); keys.setAttribute('aria-label', 'Terminal keys for touch screens');
    function keyBtn(label, name, fn) {
      var b = el('button', 'ekt-key', label); b.type = 'button'; b.setAttribute('aria-label', name);
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });
      b.addEventListener('click', function () { fn(); input.focus(); });
      keys.appendChild(b);
    }
    container.appendChild(keys);
    var help = el('p', 'ekt-keyhelp');
    help.id = inputId + '-keys';
    help.textContent = 'Keys: Enter runs the command. Tab completes a name. Up and Down recall earlier commands. Ctrl+L clears the screen. To move on from the terminal with the keyboard, press Esc and then Tab.';
    container.appendChild(help);

    /* ---- storage */
    function load() {
      try {
        var raw = root.localStorage.getItem(storageKey), d = raw ? JSON.parse(raw) : null;
        if (d && typeof d.i === 'number' && d.i >= 0 && d.i <= missions.length) { current = d.i; finished = d.i >= missions.length; }
      } catch (e) { current = 0; }
    }
    function save() {
      try { root.localStorage.setItem(storageKey, JSON.stringify({ i: finished ? missions.length : current })); } catch (e) { /* private mode: carry on without saving */ }
    }

    /* ---- screen */
    function print(text, cls) {
      var holder = cls ? el('span', cls) : screen;
      if (text === '') { return; }
      appendAnsi(holder, text);
      if (cls) { screen.appendChild(holder); }
      while (screen.childNodes.length > 1500) { screen.removeChild(screen.firstChild); }
    }
    function setPrompt() {
      promptEl.innerHTML = '';
      appendAnsi(promptEl, partial + shell.prompt());
    }
    function scrollDown() { term.scrollTop = term.scrollHeight; }
    function measure() {
      var probe = el('span', 'ekt-probe', 'MMMMMMMMMM'), w, cols;
      screen.appendChild(probe);
      w = probe.getBoundingClientRect ? probe.getBoundingClientRect().width / 10 : 0;
      screen.removeChild(probe);
      cols = w > 0 ? Math.floor((screen.clientWidth || 640) / w) : 80;
      shell.columns = Math.max(20, Math.min(200, cols));
    }
    function clearScreen() { screen.innerHTML = ''; partial = ''; }

    /* ---- missions */
    function state() {
      return { shell: shell, fs: shell.fs, cwd: shell.cwd, home: shell.home, user: shell.user, history: shell.history.slice(), status: shell.status, memo: memo };
    }
    function showMission(announce) {
      var m;
      if (!missions.length) { return; }
      mHint.hidden = true; bHint.setAttribute('aria-expanded', 'false'); bHint.textContent = 'Show hint';
      if (finished) {
        mProg.textContent = 'All ' + missions.length + ' missions complete';
        mBarFill.style.width = '100%';
        mTitle.textContent = options.doneTitle || 'All missions complete';
        mTask.innerHTML = options.doneText || 'Well done. The terminal is still yours: keep experimenting, or press Reset to start again.';
        bHint.hidden = true;
        return;
      }
      m = missions[current];
      bHint.hidden = !m.hint;
      mProg.textContent = 'Mission ' + (current + 1) + ' of ' + missions.length;
      mBarFill.style.width = Math.round(current / missions.length * 100) + '%';
      mTitle.textContent = m.title;
      mTask.innerHTML = m.task;
      mHint.innerHTML = m.hint || '';
      if (!announce) { mFeed.textContent = ''; }
    }
    function startMission() {
      memo = {};
      if (!finished && missions[current] && missions[current].setup) {
        try { missions[current].setup(state()); } catch (e) { /* a broken setup must not break the terminal */ }
      }
    }
    function checkMission(line, output, info) {
      var m, ok = false, msg;
      if (finished || !missions.length) { return; }
      m = missions[current];
      try { ok = !!m.check(state(), line, output, info); } catch (e) { ok = false; }
      if (!ok) { return; }
      msg = 'Mission ' + (current + 1) + ' complete. ' + (m.success || '');
      current++;
      if (current >= missions.length) { finished = true; }
      save();
      startMission();
      showMission(true);
      mFeed.textContent = msg;
      panel.className = 'ekt-mission ekt-flash';
      root.setTimeout(function () { panel.className = 'ekt-mission'; }, 900);
      setPrompt();
    }

    /* ---- running a line */
    function submit() {
      var line = input.value, res, info, plain;
      print(partial); partial = '';
      print(shell.prompt()); print(line + '\n');
      input.value = ''; hist = -1; draft = ''; lastTabLine = null;
      res = shell.run(line);
      if (res.clear) { clearScreen(); }
      plain = stripAnsi(res.output);
      if (res.output) {
        if (/\n$/.test(res.output)) { print(res.output); }
        else { partial = res.output.substring(res.output.lastIndexOf('\n') + 1); print(res.output.substring(0, res.output.lastIndexOf('\n') + 1)); }
      }
      setPrompt(); scrollDown();
      info = { status: res.status, usedTab: lineInfo.usedTab, usedHistory: lineInfo.usedHistory, cleared: res.clear, commands: shell.lastCommands.slice() };
      lineInfo = { usedTab: false, usedHistory: false };
      if (/\S/.test(line)) { checkMission(line.replace(/^\s+|\s+$/g, ''), plain, info); }
    }
    function historyMove(dir) {
      var h = shell.history;
      if (!h.length) { return; }
      if (hist === -1) { if (dir > 0) { return; } draft = input.value; hist = h.length; }
      hist += dir;
      if (hist < 0) { hist = 0; }
      if (hist >= h.length) { hist = -1; input.value = draft; }
      else { input.value = h[hist]; lineInfo.usedHistory = true; }
      try { input.setSelectionRange(input.value.length, input.value.length); } catch (e) { /* not focusable yet */ }
    }
    function tabComplete() {
      var pos = input.selectionStart === null || input.selectionStart === undefined ? input.value.length : input.selectionStart;
      var r = shell.complete(input.value, pos);
      if (r.line !== input.value) {
        input.value = r.line; lineInfo.usedTab = true; lastTabLine = null;
        try { input.setSelectionRange(r.cursor, r.cursor); } catch (e) { /* ignore */ }
        return;
      }
      if (r.list.length && lastTabLine === input.value) {
        print(partial); print(shell.prompt()); print(input.value + '\n');
        print(T.columnise(r.list, shell.columns));
        scrollDown(); lastTabLine = null; lineInfo.usedTab = true;
        return;
      }
      lastTabLine = input.value;
    }
    function ctrlL() { clearScreen(); setPrompt(); checkMission('clear', '', { status: 0, usedTab: false, usedHistory: false, cleared: true, commands: [['clear']] }); }

    keyBtn('Tab', 'Tab: complete the name', tabComplete);
    keyBtn('\u2191', 'Up: previous command', function () { historyMove(-1); });
    keyBtn('\u2193', 'Down: next command', function () { historyMove(1); });

    input.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'Enter') { e.preventDefault(); submit(); escArmed = false; return; }
      if (k === 'Escape' || k === 'Esc') { escArmed = true; return; }
      if (k === 'Tab') {
        if (escArmed || e.shiftKey || input.value === '') { escArmed = false; return; }   /* let focus move on */
        e.preventDefault(); tabComplete(); return;
      }
      escArmed = false;
      if (k === 'ArrowUp' || k === 'Up') { e.preventDefault(); historyMove(-1); return; }
      if (k === 'ArrowDown' || k === 'Down') { e.preventDefault(); historyMove(1); return; }
      if (e.ctrlKey && !e.altKey && !e.metaKey) {
        if (k === 'l' || k === 'L') { e.preventDefault(); ctrlL(); return; }
        if (k === 'c' || k === 'C') {
          if (input.selectionStart !== input.selectionEnd) { return; }             /* copying selected text */
          e.preventDefault(); print(partial); partial = ''; print(shell.prompt()); print(input.value + '^C\n'); input.value = ''; hist = -1; setPrompt(); scrollDown(); return;
        }
        if (k === 'u' || k === 'U') { e.preventDefault(); input.value = ''; return; }
      }
      if (k !== 'Shift' && k !== 'Control' && k !== 'Alt' && k !== 'Meta') { lastTabLine = null; }
    });
    term.addEventListener('click', function () {
      var sel = root.getSelection ? String(root.getSelection()) : '';
      if (!sel) { input.focus(); }
    });
    if (root.addEventListener) { root.addEventListener('resize', function () { if (shell) { measure(); } }); }

    bHint.addEventListener('click', function () {
      var open = mHint.hidden;
      mHint.hidden = !open;
      bHint.setAttribute('aria-expanded', open ? 'true' : 'false');
      bHint.textContent = open ? 'Hide hint' : 'Show hint';
    });
    var resetArmed = false;
    bReset.addEventListener('click', function () {
      if (!resetArmed) {
        resetArmed = true; bReset.textContent = 'Press again to reset everything';
        root.setTimeout(function () { resetArmed = false; bReset.textContent = 'Reset'; }, 4000);
        return;
      }
      resetArmed = false; bReset.textContent = 'Reset';
      reset(true);
      mFeed.textContent = 'Reset. The files and your progress are back to the start.';
    });

    function boot() {
      shell = new Shell({ mode: options.mode || 'bash', home: options.home, setup: options.setup, user: options.user, host: options.host });
      clearScreen();
      if (options.intro) { print(options.intro + '\n', 'ekt-intro'); }
      measure();
      startMission();
      showMission(false);
      setPrompt();
    }
    function reset(wipeProgress) {
      if (wipeProgress) { current = 0; finished = false; save(); }
      hist = -1; draft = ''; input.value = '';
      boot();
    }

    load();
    boot();

    return {
      shell: function () { return shell; },
      run: function (line) { input.value = line; submit(); },
      reset: reset,
      missionIndex: function () { return finished ? missions.length : current; },
      input: input
    };
  };

  T.stripAnsi = stripAnsi;
  T._bash = { tokenize: tokenize, parse: parse, grepPattern: grepPattern, humanSize: humanSize };

  if (typeof module !== 'undefined' && module.exports) { module.exports = T; }
  root.EKSTerminal = T;
})(typeof window !== 'undefined' ? window : this);
