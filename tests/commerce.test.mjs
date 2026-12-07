import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createLocalDatabase } from '../src/server/db.ts';
import { initializeDatabase } from '../src/server/schema.ts';
import { mutateCart, readCart, createOrder, ownedOrder, hash } from '../src/server/commerce.ts';
import { paymentOptions } from '../src/server/payments.ts';

const cod = paymentOptions({ ENABLE_COD:'true' });
const session = () => hash(randomUUID());
const payload = (cart, extra = {}) => ({ idempotencyKey:randomUUID(),quote:cart.quote,name:'Test customer',phone:'99112233',email:'',region:'ulaanbaatar',address:'Test delivery address 123',notes:'',paymentMethod:'cod',installation:{requested:false,address:'',preferredDate:'',preferredTime:'',instructions:''},...extra });
// Test-only approval data. Never modifies the application's local or production database.
async function approve(db, id='puriday', stock=5) { await db.query(`UPDATE products SET price_mnt=1000,price_approved=true,stock=$2,stock_approved=true,inventory_authority='local',source_reference='TEST ONLY',approved_at=now(),installation_eligible=true WHERE id=$1`,[id,stock]); }
async function setup() { const db=createLocalDatabase(); await initializeDatabase(db); return db; }

test('cart persists on disk across database restarts; seed reruns preserve approved data', async () => {
  const dir=await mkdtemp(path.join(tmpdir(),'demch-commerce-test-'));
  let db=createLocalDatabase(path.join(dir,'db'));
  try {
    await initializeDatabase(db); const user=session(); await mutateCart(db,user,'puriday',2,'add'); await approve(db);
    await db.close(); db=createLocalDatabase(path.join(dir,'db')); await initializeDatabase(db);
    const cart=await readCart(db,user); assert.equal(cart.lines[0].quantity,2); assert.equal(cart.total,2000);
    await mutateCart(db,user,'puriday',1,'set'); assert.equal((await readCart(db,user)).total,1000);
    await mutateCart(db,user,'puriday',0,'set'); assert.equal((await readCart(db,user)).lines.length,0);
  } finally { await db.close(); assert.equal(path.dirname(path.resolve(dir)),path.resolve(tmpdir())); assert.ok(path.basename(dir).startsWith('demch-commerce-test-')); await rm(dir,{recursive:true,force:true}); }
});

test('unapproved products can be saved but cannot create orders; tampered fields rejected', async () => {
  const db=await setup(); try {
    const user=session(); const cart=await mutateCart(db,user,'puriday',1,'add');
    assert.equal(cart.total,null); assert.equal(cart.ready,false);
    await assert.rejects(createOrder(db,user,payload(cart),cod), /баталгаажаагүй/);
    await assert.rejects(createOrder(db,user,{...payload(cart),total:1},cod), /шалгана/);
    await assert.rejects(mutateCart(db,user,'puriday',1.5,'set'));
    await assert.rejects(mutateCart(db,user,'unknown',1,'add'));
    assert.equal((await db.query('SELECT * FROM orders')).rows.length,0);
  } finally { await db.close(); }
});

test('confirmed quote creates unpaid order and requested installation atomically; retries deduplicate', async () => {
  const db=await setup(); try {
    await approve(db); await db.query(`UPDATE products SET sale_mnt=800,sale_approved=true,sale_start=now()-interval '1 day',sale_end=now()+interval '1 day' WHERE id='puriday'`);
    const user=session(),cart=await mutateCart(db,user,'puriday',2,'add');
    assert.equal(cart.subtotal,2000); assert.equal(cart.discount,400); assert.equal(cart.total,1600);
    const input=payload(cart,{installation:{requested:true,address:'Test installation address',preferredDate:'2099-01-02',preferredTime:'Afternoon',instructions:'Test instruction'}});
    const [a,b]=await Promise.all([createOrder(db,user,input,cod),createOrder(db,user,input,cod)]);
    assert.equal(a.id,b.id); const order=await ownedOrder(db,user,a.id);
    assert.equal(Number(order.total_mnt),1600); assert.equal(order.payment_status,'unpaid'); assert.equal(order.installation.status,'requested');
    assert.equal(order.installation.preferred_date,'2099-01-02');
    assert.equal(await ownedOrder(db,session(),a.id),null);
    assert.equal((await readCart(db,user)).lines.length,0);
    assert.equal((await db.query(`SELECT stock FROM products WHERE id='puriday'`)).rows[0].stock,3);
    await assert.rejects(createOrder(db,user,{...input,notes:'changed'},cod),/өөрчлөгдсөн/);
    assert.equal((await db.query('SELECT * FROM orders')).rows.length,1);
  } finally { await db.close(); }
});

