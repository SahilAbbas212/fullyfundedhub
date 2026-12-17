import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { publicClient, publishedPages } from '../../scripts/public-client.js';

const origin = 'http://127.0.0.1:4182';
const rows = await publishedPages(
  publicClient(),
  'opportunities',
  'id,title,organization,country,country_code,degree_level,field_of_study,opportunity_type,funding_type,funding_amount,deadline,deadline_note,is_featured,created_at,description,eligibility_criteria',
);
assert(rows.length > 1);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
});
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(25000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.name));
  await page.route('**/*', async (route) => {
    const req = route.request(),
      u = new URL(req.url());
    if (u.origin === origin && req.method() === 'GET') return route.continue();
    if (
      u.pathname !== '/rest/v1/opportunities' ||
      u.searchParams.get('status') !== 'eq.published' ||
      req.method() !== 'GET'
    )
      return route.abort();
    await route.fulfill({
      json: rows,
      headers: {
        'access-control-allow-origin': '*',
        'access-control-expose-headers': 'content-range',
        'content-range': '0-' + (rows.length - 1) + '/' + rows.length,
      },
    });
  });
  const check = async (label) => {
    for (const width of [1440, 320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 860 });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        0,
        label + ' ' + width,
      );
      if (process.env.SHOTS && [1440, 390].includes(width))
        await page.screenshot({
          path: process.env.SHOTS + '/' + label + width + '.png',
        });
    }
  };
  await page.goto(origin);
  await page.locator('.atlas-strip strong').first().waitFor();
  await page.waitForTimeout(650);
  await check('home');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await page.getByText('Build my shortlist').click();
  const cards = page.locator('.planner-card');
  await cards.first().waitFor();
  await check('planner');
  await page
    .getByRole('combobox', { name: 'Degree', exact: true })
    .selectOption('Masters');
  await page
    .getByRole('textbox', { name: 'Subjects', exact: true })
    .fill('computer,science');
  await page.getByText('Clear preferences').click();
  await cards.nth(1).waitFor();
  await cards
    .first()
    .getByRole('combobox', { name: 'Application stage', exact: true })
    .selectOption('Preparing');
  await cards.first().getByText('Compare', { exact: true }).click();
  await cards.nth(1).getByText('Compare', { exact: true }).click();
  await page.getByRole('button', { name: 'Compare (2)' }).click();
  await page.locator('table').waitFor();
  await check('compare');
  await page.getByRole('button', { name: 'Track (1)' }).click();
  await page.waitForURL(/view=Track/);
  await page.reload();
  await page.getByRole('button', { name: 'Switch to dark theme' }).waitFor();
  await cards.first().waitFor();
  assert.equal(await cards.count(), 1);
  assert.equal(
    await cards
      .first()
      .getByRole('combobox', { name: 'Application stage', exact: true })
      .inputValue(),
    'Preparing',
  );
  assert.deepEqual(errors, []);
  console.log(
    'PASS planner form, comparison, tracker persistence, responsive widths',
  );
} finally {
  await browser.close();
}
