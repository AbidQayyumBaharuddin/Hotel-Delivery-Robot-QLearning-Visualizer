import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.route('https://api.fontshare.com/**', (route) =>
    route.fulfill({ contentType: 'text/css', body: '' }),
  );
  await page.setContent(readFileSync(new URL('../index.html', import.meta.url), 'utf8'));
  await page.waitForSelector('#now');
  assert.equal(await page.locator('.btn-beam').count(), 1);
  assert.equal(await page.locator('.hero .btn-beam').count(), 1);
  const beam = page.getByRole('link', { name: 'Start the simulation', exact: true });
  const ring = (prop) => beam.evaluate((el, key) => getComputedStyle(el, '::before')[key], prop);
  assert.equal(await ring('animationName'), 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForSelector('.btn-beam.running');
  assert.equal(await ring('animationName'), 'border-spin');
  assert.equal(await ring('animationPlayState'), 'running');
  await beam.evaluate((el) => el.closest('html').classList.remove('angles'));
  assert.equal(await ring('backgroundImage'), 'none');
  await beam.evaluate((el) => el.closest('html').classList.add('angles'));
  await page.emulateMedia({ forcedColors: 'active' });
  assert.equal(await ring('display'), 'none');
  await page.emulateMedia({ forcedColors: 'none' });
  await page.evaluate(() =>
    document.querySelector('#simulator').scrollIntoView({ behavior: 'instant' }),
  );
  await page.waitForSelector('.btn-beam:not(.running)');
  assert.equal(await ring('animationPlayState'), 'paused');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1536, 864],
    [1920, 1080],
    [2560, 1440],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    for (const level of ['simple', 'detailed']) {
      const checks = await page.evaluate((level) => {
        const el = (id) => document.getElementById(id);
        el('reset').click();
        el(level).click();
        el(innerWidth < 1000 ? 'now' : 'simulator').scrollIntoView({ behavior: 'instant' });
        const start = scrollY,
          card = el('now'),
          body = el('phases'),
          initial = card.getBoundingClientRect();
        const inside = (node) => {
          const r = node.getBoundingClientRect();
          return (
            r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth
          );
        };
        const checks = [];
        for (let i = 0; i < 8; i++) {
          if (i) el('phase').click();
          const ticks = [...document.querySelectorAll('#rail button')],
            rect = card.getBoundingClientRect();
          const assert = (ok, label) => {
            if (!ok)
              checks.push([i + 1, label, rect.y, rect.bottom, body.scrollHeight, body.clientHeight]);
          };
          assert(
            inside(card) &&
              inside(el('log')) &&
              rect.top >= document.querySelector('.mast').getBoundingClientRect().bottom,
            'card',
          );
          assert(ticks.length === 8 && ticks.every(inside) && ticks[i].ariaCurrent === 'step', 'rail');
          assert(scrollY === start && rect.y === initial.y && rect.height === initial.height, 'stable');
          assert(body.children.length === 1, 'single body');
          if (level === 'simple') {
            const why = body.querySelector('details');
            why.open = true;
            assert(
              body.scrollHeight <= body.clientHeight && body.scrollWidth <= body.clientWidth,
              'simple overflow',
            );
            why.open = false;
          }
        }
        return checks;
      }, level);
      assert.deepEqual(checks, [], width + ' × ' + height + ' ' + level + ' ' + JSON.stringify(checks));
    }
    console.log(width + ' × ' + height + ' · 16 passed');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
