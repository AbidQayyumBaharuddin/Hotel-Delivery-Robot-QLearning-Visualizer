require('node:child_process').execFileSync(process.execPath, ['scripts/privacy-scan.mjs', '--history'], {
  stdio: 'inherit',
});
const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH }),
    errors = [];
  try {
    const page = await browser.newPage({ offline: true, reducedMotion: 'reduce' });
    page.setDefaultTimeout(5000);
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('request', (r) => {
      if (
        /^https?:/.test(r.url()) &&
        !['api.fontshare.com', 'cdn.fontshare.com'].includes(new URL(r.url()).hostname)
      )
        errors.push(r.url());
    });
    // Exercise the system-font path without any network access.
    await page.route('https://api.fontshare.com/**', (route) =>
      route.fulfill({ contentType: 'text/css', body: '' }),
    );
    await page.setContent(fs.readFileSync('index.html', 'utf8'));
    await page.waitForSelector('#checkpoint');
    const click = (id) => page.click('#' + id),
      val = (fn) => page.evaluate(fn),
      select = (id, v) => page.selectOption('#' + id, v);
    assert(await val(() => !!data));
    const trained = await val(() => data.snapshots[100000].q[start(0) * 8]);
    await select('checkpoint', '1');
    await page.keyboard.press('Shift+ArrowRight');
    assert.equal(await val(() => phase), 1);
    for (let i = 0; i < 5; i++) await click('phase');
    assert(await val(() => q[ev.uq.j] === ev.uq.value && n[ev.uq.j] === ev.uq.count));
    await click('phase');
    assert.equal(await page.locator('#rows tr').count(), 1);
    await click('reset');
    await page.locator('#scrub').evaluate((e) => {
      e.value = '47381';
      e.dispatchEvent(new Event('input'));
    });
    assert(await val(() => n.reduce((a, b) => a + b, 0) === data.offsets[47381] && ep === 47381));
    for (const id of ['heat', 'policy', 'visits', 'labels']) await click(id);
    await select('node', '0');
    assert(await val(() => !isOn('follow')));
    await click('demo');
    await click('compare');
    await click('clean');
    await page.getByRole('button', { name: 'Turbo' }).click();
    for (const room of ['0', '1']) {
      await select('destination', room);
      await click('play');
      await page.waitForSelector('#summary');
      assert(
        await val(
          () =>
            ev.out.end === 'Delivered' &&
            paired[0].route.length === stepNo + 1 &&
            q.every((v, i) => v === data.snapshots[C.episodes].q[i]),
        ),
      );
    }
    await click('lowDrain');
    await page.waitForSelector('#evaluate:enabled');
    console.log(await page.locator('#bench').innerText());
    assert(await val(() => results[1][0] > 0.95 && results[3][0] > 0.95));
    await click('replay');
    assert.equal(await val(() => data.snapshots[C.episodes].q[start(0) * 8]), trained);
    await page.fill('#seed', '98');
    await page.locator('#seed').blur();
    await page.waitForFunction(() => seed === 98 && !!data);
    assert.notEqual(await val(() => data.snapshots[C.episodes].q[start(0) * 8]), trained);
    await click('td');
    for (let i = 0; i < 9; i++) await click('nextCell');
    assert.match(await page.locator('#workedRows').innerText(), /6.21/);
    await click('replay');
    assert.equal(await page.locator('#theme').count(), 0);
    assert.equal(await page.locator('#echo [aria-hidden=true]').count(), 4);
    await page.locator('#curves').focus();
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await val(() => ep), 99999);
    await page.keyboard.press('e');
    assert.equal(await val(() => rotation), 1);
    await page.keyboard.press('q');
    assert.equal(await val(() => rotation), 0);
    await click('normalDrain');
    await page.waitForSelector('#evaluate:enabled');
    assert(await val(() => ep === 99999 && pDrain === C.drain));
    for (const width of [1440, 1280, 1024, 820, 768, 480, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert(await val(() => document.body.scrollWidth <= innerWidth));
    }
    assert.deepEqual(errors, []);
    console.log('Offline UI checks passed');
  } finally {
    await browser.close();
  }
})();
