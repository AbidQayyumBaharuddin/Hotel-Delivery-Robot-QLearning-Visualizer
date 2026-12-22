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
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1350 },
    reducedMotion: 'reduce',
  });
  page.on('pageerror', (e) => errors.push(e.message));
  // Limit browser traffic to the optional display and body fonts.
  await page.route(/^https?:/, async (route) => {
    const url = new URL(route.request().url());
    if (!['api.fontshare.com', 'cdn.fontshare.com'].includes(url.hostname)) {
      errors.push(url.href);
      return route.abort();
    }
    if (process.env.CAPTURE_OFFLINE) return route.fulfill({ contentType: 'text/css', body: '' });
    if (process.env.FONT_CACHE) {
      const css = url.hostname === 'api.fontshare.com';
      return route.fulfill({
        contentType: css ? 'text/css' : 'font/woff2',
        headers: { 'Access-Control-Allow-Origin': '*' },
        path: process.env.FONT_CACHE + '/' + (css ? 'fonts.css' : url.pathname.split('/').at(-1)),
      });
    }
    return route.continue();
  });
  await page.setContent(readFileSync('index.html', 'utf8'));
  await page.waitForSelector('#now');
  await page.evaluate(() => document.fonts.ready);
  const click = (id) => page.locator('#' + id).click();
  async function shot(name, selector) {
    await page.mouse.move(0, 0);
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(150);
    await page.locator(selector).screenshot({
      path: root + name + '.png',
      animations: 'disabled',
      style: '.mast{visibility:hidden}',
    });
  }
  // Include both colour cuts and the actual sticky header during the scroll.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForSelector('#evaluate:enabled');
  await page.mouse.move(0, 0);
  const band = await page.locator('#results').boundingBox();
  await page.screenshot({
    path: root + 'results.png',
    fullPage: true,
    clip: { x: 0, y: Math.round(band.y) - 300, width: 1440, height: Math.round(band.height) + 670 },
    style: '.mast{visibility:hidden}',
  });
  const start = band.y - 500;
  const end = band.y + band.height - 340;
  for (let i = 0; i <= 60; i++) {
    const t = Math.max(0, Math.min(1, (i - 6) / 48));
    const y = start + (end - start) * (1 - Math.cos(t * Math.PI)) / 2;
    await page.evaluate((top) => scrollTo(0, top), y);
    await page.screenshot({ path: temp + '/scroll-' + i + '.png' });
  }
  execFileSync('ffmpeg', [
    '-loglevel', 'error', '-y', '-framerate', '10', '-i', temp + '/scroll-%d.png',
    '-filter_complex',
    'scale=720:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:diff_mode=rectangle',
    '-loop', '0', root + 'results.gif',
  ]);
  await page.evaluate(() => scrollTo(0, 0));
  await page.setViewportSize({ width: 1440, height: 940 });
  await shot('hero', '.hero');
  const box = await page.locator('.btn-beam').boundingBox();
  await page.screenshot({
    path: root + 'button.png',
    clip: { x: box.x - 26, y: box.y - 24, width: box.width + 52, height: box.height + 48 },
  });
  await page.setViewportSize({ width: 1440, height: 1450 });
  await shot('scene', '.stage');
  // Compose a wide cover with the actual echo component and a scene crop.
  await page.evaluate(() => {
    const banner = document.createElement('div');
    banner.id = 'cover';
    banner.style.cssText =
      'display:grid;grid-template-columns:45% 55%;grid-template-rows:460px;height:460px;background:#e0e0df;align-items:center;justify-items:center;overflow:hidden';
    const word = echo.cloneNode(true);
    word.style.fontSize = '148px';
    const crop = canvas.cloneNode();
    crop.removeAttribute('id');
    crop.style.cssText = 'width:745px;justify-self:center;position:relative;top:10px';
    crop.getContext('2d').drawImage(canvas, 0, 0);
    banner.append(word, crop);
    document.body.prepend(banner);
  });
  await shot('banner', '#cover');
  await page.evaluate(() => $('cover').remove());
  await page.click('#explore summary');
  await page.click('[data-episode="50000"]');
  await page.click('#explore summary');
  for (let i = 0; i < 6; i++) await click('phase');
  await shot('replay', '.layout');
  await page.evaluate(() => {
    const compare = document.createElement('div');
    compare.id = 'levels';
    compare.style.cssText = 'display:flex;gap:24px;padding:24px;width:max-content;background:var(--bg)';
    const width = $('now').getBoundingClientRect().width;
    for (const id of ['simple', 'detailed']) {
      $(id).click();
      const card = $('now').cloneNode(true);
      card.removeAttribute('id');
      card.style.cssText = 'position:relative;top:auto;width:' + width + 'px';
      compare.append(card);
    }
    document.body.prepend(compare);
  });
  await shot('levels', '#levels');
  await page.evaluate(() => $('levels').remove());
  await click('simple');
  await shot('curves', '.showcase');
  await click('demo');
  await page.click('#explore summary');
  await click('clean');
  await page.click('[data-goal="0"]');
  await page.evaluate(() => {
    for (let i = 0; i < 39; i++) advance();
  });
  await shot('greedy', '.layout');
  await click('layers');
  await click('heat');
  await click('policy');
  await page.keyboard.press('Escape');
  await shot('overlays', '.stage');
  await click('layers');
  await click('heat');
  await click('policy');
  await page.keyboard.press('Escape');
  await click('compare');
  await click('evaluate');
  await page.waitForSelector('#evaluate:enabled');
  await page.evaluate(() => {
    for (let i = 0; i < 47; i++) advance();
  });
  await shot('paired', '#app');
  await click('compare');
  await click('reset');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // Sample the real animation at fixed times for reproducible GIF frames.
  const frames = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 720;
    c.height = 467;
    const ctx = c.getContext('2d'),
      frames = [];
    function capture(u) {
      paint(frames.length * 100, u);
      ctx.drawImage(canvas, 0, 0, 720, 467);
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
  console.log(frames.length + ' frames. All captures completed.');
} finally {
  await browser.close();
  rmSync(temp, { recursive: true, force: true });
}
