import { chromium, expect } from '@playwright/test';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const browser = await chromium.launch();
try {
 for (const width of [320, 390, 768, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://localhost:3000');
  const list = page.locator('ol[class*="timeline"]');
  await expect(list.locator('li')).toHaveCount(3);
  for (const fraction of [0, .5, 1, 0]) {
   await list.evaluate((el, f) => window.scrollTo({top: window.scrollY + el.getBoundingClientRect().top + el.offsetHeight * f - innerHeight * .7, behavior: 'instant'}), fraction);
   await expect.poll(() => list.evaluate(el => Number(el.style.getPropertyValue('--progress')))).toBeCloseTo(fraction, 2);
   await expect(list.locator('li[data-active="true"]')).toHaveCount(fraction === 1 ? 3 : fraction === .5 ? 2 : 0);
  }
  await list.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.addScriptTag({path: require.resolve('axe-core/axe.min.js')});
  const violations = await list.evaluate(async el => (await window.axe.run(el)).violations);
  expect(violations).toEqual([]);
  expect(errors).toEqual([]);
  await page.emulateMedia({reducedMotion:'reduce'});
  expect(await list.locator('li > span').first().evaluate(el => getComputedStyle(el).transitionDuration)).toBe('0s');
  console.log(`PASS ${width}: scroll progress, markers, reverse scroll, overflow, axe, reduced motion, runtime errors`);
  await page.close();
 }
} finally { await browser.close(); }
