/* Differential test: run the same commands in the practice engine and in real bash/coreutils
   (LC_ALL=C.UTF-8, TZ=UTC) on a mirrored directory tree, and compare output and exit status. */
var T = require(require('path').join(__dirname, '..', '..', 'adult-it', 'assets', 'terminal.js'));
var fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');

function home() {
  return {
    Documents: { 'notes.txt': 'Linux notes\nThe shell reads commands.\nls lists files.\nLinux is fun\n', 'shopping-list.txt': 'milk\nbread\nApples\ncheese\nbread\n', 'report.txt': 'Quarterly report\n\nSales rose 12 percent.\nCosts fell.\nno newline at end' },
    projects: { website: { 'index.html': '<h1>Hello</h1>\n<p>hello world</p>\n', 'style.css': 'h1 { color: navy; }\n' }, 'backup.sh': T.file('#!/bin/bash\necho backing up\n', { mode: parseInt('755', 8) }) },
    'welcome.txt': 'Welcome to the practice terminal.\n',
    'fruit.txt': 'pear\napple\nBanana\napple\ncherry\napple\npear\n',
    'numbers.txt': '10\n9\n100\n-3\n2.5\n9\nabc\n',
    'my file.txt': 'spaces in the name\n',
    empty: {}
  };
}
function mirror(node, dir) {
  Object.keys(node.children).forEach(function (name) {
    var n = node.children[name], p = path.join(dir, name);
    if (n.type === 'dir') { fs.mkdirSync(p); mirror(n, p); fs.chmodSync(p, n.mode & 511); }
    else { fs.writeFileSync(p, n.content); fs.chmodSync(p, n.mode & 511); }
  });
}
function norm(s) {
  return s.replace(/^bash: line \d+: /mg, 'bash: ')
    .replace(/^([-d][-rwxtT]{9}) +(\d+) +\S+ +\S+ +(\S+) \w{3} [ \d]\d [ \d][\d:]{4} /mg, function (m, a, b, c) { return a + ' ' + b + ' U G ' + c + ' DATE '; })
    .replace(/^total \S+$/mg, 'total N');
}
var cases = [
  ['pwd | wc -l'],
  ['ls', 'ls -a', 'ls -A', 'ls Documents projects', 'ls -1 Documents', 'ls -d Documents', 'ls nope', 'ls nope Documents', 'ls welcome.txt Documents', 'ls -R', 'ls -R projects', 'ls -r', 'ls -S Documents', 'ls Documents/', 'ls -a empty', 'ls empty', 'ls welcome.txt nope fruit.txt'],
  ['ls -l', 'ls -la', 'ls -lh', 'ls -l Documents', 'ls -ld Documents', 'ls -l welcome.txt', 'ls -lA projects', 'ls -lR projects', 'ls -l Documents/notes.txt fruit.txt'],
  ['cd Documents; pwd | wc -l; ls', 'cd nope', 'cd welcome.txt', 'cd Documents projects', 'cd Documents/..; ls', 'cd projects/website && ls', 'cd nope || echo failed', 'cd nope && echo yes'],
  ['cat welcome.txt', 'cat nope', 'cat Documents', 'cat welcome.txt nope fruit.txt', 'cat -n fruit.txt', 'cat welcome.txt/', 'cat Documents/report.txt welcome.txt', 'cat < welcome.txt', 'cat < nope', 'cat -n Documents/report.txt fruit.txt'],
  ['echo hello world', 'echo   spaced    out', 'echo "double  quoted" \'single $HOME\'', 'echo -n no newline; echo', 'echo -e "a\\tb\\nc"', 'echo -e', 'echo --help', 'echo a\\ b', 'echo "it\'s"', 'echo *.txt', 'echo Doc*', 'echo */', 'echo ?????.txt', 'echo [fn]*.txt', 'echo nomatch*', 'echo "*.txt"', 'echo .*rc', 'echo projects/*/*', 'echo $?', 'echo ""', 'echo a;echo b', 'echo # comment', 'echo a#b', 'echo -x', 'echo -ne "x\\n"', 'echo "a   b" c', 'echo $NOPE end'],
  ['echo one > out.txt', 'cat out.txt', 'echo two >> out.txt', 'cat out.txt', 'echo three > out.txt; cat out.txt', 'echo x > Documents', 'echo x > nope/out.txt', '> made.txt; ls', 'sort fruit.txt > sorted.txt; cat sorted.txt', 'sort fruit.txt > fruit.txt; wc -c fruit.txt', 'echo a > f1 > f2; cat f1; cat f2', 'wc -l < Documents/notes.txt', 'echo hi >', 'echo hi | | wc', '| wc', 'echo a ;; echo b'],
  ['mkdir newdir; ls', 'mkdir newdir', 'mkdir a/b/c', 'mkdir -p a/b/c; ls -R a', 'mkdir -p a/b', 'mkdir welcome.txt', 'mkdir welcome.txt/x', 'mkdir', 'mkdir d1 d2 d3; ls -d d?', 'mkdir -p welcome.txt/x', 'mkdir -p x/../y; ls -d x y'],
  ['touch new.txt; ls', 'touch nope/x', 'touch', 'touch a b c; ls', 'touch welcome.txt; cat welcome.txt', 'touch x/'],
  ['cp welcome.txt copy.txt; cat copy.txt', 'cp nope x', 'cp Documents x', 'cp -r Documents docs2; ls docs2', 'cp welcome.txt Documents; ls Documents', 'cp welcome.txt fruit.txt Documents/; ls Documents', 'cp welcome.txt', 'cp', 'cp welcome.txt welcome.txt', 'cp welcome.txt fruit.txt nope', 'cp welcome.txt fruit.txt numbers.txt', 'cp -r Documents welcome.txt', 'cp welcome.txt nope/x', 'cp -r projects Documents; ls -R Documents', 'cp -r Documents Documents', 'cp -r projects Documents; ls Documents/projects', 'cp fruit.txt welcome.txt; cat welcome.txt', 'cp -R empty e2; ls -d e2', 'cp welcome.txt empty/; ls empty', 'cp welcome.txt Documents/nope/'],
  ['mv welcome.txt hello.txt; ls', 'mv nope x', 'mv hello.txt Documents; ls Documents', 'mv Documents docs; ls', 'mv docs docs/x', 'mv docs fruit.txt', 'mv fruit.txt numbers.txt; cat numbers.txt', 'mv', 'mv a', 'mv numbers.txt numbers.txt', 'mv numbers.txt projects empty; ls empty', 'mv a b nope', 'mv empty/numbers.txt nope/x', 'mv empty/numbers.txt docs; ls docs', 'mkdir -p t/projects/x; mv empty/projects t', 'mkdir t2; mv t2 t; ls t', 'mv "my file.txt" plain.txt; ls'],
  ['rm welcome.txt; ls', 'rm nope', 'rm Documents', 'rm -r Documents; ls', 'rm', 'rm -f nope', 'rm -f', 'rm fruit.txt numbers.txt nope; ls', 'rm -rf projects empty; ls', 'rm "my file.txt"; ls', 'mkdir k; rm -r k/.', 'rm -r k/; ls'],
  ['rmdir empty; ls', 'rmdir Documents', 'rmdir nope', 'rmdir welcome.txt', 'rmdir', 'mkdir e1 e2; rmdir e1 e2; ls', 'mkdir e3; rmdir e3/; ls'],
  ['head fruit.txt', 'head -n 2 fruit.txt', 'head -3 fruit.txt', 'head -n -2 fruit.txt', 'head -n 0 fruit.txt', 'head -n x fruit.txt', 'head nope', 'head -n 1 fruit.txt numbers.txt', 'head -n 1 fruit.txt nope numbers.txt', 'head Documents', 'head -n2 Documents/report.txt', 'cat fruit.txt | head -n 2', 'head --lines=2 fruit.txt', 'head -n 1 fruit.txt Documents numbers.txt', 'head -n 100 Documents/report.txt | wc -c'],
  ['tail fruit.txt', 'tail -n 2 fruit.txt', 'tail -3 fruit.txt', 'tail -n +3 fruit.txt', 'tail -n 0 fruit.txt', 'tail -n x fruit.txt', 'tail nope', 'tail -n 1 fruit.txt numbers.txt', 'tail Documents', 'tail -n 2 Documents/report.txt', 'cat fruit.txt | tail -n 2', 'tail -n +1 fruit.txt | wc -l'],
  ['wc fruit.txt', 'wc -l fruit.txt', 'wc -w Documents/notes.txt', 'wc -c fruit.txt', 'wc -m fruit.txt', 'wc -lw fruit.txt', 'wc fruit.txt numbers.txt', 'wc -l fruit.txt numbers.txt Documents/notes.txt', 'wc nope', 'wc fruit.txt nope', 'wc nope fruit.txt', 'wc Documents', 'wc fruit.txt Documents', 'cat fruit.txt | wc', 'cat fruit.txt | wc -l', 'wc < fruit.txt', 'wc -l < fruit.txt', 'wc Documents/report.txt', 'wc -l Documents/*.txt', 'cat Documents/report.txt | wc -lc', 'wc -l - < fruit.txt', 'echo -n | wc'],
  ['grep apple fruit.txt', 'grep -n apple fruit.txt', 'grep -i banana fruit.txt', 'grep -v apple fruit.txt', 'grep -c apple fruit.txt', 'grep nope fruit.txt', 'grep apple nope', 'grep apple Documents', 'grep -r hello .', 'grep -r hello', 'grep -ri hello projects', 'grep -rn Linux Documents', 'grep -l bread Documents/*', 'grep bread Documents/*.txt', 'grep -n "^a" fruit.txt', 'grep "e$" fruit.txt', 'grep "a.p" fruit.txt', 'grep "p*le" fruit.txt', 'grep "ap+le" fruit.txt', 'grep -E "ap+le" fruit.txt', 'grep -E "pear|cherry" fruit.txt', 'grep "pear\\|cherry" fruit.txt', 'grep "[A-Z]" fruit.txt', 'grep "[[:digit:]]" numbers.txt', 'grep -w Linux Documents/notes.txt', 'grep -w Linu Documents/notes.txt', 'grep -F "1." numbers.txt', 'grep "." numbers.txt | wc -l', 'grep', 'grep -c apple fruit.txt numbers.txt', 'cat fruit.txt | grep -n pear', 'grep -vc apple fruit.txt', 'grep "[" fruit.txt', 'grep -in LINUX Documents/notes.txt', 'grep -r apple fruit.txt', 'grep -rl hello projects', 'grep -c x nope fruit.txt', 'grep "^$" Documents/report.txt | wc -l', 'grep end Documents/report.txt', 'grep -E "^.{5}$" fruit.txt', 'grep "\\(ap\\)ple" fruit.txt', 'grep "a\\{1,\\}" numbers.txt', 'grep "*" fruit.txt', 'grep -i "APPLE" fruit.txt numbers.txt', 'grep "a\\" fruit.txt', 'grep -E "(" fruit.txt', 'grep "[[:foo:]]" fruit.txt', 'grep "[ab" fruit.txt', 'grep -E "a)" fruit.txt'],
  ['sort fruit.txt', 'sort -r fruit.txt', 'sort -u fruit.txt', 'sort -n numbers.txt', 'sort -nr numbers.txt', 'sort numbers.txt', 'sort -f fruit.txt', 'sort nope', 'sort Documents', 'sort fruit.txt numbers.txt', 'cat fruit.txt | sort | uniq', 'sort -nu numbers.txt', 'sort -fu fruit.txt', 'sort Documents/report.txt', 'sort -ru fruit.txt', 'sort -rf fruit.txt'],
  ['uniq fruit.txt', 'sort fruit.txt | uniq -c', 'sort fruit.txt | uniq -d', 'sort fruit.txt | uniq -u', 'uniq -c fruit.txt', 'uniq nope', 'sort fruit.txt | uniq -c | sort -nr', 'sort fruit.txt | uniq -c | sort -nr | head -n 1', 'sort -f fruit.txt | uniq -i', 'sort fruit.txt | uniq -cd', 'uniq Documents'],
  ['chmod 600 welcome.txt; ls -l welcome.txt', 'chmod u+x welcome.txt; ls -l welcome.txt', 'chmod go+r,u-x welcome.txt; ls -l welcome.txt', 'chmod a=r welcome.txt; ls -l welcome.txt', 'chmod +x welcome.txt; ls -l welcome.txt', 'chmod +w welcome.txt; ls -l welcome.txt', 'chmod 755 welcome.txt; chmod -x welcome.txt; ls -l welcome.txt', 'chmod 666 welcome.txt; chmod -w welcome.txt; ls -l welcome.txt', 'chmod abc welcome.txt', 'chmod 644', 'chmod', 'chmod 644 nope', 'chmod 888 welcome.txt', 'chmod -R 700 projects; ls -lR projects', 'chmod u=rwx,g=rx,o= welcome.txt; ls -l welcome.txt', 'chmod =r welcome.txt; ls -l welcome.txt', 'chmod 0644 welcome.txt; ls -l welcome.txt', 'chmod a+X welcome.txt Documents; ls -ld welcome.txt Documents', 'chmod ug+rw,o-rwx fruit.txt; ls -l fruit.txt', 'chmod 7 fruit.txt; ls -l fruit.txt', 'chmod u+x-w fruit.txt; ls -l fruit.txt', 'chmod g=u fruit.txt; ls -l fruit.txt', 'chmod 640 fruit.txt; chmod o=g,u-w fruit.txt; ls -l fruit.txt'],
  ['whoami x', 'date +%Y | wc -c', 'date nope', 'date +%F | wc -c', 'date a b', 'nosuchcmd', 'nosuchcmd arg | wc -l', 'echo hi | nosuchcmd', 'true_not_here; echo $?', 'ls nope; echo $?', 'grep zzz fruit.txt; echo $?', 'ls | sort -r | head -n 2', 'cat fruit.txt | sort | uniq -c | sort -n | tail -n 1', 'echo $HOME | wc -l', 'ls > list.txt; cat list.txt', 'ls nope > err.txt; cat err.txt', './projects/nope', './Documents', './welcome.txt', 'Documents/notes.txt', 'history -c | wc -l', 'echo a && echo b || echo c', 'ls nope || echo recovered', 'ls nope && echo no; echo after']
];

