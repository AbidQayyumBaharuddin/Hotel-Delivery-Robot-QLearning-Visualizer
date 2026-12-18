// Check tracked files without ever echoing the matched text, even on failure.
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync, readlinkSync } from 'node:fs';

const allowed = new Set(['users.noreply.github.com', 'example.com', 'example.org']);
const address = /[a-z0-9._%+-]+@([a-z0-9.-]+\.[a-z]{2,})/gi;
const git = (...args) =>
  execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 64 * 1024 * 1024,
  });
function normalize(line) {
  let s = line.normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g, '');
  for (let i = 0; i < 3; i++) {
    const next = s
      .replace(/%([a-f\d]{2})/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
      .replace(/&#(x[a-f\d]+|\d+);?/gi, (_, code) =>
        String.fromCharCode(/^x/i.test(code) ? parseInt(code.slice(1), 16) : Number(code)),
      )
      .replace(/&commat;/gi, '@')
      .replace(/&period;/gi, '.')
      .replace(/&amp;/gi, '&')
      .replace(/\\(?:u00|x)(40|2e)/gi, (_, code) => String.fromCharCode(parseInt(code, 16)));
    if (s === next) break;
    s = next;
  }
  return s
    .replace(/\s*(?:\[\s*at\s*\]|\(\s*at\s*\)|\{\s*at\s*\}|\s+at\s+)\s*/gi, '@')
    .replace(/\s*(?:\[\s*dot\s*\]|\(\s*dot\s*\)|\{\s*dot\s*\}|\s+dot\s+)\s*/gi, '.');
}

function flagged(line) {
  for (const match of normalize(line).matchAll(address)) {
    if (!allowed.has(match[1].toLowerCase())) return true;
  }
  return false;
}
function report(path, line) {
  // Avoid workflow commands, control characters and email-bearing filenames.
  const name = flagged(path) ? '[redacted-path]' : path;
  console.error(`./${name.replace(/[\x00-\x1f\x7f]/g, '?')}:${line}`);
  process.exitCode = 1;
}

function checkFiles() {
  const paths = git('ls-files', '--cached', '-z').split('\0').filter(Boolean);
  for (const path of paths) {
    if (flagged(path)) report(path, 1);
    const stat = lstatSync(path);
    if (stat.isDirectory()) continue; // Submodule, outside the tracked file set.
    const data = stat.isSymbolicLink() ? Buffer.from(readlinkSync(path)) : readFileSync(path);
    const encoding = data[0] === 0xff && data[1] === 0xfe ? 'utf16le' : 'utf8';
    const lines = data.toString(encoding).split(/\r\n?|\n/);
    lines.forEach((line, i) => {
      if (flagged(line)) report(path, i + 1);
    });
  }
}

// GitHub's web merges use a service committer. Keep the exception specific
// to that identity. It never applies to tracked files.
function checkHistory() {
  const records = git('log', '--all', '-z', '--format=%H%x00%ae%x00%ce%x00%B').split('\0');
  for (let i = 0; i + 3 < records.length; i += 4) {
    const [sha, author, committer, message] = records.slice(i, i + 4);
    const location = 'history/' + sha.slice(0, 12);
    for (const identity of [author, committer]) {
      if (identity !== 'noreply' + '@github.com' && flagged(identity)) report(location, 1);
    }
    message.split('\n').forEach((line, j) => {
      const bot = 'Signed-off-by: dependabot[bot] <support' + '@github.com>';
      if (line !== bot && flagged(line)) report(location, j + 1);
    });
  }
  const tags = git('for-each-ref', '--format=%(objectname)%00%(taggeremail)', 'refs/tags').trim();
  for (const line of tags.split('\n')) {
    const [oid, identity] = line.split('\0');
    if (identity && flagged(identity)) report('tags/' + oid.slice(0, 12), 1);
  }
}

try {
  checkFiles();
  if (process.argv.includes('--history')) checkHistory();
  if (!process.exitCode) console.log('Privacy check passed.');
} catch {
  console.error('Privacy check could not read the Git checkout.');
  process.exitCode = 1;
}
