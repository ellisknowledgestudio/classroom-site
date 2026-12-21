#!/usr/bin/env python3
"""Build the Linux 1: The Shell and Getting Help practice pack (A4) as HTML, ready to print to PDF.

Adult IT Skills (16+). Every command, prompt and error message in this pack is real GNU/Linux
(bash 5.2, coreutils 9) and also behaves the same in the free practice terminal at
classroom.ellisknowledgestudio.com/adult-it/linux-shell/.

Usage (from the repo root), with OUT a folder OUTSIDE the repo (the pack is a paid product, the repo is public):
  python3 tools/adult-it/packs/make-linux-shell-pack.py OUT FONTS   # FONTS: a node_modules folder with
                                                                    # @fontsource/baloo-2, nunito-sans, jetbrains-mono
  node tools/adult-it/packs/render.js OUT                           # OUT/pdf/<pack>.pdf from OUT/html/<pack>.html

Page plan: cover; LEARN shell, terminal and prompt; LEARN commands, options and arguments; LEARN getting help;
LEARN working faster; PRACTISE read the prompt; PRACTISE break down the command; PRACTISE spot the mistake;
PRACTISE read the help; PRACTISE which help?; PRACTISE write the command; TEST quiz; ANSWERS (two pages);
practise on screen and terms of use.
"""
import importlib.util, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
TOOL_URL = 'classroom.ellisknowledgestudio.com/adult-it/linux-shell/'
TITLE = 'Linux 1: The Shell and Getting Help'
FILE_TITLE = 'Linux 1 - The Shell and Getting Help Practice Pack'
ACCENT = '#4CC38A'


def _load(name, rel):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, rel))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


history = _load('history_packs', 'tools/history/packs/make-packs.py')
wcp = _load('word_class_pack', 'tools/english/packs/make-word-class-pack.py')
e, qr_svg = wcp.e, wcp.qr_svg


def c(text):
    """Inline code."""
    return '<code>%s</code>' % e(text)


def term(lines, title='learner@ellis: ~'):
    """A terminal window. Each line is (kind, text): 'in' is a typed command after the prompt, 'out' is output."""
    body = ''
    for kind, text in lines:
        if kind == 'in':
            body += '<div><span class="pr">learner@ellis:~$</span> %s</div>' % e(text)
        elif kind == 'raw':
            body += '<div>%s</div>' % text
        else:
            body += '<div class="o">%s</div>' % (e(text) if text else '&nbsp;')
    return '<div class="tw"><div class="tb"><i></i><i></i><i></i><span>%s</span></div><div class="tx">%s</div></div>' % (e(title), body)


# ------------------------------------------------------------------ content

PROMPTS = [
    # prompt, user, host, directory, normal user or root
    ('learner@ellis:~$', 'learner', 'ellis', '~ (learner\'s home, /home/learner)', 'Normal user ($)'),
    ('root@web01:/var/log#', 'root', 'web01', '/var/log', 'Root (#)'),
    ('sam@laptop:~/Documents/reports$', 'sam', 'laptop', '~/Documents/reports (/home/sam/Documents/reports)', 'Normal user ($)'),
    ('learner@ellis:/etc$', 'learner', 'ellis', '/etc', 'Normal user ($)'),
    ('admin@db-server:/tmp$', 'admin', 'db-server', '/tmp', 'Normal user ($)'),
    ('root@ellis:~#', 'root', 'ellis', '~ (root\'s home, /root)', 'Root (#)'),
]

BREAKDOWN = [
    # command line, command, options, arguments
    ('ls -l /etc', 'ls', '-l', '/etc'),
    ('ls -la Documents', 'ls', '-la (that is -l and -a)', 'Documents'),
    ('head -n 5 notes.txt', 'head', '-n 5 (the option -n takes the value 5)', 'notes.txt'),
    ('wc --lines report.txt', 'wc', '--lines (long form of -l)', 'report.txt'),
    ('grep -i error app.log', 'grep', '-i', 'error, app.log'),
    ('cp -r photos backup', 'cp', '-r', 'photos, backup'),
    ('mkdir -p projects/2026/jan', 'mkdir', '-p', 'projects/2026/jan'),
    ('sort -r -n scores.txt', 'sort', '-r, -n', 'scores.txt'),
    ('man ls', 'man', 'none', 'ls'),
    ('tail -n 20 /var/log/syslog', 'tail', '-n 20', '/var/log/syslog'),
]

