import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { createLocalDatabase } from '../src/server/db.ts';
import { initializeDatabase } from '../src/server/schema.ts';

const directory=await mkdtemp(path.join(tmpdir(),'demch-http-test-'));
const dbPath=path.join(directory,'db');
const db=createLocalDatabase(dbPath);
await initializeDatabase(db);
await db.query(`UPDATE products SET price_mnt=1000,price_approved=true,stock=4,stock_approved=true,inventory_authority='local',source_reference='HTTP TEST ONLY',approved_at=now(),installation_eligible=true WHERE id='puriday'`);
await db.close();
const port=process.env.TEST_PORT || '3102', origin=`http://localhost:${port}`;
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','--port',port],{windowsHide:true,stdio:['ignore','pipe','pipe'],env:{...process.env,NODE_ENV:'development',DATABASE_URL:'',LOCAL_DATABASE_PATH:dbPath,APP_ORIGIN:origin,ENABLE_COD:'true',ENABLE_BANK_TRANSFER:'false'}});
let logs='';
child.stdout.on('data',chunk=>{logs=(logs+chunk).slice(-6000)});
child.stderr.on('data',chunk=>{logs=(logs+chunk).slice(-6000)});
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let cookie='';
async function request(url,method='GET',data,headers={}) {
  return fetch(origin+url,{method,headers:{'x-demch-request':'1',...(cookie?{cookie}:{}),...(method!=='GET'?{'Content-Type':'application/json',Origin:origin}:{}),...headers},...(data===undefined?{}:{body:JSON.stringify(data)})});
}
try {
  let ready=false;
  for(let i=0;i<80;i++){try{const result=await fetch(origin+'/api/cart',{headers:{'x-demch-request':'1'}});if(result.ok){ready=true;break;}}catch{} await wait(500);}
  assert.ok(ready,`Server failed to start: ${logs}`);
  let response=await request('/api/cart');
  assert.equal(response.status,200); cookie=response.headers.get('set-cookie').split(';')[0];
  assert.match(response.headers.get('set-cookie'),/HttpOnly/i);
  assert.match(response.headers.get('cache-control'),/no-store/);
  response=await request('/api/cart','POST',{productId:'puriday',quantity:2});assert.equal(response.status,200);
  const cart=await response.json();assert.equal(cart.total,2000);assert.equal(cart.ready,true);
  assert.equal((await request('/api/cart','PATCH',{productId:'puriday',quantity:2.5})).status,400);
  assert.equal((await request('/api/cart','POST',{productId:'puriday',quantity:1},{Origin:'https://untrusted.invalid'})).status,403);
  assert.equal((await request('/api/checkout','POST',{fake:'payload'})).status,400);
  const input={idempotencyKey:randomUUID(),quote:cart.quote,name:'HTTP Test Customer',phone:'99112233',email:'',region:'ulaanbaatar',address:'HTTP test delivery address',notes:'',paymentMethod:'cod',installation:{requested:true,address:'HTTP test installation address',preferredDate:'',preferredTime:'Afternoon',instructions:'Test only'}};
  response=await request('/api/checkout','POST',input);assert.equal(response.status,201);
  const created=await response.json();assert.match(created.url,/^\/orders\//);
  response=await request('/api/checkout','POST',input);assert.equal(response.status,200);assert.equal((await response.json()).url,created.url);
  const confirmation=await request(created.url);assert.equal(confirmation.status,200);const html=await confirmation.text();
  assert.ok(html.includes('HTTP Test Customer'));assert.ok(html.includes('Төлбөр төлөгдөөгүй'));assert.ok(html.includes('Хүсэлт бүртгэгдсэн'));
  assert.match(confirmation.headers.get('cache-control'),/no-store/);
  const empty=await (await request('/api/cart')).json();assert.equal(empty.lines.length,0);assert.equal(`/orders/${empty.lastOrder.id}`,created.url);
  const stranger=await fetch(origin+created.url); const strangerBody=await stranger.text();assert.ok(!strangerBody.includes('HTTP Test Customer'));assert.equal(stranger.status,404);
  response=await request('/api/cart','POST',{productId:'stevoor',quantity:1});const pending=await response.json();assert.equal(pending.total,null);
  assert.equal((await request('/api/checkout','POST',{...input,idempotencyKey:randomUUID(),quote:pending.quote,installation:{requested:false,address:'',preferredDate:'',preferredTime:'',instructions:''}})).status,409);
  console.log('HTTP checkout passed: secure guest cookie, cart persistence, validation/origin protection, confirmed unpaid order, installation, idempotency, private access, and unapproved-product blocking.');
  for(const route of ['/','/about','/contact','/services','/design-system','/products','/products?brand=PURIDAY','/categories/water-purifiers','/categories/air-purifiers','/categories/filters','/categories/other-products','/cart','/checkout',...['puriday-digital','stevoor-purifier-heater','ro-water-purifier','aqua-five-stage','samsung-air-purifier','macro-electric-boiler'].map(slug=>`/products/${slug}`),...['delivery','installation','filter-replacement','warranty'].map(slug=>`/services/${slug}`)]) assert.equal((await request(route)).status,200,route);
  console.log('Commerce pages resolve against the test-only database.');
  for(const route of ['/products/unknown-product','/categories/unknown-category','/orders/invalid-id']) assert.equal((await request(route)).status,404,route);
  assert.equal((await request('/api/cart','POST',{productId:'puriday',quantity:1,extra:'x'})).status,400);
  assert.equal((await request('/api/cart','POST',{productId:'puriday',quantity:1},{'Content-Type':'text/plain'})).status,415);
  assert.equal((await request('/api/cart','POST',{payload:'x'.repeat(17000)})).status,413);
  cookie=''; response=await request('/api/cart'); cookie=response.headers.get('set-cookie').split(';')[0];
  for(let i=0;i<10;i++) assert.equal((await request('/api/checkout','POST',{})).status,400);
  assert.equal((await request('/api/checkout','POST',{})).status,429);
  console.log('404, strict fields, content type, request size and durable rate limiting passed.');
} catch(error) { console.error(logs); throw error; }
finally {
  if(process.platform==='win32') spawnSync('taskkill',['/PID',String(child.pid),'/T','/F'],{windowsHide:true,stdio:'ignore'}); else child.kill('SIGTERM');
  await wait(500);
  const allowedRoot=path.resolve(tmpdir())+path.sep;
  const resolved=path.resolve(directory);
  if(!resolved.startsWith(allowedRoot)||!path.basename(resolved).startsWith('demch-http-test-')) throw new Error('Unsafe test cleanup path');
  await rm(resolved,{recursive:true,force:true,maxRetries:5,retryDelay:300});
}
