import { chromium, expect } from '@playwright/test';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto('http://localhost:3000');
  const track = page.locator('[data-brand-track]');
  const x = () => track.evaluate(e => new DOMMatrix(getComputedStyle(e).transform).m41);
  const before = await x();
  await expect.poll(x).toBeLessThan(before - 5);
  await page.getByRole('region', { name: 'Брэндээр бүтээгдэхүүн сонгох' }).hover();
  expect(await track.evaluate(e => getComputedStyle(e).animationPlayState)).toBe('paused');
  await expect(page.getByRole('button', { name: /Брэндийн хөдөлгөөн/ })).toHaveCount(0);
  await page.mouse.move(0, 0);
  const brandRegion = page.getByRole('region', { name: 'Брэндээр бүтээгдэхүүн сонгох' });
  expect(await brandRegion.evaluate(e => getComputedStyle(e).backgroundColor)).toBe('rgb(255, 255, 255)');
  expect(await brandRegion.evaluate(e => getComputedStyle(e.closest('section')).backgroundColor)).toBe('rgb(8, 30, 48)');
  await expect(page.locator('footer nav')).toHaveCount(0);
  await expect(page.locator('footer a[href="/contact"]')).toBeVisible();
  const card = page.locator('#discover article').first();
  await card.hover();
  await expect.poll(() => card.evaluate(e => new DOMMatrix(getComputedStyle(e).transform).m42)).toBeLessThan(-5);
  const steps = page.locator('#service-steps');
  await steps.locator('li').last().scrollIntoViewIfNeeded();
  await expect(steps.locator('li').first()).toHaveAttribute('data-active', 'true');
  const links = page.locator('#service-steps a, [data-brand-track] > div:not([aria-hidden]) a, a[class*="paymentTile"]');
  expect(await page.locator('a[class*="paymentTile"]').count()).toBe(5);
  for (const link of await links.all()) {
    expect((await page.request.get('http://localhost:3000' + await link.getAttribute('href'))).status()).toBe(200);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await track.evaluate(e => getComputedStyle(e).animationName)).toBe('none');
  expect(await card.evaluate(e => getComputedStyle(e).transitionDuration)).toBe('0s');
  console.log('PASS leftward marquee, pause/resume, card hover, service activation, brand/service/payment links, five payment methods, reduced motion');
} finally { await browser.close(); }
