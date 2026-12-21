import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(process.env.TEST_URL || 'http://127.0.0.1:4321');
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('#projects .project').count(), 8);
  assert.equal(await page.locator('#experience details').count(), 6);
  assert.equal(await page.locator('#expertise article').count(), 2);
  assert.equal(await page.locator('.education-row').count(), 3);
  assert.equal(await page.locator('.certificates li').count(), 6);
  for (const selector of ['.md-link', '.resume-link']) {
    const response = await page.request.get(await page.locator(selector).evaluate(link => link.href));
    assert.ok(response.ok());
    assert.match(response.headers()['content-type'], selector === '.md-link' ? /html/ : /pdf/);
  }
  for (const width of [1440, 1280, 1024, 901, 768, 620, 430, 390, 320, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(async () => {
      await new Promise(resolve => requestAnimationFrame(resolve));
      await Promise.all([...document.images].map(img => {
        img.loading = 'eager';
        return img.decode();
      }));
    });
    await page.screenshot({ path: '.test-output/list-' + width + '.png', fullPage: true });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    await page.getByRole('button', {name: 'Grid view'}).click();
    assert.equal(await page.locator('.preview:visible').count(), 8);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    await page.screenshot({ path: '.test-output/' + width + '.png', fullPage: true });
    await page.getByRole('button', {name: 'List view'}).press('Enter');
    assert.equal(await page.locator('#projects').getAttribute('class'), 'as-list');
    assert.equal(await page.locator('.preview:visible').count(), 0);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    await page.evaluate(() => scrollTo(0,0));
  }
  await page.getByRole('link', {name: 'View my work'}).click();
  assert.equal(new URL(page.url()).hash, '#work');
  await page.locator('summary').nth(1).press('Enter');
  assert.equal(await page.locator('details[open]').count(), 2);
  await page.getByRole('banner').getByRole('link', {name: 'Let’s talk'}).click();
  assert.equal(new URL(page.url()).hash, '#contact');
  // Verify the copy handler without changing the system clipboard.
  await page.evaluate(() => {
    navigator.clipboard.writeText = async value => { window.copied = value; };
  });
  await page.getByRole('button', { name: 'Copy email address' }).click();
  assert.equal(await page.evaluate(() => window.copied), await page.locator('.email a').textContent());
  assert.equal(await page.getByRole('status').innerText(), 'Copied!');
  await page.locator('.bottom').getByRole('link', {name: 'Back to top'}).click();
  assert.equal(new URL(page.url()).hash, '#top');
  assert.match(await page.locator('time').innerText(), /[AP]M/);
  await page.getByRole('button', { name: 'Dark' }).click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await page.getByRole('button', { name: 'Light' }).click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  await page.getByRole('button', { name: 'System' }).click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), null);
  await page.setViewportSize({width: 320, height: 800});
  await page.locator('.md-link').click();
  await page.getByRole('heading', {name: 'Bimochan Poudel'}).waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await page.evaluate(() => { navigator.clipboard.writeText = async value => { window.copied = value; }; });
  await page.getByRole('button', { name: 'copy .md' }).click();
  await page.waitForFunction(() => String(window.copied).startsWith('# Bimochan Poudel'));
  assert.match(await page.evaluate(() => window.copied), /^# Bimochan Poudel/);
  await page.getByRole('link', {name: 'visual portfolio'}).click();
  assert.equal(new URL(page.url()).pathname, '/');
  assert.deepEqual(errors, []);
  console.log('Portfolio layout and interaction checks passed');
} finally {
  await browser.close();
}