MISTAKES = [
    # what was typed, real error output (list of lines), what went wrong, the fix
    ('LS -l', ['bash: LS: command not found'],
     'Linux commands are case-sensitive. There is no command called LS.', 'ls -l'),
    ('ls-l', ['bash: ls-l: command not found'],
     'No space between the command and the option, so bash looked for a command called "ls-l".', 'ls -l'),
    ('ls - l', ["ls: cannot access '-': No such file or directory", "ls: cannot access 'l': No such file or directory"],
     'A space inside the option split it into two arguments, "-" and "l", which ls treated as file names.', 'ls -l'),
    ('cd Documnets', ['bash: cd: Documnets: No such file or directory'],
     'A typing mistake in the folder name. Tab completion would have stopped this.', 'cd Documents (or type cd Doc then press Tab)'),
    ('mkdir', ['mkdir: missing operand', "Try 'mkdir --help' for more information."],
     'mkdir needs an argument: the name of the folder to make. "Operand" means argument.', 'mkdir reports'),
    ('cat notes', ['cat: notes: No such file or directory'],
     'The file is called notes.txt. The extension is part of the name.', 'cat notes.txt'),
]

WC_HELP = [
    'Usage: wc [OPTION]... [FILE]...',
    'Print newline, word, and byte counts for each FILE, and a total line if',
    'more than one FILE is specified.',
    '',
    '  -c, --bytes            print the byte counts',
    '  -m, --chars            print the character counts',
    '  -l, --lines            print the newline counts',
    '  -w, --words            print the word counts',
    '      --help             display this help and exit',
]

WHICH_HELP = [
    # situation, best answer
    ('You know the command but have forgotten the option that shows hidden files in ls.', 'ls --help (or man ls)'),
    ('You want the full manual for grep, to read properly.', 'man grep'),
    ('You want help with cd, which is built into the shell.', 'help cd (man cd has no entry on most systems)'),
    ('You typed a long command ten minutes ago and want to see it again.', 'history (or press the up arrow, or Ctrl+R to search)'),
    ('You are halfway through typing a long folder name.', 'Press Tab to complete it'),
    ('You are in a man page and want to find the word "size".', 'Type /size then press Enter (n for the next match)'),
    ('You are in a man page and want to get back to the prompt.', 'Press q'),
    ('The screen is full of old output.', 'clear (or Ctrl+L)'),
]

WRITE = [
    # task, answer
    ('Show which folder you are in.', 'pwd'),
    ('Show your user name.', 'whoami'),
    ('Show the name of the machine.', 'hostname'),
    ('List the files in /var/log in long format.', 'ls -l /var/log'),
    ('List every file in your home folder, including hidden ones, in long format.', 'ls -la ~ (or ls -la when you are already home)'),
    ('Open the manual page for mkdir.', 'man mkdir'),
    ('Show the quick help for wc.', 'wc --help'),
    ('Show the help for the history builtin.', 'help history'),
    ('Show the commands you have typed so far.', 'history'),
    ('Clear the screen.', 'clear'),
]

QUIZ = [
    ('In the prompt <code>learner@ellis:~$</code>, what is <code>ellis</code>?',
     ['the user name', 'the host (machine) name', 'the current folder', 'the shell'], 'b'),
    ('A prompt that ends in <code>#</code> usually means...',
     ['you are the root (admin) user', 'there is an error', 'the command is still running', 'you are in your home folder'], 'a'),
    ('What does <code>~</code> stand for?',
     ['the root folder /', 'the previous folder', 'your home folder', 'the last command'], 'c'),
    ('In <code>head -n 5 notes.txt</code>, the value 5 belongs to...',
     ['the command head', 'the option -n', 'the argument notes.txt', 'nothing: it is ignored'], 'b'),
    ('<code>ls -la</code> is the same as...',
     ['ls -l -a', 'ls --la', 'ls - la', 'ls -l | ls -a'], 'a'),
    ('Which is the long form of the option <code>-a</code> for ls?',
     ['-all', '--a', '--all', '-A'], 'c'),
    ('What does the shell do?',
     ['draws the window you type in', 'reads your command and runs the right program', 'stores your files', 'connects you to the internet'], 'b'),
    ('Which command shows help for a shell builtin such as <code>cd</code>?',
     ['man cd', 'help cd', 'cd --manual', 'info -b cd'], 'b'),
    ('Inside a man page, which key quits back to the prompt?',
     ['Esc', 'x', 'q', 'Ctrl+Z'], 'c'),
    ('You see <code>bash: LS: command not found</code>. The most likely cause is...',
     ['ls is not installed', 'commands are case-sensitive', 'you need to be root', 'the folder is empty'], 'b'),
    ('Pressing Tab once when the start of a name matches only one file...',
     ['runs the command', 'completes the name', 'lists every file', 'deletes the word'], 'b'),
    ('Which key combination searches back through your history as you type?',
     ['Ctrl+H', 'Ctrl+F', 'Ctrl+R', 'Ctrl+S'], 'c'),
]


# ------------------------------------------------------------------ build

