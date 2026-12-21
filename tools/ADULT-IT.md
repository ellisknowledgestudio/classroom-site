# Adult IT Skills: notes for builders

Section: `/adult-it/` (hub `adult-it/index.html`). Three strands, each with its own card grid:
Linux (`data-grid="linux"`), PowerShell (`data-grid="powershell"`), AI in Depth (`data-grid="ai"`).
This file and `tools/adult-it-tests/` are not published (the deploy skips `tools/**`).

## Adding the next tool

1. Build the page at `adult-it/<folder>/index.html`. Use the folder name already on the hub's
   "Coming soon" card (its `data-soon` value, e.g. `linux-navigating`). Copy
   `adult-it/linux-shell/index.html` as the pattern: GA4 tag once, canonical link, no backtick
   characters, British spelling, "Get the printable pack" block.
2. Register it. This swaps the Coming soon card for a live one, updates the homepage count and
   refreshes the nav bar:

       python3 tools/add-tool.py adult-it linux-navigating "2. Navigating" "Card text. Ages 16+." --grid linux

   The command used for tool 1 was:

       python3 tools/add-tool.py adult-it linux-shell "1. The Shell and Getting Help" "Free Linux practice terminal: read the prompt, build commands from options and arguments, get help with man and --help, use history and Tab completion, and complete ten missions. Ages 16+." --grid linux

   Only live `<a class="card">` cards are counted for the homepage. Keep every hub card on one
   line and never put a `<div>` inside a grid (the script finds the grid's end by its `</div>`).
3. Run the checks below, then one branch and one pull request per tool.

## The practice terminal engine

`adult-it/assets/terminal.js` + `terminal.css`. Plain ES5-style JavaScript, no build step.
It exposes one global, `EKSTerminal`, and also loads in node (`require`) for testing.

| Part | What it is |
|---|---|
| `EKSTerminal.VFS` | In-memory file system: directories, files, owner, group, permission bits, modified time. Permissions are enforced for the user `learner`. |
| `EKSTerminal.Shell` | One session: mode, file system, cwd, history, last exit status. `shell.run(line)` returns `{output, status, clear}`. |
| `EKSTerminal.modes` | One entry per shell type. `bash` exists; `powershell` is to come. |
| `EKSTerminal.mount(el, options)` | Draws the missions panel and terminal in a page. |

The pretend machine is bash on a Debian/Ubuntu-style system, user `learner`, host `ellis`, locale
`C.UTF-8`, clock in UTC, umask 022. That choice is deliberate: in `C.UTF-8` sorting is simple
(capitals before lower case) and every message can be checked against a real system.

**The rule:** anything shown must match real GNU/Linux. If something is not supported, call
`ctx.note('...')`, which prints a clearly marked `[practice terminal]` line. Never invent output.

### Putting a terminal on a page

    <link rel="stylesheet" href="/adult-it/assets/terminal.css">
    <div id="terminal"></div>
    <script src="/adult-it/assets/terminal.js"></script>
    <script>
    EKSTerminal.mount(document.getElementById('terminal'), {
      mode: 'bash',
      storageKey: 'adult-it/linux-navigating',   // progress is saved under this name
      home: { ... },                             // extra files for /home/learner
      missions: [ ... ],
      intro: 'First line shown in the terminal',
      doneTitle: '...', doneText: '...'          // shown when every mission is complete
    });
    </script>

Files: a string is a file, a plain object is a directory. For more control use
`EKSTerminal.file(content, {mode, owner, group, ageMinutes})` and
`EKSTerminal.dir(children, {...})`. `mode` is a number: write `parseInt('755', 8)`.
`setup: function (shell) {...}` runs once after the file system is built, if you need more.

### Writing missions

    {
      title: 'Add an option',
      task: 'HTML allowed: use <code>ls -l</code> for commands.',
      hint: 'Shown when the learner presses Show hint.',
      success: 'One sentence shown when the mission is completed.',
      setup: function (state) { /* optional: prepare files when this mission starts */ },
      check: function (state, lastCommand, output, info) { return true or false; }
    }

`check` runs after every command.

- `state`: `shell`, `fs`, `cwd`, `home`, `user`, `history`, `status`, and `memo` (an empty object
  that lasts for the current mission, for two-step missions).
- `lastCommand`: the line as typed, trimmed. `output`: what was printed, colours removed.
- `info.commands`: the commands that actually ran, as argument lists after quotes and wildcards
  were dealt with, e.g. `[['ls', '-l', 'Documents'], ['wc', '-l']]`. Prefer this to matching
  the typed text, so `ls  -l` and `ls -l` both pass.
- `info.status` (exit status), `info.usedTab`, `info.usedHistory`, `info.cleared`.
- Helpers on `state.shell`: `exists(path)`, `isDir(path)`, `isFile(path)`, `readFile(path)`,
  `modeOf(path)` (e.g. `'644'`).

Check the result, not the exact keystrokes, wherever possible (for example "the file now
exists", not "they typed touch notes.txt"). The file system is rebuilt on every page load and
on Reset; only the mission number is saved. So a mission must not rely on files made in an
earlier mission unless its `setup` creates them.

### Adding a bash command

In `terminal.js`, next to the other commands:

    cmd('tac', {
      what: 'concatenate and print files in reverse',          // NAME line of the man page
      usage: '[OPTION]... [FILE]...',
      desc: 'Write each FILE to standard output, last line first.',
      options: [['-x, --example', 'what it does']],            // shown by --help and man
      run: function (args, ctx) {
        var p = parseOpts(args, { short: { x: 'x' }, long: { example: 'x' } }, ctx, 1);
        if (!p) { return ctx.failStatus; }                     // unknown option: already reported
        // p.opts, p.rest (the file names)
        // ctx.stdin (text piped in, or null), ctx.tty (true when printing to the screen)
        // ctx.out(text), ctx.err(text), ctx.note(text), ctx.lookup(path), ctx.fs, ctx.shell, ctx.cred
        return 0;                                              // exit status
      }
    });

`--help` and `man` pages are generated from `what`, `usage`, `desc` and `options`, so list only
options that really work. Set `builtin: true` and `synopsis` for shell builtins (they answer
`help NAME`, and `man NAME` correctly says there is no manual entry). Remove the name from
`REAL_BUT_MISSING` if it is listed there. Then add lines for it to
`tools/adult-it-tests/diff-real.js`, which runs the same command in real bash and compares.

Not supported yet, and said so plainly when tried: `2>` and `&>`, background jobs, `$(...)`,
here-documents, setting variables, brace expansion, `!!`, running scripts, interactive prompts
(`rm -i`), symbolic links, setuid/sticky changes, input typed at the keyboard for `cat`/`grep`
with no file. Tools 7 to 10 (processes, packages, scripting, cron) will need new engine work.

### Adding PowerShell mode later

Nothing in the page side or the file system is bash-specific. A mode is registered with
`EKSTerminal.defineMode('powershell', {...})` and supplies:

- `init(shell)`: starting files and environment
- `prompt(shell)`: e.g. `PS /home/learner> `
- `execute(shell, line, io)`: parse the line, then call `EKSTerminal.runPipeline(mode, stages, io)`
- `complete(shell, line, cursor)`: Tab completion
- `combine(chunks)` and `render(value)`: bash joins text and prints it unchanged. PowerShell
  should return the array of emitted objects from `combine`, and format objects as a table or
  list in `render`. That is the whole difference between a text pipeline and an object pipeline.
- commands, added with `EKSTerminal.defineCommand('powershell', 'Get-ChildItem', { run: ... })`.
  In a stage, `ctx.input` is what the previous stage emitted and `ctx.emit(value)` passes a value on.

`tools/adult-it-tests/unit.js` ends with a tiny working example of a second mode that passes
objects down a pipeline.

## Checks before committing

    python3 tools/site_nav.py --check
    python3 tools/i18n.py check
    node tools/adult-it-tests/unit.js        # paths, permissions, completion, help, man
    node tools/adult-it-tests/cols.js        # ls column layout against real ls
    node tools/adult-it-tests/diff-real.js   # about 330 command lines against real bash and coreutils

`diff-real.js` and `cols.js` need a Linux machine with GNU coreutils and grep. `diff-real.js`
reports five known differences that come from the test method, not the engine (bash started
with `-c` words syntax errors differently, and one test line has an unfinished quote on purpose).

Browser test (needs Playwright and a local server from the repo root):

    python3 -m http.server 8765 &
    node tools/adult-it-tests/browser.js

It plays all ten missions of tool 1 with real key presses (including Tab and the Up arrow),
checks saved progress, Reset, the touch-screen keys and the hub.

## Translations

The translation tool treats `/adult-it/` like any other section. Before these pages are
translated, decide how the terminal should be handled: command names, real error messages
and mission checks in `terminal.js` and in each page's script must stay in English, as on a
real system. Only the explanations, mission text and `[practice terminal]` notes should change.
