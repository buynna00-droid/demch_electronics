import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createLocalDatabase} from '../src/server/db.ts';
import {initializeDatabase} from '../src/server/schema.ts';
import {createOrder,mutateCart,hash,readCart} from '../src/server/commerce.ts';
import {paymentOptions} from '../src/server/payments.ts';
import {LocalCatalogSource} from '../src/server/repositories/catalog.ts';
import {paymentGateway} from '../src/server/payment/gateways.ts';
import {beginPayment,processPaymentNotification,requestPaymentCancellation} from '../src/server/payment/service.ts';
import {internalSystem} from '../src/server/integration/internal-system.ts';
import {deliverNextEvent} from '../src/server/integration/outbox.ts';
import {stageCatalogBatch} from '../src/server/integration/inbox.ts';

async function setup(){const db=createLocalDatabase();await initializeDatabase(db);return db;}
async function orderFixture(db,installation=false){
  await db.query(`UPDATE products SET price_mnt=1000,price_approved=true,stock=10,stock_approved=true,inventory_authority='local',source_reference='TEST ONLY',approved_at=now(),sku='TEST-SKU',model='TEST-MODEL',warranty_months=12,installation_eligible=true WHERE id='puriday'`);
  const session=hash(randomUUID()),cart=await mutateCart(db,session,'puriday',1,'add');
  const input={idempotencyKey:randomUUID(),quote:cart.quote,name:'Test person',phone:'99112233',email:'',region:'ulaanbaatar',address:'Test address for integration',notes:'',paymentMethod:'cod',installation:{requested:installation,address:installation?'Test installation address':'',preferredDate:'',preferredTime:'',instructions:''}};
  const order=await createOrder(db,session,input,paymentOptions({ENABLE_COD:'true'}));
  return {id:order.id,session,input};
}
// Test-only adapter; not exported/registered in application code and makes no external calls.
function testGateway(){return {id:'qpay',configured:true,merchantReference:'TEST-MERCHANT',calls:0,
  async createPayment(request){this.calls++;return {providerReference:`TEST-${request.attemptId}`};},
  async verifyNotification(notification){if(notification.headers['test-proof']!=='verified')throw new Error('Rejected test signature');return JSON.parse(new TextDecoder().decode(notification.body));},
  async requestCancellation(){},
};}
function notification(attempt,overrides={}){return {body:new TextEncoder().encode(JSON.stringify({provider:'qpay',eventId:'TEST-EVENT',attemptId:attempt.attemptId,providerReference:attempt.providerReference,merchantReference:'TEST-MERCHANT',amountMnt:1000,currency:'MNT',status:'paid',transactionReference:'TEST-TXN',occurredAt:'2026-01-01T00:00:00Z',...overrides})),headers:{'test-proof':'verified'}};}

test('migration upgrades populated v1 without changing prices, stock or orders; rerun is safe',async()=>{
  const db=createLocalDatabase();try{
    await initializeDatabase(db,1);const id=randomUUID();
    await db.query(`UPDATE products SET price_mnt=1234,price_approved=true,stock=7,stock_approved=true,inventory_authority='local',source_reference='TEST ONLY',approved_at=now() WHERE id='puriday'`);
    await db.query(`INSERT INTO orders(id,number,session_hash,idempotency_key,request_hash,status,payment_status,currency,subtotal_mnt,discount_mnt,delivery_mnt,total_mnt,customer_name,phone,region,address,notes) VALUES($1,'OLD-TEST','test',$2,'test','received','unpaid','MNT',1234,0,0,1234,'Historical test','99112233','ulaanbaatar','Test address','')`,[id,randomUUID()]);
    await initializeDatabase(db);await initializeDatabase(db);
    assert.equal((await db.query('SELECT * FROM schema_migrations')).rows.length,6);
    const aquaImages=await new LocalCatalogSource(db).images('aqua');
    assert.equal(aquaImages.length,2);
    assert.ok(aquaImages[0].path.endsWith('aqua-five-stage.png'));
    assert.ok(aquaImages[1].path.endsWith('filter-stages.png'));
    const aqua=(await new LocalCatalogSource(db).products()).find(p=>p.id==='aqua');
    assert.equal(aqua.filterStages.length,5);
    assert.equal(aqua.price,170000);
    assert.equal(aqua.description,'');
    assert.equal(aqua.availability,'unknown');
    assert.ok(aqua.gift);
    const p=(await db.query(`SELECT * FROM products WHERE id='puriday'`)).rows[0];assert.equal(p.price_mnt,1234);assert.equal(p.stock,7);
    assert.equal((await db.query(`SELECT customer_id FROM orders WHERE id=$1`,[id])).rows[0].customer_id,id);
    assert.equal((await db.query('SELECT * FROM customers')).rows.length,1);
    assert.equal((await db.query('SELECT * FROM brands')).rows.length,5);
    assert.equal((await db.query('SELECT * FROM categories')).rows.length,4);
    assert.equal((await db.query('SELECT * FROM integration_outbox')).rows.length,0);
  }finally{await db.close();}
});

