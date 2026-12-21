/* ls column layout and name quoting, compared with real "ls -C -w N -T 0 --quoting-style=shell-escape". */
var T = require(require('path').join(__dirname, '..', '..', 'adult-it', 'assets', 'terminal.js'));
var fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
var sets = [
  ['a', 'b', 'c'],
  ['Documents', 'Downloads', 'Pictures', 'projects', 'welcome.txt', 'notes.txt', 'a-very-long-file-name-indeed.txt', 'x', 'yy', 'zzz', 'report-draft-final-v2.txt', 'todo'],
  ['one', 'two words.txt', 'three', "it's.txt", 'four'],
  ['f01', 'f02', 'f03', 'f04', 'f05', 'f06', 'f07', 'f08', 'f09', 'f10', 'f11', 'f12', 'f13', 'f14', 'f15', 'f16', 'f17', 'f18', 'f19', 'f20', 'f21', 'f22', 'f23', 'f24', 'f25', 'f26', 'f27', 'longer-name-here', 'g', 'h']
];
var bad = 0, n = 0;
sets.forEach(function (names) {
  var spec = {}; names.forEach(function (x) { spec[x] = 'x\n'; });
  var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ektc-'));
  names.forEach(function (x) { fs.writeFileSync(path.join(dir, x), 'x\n'); });
  [20, 31, 40, 57, 80, 120].forEach(function (w) {
    var sh = new T.Shell({ home: spec, columns: w });
    ['.bash_logout', '.bashrc', '.profile'].forEach(function (k) { delete sh.fs.lookup('/home/learner', '/', { user: 'root' }).node.children[k]; });
    var mine = T.stripAnsi(sh.run('ls').output);
    var real = cp.spawnSync('ls', ['-C', '-w', String(w), '-T', '0', '--quoting-style=shell-escape'], { cwd: dir, env: { PATH: process.env.PATH, LC_ALL: 'C.UTF-8' }, encoding: 'utf8' }).stdout;
    n++;
    if (mine !== real) { bad++; console.log('MISMATCH width ' + w + '\n' + mine + '---\n' + real); }
  });
});
console.log((n - bad) + ' of ' + n + ' column layouts match real ls');
process.exit(bad ? 1 : 0);
