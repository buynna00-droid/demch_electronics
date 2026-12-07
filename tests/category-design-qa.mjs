import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const browser = await chromium.launch();
const results = [];
await mkdir('artifacts/categories', { recursive: true });
try {
  for (const width of [320, 390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://localhost:3000');
    const section = page.locator('#discover');
    await section.scrollIntoViewIfNeeded();
    const rail = page.getByRole('region', { name: 'Бүтээгдэхүүний ангиллууд' });
    await expect(rail.locator('article')).toHaveCount(4);
    await expect(page.getByText('ТАНИЛЦАХ БҮТЭЭГДЭХҮҮН', { exact: false })).toHaveCount(0);
    await expect(rail.getByText('4 бүтээгдэхүүн', { exact: true })).toBeVisible();
    await expect(rail.getByText('1 бүтээгдэхүүн', { exact: true })).toHaveCount(2);
    await expect(rail.getByText('Жагсаалт бэлтгэгдэж байна', { exact: true })).toHaveCount(1);
    const prev = section.getByRole('button', { name: 'Өмнөх' });
    const next = section.getByRole('button', { name: 'Дараа' });
    await expect(prev).toBeDisabled(); await next.click();
    await expect.poll(() => rail.evaluate(e => e.scrollLeft)).toBeGreaterThan(100);
    await rail.evaluate(e => e.scrollTo({ left: e.scrollWidth, behavior: 'instant' }));
    await expect(next).toBeDisabled();
    await prev.click(); await expect(next).toBeEnabled();
    for (const link of await rail.getByRole('link').all()) {
      const href = await link.getAttribute('href');
      expect(href).toMatch(/^\/categories\//);
      expect((await page.request.get('http://localhost:3000'+href)).status()).toBe(200);
    }
    const services = page.locator('section[aria-labelledby="service-benefits-title"]');
    await expect(services).toHaveCount(0);
    const steps = page.locator('#service-steps');
    await expect(steps.locator('li')).toHaveCount(3);
    expect((await steps.boundingBox()).height).toBeGreaterThan(1000);
    expect(await page.locator('#category-title').evaluate(e => getComputedStyle(e).fontSize)).toBe(await steps.locator('h2').evaluate(e => getComputedStyle(e).fontSize));
    await expect(page.getByRole('link', { name: /QPay/ })).toHaveCount(1);
    await expect(page.getByRole('link', { name: /SocialPay/ })).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1)).toBe(true);
    await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
    const scan = await page.evaluate(() => window.axe.run('main'));
    expect(scan.violations.map(v => v.id)).toEqual([]);
    await rail.evaluate(e => e.scrollTo({ left: 0, behavior: 'instant' }));
    await section.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `artifacts/categories/categories-${width}.png` });
    expect(errors).toEqual([]);
    results.push({ width, status: 'passed', incomplete: scan.incomplete.map(v => v.id) });
    await page.close();
  }
} finally { await browser.close(); await writeFile('artifacts/categories/results.json', JSON.stringify(results,null,2)); }
console.log(results);