test('new orders include immutable model snapshots, customer, pending service and one outbox event',async()=>{
  const db=await setup();try{
    const order=await orderFixture(db,true);
    const snapshot=(await db.query(`SELECT * FROM order_items WHERE order_id=$1`,[order.id])).rows[0];
    assert.equal(snapshot.sku_snapshot,'TEST-SKU');assert.equal(snapshot.model_snapshot,'TEST-MODEL');
    await db.query(`UPDATE products SET model='CHANGED TEST' WHERE id='puriday'`);
    assert.equal((await db.query(`SELECT model_snapshot FROM order_items WHERE order_id=$1`,[order.id])).rows[0].model_snapshot,'TEST-MODEL');
    assert.equal((await db.query('SELECT * FROM customers')).rows.length,1);
    const service=(await db.query('SELECT * FROM service_records')).rows[0];assert.equal(service.status,'pending');assert.equal(service.installation_date,null);
    assert.equal((await db.query('SELECT * FROM filter_replacement_schedules')).rows.length,0);
    await assert.rejects(db.query(`INSERT INTO filter_replacement_schedules(id,service_id,next_expected_date) VALUES($1,$2,'2099-01-01')`,[randomUUID(),service.id]));
    assert.equal((await db.query('SELECT * FROM integration_outbox')).rows.length,1);
    await createOrder(db,order.session,order.input,paymentOptions({ENABLE_COD:'true'}));
    assert.equal((await db.query('SELECT * FROM integration_outbox')).rows.length,1);
  }finally{await db.close();}
});

test('archived products leave the catalog and block checkout while allowing cart removal',async()=>{
  const db=await setup();try{
    const session=hash(randomUUID());await mutateCart(db,session,'puriday',1,'add');
    await db.query(`UPDATE products SET status='archived' WHERE id='puriday'`);
    assert.ok(!(await new LocalCatalogSource(db).products()).some(p=>p.id==='puriday'));
    assert.equal((await readCart(db,session)).ready,false);
    await assert.rejects(mutateCart(db,session,'puriday',1,'add'));
    await mutateCart(db,session,'puriday',0,'set');
    assert.equal((await readCart(db,session)).lines.length,0);
  }finally{await db.close();}
});

test('unconfigured adapters fail closed and do not claim delivery or payment',async()=>{
  const db=await setup();try{
    const order=await orderFixture(db);
    await assert.rejects(deliverNextEvent(db,internalSystem()),/not configured/);
    await assert.rejects(beginPayment(db,order.session,order.id,randomUUID(),paymentGateway('qpay')),/not configured/);
    assert.equal((await db.query('SELECT status,attempts FROM integration_outbox')).rows[0].status,'pending');
    assert.equal((await db.query('SELECT * FROM payment_attempts')).rows.length,0);
  }finally{await db.close();}
});