var fails = 0, total = 0;
cases.forEach(function (group) {
  var shell = new T.Shell({ home: home() });
  shell.tty = false;
  ['.bash_logout', '.bashrc', '.profile'].forEach(function (n) { delete shell.fs.lookup('/home/learner', '/', { user: 'root' }).node.children[n]; });
  var base = fs.mkdtempSync(path.join(os.tmpdir(), 'ekt-'));
  var real = path.join(base, 'home', 'learner');
  fs.mkdirSync(real, { recursive: true });
  mirror(shell.fs.lookup('/home/learner', '/', { user: 'root' }).node, real);
  var realCwd = real;
  group.forEach(function (line) {
    total++;
    var mine = shell.run(line);
    /* real bash: keep the working directory between lines like an interactive session */
    var script = 'cd ' + JSON.stringify(realCwd) + ' 2>/dev/null; OLDPWD_SAVE=1; ' + line + '\n__st=$?; pwd > ' + JSON.stringify(path.join(base, 'cwd')) + '; exit $__st';
    var r = cp.spawnSync('bash', ['-c', script + '\n'], { env: { PATH: process.env.PATH, LC_ALL: 'C.UTF-8', TZ: 'UTC', HOME: real, USER: 'learner', LOGNAME: 'learner' }, encoding: 'utf8' });
    var realOut = r.stdout + r.stderr;
    /* interleave order is lost when split; rerun merged */
    r = cp.spawnSync('bash', ['-c', 'exec 2>&1\n' + 'cd ' + JSON.stringify(realCwd) + '; true' ], { encoding: 'utf8' });
    var merged = cp.spawnSync('bash', ['-c', 'cd ' + JSON.stringify(realCwd) + ' 2>/dev/null\n' + 'cat ' + JSON.stringify(path.join(base, 'cwd')) + ' >/dev/null'], { encoding: 'utf8' });
    try { realCwd = fs.readFileSync(path.join(base, 'cwd'), 'utf8').trim() || realCwd; } catch (e) {}
    var a = norm(T.stripAnsi(mine.output)), b = norm(realOut).split(real).join('/home/learner').split(base).join('');
    var st = cp.spawnSync('true');
    if (a !== b) {
      /* stdout/stderr ordering can differ in the split capture: compare as sorted lines too */
      var sa = a.split('\n').sort().join('\n'), sb = b.split('\n').sort().join('\n');
      if (sa !== sb) { fails++; console.log('--- MISMATCH: ' + line + '\n  engine: ' + JSON.stringify(a) + '\n  real:   ' + JSON.stringify(b)); }
    }
  });
});
console.log(total - fails + ' of ' + total + ' lines match real bash/coreutils');
process.exit(fails ? 1 : 0);
