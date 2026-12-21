var T = require(require('path').join(__dirname, '..', '..', 'adult-it', 'assets', 'terminal.js'));
var assert = require('assert'); var n = 0;
function sh(extra) { return new T.Shell({ home: extra || { Documents: { 'a.txt': 'alpha\n', 'b.txt': 'beta\n' }, Downloads: {}, 'welcome-to-the-terminal.txt': 'hi\n', 'my file.txt': 'x\n', 'script.sh': T.file('echo hi\n', { mode: parseInt('755', 8) }) } }); }
function out(s, line) { return T.stripAnsi(s.run(line).output); }
function eq(a, b, msg) { n++; assert.strictEqual(a, b, msg); }
var s = sh();
/* paths */
eq(out(s, 'pwd'), '/home/learner\n');
out(s, 'cd Documents'); eq(s.cwd, '/home/learner/Documents');
out(s, 'cd ..'); eq(s.cwd, '/home/learner');
out(s, 'cd ./Documents/../Downloads'); eq(s.cwd, '/home/learner/Downloads');
out(s, 'cd ~'); eq(s.cwd, '/home/learner');
out(s, 'cd /etc'); eq(s.cwd, '/etc'); eq(T.stripAnsi(s.prompt()), 'learner@ellis:/etc$ ');
eq(out(s, 'cd -'), '/home/learner\n'); eq(s.cwd, '/home/learner');
out(s, 'cd ~/Documents'); eq(T.stripAnsi(s.prompt()), 'learner@ellis:~/Documents$ ');
out(s, 'cd /'); eq(out(s, 'cd ..; pwd'), '/\n'); out(s, 'cd');
eq(out(s, 'cat ~/Documents/a.txt /home/learner/Documents/../Documents/b.txt'), 'alpha\nbeta\n');
eq(out(s, 'echo $HOME $USER $PWD'), '/home/learner learner /home/learner\n');
/* permissions as an ordinary user */
eq(out(s, 'cat /etc/shadow'), 'cat: /etc/shadow: Permission denied\n');
eq(out(s, 'ls /root'), "ls: cannot open directory '/root': Permission denied\n");
eq(out(s, 'cd /root'), 'bash: cd: /root: Permission denied\n');
eq(out(s, 'touch /etc/new'), "touch: cannot touch '/etc/new': Permission denied\n");
eq(out(s, 'mkdir /opt/x'), 'mkdir: cannot create directory \u2018/opt/x\u2019: Permission denied\n');
eq(out(s, 'rm /etc/hosts'), "rm: cannot remove '/etc/hosts': Permission denied\n");
eq(out(s, 'echo x > /etc/hosts'), 'bash: /etc/hosts: Permission denied\n');
eq(out(s, 'echo x >> /etc/passwd'), 'bash: /etc/passwd: Permission denied\n');
eq(out(s, 'chmod 777 /etc/hosts'), "chmod: changing permissions of '/etc/hosts': Operation not permitted\n");
eq(out(s, 'mv /etc/hosts x'), "mv: cannot move '/etc/hosts' to 'x': Permission denied\n");
eq(out(s, 'cp /etc/shadow x'), "cp: cannot open '/etc/shadow' for reading: Permission denied\n");
eq(out(s, 'cp /etc/hosts h; cat h'), '127.0.0.1\tlocalhost\n127.0.1.1\tellis\n');
eq(out(s, 'ls -l h').replace(/\w{3} [ \d]\d \d\d:\d\d/, 'D'), '-rw-r--r-- 1 learner learner 36 D h\n');
eq(out(s, 'touch /tmp/t; ls /tmp'), 't\n');
eq(out(s, 'ls -ld /tmp').substring(0, 10), 'drwxrwxrwt');
out(s, 'chmod 000 h'); eq(out(s, 'cat h'), 'cat: h: Permission denied\n');
eq(out(s, 'echo y > h'), 'bash: h: Permission denied\n');
eq(out(s, 'ls -l h').substring(0, 10), '----------');
out(s, 'chmod u+r h'); eq(out(s, 'cat h | wc -l'), '2\n');
out(s, 'mkdir locked; touch locked/f; chmod 500 locked');
eq(out(s, 'touch locked/g'), "touch: cannot touch 'locked/g': Permission denied\n");
eq(out(s, 'rm locked/f'), "rm: cannot remove 'locked/f': Permission denied\n");
out(s, 'chmod 300 locked'); eq(out(s, 'ls locked'), "ls: cannot open directory 'locked': Permission denied\n");
out(s, 'chmod 600 locked'); eq(out(s, 'cat locked/f'), 'cat: locked/f: Permission denied\n');
eq(out(s, './script.sh').indexOf('[practice terminal]'), 0);
eq(out(s, './Documents/a.txt'), 'bash: ./Documents/a.txt: Permission denied\n');
/* tty-only behaviour */
s = sh();
eq(out(s, 'ls'), " Documents   Downloads  'my file.txt'   script.sh   welcome-to-the-terminal.txt\n");
eq(s.run('ls').output.indexOf('\x1b[01;34mDocuments\x1b[0m') >= 0, true);
eq(s.run('ls').output.indexOf('\x1b[01;32mscript.sh\x1b[0m') >= 0, true);
eq(s.run('grep -n alp Documents/a.txt').output, '\x1b[32m1\x1b[0m\x1b[36m:\x1b[0m\x1b[01;31malp\x1b[0mha\n');
eq(out(s, 'ls | head -n 2'), 'Documents\nDownloads\n');
eq(out(s, 'cat "my file.txt" my\\ file.txt \'my file.txt\''), 'x\nx\nx\n');
eq(s.run('clear').clear, true);
eq(s.run('echo -n abc').output, 'abc');
/* things that must say plainly they are unsupported */
['cat', 'grep x', 'sort', 'wc', 'sudo ls', 'ls 2> e', 'ls &', 'echo $(pwd)', 'X=1', 'echo "abc', 'cat << EOF', '!!', 'echo {a,b}', 'rm -i x', 'ls |', 'chmod u+s script.sh', 'man -k ls', 'history -w', 'vim x', 'exit'].forEach(function (c) {
  n++; assert.ok(/\[practice terminal\]|not supported in this practice terminal/.test(out(s, c)), 'should be flagged: ' + c + ' -> ' + out(s, c));
});
/* history */
s = sh(); out(s, 'pwd'); out(s, 'pwd'); out(s, ' ls'); out(s, 'whoami');
eq(out(s, 'history'), '    1  pwd\n    2  whoami\n    3  history\n');
eq(out(s, 'history 1'), '    4  history 1\n');
eq(out(s, 'history x'), 'bash: history: x: numeric argument required\n');
/* help and man */
eq(out(s, 'man'), "What manual page do you want?\nFor example, try 'man man'.\n");
eq(out(s, 'man nosuch'), 'No manual entry for nosuch\n');
eq(/^No manual entry for cd\n\[practice terminal\]/.test(out(s, 'man cd')), true);
eq(/^cd: cd \[-L\|\[-P \[-e\]\] \[-@\]\] \[dir\]\n    Change the shell working directory\./.test(out(s, 'help cd')), true);
eq(s.run('cd --help').status, 2);
eq(out(s, 'help ls'), 'bash: help: no help topics match \x60ls\'.  Try \x60help help\' or \x60man -k ls\' or \x60info ls\'.\n');
eq(out(s, 'echo --help'), '--help\n');
Object.keys(T.modes.bash.commands).forEach(function (c) {
  var def = T.modes.bash.commands[c];
  if (def.builtin) { if (c !== 'echo') { n++; assert.ok(out(s, 'help ' + c).indexOf(c + ': ') === 0, 'help ' + c); } return; }
  n++; assert.ok(out(s, c + ' --help').indexOf('Usage: ' + c) === 0, c + ' --help');
  n++; assert.ok(out(s, 'man ' + c).indexOf(c.toUpperCase() + '(1)') === 0, 'man ' + c);
});
eq(out(s, 'date +%Y'), String(new Date().getUTCFullYear()) + '\n');
eq(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) [ \d]\d \d\d:\d\d:\d\d UTC \d{4}\n$/.test(out(s, 'date')), true);
eq(out(s, 'whoami; hostname'), 'learner\nellis\n');
/* Tab completion */
s = sh();
function comp(line) { var r = s.complete(line, line.length); return r.line + '|' + r.list.join(','); }
eq(comp('cat w'), 'cat welcome-to-the-terminal.txt |');
eq(comp('cat D'), 'cat Do|Documents/,Downloads/');
eq(comp('cat Doc'), 'cat Documents/|');
eq(comp('cat Documents/'), 'cat Documents/|a.txt,b.txt');
eq(comp('cat Documents/a'), 'cat Documents/a.txt |');
eq(comp('cd '), 'cd Do|Documents/,Downloads/');
eq(comp('cat m'), 'cat my\\ file.txt |');
eq(comp('who'), 'whoami |');
eq(comp('h'), 'h|head,help,history,hostname');
eq(comp('ls | so'), 'ls | sort |');
eq(comp('cat ~/Doc'), 'cat ~/Documents/|');
eq(comp('cat /e'), 'cat /etc/|');
eq(comp('cat .b'), 'cat .bash|.bash_logout,.bashrc');
eq(comp('cat zzz'), 'cat zzz|');
eq(comp('cat /root/'), 'cat /root/|');
eq(out(s, 'cat my\\ file.txt'), 'x\n');
/* reset gives a clean file system */
out(s, 'rm -r Documents'); eq(sh().isDir('/home/learner/Documents'), true);
/* mission helpers */
s = sh(); eq(s.modeOf('script.sh'), '755'); eq(s.readFile('Documents/a.txt'), 'alpha\n'); eq(s.exists('nope'), false);
var r = s.run('ls -l Documents | wc -l'); eq(JSON.stringify(s.lastCommands), '[["ls","-l","Documents"],["wc","-l"]]');
/* extension point: a second mode with an object pipeline */
T.defineMode('demo', {
  init: function (shell) { shell.env = {}; }, prompt: function () { return 'PS> '; },
  combine: function (chunks) { return chunks; },
  render: function (v) { return JSON.stringify(v) + '\n'; },
  complete: function (sh2, line, cur) { return { line: line, cursor: cur, list: [] }; },
  execute: function (shell, line, io) {
    var mode = this, stages = line.split('|').map(function (part) {
      var name = part.trim();
      return { run: function (ctx) { return mode.commands[name].run(ctx); } };
    });
    return T.runPipeline(mode, stages, io);
  }
});
T.defineCommand('demo', 'Get-Thing', { run: function (ctx) { ctx.emit({ Name: 'a', Size: 3 }); ctx.emit({ Name: 'b', Size: 9 }); return 0; } });
T.defineCommand('demo', 'Big', { run: function (ctx) { ctx.input.forEach(function (o) { if (o.Size > 5) { ctx.emit(o); } }); return 0; } });
var d = new T.Shell({ mode: 'demo' });
eq(d.run('Get-Thing | Big').output, '{"Name":"b","Size":9}\n');
console.log(n + ' unit checks passed');
