import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const base = 'http://127.0.0.1:4182';
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox']});
const failures = [];
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({viewport: {width, height: 900}, serviceWorkers: 'block'});
    page.on('pageerror', error => failures.push(error.message));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === base) return route.continue();
      if (url.hostname === 'example.invalid') return route.fulfill({status: 200, json: [], headers: {'access-control-allow-origin': '*'}});
      return route.abort();
    });
    await page.goto(base + '/', {waitUntil: 'domcontentloaded'});
    await page.getByRole('heading', {name: /Find funding/i}).waitFor();
    const channel = page.getByRole('link', {name: 'Join our WhatsApp channel'});
    await channel.waitFor({state: 'visible'});
    assert.equal(await channel.getAttribute('href'), 'https://whatsapp.com/channel/0029Vb8RJU01yT28RJJ6vF0L');
    assert.match(await channel.getAttribute('rel'), /noopener/);
    await page.getByRole('textbox', {name: 'Email address for scholarship updates'}).waitFor({state: 'attached'});
    if (width < 1280) await page.getByRole('button', {name: 'Open menu'}).click();
    await page.getByRole('navigation', {name: 'Main'}).getByRole('link', {name: 'Guides', exact: true}).click();
    await page.waitForURL(base + '/guides');
    await page.getByRole('heading', {name: /Scholarship field guides/i}).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'horizontal overflow at ' + width);
    await page.close();
  }
  assert.deepEqual(failures, []);
  console.log('Mobile and desktop guide navigation and newsletter label passed with isolated fixtures.');
} finally {
  await browser.close();
}
