import assert from 'node:assert/strict';
import { categories, products } from '../src/domain/catalog.ts';

const origin = process.env.SMOKE_ORIGIN ?? 'http://localhost:3100';
const routes = ['/', '/products', '/about', '/contact', '/services', '/design-system', ...categories.map(c => `/categories/${c.slug}`), ...products.map(p => `/products/${p.slug}`), ...['delivery', 'installation', 'filter-replacement', 'warranty'].map(s => `/services/${s}`)];
for (const path of routes) {
  const response = await fetch(new URL(path, origin));
  assert.equal(response.status, 200, path);
  const html = await response.text();
  assert.ok(html.includes('lang="mn"'), `${path}: language`);
  assert.ok(html.includes('<h1'), `${path}: heading`);
  assert.ok(!html.includes('Lorem Ipsum'), `${path}: no dummy content`);
  console.log(`OK ${path}`);
}
const fetchHtml = async path => (await (await fetch(new URL(path, origin))).text()).replaceAll(/<!--[\s\S]*?-->/g, '');
const search = await fetchHtml('/products?q=puriday');
assert.ok(search.includes('1 бүтээгдэхүүн'));
const incompatible = await fetchHtml('/categories/water-purifiers?brand=SAMSUNG');
assert.ok(incompatible.includes('Тохирох бүтээгдэхүүн олдсонгүй'));
const filters = await fetchHtml('/categories/filters');
assert.ok(filters.includes('Шүүлтүүрийн жагсаалт бэлтгэгдэж байна'));
const prices = await fetchHtml('/products?min=0');
assert.ok(prices.includes('0 бүтээгдэхүүн'));
const contact = await fetchHtml('/contact?product=stevoor-purifier-heater&topic=installation');
assert.ok(contact.includes('STEVOOR ус цэвэршүүлэгч'));
assert.ok(contact.includes('value="installation" selected=""'));
for (const path of ['/products/invalid-product', '/categories/unapproved', '/services/unapproved', '/unknown-page']) {
  assert.equal((await fetch(new URL(path, origin))).status, 404, path);
  console.log(`OK 404 ${path}`);
}
// Every internal destination rendered on the homepage must resolve.
const home = await fetchHtml('/');
const hrefs = [...new Set([...home.matchAll(/href="(\/[^"#]*)"/g)].map(m => m[1].replaceAll('&amp;', '&')).filter(path => !path.startsWith('/_next')))];
for (const path of hrefs) assert.equal((await fetch(new URL(path, origin))).status, 200, `Homepage link: ${path}`);
console.log(`Passed ${routes.length} pages, filter/contact checks, 4 missing routes and ${hrefs.length} homepage links.`);
