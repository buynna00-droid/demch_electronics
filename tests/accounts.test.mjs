import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createLocalDatabase} from '../src/server/db.ts';
import {initializeDatabase} from '../src/server/schema.ts';
import {authenticate,accountForToken,accountTokenHash,verifyPassword} from '../src/server/accounts.ts';
import {createOrder,mutateCart,ownedOrder,readCart,saveCartPreferences,hash} from '../src/server/commerce.ts';
import {paymentOptions} from '../src/server/payments.ts';
import {beginPayment,requestPaymentCancellation} from '../src/server/payment/service.ts';

test('accounts hash passwords, reject duplicates/bad passwords and rotate/expire sessions',async()=>{
  const db=createLocalDatabase();try{
    await initializeDatabase(db);
    const credentials={email:'Buyer@Example.test',password:'Test-only password 123',mode:'register',name:'Test buyer',phone:'99112233'};
    const first=await authenticate(db,credentials);
    assert.equal(first.account.email,'buyer@example.test');assert.equal(first.account.name,'Test buyer');assert.equal(first.account.phone,'99112233');
    const stored=(await db.query('SELECT password_hash FROM accounts')).rows[0].password_hash;
    assert.notEqual(stored,credentials.password);assert.equal(await verifyPassword(credentials.password,stored),true);
    assert.equal((await accountForToken(db,first.token)).id,first.account.id);
    assert.equal((await db.query('SELECT token_hash FROM account_sessions')).rows[0].token_hash,accountTokenHash(first.token));
    await assert.rejects(authenticate(db,credentials),e=>e.status===409);
    await assert.rejects(authenticate(db,{email:credentials.email,mode:'login',password:'incorrect password'}),e=>e.status===401);
    await assert.rejects(authenticate(db,{email:'missing@example.test',mode:'login',password:credentials.password}),e=>e.status===401);
    await assert.rejects(authenticate(db,{...credentials,email:'another@example.test',password:'short'}),e=>e.status===400);
    const login=await authenticate(db,{email:credentials.email,password:credentials.password,mode:'login'},first.token);
    assert.equal(await accountForToken(db,first.token),null);assert.notEqual(login.token,first.token);
    await db.query(`UPDATE account_sessions SET expires_at=now()-interval '1 second'`);
    assert.equal(await accountForToken(db,login.token),null);
    assert.equal(await accountForToken(db,'invalid'),null);
  }finally{await db.close();}
});

test('account orders survive new browser sessions and reject other accounts and guest ownership',async()=>{
  const db=createLocalDatabase();try{
    await initializeDatabase(db);
    const a=await authenticate(db,{mode:'register',name:'Test buyer',phone:'99112233',email:'a@example.test',password:'Test-only password A'});
    const b=await authenticate(db,{mode:'register',name:'Test buyer',phone:'99112233',email:'b@example.test',password:'Test-only password B'});
    await db.query(`UPDATE products SET price_mnt=1000,price_approved=true,stock=5,stock_approved=true,inventory_authority='local',source_reference='TEST ONLY',approved_at=now() WHERE id='puriday'`);
    const session=hash(randomUUID()),cart=await mutateCart(db,session,'puriday',1,'add');
    const input={idempotencyKey:randomUUID(),quote:cart.quote,name:'Test buyer',phone:'99112233',email:'',region:'ulaanbaatar',address:'Test delivery address',notes:'',paymentMethod:'cod',installation:{requested:false,address:'',preferredDate:'',preferredTime:'',instructions:''}};
    input.delivery={preferredDate:'2099-01-02',preferredTime:'Afternoon'};
    const options=paymentOptions({ENABLE_COD:'true'});
    const order=await createOrder(db,session,input,options,a.account.id);
    const documents=(await db.query('SELECT kind,status,recipient_email FROM order_documents WHERE order_id=$1',[order.id])).rows;
    assert.equal(documents.length,2);assert.ok(documents.every(d=>d.status==='awaiting_configuration' && d.recipient_email==='a@example.test'));
    assert.equal((await db.query('SELECT delivery_preferred_date::text AS date FROM orders WHERE id=$1',[order.id])).rows[0].date,'2099-01-02');
    assert.ok(await ownedOrder(db,hash(randomUUID()),order.id,a.account.id));
    assert.equal(await ownedOrder(db,session,order.id),null);
    assert.equal(await ownedOrder(db,session,order.id,b.account.id),null);
    assert.equal((await readCart(db,session)).lastOrder,null);
    assert.equal((await readCart(db,session,a.account.id)).lastOrder.id,order.id);
    assert.equal((await createOrder(db,session,input,options,a.account.id)).replayed,true);
    await assert.rejects(createOrder(db,session,input,options,b.account.id),e=>e.status===403);
    // Test-only provider; not registered with the storefront or any external service.
    const gateway={id:'qpay',configured:true,merchantReference:'TEST',createPayment:async()=>({providerReference:'TEST-REFERENCE'}),requestCancellation:async()=>{}};
    await db.query(`UPDATE payments SET method='qpay' WHERE order_id=$1`,[order.id]);
    await assert.rejects(beginPayment(db,session,order.id,randomUUID(),gateway),/not accessible/);
    await assert.rejects(beginPayment(db,session,order.id,randomUUID(),gateway,b.account.id),/not accessible/);
    const attempt=await beginPayment(db,hash(randomUUID()),order.id,randomUUID(),gateway,a.account.id);
    await assert.rejects(requestPaymentCancellation(db,session,attempt.attemptId,gateway),/not accessible/);
  }finally{await db.close();}
});