test('stale prices, unsupported methods and rural delivery are rejected without writes', async () => {
  const db=await setup(); try {
    await approve(db); const user=session(),cart=await mutateCart(db,user,'puriday',1,'add');
    await db.query(`UPDATE products SET price_mnt=1100 WHERE id='puriday'`);
    await assert.rejects(createOrder(db,user,payload(cart),cod),/өөрчлөгдсөн/);
    const fresh=await readCart(db,user);
    await assert.rejects(createOrder(db,user,payload(fresh,{paymentMethod:'qpay'}),cod),/идэвхжээгүй/);
    await assert.rejects(createOrder(db,user,payload(fresh),paymentOptions({})),/идэвхжээгүй/);
    await assert.rejects(createOrder(db,user,payload(fresh,{region:'rural'}),cod),/тээврийн/);
    assert.equal((await db.query('SELECT * FROM orders')).rows.length,0);
    assert.equal((await readCart(db,user)).lines.length,1);
  } finally { await db.close(); }
});

test('two competing carts never oversell the last unit', async () => {
  const db=await setup(); try {
    await approve(db,'puriday',1); const a=session(),b=session();
    const ac=await mutateCart(db,a,'puriday',1,'add'),bc=await mutateCart(db,b,'puriday',1,'add');
    const results=await Promise.allSettled([createOrder(db,a,payload(ac),cod),createOrder(db,b,payload(bc),cod)]);
    assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
    assert.equal((await db.query('SELECT * FROM orders')).rows.length,1);
    assert.equal((await db.query(`SELECT stock FROM products WHERE id='puriday'`)).rows[0].stock,0);
  } finally { await db.close(); }
});

test('installation required/eligibility and invalid dates cannot be bypassed', async () => {
  const db=await setup(); try {
    await approve(db); await db.query(`UPDATE products SET installation_required=true WHERE id='puriday'`);
    const user=session(),cart=await mutateCart(db,user,'puriday',1,'add');
    await assert.rejects(createOrder(db,user,payload(cart),cod),/шаардлагатай/);
    await assert.rejects(createOrder(db,user,payload(cart,{installation:{requested:true,address:'Test installation address',preferredDate:'2020-01-01',preferredTime:'',instructions:''}}),cod));
    assert.equal((await db.query('SELECT * FROM orders')).rows.length,0);
  } finally { await db.close(); }
});

test('offline payment configuration requires explicit enablement and complete bank details', () => {
  assert.ok(paymentOptions({}).every(p=>!p.enabled));
  assert.equal(paymentOptions({ENABLE_BANK_TRANSFER:'true'}).find(p=>p.id==='bank-transfer').enabled,false);
  const options=paymentOptions({ENABLE_BANK_TRANSFER:'true',BANK_NAME:'TEST BANK',BANK_ACCOUNT:'TEST ACCOUNT',BANK_BENEFICIARY:'TEST BENEFICIARY'});
  assert.equal(options.find(p=>p.id==='bank-transfer').enabled,true);
  assert.ok(options.filter(p=>['qpay','socialpay','card','carepay'].includes(p.id)).every(p=>!p.enabled));
});

test('database failure after stock update rolls back the entire order', async () => {
  const db=await setup(); try {
    await approve(db); const user=session(),cart=await mutateCart(db,user,'puriday',1,'add');
    await db.query(`ALTER TABLE order_items ADD CONSTRAINT test_force_failure CHECK (quantity < 0)`);
    await assert.rejects(createOrder(db,user,payload(cart),cod));
    assert.equal((await db.query('SELECT * FROM orders')).rows.length,0);
    assert.equal((await db.query('SELECT * FROM payments')).rows.length,0);
    assert.equal((await db.query(`SELECT stock FROM products WHERE id='puriday'`)).rows[0].stock,5);
    assert.equal((await readCart(db,user)).lines[0].quantity,1);
  } finally { await db.close(); }
});

test('expired discounts do not lower totals; ineligible installation requests are rejected', async () => {
  const db=await setup(); try {
    await approve(db);
    await db.query(`UPDATE products SET sale_mnt=800,sale_approved=true,sale_start=now()-interval '2 days',sale_end=now()-interval '1 day',installation_eligible=false WHERE id='puriday'`);
    const user=session(),cart=await mutateCart(db,user,'puriday',1,'add');
    assert.equal(cart.total,1000); assert.equal(cart.discount,0);
    await assert.rejects(createOrder(db,user,payload(cart,{installation:{requested:true,address:'Test installation address',preferredDate:'',preferredTime:'',instructions:''}}),cod),/баталгаажаагүй/);
  } finally { await db.close(); }
});
