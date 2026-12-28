import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { newsletterSignupUrl } from '../../src/lib/newsletter.js';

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
      if (url.hostname === 'example.invalid') {
        if (route.request().method() === 'OPTIONS') return route.fulfill({status: 204, headers: {'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': '*'}});
        return route.fulfill({status: 200, json: [], headers: {'access-control-allow-origin': '*'}});
      }
      return route.abort();
    });
    await page.goto(base + '/', {waitUntil: 'domcontentloaded'});
    await page.getByRole('heading', {level: 1, name: /Fully funded\s*scholarships\./i}).waitFor();
    const resource = page.getByRole('link', {name: 'Read the Innopolis scholarship guide'});
    await resource.waitFor({state: 'visible'});
    assert.equal(await resource.getAttribute('href'), '/blog/ea1fa550-8a46-43c0-8493-862ca7e35f41');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'homepage horizontal overflow at ' + width);
    const feeLink = page.getByRole('link', {name: 'Read the no application fee scholarship guide'});
    assert.equal(await feeLink.getAttribute('href'), '/guides/no-application-fee');
    await feeLink.click();
    await page.waitForURL(base + '/guides/no-application-fee');
    await page.getByRole('heading', {name: 'Which scholarships have no application fee?'}).waitFor();
    assert.equal(await page.getByRole('link', {name: /Harvard international admissions and fee waivers/}).getAttribute('href'), 'https://college.harvard.edu/admissions/apply/international-applicants');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'fee guide horizontal overflow at ' + width);
    await page.goto(base + '/', {waitUntil: 'domcontentloaded'});
    await page.getByRole('heading', {level: 1, name: /Fully funded\s*scholarships\./i}).waitFor();
    const guideLink = page.getByRole('link', {name: /International undergraduate scholarships: 2027 application guide/i});
    assert.equal(await guideLink.getAttribute('href'), '/guides/undergraduate');
    const channel = page.getByRole('link', {name: 'Join our WhatsApp channel'});
    await channel.waitFor({state: 'visible'});
    assert.equal(await channel.getAttribute('href'), 'https://whatsapp.com/channel/0029Vb8RJU01yT28RJJ6vF0L');
    assert.match(await channel.getAttribute('rel'), /noopener/);
    const newsletter = page.getByRole('link', {name: 'Subscribe to email updates', exact: true});
    assert.equal(await newsletter.count(), 2);
    for (const link of await newsletter.all()) {
      assert.equal(await link.getAttribute('href'), newsletterSignupUrl);
    }
    assert.match(newsletterSignupUrl, /^https:\/\/[a-z0-9]+\.sibforms\.com\/serve\//);
    assert.equal(await page.getByRole('link', {name: 'Privacy policy', exact: true}).first().getAttribute('href'), '/privacy');
    assert.equal(await page.getByRole('link', {name: 'Request removal', exact: true}).first().getAttribute('href'), '/contact');
    if (width < 1280) await page.getByRole('button', {name: 'Open menu'}).click();
    await page.getByRole('navigation', {name: 'Main'}).getByRole('link', {name: 'Guides', exact: true}).click();
    await page.waitForURL(base + '/guides');
    await page.getByRole('heading', {name: /Scholarship guides: deadlines, fees and funding checks/i}).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'horizontal overflow at ' + width);
    await page.getByRole('link', {name: /International undergraduate scholarships: 2027 application guide/i}).click();
    await page.waitForURL(base + '/guides/undergraduate');
    await page.getByRole('heading', {name: 'Compare application timelines'}).waitFor();
    assert.equal(await page.getByRole('link', {name: 'Browse listings →'}).getAttribute('href'), '/opportunities?degree_level=Undergraduate');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'guide horizontal overflow at ' + width);
    await page.goto(base + '/guides/scholarship-cost-calculator', {waitUntil: 'domcontentloaded'});
    await page.getByRole('heading', {name: 'Estimate your first-year cost'}).waitFor();
    await page.getByRole('button', {name: 'Try an example'}).click();
    await page.getByText('$3,600.00', {exact: true}).waitFor();
    await page.getByLabel('Tuition waiver (%)').fill('50');
    await page.getByText('$8,600.00', {exact: true}).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'calculator horizontal overflow at ' + width);
    await page.getByRole('button', {name: 'Reset'}).click();
    await page.getByText(/Enter valid amounts in all fields/).waitFor();
    await page.goto(base + '/guides/gpa-calculator', {waitUntil: 'domcontentloaded'});
    await page.getByRole('heading', {name: 'Calculate weighted GPA or CGPA'}).waitFor();
    await page.getByRole('button', {name: 'Try GPA example'}).click();
    await page.getByText('3.56 / 4', {exact: true}).waitFor();
    await page.getByLabel('Your original GPA').fill('3.5');
    await page.getByText('8.75 / 10', {exact: true}).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'GPA calculator horizontal overflow at ' + width);
    await page.getByRole('button', {name: 'Reset GPA'}).click();
    await page.getByText(/Enter positive credits and grade points/).waitFor();
    await page.close();
  }
  assert.deepEqual(failures, []);
  console.log('Mobile and desktop guide navigation and newsletter links passed with isolated fixtures.');
} finally {
  await browser.close();
}