test('cart choices and approved thumbnails survive registration/login; invalid preferences are rejected',async()=>{
  const db=createLocalDatabase();try{
    await initializeDatabase(db);
    const session=hash(randomUUID());
    const cart=await mutateCart(db,session,'aqua',2,'add');
    assert.ok(cart.lines[0].image.path.endsWith('aqua-five-stage.png'));
    await saveCartPreferences(db,session,{region:'rural',installation:true});
    await assert.rejects(saveCartPreferences(db,session,{region:'invalid',installation:true}));
    await assert.rejects(saveCartPreferences(db,session,{region:'rural',installation:true,total:0}));
    await assert.rejects(authenticate(db,{mode:'register',email:'new@example.test',password:'Test-only password'}));
    const user=await authenticate(db,{mode:'register',name:'Test buyer',phone:'99112233',email:'new@example.test',password:'Test-only password'});
    await authenticate(db,{mode:'login',email:'new@example.test',password:'Test-only password'},user.token);
    const restored=await readCart(db,session,user.account.id);
    assert.equal(restored.lines[0].quantity,2);
    assert.deepEqual(restored.preferences,{region:'rural',installation:true});
  }finally{await db.close();}
});

test('per-product installation preferences create service records only for selected products',async()=>{
  const db=createLocalDatabase();try{
    await initializeDatabase(db);
    await db.query(`UPDATE products SET price_mnt=1000,price_approved=true,stock=5,stock_approved=true,inventory_authority='local',installation_eligible=true,source_reference='TEST ONLY',approved_at=now() WHERE id IN ('puriday','stevoor')`);
    const session=hash(randomUUID());
    await mutateCart(db,session,'puriday',1,'add');await mutateCart(db,session,'stevoor',1,'add');
    await db.query(`UPDATE products SET installation_eligible=null WHERE id='puriday'`);
    await db.query(`UPDATE products SET installation_eligible=false WHERE id='stevoor'`);
    await assert.rejects(saveCartPreferences(db,session,{region:'ulaanbaatar',installation:true,installationProductIds:['stevoor']}));
    await assert.rejects(saveCartPreferences(db,session,{region:'ulaanbaatar',installation:true,installationProductIds:['samsung']}));
    const cart=await saveCartPreferences(db,session,{region:'ulaanbaatar',installation:true,installationProductIds:['puriday']});
    assert.deepEqual(cart.preferences.installationProductIds,['puriday']);
    assert.deepEqual((await readCart(db,session)).preferences.installationProductIds,['puriday']);
    const input={idempotencyKey:randomUUID(),quote:cart.quote,name:'Test buyer',phone:'99112233',email:'',region:'ulaanbaatar',address:'Test delivery address',notes:'',paymentMethod:'cod',installation:{requested:true,productIds:['puriday'],address:'Test installation address',preferredDate:'',preferredTime:'',instructions:''}};
    await assert.rejects(createOrder(db,session,{...input,installation:{...input.installation,productIds:['samsung']}},paymentOptions({ENABLE_COD:'true'})));
    await assert.rejects(createOrder(db,session,{...input,installation:{...input.installation,productIds:['stevoor']}},paymentOptions({ENABLE_COD:'true'})));
    const order=await createOrder(db,session,input,paymentOptions({ENABLE_COD:'true'}));
    const services=(await db.query('SELECT product_id FROM service_records WHERE order_id=$1',[order.id])).rows;
    assert.deepEqual(services.map(row=>row.product_id),['puriday']);
    assert.equal(Number((await ownedOrder(db,session,order.id)).total_mnt),2000);
    await mutateCart(db,session,'puriday',1,'add');
    await mutateCart(db,session,'puriday',0,'set');
    assert.deepEqual((await readCart(db,session)).preferences.installationProductIds,[]);
  }finally{await db.close();}
});
