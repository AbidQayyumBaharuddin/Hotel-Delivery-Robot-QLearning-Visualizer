const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const { mkdtempSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');

const script = resolve(__dirname, '../scripts/privacy-scan.mjs');
const safe = 'fixture' + '@example.org';
const blocked = 'synthetic' + '@invalid.test';

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'privacy-test-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: 'Test',
    GIT_AUTHOR_EMAIL: safe,
    GIT_COMMITTER_NAME: 'Test',
    GIT_COMMITTER_EMAIL: safe,
  };
  const git = (...args) => execFileSync('git', args, { cwd, env, stdio: 'pipe' });
  git('init', '--quiet');
  const write = (name, text) => {
    writeFileSync(join(cwd, name), text);
    git('add', '--', name);
  };
  const scan = (...flags) =>
    spawnSync(process.execPath, [script, ...flags], { cwd, env, encoding: 'utf8' });
  return { git, write, scan, env };
}

test('privacy scan accepts approved domains and ignores untracked material', (t) => {
  const { write, scan, git } = fixture(t);
  write(
    'allowed.txt',
    [safe, 'fixture' + '@EXAMPLE.COM', '123+fixture' + '@users.noreply.github.com'].join('\n'),
  );
  write('scratch.txt', blocked);
  git('rm', '--cached', 'scratch.txt');
  git('commit', '-qm', 'Clean fixture');
  assert.equal(scan('--history').status, 0);
});

test('privacy scan redacts filenames and reports only locations for encoded and plain forms', (t) => {
  const { write, scan } = fixture(t);
  const values = [
    blocked,
    blocked.replace('@', '%40'),
    blocked.replace('@', '&#64;'),
    blocked.replace('@', ' [at] ').replace('.', ' dot '),
    'user' + '@example.org.invalid',
  ];
  write('notes.md', ['heading', ...values].join('\n'));
  write(blocked, 'heading');
  const r = scan();
  assert.equal(r.status, 1);
  assert.equal(r.stdout, '');
  assert.deepEqual(
    r.stderr.trim().split('\n').sort(),
    ['./[redacted-path]:1', ...values.map((_, i) => './notes.md:' + (i + 2))].sort(),
  );
});

test('privacy scan detects a past author even if the current tree and tip are clean', (t) => {
  const { git, write, scan, env } = fixture(t);
  write('notes.txt', 'visible');
  env.GIT_AUTHOR_EMAIL = blocked;
  git('commit', '-qm', 'Historical fixture');
  env.GIT_AUTHOR_EMAIL = safe;
  git('commit', '--allow-empty', '-qm', 'Clean tip');
  assert.equal(scan().status, 0);
  const r = scan('--history');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /^\.\/history\/[0-9a-f]{12}:1\n$/);
});