def build(out, fonts):
    pages = []

    def page(tag, heading, body):
        pages.append((tag, heading, body))
        return len(pages) + 1   # page number (the cover is page 1)

    # LEARN 1
    p_learn1 = page('LEARN', 'Shell, terminal and prompt',
        '<p class="lead">On a Linux server there is usually no desktop. You work by typing commands. Three words come up straight away, '
        'and they are not the same thing.</p>'
        '<div class="three">'
        '<div class="def"><h3>Terminal</h3><p>The window you type into. On a desktop it is an app; over a network it is an SSH session. It shows text and sends your key presses.</p></div>'
        '<div class="def"><h3>Shell</h3><p>The program that reads what you type, works out what you mean and runs the right program. On most Linux systems it is <b>bash</b>.</p></div>'
        '<div class="def"><h3>Command</h3><p>A program you ask the shell to run, such as ' + c('ls') + ' (list files) or ' + c('pwd') + ' (print working directory).</p></div>'
        '</div>'
        '<h2>Reading the prompt</h2><p>The prompt is the shell telling you it is ready. It also tells you who and where you are.</p>'
        '<div class="anat"><span class="a1">learner</span><span class="sep">@</span><span class="a2">ellis</span><span class="sep">:</span><span class="a3">~</span><span class="a4">$</span></div>'
        '<table class="kv"><tr><th>Part</th><th>Meaning</th></tr>'
        '<tr><td><span class="k1">learner</span></td><td>Your user name (check it with ' + c('whoami') + ')</td></tr>'
        '<tr><td><span class="k2">ellis</span></td><td>The host: the name of the machine (' + c('hostname') + ')</td></tr>'
        '<tr><td><span class="k3">~</span></td><td>The folder you are in. ' + c('~') + ' is short for your home folder, here /home/learner (' + c('pwd') + ' prints the full path)</td></tr>'
        '<tr><td><span class="k4">$</span></td><td>You are a normal user. A <b>#</b> means you are <b>root</b>, the all-powerful admin account: take extra care</td></tr></table>'
        '<p>Prompts can be set up differently on other machines, but <i>user@host:folder$</i> is the standard layout on Debian and Ubuntu.</p>'
        '<h2>Try it</h2>' + term([('in', 'whoami'), ('out', 'learner'), ('in', 'hostname'), ('out', 'ellis'), ('in', 'pwd'), ('out', '/home/learner')]))

    # LEARN 2
    p_learn2 = page('LEARN', 'Commands, options and arguments',
        '<p class="lead">Almost every command line has the same shape. Spaces separate the parts, so spaces matter.</p>'
        '<div class="anat big"><span class="a1">ls</span> <span class="a2">-l</span> <span class="a3">/etc</span></div>'
        '<div class="three">'
        '<div class="def"><h3><span class="k1">Command</span></h3><p>Always first: the program to run.</p></div>'
        '<div class="def"><h3><span class="k2">Options</span></h3><p>Change how the command works. They start with a dash. Also called flags or switches.</p></div>'
        '<div class="def"><h3><span class="k3">Arguments</span></h3><p>What the command works on: usually file or folder names. Error messages sometimes call them <i>operands</i>.</p></div>'
        '</div>'
        '<h2>Kinds of option</h2><table><tr><th>Kind</th><th>Example</th><th>Notes</th></tr>'
        '<tr><td>Short</td><td>' + c('ls -l') + '</td><td>One dash, one letter.</td></tr>'
        '<tr><td>Combined short</td><td>' + c('ls -la') + '</td><td>The same as ' + c('ls -l -a') + '. Order does not matter.</td></tr>'
        '<tr><td>Long</td><td>' + c('ls --all') + '</td><td>Two dashes and a word. Easier to read in scripts.</td></tr>'
        '<tr><td>Option with a value</td><td>' + c('head -n 5 notes.txt') + '</td><td>5 belongs to ' + c('-n') + ', not to the file. Long form: ' + c('--lines=5') + '.</td></tr></table>'
        '<h2>Three rules that catch everyone</h2><ol class="q">'
        '<li><b>Case matters.</b> ' + c('ls') + ' works, ' + c('LS') + ' does not. ' + c('Notes.txt') + ' and ' + c('notes.txt') + ' are two different files.</li>'
        '<li><b>A space between the command and the option, none inside the option.</b> ' + c('ls -l') + ' is right; ' + c('ls-l') + ' and ' + c('ls - l') + ' are both wrong.</li>'
        '<li><b>Some commands need an argument and some do not.</b> ' + c('ls') + ' on its own lists the current folder; ' + c('mkdir') + ' on its own is an error, because it needs a name.</li></ol>'
        '<h2>Try it</h2>' + term([('in', 'ls -l /etc'), ('out', 'total 20'),
                                  ('out', '-rw-r--r-- 1 root root    6 Jun  4  2026 hostname'),
                                  ('out', '-rw-r--r-- 1 root root   36 Jun  4  2026 hosts'),
                                  ('out', '...')]))

    # LEARN 3
    p_learn3 = page('LEARN', 'Getting help without leaving the terminal',
        '<p class="lead">Nobody remembers every option. Professionals look things up all day, and Linux has the answers built in.</p>'
        '<table><tr><th>Use</th><th>When</th><th>Example</th></tr>'
        '<tr><td>' + c('COMMAND --help') + '</td><td>A quick summary of the options, printed straight to the screen. Most GNU programs have it.</td><td>' + c('wc --help') + '</td></tr>'
        '<tr><td>' + c('man COMMAND') + '</td><td>The full manual page. Opens in a viewer you can scroll and search.</td><td>' + c('man ls') + '</td></tr>'
        '<tr><td>' + c('help NAME') + '</td><td>For shell <b>builtins</b> such as cd, history and help, which are part of bash rather than separate programs.</td><td>' + c('help cd') + '</td></tr>'
        '</table>'
        '<h2>Inside a man page</h2><div class="two"><div><p>Each page has the same sections:</p><ul class="t">'
        '<li><b>NAME</b>: the command and one line on what it does</li>'
        '<li><b>SYNOPSIS</b>: how to write it. [Square brackets] mean optional; ... means you can give more than one</li>'
        '<li><b>DESCRIPTION</b>: what it does and every option</li></ul></div>'
        '<div><table class="keys"><tr><th>Key</th><th>Does</th></tr>'
        '<tr><td>Space / b</td><td>Page down / page up</td></tr><tr><td>&uarr; &darr;</td><td>One line at a time</td></tr>'
        '<tr><td>/word</td><td>Search for word</td></tr><tr><td>n</td><td>Next match</td></tr><tr><td>q</td><td>Quit back to the prompt</td></tr></table></div></div>'
        '<h2>Reading a synopsis</h2>' + term([('in', 'man ls'), ('out', 'LS(1)                       User Commands                        LS(1)'), ('out', ''),
                                              ('out', 'NAME'), ('out', '       ls - list directory contents'), ('out', ''),
                                              ('out', 'SYNOPSIS'), ('out', '       ls [OPTION]... [FILE]...')]) +
        '<p style="margin-top:2.5mm"><b>ls [OPTION]... [FILE]...</b> means: options are optional and you can give several; file names are optional and you can give several. '
        'The (1) after LS is the manual section: section 1 is user commands.</p>'
        '<div class="box"><b>On a full Linux system</b> you can also search the manuals by topic: ' + c('man -k copy') + ' (or ' + c('apropos copy') + ') lists every page whose description mentions "copy". '
        'Minimal servers and containers sometimes ship without man pages installed; ' + c('--help') + ' still works there.</div>')

    # LEARN 4
    p_learn4 = page('LEARN', 'Working faster',
        '<p class="lead">The shell remembers what you type and can finish names for you. Using these from day one saves hours and avoids typing mistakes.</p>'
        '<table><tr><th>Key or command</th><th>What it does</th></tr>'
        '<tr><td>&uarr; and &darr;</td><td>Step back and forward through commands you have already run. Edit one and press Enter to run it again.</td></tr>'
        '<tr><td>' + c('history') + '</td><td>Lists the commands you have typed, numbered.</td></tr>'
        '<tr><td>Ctrl+R</td><td>Reverse search: start typing any part of an old command and bash finds it. Enter runs it; Ctrl+R again goes further back.</td></tr>'
        '<tr><td>Tab</td><td>Completes a command, file or folder name. If more than one name matches, press Tab twice to see them all.</td></tr>'
        '<tr><td>' + c('clear') + ' or Ctrl+L</td><td>Clears the screen. Nothing is lost: your history is still there.</td></tr>'
        '<tr><td>Ctrl+C</td><td>Abandons the line you are typing, or stops a command that is running.</td></tr>'
        '<tr><td>Ctrl+U</td><td>Deletes everything before the cursor on the line.</td></tr></table>'
        '<h2>Tab completion in action</h2>' + term([('raw', '<span class="pr">learner@ellis:~$</span> cd Doc<span class="kb">Tab</span>'),
                                                     ('raw', '<span class="pr">learner@ellis:~$</span> cd Documents/'),
                                                     ('raw', '<span class="pr">learner@ellis:~$</span> ls D<span class="kb">Tab</span><span class="kb">Tab</span>'),
                                                     ('out', 'Desktop/    Documents/  Downloads/')]) +
        '<div class="box" style="margin-top:4mm"><b>Habit to build:</b> never type a long name in full. Type the first few letters and press Tab. '
        'If nothing happens, the name you started does not exist, which is useful to know before you press Enter.</div>'
        '<div class="box"><b>Teacher and tutor notes:</b> every page in this pack matches the free practice terminal at ' + e(TOOL_URL) + '. '
        'Learners can complete its ten missions on screen, then use these pages for independent practice, homework or assessment. '
        'All commands and error messages are real bash and GNU coreutils behaviour, so they transfer directly to a real Linux machine.</div>')

    # PRACTISE read the prompt
    rows = ''.join('<tr><td class="mono">%s</td><td></td><td></td><td></td><td></td></tr>' % e(p[0]) for p in PROMPTS)
    p_prompt = page('PRACTISE', 'Read the prompt',
        '<p>For each prompt, write the user, the host, the folder and whether this is a normal user or root.</p>'
        '<table class="fill"><tr><th style="width:34%">Prompt</th><th>User</th><th>Host</th><th>Folder</th><th>Normal or root?</th></tr>' + rows + '</table>'
        '<h2>Think about it</h2><ol class="q">'
        '<li>Two of these prompts show the folder ' + c('~') + ', but they are not the same folder. Which two, and why are they different?<div class="lines"><div></div><div></div></div></li>'
        '<li>You have been asked to delete some old log files on <b>web01</b>. Why should the prompt <span class="mono">root@web01:/var/log#</span> make you slow down?<div class="lines"><div></div><div></div></div></li>'
        '<li>You see <span class="mono">sam@laptop:~/Documents/reports$</span>. What is the full path of the folder Sam is in?<div class="lines"><div></div></div></li></ol>')

    # PRACTISE break down the command
    rows = ''.join('<tr><td><span class="n">%d</span></td><td class="mono">%s</td><td></td><td></td><td></td></tr>' % (i + 1, e(b[0])) for i, b in enumerate(BREAKDOWN))
    p_break = page('PRACTISE', 'Break down the command',
        '<p>Split each command line into its command, its options and its arguments. Write <i>none</i> if a part is missing. '
        'If an option takes a value, write the value with the option.</p>'
        '<table class="fill tall"><tr><th style="width:7mm"></th><th style="width:34%">Command line</th><th>Command</th><th>Options</th><th>Arguments</th></tr>' + rows + '</table>'
        '<h2>Rewrite it</h2><ol class="q" start="11">'
        '<li>Write ' + c('ls -l -a -h') + ' with the options combined.<div class="lines"><div></div></div></li>'
        '<li>Write ' + c('head -n 5 notes.txt') + ' using the long option ' + c('--lines') + ' instead.<div class="lines"><div></div></div></li></ol>')

    # PRACTISE spot the mistake
    items = ''
    for i, (typed, err, _, _) in enumerate(MISTAKES):
        items += ('<div class="mk"><span class="n">%d</span><div class="mkb">%s<div class="mkq"><div><b>What went wrong?</b><div class="lines"><div></div><div></div></div></div>'
                  '<div><b>Fixed command</b><div class="lines"><div></div></div></div></div></div></div>'
                  % (i + 1, term([('in', typed)] + [('out', x) for x in err])))
    p_mistake = page('PRACTISE', 'Spot the mistake',
        '<p>Each command went wrong. The error messages are exactly what real bash prints. Explain what went wrong and write the fixed command.</p>' + items)

    # PRACTISE read the help
    p_readhelp = page('PRACTISE', 'Read the help',
        '<p>This is the start of the output of ' + c('wc --help') + ' on a real Linux machine. Use it to answer the questions. You do not need to know wc already: that is the point.</p>'
        + term([('in', 'wc --help')] + [('out', x) for x in WC_HELP]) +
        '<ol class="q" style="margin-top:4mm">'
        '<li>What does wc stand for? (Hint: what does it count?)<div class="lines"><div></div></div></li>'
        '<li>Which option counts lines? Give the short and the long form.<div class="lines"><div></div></div></li>'
        '<li>In the usage line, what do the square brackets around <b>[FILE]</b> tell you?<div class="lines"><div></div><div></div></div></li>'
        '<li>What does the <b>...</b> after [FILE] tell you?<div class="lines"><div></div></div></li>'
        '<li>Write the command to count only the words in <b>essay.txt</b>.<div class="lines"><div></div></div></li>'
        '<li>Write the command to count the lines and the words in <b>essay.txt</b>, using combined short options.<div class="lines"><div></div></div></li>'
        '<li>What extra line does wc print if you give it two files, such as ' + c('wc -l a.txt b.txt') + '?<div class="lines"><div></div></div></li>'
        '<li>Which would you use to read about every wc option in full: ' + c('wc --help') + ' or ' + c('man wc') + '? Why?<div class="lines"><div></div><div></div></div></li></ol>')

    # PRACTISE which help
    rows = ''.join('<tr><td><span class="n">%d</span></td><td>%s</td><td class="blank3"></td></tr>' % (i + 1, e(s)) for i, (s, _) in enumerate(WHICH_HELP))
    p_which = page('PRACTISE', 'Which help, which key?',
        '<p>For each situation, write the command or key you would use. There may be more than one good answer.</p>'
        '<table class="fill tall"><tr><th style="width:7mm"></th><th>Situation</th><th style="width:42%">Command or key</th></tr>' + rows + '</table>'
        '<h2>Builtin or program?</h2><p>Some commands are built into bash; others are separate programs. Tick one for each. '
        'On a real machine, ' + c('type NAME') + ' tells you: for example <span class="mono">cd is a shell builtin</span>.</p>'
        '<table class="fill"><tr><th>Name</th><th style="width:22%">Builtin</th><th style="width:22%">Program</th></tr>'
        + ''.join('<tr><td class="mono">%s</td><td></td><td></td></tr>' % n for n in ('cd', 'ls', 'history', 'pwd', 'wc')) + '</table>'
        '<p class="sm">Careful: one of these is both. bash has a builtin version, and a separate program also exists.</p>')

    # PRACTISE write the command
    rows = ''.join('<tr><td><span class="n">%d</span></td><td>%s</td><td class="blank3"></td></tr>' % (i + 1, e(t)) for i, (t, _) in enumerate(WRITE))
    p_write = page('PRACTISE', 'Write the command',
        '<p>Write the command for each task. Then try each one in the practice terminal to check it.</p>'
        '<table class="fill tall"><tr><th style="width:7mm"></th><th>Task</th><th style="width:46%">Command</th></tr>' + rows + '</table>'
        '<h2>Challenge</h2><ol class="q" start="11">'
        '<li>You ran ' + c('ls -l /var/log') + ' a few minutes ago and have typed lots since. Describe two different ways to run it again without retyping it.<div class="lines"><div></div><div></div><div></div></div></li>'
        '<li>A colleague says "I don\'t need --help, I just Google everything". Give two reasons why built-in help is better on a server.<div class="lines"><div></div><div></div><div></div></div></li></ol>')

    # TEST quiz
    qs = ''.join('<li>%s<div class="opts">%s</div></li>' % (q, ''.join('<span>%s) %s</span>' % ('abcd'[j], o if '<' in o else e(o)) for j, o in enumerate(opts)))
                 for q, opts, _ in QUIZ)
    p_quiz = page('TEST', 'Quiz',
        '<div class="score">Score: ____ / %d</div><p>Circle the best answer.</p><ol class="q quiz">%s</ol>' % (len(QUIZ), qs))

    # ANSWERS
    a1 = '<h2>Page %d – read the prompt</h2><table><tr><th>Prompt</th><th>User</th><th>Host</th><th>Folder</th><th>Normal or root?</th></tr>%s</table>' % (
        p_prompt, ''.join('<tr><td class="mono">%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>' % tuple(e(x) for x in p) for p in PROMPTS))
    a1 += ('<p>1. learner@ellis:~$ and root@ellis:~#. ~ always means the current user\'s home folder: /home/learner for learner, /root for root. '
           '2. # means root, which can delete or change anything without being asked, so a mistake cannot be undone. '
           '3. /home/sam/Documents/reports.</p>')
    a1 += '<h2>Page %d – break down the command</h2><table><tr><th></th><th>Command line</th><th>Command</th><th>Options</th><th>Arguments</th></tr>%s</table>' % (
        p_break, ''.join('<tr><td>%d</td><td class="mono">%s</td><td>%s</td><td>%s</td><td>%s</td></tr>' % ((i + 1,) + tuple(e(x) for x in b)) for i, b in enumerate(BREAKDOWN)))
    a1 += '<p>11. ls -lah (any order, such as ls -alh, is right). 12. head --lines=5 notes.txt (head --lines 5 notes.txt also works).</p>'
    a1 += '<h2>Page %d – spot the mistake</h2><ol class="q">%s</ol>' % (
        p_mistake, ''.join('<li>%s <b>Fix:</b> <span class="mono">%s</span></li>' % (e(w), e(f)) for _, _, w, f in MISTAKES))

    a2 = ('<h2>Page %d – read the help</h2><ol class="q"><li>Word count.</li><li>-l or --lines.</li>'
          '<li>The file name is optional. With no FILE, wc reads standard input (what you type or what is piped in).</li>'
          '<li>You can give more than one file.</li><li>wc -w essay.txt</li><li>wc -lw essay.txt (or wc -wl essay.txt)</li>'
          '<li>A total line, adding up the counts for all the files.</li>'
          '<li>man wc: it is the full manual, with every option explained and details --help leaves out. --help is for a quick reminder.</li></ol>') % p_readhelp
    a2 += '<h2>Page %d – which help, which key?</h2><ol class="q">%s</ol>' % (p_which, ''.join('<li>%s</li>' % e(a) for _, a in WHICH_HELP))
    a2 += ('<p><b>Builtin or program:</b> cd builtin; ls program; history builtin; wc program; '
           'pwd is both (bash has a pwd builtin, and the program /usr/bin/pwd also exists; type pwd says "pwd is a shell builtin", because the builtin is used first).</p>')
    a2 += '<h2>Page %d – write the command</h2><ol class="q">%s</ol>' % (p_write, ''.join('<li><span class="mono">%s</span></li>' % e(a) for _, a in WRITE))
    a2 += ('<p>11. Any two of: press the up arrow until it appears, then Enter; press Ctrl+R and type part of it (such as var/log), then Enter; '
           'run history, find its number and type ! and the number (such as !42). '
           '12. Answers will vary. Good reasons: servers often have no browser or internet access; the built-in help matches the exact version installed; '
           'it is faster than switching windows; web answers may be for a different system or out of date.</p>')
    a2 += '<h2>Page %d – quiz</h2><p>%s</p>' % (p_quiz, ' &nbsp;·&nbsp; '.join('%d. %s' % (i + 1, a) for i, (_, _, a) in enumerate(QUIZ)))
    page('ANSWERS', 'Answers', '<div class="ans">%s</div>' % a1)
    page('ANSWERS', 'Answers (continued)', '<div class="ans">%s</div>' % a2)

    qr = qr_svg('https://' + TOOL_URL)
    last = ('<h1>Practise on screen</h1><div class="rule"></div><div class="qrrow"><div class="qr">%s</div><div><p class="lead">Open the free Linux practice terminal. '
            'It runs in the browser, so there is nothing to install and nothing can be broken. Complete its ten missions on the shell, the prompt, options, '
            'man and --help, history and Tab completion.</p><p class="url">https://%s</p></div></div>'
            '<h2>Next in the series</h2><p>Linux 2: Navigating · Linux 3: Files and Folders · Linux 4: Viewing and Searching · Linux 5: Permissions and Users, '
            'and more in the Adult IT Skills section.</p>'
            '<h1 style="margin-top:12mm">Terms of use</h1><div class="rule"></div>'
            '<p>This pack is for one teacher, tutor or learner. You may print and copy it for your own classes or for your own study.</p>'
            '<p>Please do not share, resell or upload this pack, or any part of it, to any website, shared drive or file-sharing service. Colleagues are welcome to buy their own copy.</p>'
            '<p>Linux is a registered trademark of Linus Torvalds. This pack is not affiliated with or endorsed by any Linux distribution.</p>'
            '<p>© Ellis Knowledge Studio. All rights reserved.</p>'
            '<p style="margin-top:6mm"><b>More packs:</b> ellisknowledgestudio.com/educational-resources</p>' % (qr, TOOL_URL))

    cover_term = term([('in', 'whoami'), ('out', 'learner'), ('in', 'ls -la'), ('out', 'total 24'),
                       ('out', 'drwxr-xr-x 5 learner learner 4096 Jun  4 09:12 .'),
                       ('out', 'drwxr-xr-x 3 root    root    4096 Jun  4 09:10 ..'),
                       ('out', '-rw-r--r-- 1 learner learner  220 Jun  4 09:10 .bashrc'),
                       ('out', 'drwxr-xr-x 2 learner learner 4096 Jun  4 09:12 Documents'),
                       ('in', 'man ls'), ('raw', '<span class="pr">learner@ellis:~$</span> <span class="cur"></span>')])
    css = history.CSS + EXTRA_CSS
    doc = ['<!DOCTYPE html><html lang="en-GB"><head><meta charset="UTF-8"><title>%s</title><style>%s\n%s\n%s\n:root{--era:%s}</style></head><body>' % (
        TITLE, history.fonts_css(fonts), mono_css(fonts), css, ACCENT)]
    doc.append('<div class="page cover"><div class="band"><div class="eyebrow">ELLIS KNOWLEDGE STUDIO · ADULT IT SKILLS · LINUX 1</div><h1>The Shell and<br>Getting Help</h1>'
               '<div class="dates">Prompts, commands, options, man and --help</div></div><div class="cterm">%s</div>'
               '<div class="chips"><span>Ages 16+</span><span>College · Adult learners</span><span>Real bash commands</span><span>Learn · Practise · Test · Answers</span></div>'
               '<div class="works"><div class="cqr">%s</div>Works with the free Linux practice terminal at %s</div><div class="brand">Ellis Knowledge Studio</div></div>'
               % (cover_term, qr, TOOL_URL))
    for n, (tag, heading, body) in enumerate(pages, 2):
        doc.append('<div class="page"><span class="tag">%s</span><h1>%s</h1><div class="rule"></div>%s<div class="foot"><span>%s · © Ellis Knowledge Studio</span><span>%s</span><span>Page %d</span></div></div>'
                   % (tag, e(heading), body, TITLE, TOOL_URL, n))
    doc.append('<div class="page">%s<div class="foot"><span>%s · © Ellis Knowledge Studio</span><span>%s</span><span>Page %d</span></div></div></body></html>' % (last, TITLE, TOOL_URL, len(pages) + 2))
    os.makedirs(os.path.join(out, 'html'), exist_ok=True)
    fname = '%s - A4' % FILE_TITLE
    open(os.path.join(out, 'html', fname + '.html'), 'w', encoding='utf-8').write(''.join(doc))
    return {'file': fname, 'pages_inside': len(pages), 'pages_total': len(pages) + 2}


