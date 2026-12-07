import test from 'node:test';
import assert from 'node:assert/strict';
import { categories, products, filterProducts, categoryBySlug, productBySlug } from '../src/domain/catalog.ts';

test('approved catalog has exactly four categories, six products and no invented offers', () => {
  assert.equal(categories.length, 4);
  assert.equal(products.length, 6);
  assert.equal(new Set(products.map(p => p.slug)).size, 6);
  assert.equal(products.filter(p => p.brand === 'STEVOOR').length, 1);
  assert.equal(products.find(p => p.brand === 'MACRO').categoryId, 'other');
  assert.ok(products.every(p => p.price === null && p.salePrice === null && p.availability === 'unknown'));
  assert.equal(filterProducts(products, { category: 'filters' }).length, 0);
  assert.equal(categoryBySlug('unapproved-category'), undefined);
  assert.equal(productBySlug('nonexistent'), undefined);
});

test('search and brand/category filters compose without changing the catalog', () => {
  assert.deepEqual(filterProducts(products, { q: ' puriday ', category: 'water', brand: 'PURIDAY' }).map(p => p.id), ['puriday']);
  assert.equal(filterProducts(products, { q: 'ЦАХИЛГААН', category: 'other' })[0].id, 'macro');
  assert.equal(filterProducts(products, { brand: 'SAMSUNG', category: 'water' }).length, 0);
  assert.equal(filterProducts(products, { q: '<script>' }).length, 0);
  assert.equal(filterProducts(products, { availability: 'available' }).length, 0);
  assert.equal(filterProducts(products, { availability: 'unknown' }).length, 6);
});

test('unknown prices never become free offers or pass price/sale filters', () => {
  assert.equal(filterProducts(products, { min: '0' }).length, 0);
  assert.equal(filterProducts(products, { max: '9999999' }).length, 0);
  assert.equal(filterProducts(products, { sale: '1' }).length, 0);
  assert.equal(filterProducts(products, { min: 'not-a-number' }).length, 6);
  assert.equal(filterProducts(products, { min: '-1' }).length, 6);
});

test('test-only verified prices sort correctly, unknowns last in both directions', () => {
  const fixtures = [
    { ...products[0], id: 'unknown' },
    { ...products[1], id: 'regular', price: 200, availability: 'available' },
    { ...products[2], id: 'sale', price: 300, salePrice: 100 },
  ];
  assert.deepEqual(filterProducts(fixtures, { sort: 'price-asc' }).map(p => p.id), ['sale', 'regular', 'unknown']);
  assert.deepEqual(filterProducts(fixtures, { sort: 'price-desc' }).map(p => p.id), ['regular', 'sale', 'unknown']);
  assert.deepEqual(filterProducts(fixtures, { min: '100', max: '150', sale: '1' }).map(p => p.id), ['sale']);
  assert.equal(filterProducts(fixtures, { min: '200', max: '100' }).length, 0);
  assert.deepEqual(fixtures.map(p => p.id), ['unknown', 'regular', 'sale']);
});

test('newest keeps undated content behind dated items, without invented dates', () => {
  const fixtures = [{ ...products[0], publishedAt: null }, { ...products[1], publishedAt: '2026-01-01' }, { ...products[2], publishedAt: '2026-02-01' }];
  assert.deepEqual(filterProducts(fixtures, { sort: 'newest' }).map(p => p.id), ['ro', 'stevoor', 'puriday']);
});