test('verified payment binds amount, merchant and attempt; duplicates never duplicate settlement',async()=>{
  const db=await setup();try{
    const order=await orderFixture(db);await db.query(`UPDATE payments SET method='qpay' WHERE order_id=$1`,[order.id]);
    const gateway=testGateway(),key=randomUUID();
    const attempt=await beginPayment(db,order.session,order.id,key,gateway);
    await beginPayment(db,order.session,order.id,key,gateway);assert.equal(gateway.calls,1);
    await assert.rejects(beginPayment(db,hash('stranger'),order.id,randomUUID(),gateway),/accessible/);
    await assert.rejects(processPaymentNotification(db,gateway,{...notification(attempt),headers:{}}),/signature/);
    await assert.rejects(processPaymentNotification(db,gateway,notification(attempt,{amountMnt:1})),/match/);
    await assert.rejects(processPaymentNotification(db,gateway,notification(attempt,{merchantReference:'OTHER'})),/mismatch/);
    await assert.rejects(processPaymentNotification(db,gateway,notification(attempt,{providerReference:'OTHER'})),/match/);
    assert.equal((await db.query(`SELECT payment_status FROM orders WHERE id=$1`,[order.id])).rows[0].payment_status,'pending');
    const results=await Promise.all([processPaymentNotification(db,gateway,notification(attempt)),processPaymentNotification(db,gateway,notification(attempt))]);
    assert.equal(results.filter(r=>r.duplicate).length,1);
    assert.equal((await processPaymentNotification(db,gateway,notification(attempt,{eventId:'SECOND-ID-SAME-TXN'}))).duplicate,true);
    assert.equal((await db.query(`SELECT payment_status FROM orders WHERE id=$1`,[order.id])).rows[0].payment_status,'paid');
    assert.equal((await db.query('SELECT * FROM payment_events')).rows.length,1);
    assert.equal((await db.query(`SELECT * FROM order_events WHERE type='payment.paid'`)).rows.length,1);
    await assert.rejects(processPaymentNotification(db,gateway,notification(attempt,{eventId:'DIFFERENT-TXN',transactionReference:'OTHER-TXN'})),/Conflicting/);
    await assert.rejects(processPaymentNotification(db,gateway,notification(attempt,{eventId:'LATE-FAILED',status:'failed',transactionReference:null})),/Terminal/);
    await assert.rejects(requestPaymentCancellation(db,order.session,attempt.attemptId,gateway),/cancellable/);
  }finally{await db.close();}
});

test('cancellation request remains pending until verified; create timeouts reuse attempt',async()=>{
  const db=await setup();try{
    const order=await orderFixture(db);await db.query(`UPDATE payments SET method='qpay' WHERE order_id=$1`,[order.id]);
    const gateway=testGateway(),create=gateway.createPayment;
    gateway.createPayment=async()=>{throw new Error('Test timeout');};const key=randomUUID();
    await assert.rejects(beginPayment(db,order.session,order.id,key,gateway),/timeout/);
    gateway.createPayment=create;const attempt=await beginPayment(db,order.session,order.id,key,gateway);
    assert.equal((await db.query('SELECT * FROM payment_attempts')).rows.length,1);
    assert.equal((await requestPaymentCancellation(db,order.session,attempt.attemptId,gateway)).status,'awaiting-verification');
    assert.equal((await db.query('SELECT status FROM payment_attempts')).rows[0].status,'pending');
    await processPaymentNotification(db,gateway,notification(attempt,{status:'cancelled',transactionReference:null}));
    assert.equal((await db.query('SELECT status FROM payment_attempts')).rows[0].status,'cancelled');
  }finally{await db.close();}
});

test('inbox validates and deduplicates proposals without replacing authoritative product data',async()=>{
  const db=await setup();try{
    const batch={version:1,batchId:'TEST-BATCH',cursor:null,products:[{externalId:'TEST-REMOTE',sourceVersion:'1',localProductId:'puriday',name:'Test proposal',brand:'PURIDAY',categoryId:'water',model:null,sku:null,description:'Test only',specifications:[],priceMnt:1000,saleMnt:null,stock:7,pricingApproved:true,saleApproved:false,saleStartsAt:null,saleEndsAt:null,inventoryAuthority:'external',images:[],sourceReference:'TEST ONLY',status:'active'}]};
    await stageCatalogBatch(db,'TEST-SYSTEM',batch);await stageCatalogBatch(db,'TEST-SYSTEM',batch);
    assert.equal((await db.query('SELECT * FROM integration_inbox')).rows.length,1);
    assert.equal((await db.query(`SELECT price_mnt FROM products WHERE id='puriday'`)).rows[0].price_mnt,null);
    await assert.rejects(stageCatalogBatch(db,'TEST-SYSTEM',{...batch,cursor:'different'}),/reused/);
    await assert.rejects(stageCatalogBatch(db,'TEST-SYSTEM',{...batch,products:[{...batch.products[0],categoryId:'invented'}]}));
  }finally{await db.close();}
});

