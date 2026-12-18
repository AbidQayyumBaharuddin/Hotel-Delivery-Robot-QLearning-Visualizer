// Run from the repository root with Playwright, Chromium and FFmpeg installed.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { strict as assert } from 'node:assert';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = 'docs/assets/',
  temp = mkdtempSync('.frames-');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1440 }, offline: true });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url());
  });
  await page.setContent(readFileSync('index.html', 'utf8'));
  await page.waitForSelector('#checkpoint');
  const click = (id) => page.locator('#' + id).click();
  const shot = async (name, selector = 'main') => {
    await page.waitForTimeout(850);
    await page.locator(selector).screenshot({ path: root + name + '.png', animations: 'disabled' });
  };
  await page.selectOption('#checkpoint', '50000');
  for (let i = 0; i < 6; i++) await click('phase');
  await shot('replay');
  await shot('curves', '#trainingCharts');
  await click('theme');
  await shot('light');
  await click('theme');
  await click('demo');
  await click('clean');
  await page.selectOption('#destination', '0');
  await page.evaluate(() => {
    for (let i = 0; i < 39; i++) advance();
  });
  await shot('greedy', '.layout');
  await click('heat');
  await click('policy');
  await shot('overlays', '.stage');
  await click('heat');
  await click('policy');
  await click('compare');
  await click('evaluate');
  await page.waitForSelector('#evaluate:enabled');
  await page.evaluate(() => {
    for (let i = 0; i < 47; i++) advance();
  });
  await shot('paired');
  await click('compare');
  await click('reset');
  // Sample the real animation at fixed times for reproducible GIF frames.
  const frames = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 720;
    c.height = 456;
    const ctx = c.getContext('2d'),
      frames = [];
    function capture(u) {
      paint(frames.length * 100, u);
      const fill = ctx.createLinearGradient(0, 0, 0, 456);
      fill.addColorStop(0, '#101d32');
      fill.addColorStop(1, '#422e46');
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, 720, 456);
      ctx.drawImage(canvas, 0, 6, 720, 467);
      frames.push(c.toDataURL().split(',')[1]);
    }
    while (!finished && stepNo < 20) {
      while (phase < 3) advance();
      for (let k = 0; k <= 8; k++) capture(k / 8);
      while (phase < 7) {
        advance();
        if (ev.a === 5 && phase < 7) capture(0.5);
      }
      if (!finished) advance();
    }
    return frames;
  });
  frames.forEach((data, i) => writeFileSync(temp + '/' + i + '.png', Buffer.from(data, 'base64')));
  execFileSync('ffmpeg', [
    '-loglevel',
    'error',
    '-y',
    '-framerate',
    '12',
    '-i',
    temp + '/%d.png',
    '-filter_complex',
    'split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle',
    '-loop',
    '0',
    root + 'delivery.gif',
  ]);
  assert.deepEqual(errors, []);
  console.log(frames.length + ' frames. All captures completed offline.');
} finally {
  await browser.close();
  rmSync(temp, { recursive: true, force: true });
}