def mono_css(fonts):
    out = []
    for w in (400, 700):
        path = os.path.join(fonts, '@fontsource', 'jetbrains-mono', 'files', 'jetbrains-mono-latin-%d-normal.woff2' % w)
        if os.path.exists(path):
            out.append("@font-face{font-family:'JetBrains Mono';font-weight:%d;src:url('file://%s') format('woff2')}" % (w, os.path.abspath(path)))
    return '\n'.join(out)


EXTRA_CSS = """
code, .mono, .tx { font-family: 'JetBrains Mono', ui-monospace, monospace; }
code { font-size: .9em; background: #EEF1F7; border: .2mm solid #C9D1E0; border-radius: 1mm; padding: 0 1mm; white-space: nowrap; }
.mono { font-size: 9.2pt; }
.sm { font-size: 8.8pt; color: #4A5673; }
.tw { border-radius: 2.5mm; overflow: hidden; border: .35mm solid #26356b; background: #0A1330; }
.tb { display: flex; align-items: center; gap: 1.4mm; padding: 1.4mm 3mm; background: #1A2550; color: #C7D2EE; font-size: 8pt; font-weight: 700; }
.tb i { display: inline-block; width: 2.6mm; height: 2.6mm; border-radius: 99px; background: #5B6CA8; }
.tb span { margin-left: 2mm; }
.tx { padding: 2.4mm 3.6mm 2.8mm; color: #F7F9FC; font-size: 9pt; line-height: 1.5; white-space: pre; }
.tx .o { color: #D7DEEF; }
.pr { color: #4CC38A; font-weight: 700; }
.kb { display: inline-block; margin-left: 1.2mm; padding: 0 1.4mm; border-radius: 1mm; background: #F4B942; color: #0A1330; font-family: 'Nunito Sans', sans-serif; font-weight: 800; font-size: 7.5pt; }
.cur { display: inline-block; width: 2.2mm; height: 4mm; background: #4CC38A; vertical-align: -.8mm; }
.three { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4mm; margin: 2mm 0 1mm; }
.def { border: .35mm solid #C9D1E0; border-top: 2.2mm solid var(--era); border-radius: 2.5mm; padding: 2.4mm 3.4mm 1.6mm; font-size: 9.6pt; }
.def h3 { font-size: 13pt; margin-bottom: 1mm; }
.anat { font-family: 'JetBrains Mono', monospace; font-weight: 700; font-size: 22pt; text-align: center; margin: 2mm 0 3mm; letter-spacing: .02em; }
.anat.big { font-size: 26pt; margin: 3mm 0 4mm; }
.anat span { padding: 0 1.2mm; border-radius: 1.5mm; }
.anat .sep { color: #8C97AB; padding: 0; }
.a1, .k1 { background: #D6E8FF; } .a2, .k2 { background: #FFE2C2; } .a3, .k3 { background: #D3F2E2; } .a4, .k4 { background: #F1DDFF; }
.k1, .k2, .k3, .k4 { font-family: 'JetBrains Mono', monospace; font-weight: 700; padding: 0 1.2mm; border-radius: 1mm; }
.kv td:first-child { width: 26mm; }
ul.t { margin: 0; padding-left: 5mm; font-size: 9.8pt; } ul.t li { margin-bottom: 1.4mm; }
.keys td, .keys th { font-size: 9.4pt; padding: 1.1mm 2mm; }
.fill td { height: 11mm; vertical-align: middle; }
.fill.tall td { height: 13.5mm; }
td.blank3 { width: 42%; }
.mk { display: flex; gap: 2.5mm; margin-bottom: 1.6mm; }
.mk .n { flex: none; margin-top: 1.5mm; }
.mkb { flex: 1; }
.mkb .tx { font-size: 8.6pt; padding: 1.6mm 3mm 1.8mm; }
.mkb .tb { padding: .9mm 3mm; }
.mkq { display: grid; grid-template-columns: 1.6fr 1fr; gap: 5mm; margin-top: 1mm; font-size: 9.4pt; }
.mkq .lines div { height: 5.6mm; }
.quiz > li { margin-bottom: 2.4mm; }
.quiz .opts { grid-template-columns: 1fr 1fr; }
.ans { font-size: 9pt; }
.ans table td, .ans table th { font-size: 8.6pt; padding: 1mm 1.8mm; }
.ans .mono { font-size: 8.4pt; }
.ans ol.q > li { margin-bottom: .9mm; }
.qrrow { display: flex; gap: 7mm; align-items: center; }
.qr svg, .cqr svg { display: block; width: 100%; height: 100%; }
.qr { flex: none; width: 38mm; height: 38mm; }
.cover .cterm { padding: 9mm 17mm 8mm; }
.cover .cterm .tx { font-size: 10.5pt; }
.cover .works { display: flex; flex-direction: column; align-items: center; gap: 3mm; margin-top: 8mm; }
.cqr { width: 30mm; height: 30mm; background: #fff; padding: 1.5mm; border-radius: 2mm; }
"""


def main():
    out, fonts = sys.argv[1], sys.argv[2]
    if os.path.abspath(out).startswith(ROOT + os.sep):
        sys.exit('OUT must be outside the repo: the pack is a paid product and the repo is public.')
    r = build(out, fonts)
    print('%s: %d pages inside (+ cover and terms), %d pages in all' % (r['file'], r['pages_inside'], r['pages_total']))


if __name__ == '__main__':
    main()