test('outbox retry preserves exact payload, acknowledges explicitly and prevents duplicate local delivery',async()=>{
  const db=await setup();try{
    await orderFixture(db);let first=null;
    const adapter={system:'TEST-SYSTEM',capabilities:{catalogRead:false,orderWrite:true,paymentWrite:true,externalInventoryReservation:false},async readCatalog(){throw new Error('unused');},async deliverOrder(event){first=JSON.stringify(event);throw new Error('Test timeout');}};
    assert.equal((await deliverNextEvent(db,adapter)).status,'retry-pending');
    await db.query(`UPDATE orders SET notes='Changed after initial delivery'`);
    await db.query(`UPDATE integration_outbox SET available_at=now()`);
    adapter.deliverOrder=async event=>{assert.equal(JSON.stringify(event),first);return {accepted:true,eventId:event.eventId,externalOrderId:'TEST-EXTERNAL-ORDER'};};
    const results=await Promise.all([deliverNextEvent(db,adapter),deliverNextEvent(db,adapter)]);
    assert.equal(results.filter(r=>r.status==='delivered').length,1);
    assert.equal((await db.query('SELECT * FROM order_source_references')).rows.length,1);
    assert.equal((await deliverNextEvent(db,adapter)).status,'idle');
  }finally{await db.close();}
});

test('payment transaction rolls back when audit persistence fails',async()=>{
  const db=await setup();try{
    const order=await orderFixture(db);await db.query(`UPDATE payments SET method='qpay' WHERE order_id=$1`,[order.id]);
    const gateway=testGateway(),attempt=await beginPayment(db,order.session,order.id,randomUUID(),gateway);
    await db.query(`ALTER TABLE order_events ADD CONSTRAINT test_audit_failure CHECK(type<>'payment.paid')`);
    await assert.rejects(processPaymentNotification(db,gateway,notification(attempt)));
    assert.equal((await db.query('SELECT status FROM payment_attempts')).rows[0].status,'pending');
    assert.equal((await db.query('SELECT payment_status FROM orders')).rows[0].payment_status,'pending');
    assert.equal((await db.query('SELECT * FROM payment_events')).rows.length,0);
    assert.equal((await db.query('SELECT * FROM integration_outbox')).rows.length,1);
  }finally{await db.close();}
});

test('outbox rejects incorrect acknowledgements and expires the final worker lease to failed',async()=>{
  const db=await setup();try{
    await orderFixture(db);
    const adapter={system:'TEST-SYSTEM',capabilities:{catalogRead:false,orderWrite:true,paymentWrite:true,externalInventoryReservation:false},async readCatalog(){throw new Error('unused');},async deliverOrder(){return {accepted:true,eventId:randomUUID(),externalOrderId:'TEST-REMOTE'};}};
    assert.equal((await deliverNextEvent(db,adapter)).status,'retry-pending');
    assert.equal((await db.query('SELECT * FROM order_source_references')).rows.length,0);
    await db.query(`UPDATE integration_outbox SET status='processing',attempts=5,lease_until=now()-interval '1 minute',lease_token=$1`,[randomUUID()]);
    assert.equal((await deliverNextEvent(db,adapter)).status,'idle');
    assert.equal((await db.query('SELECT status FROM integration_outbox')).rows[0].status,'failed');
  }finally{await db.close();}
});

test('catalog repository exposes only approved image/variant metadata; seed has none',async()=>{
  const db=await setup();try{
    const source=new LocalCatalogSource(db);
    assert.equal((await source.images('puriday')).length,0);assert.equal((await source.variants('puriday')).length,0);
    const image=randomUUID(),variant=randomUUID();
    await db.query(`INSERT INTO product_images(id,product_id,path,alt_mn,position) VALUES($1,'puriday','/TEST-ONLY.webp','TEST ONLY',0)`,[image]);
    await db.query(`INSERT INTO product_variants(id,product_id,attributes) VALUES($1,'puriday','{"color":"TEST ONLY"}')`,[variant]);
    assert.equal((await source.images('puriday')).length,0);assert.equal((await source.variants('puriday')).length,0);
    await db.query(`UPDATE product_images SET approved=true,source_reference='TEST ONLY' WHERE id=$1`,[image]);
    await db.query(`UPDATE product_variants SET approved=true,source_reference='TEST ONLY' WHERE id=$1`,[variant]);
    assert.equal((await source.images('puriday')).length,1);assert.equal((await source.variants('puriday')).length,1);
  }finally{await db.close();}
});
