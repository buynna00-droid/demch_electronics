import { chromium, expect } from '@playwright/test';
const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
try {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('http://localhost:3000/');
    const header = page.locator('header');
    expect((await header.boundingBox()).height).toBe(64);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.getByRole('button', { name: 'Бүтээгдэхүүн хайх', exact: true }).click();
    const search = page.getByRole('dialog', { name: 'Бүтээгдэхүүн хайх' });
    await expect(search).toBeVisible();
    await search.getByRole('searchbox').fill('PURIDAY');
    await search.getByRole('button', { name: 'Хайх', exact: true }).click();
    await page.waitForURL('**/products?q=PURIDAY');
    await expect(page.locator('main article h3')).toHaveCount(1);
    const profileTrigger = page.getByRole('button', { name: 'Миний хэсэг' });
    await profileTrigger.click();
    const profile = page.getByRole('dialog', { name: 'Миний хэсэг' });
    await expect(profile.getByText('Та зочноор худалдан авалт хийж байна.', { exact: false })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(profileTrigger).toBeFocused();
    await profileTrigger.click();
    await profile.getByRole('link', { name: 'Миний сагс →' }).click();
    await page.waitForURL('**/cart');
    await expect(profile).not.toBeVisible();
    if (width >= 1024) {
      const nav = page.getByRole('navigation', { name: 'Үндсэн цэс', exact: true });
      expect(await nav.evaluate(e => getComputedStyle(e).backdropFilter)).toBe('blur(10px)');
      await nav.locator('summary').click();
      await nav.getByRole('link', { name: 'Бүх бүтээгдэхүүн', exact: true }).click();
      await page.waitForURL('**/products');
    } else {
      await page.getByRole('button', { name: 'Цэс нээх' }).click();
      await expect(page.getByRole('dialog', { name: 'Цэс', exact: true })).toBeVisible();
      await page.keyboard.press('Escape');
    }
    console.log(`PASS ${width}px: 64px header, no overflow, search, guest profile, navigation`);
  }
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  await page.getByRole('button', { name: 'Бүтээгдэхүүн хайх', exact: true }).click();
  const searchScan = await page.evaluate(() => window.axe.run(document));
  expect(searchScan.violations.map(v => v.id)).toEqual([]);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Миний хэсэг' }).click();
  const profileScan = await page.evaluate(() => window.axe.run(document));
  expect(profileScan.violations.map(v => v.id)).toEqual([]);
  expect(errors).toEqual([]);
  console.log('PASS dialog axe scans and no uncaught browser errors');
} finally { await browser.close(); }
