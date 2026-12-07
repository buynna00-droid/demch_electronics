import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const browser=await chromium.launch();
const page=await browser.newPage();
const result={date:new Date().toISOString(),checks:[],consoleErrors:[],exceptions:[]};
page.on('console',message=>{if(message.type()==='error')result.consoleErrors.push(message.text());});
page.on('pageerror',error=>result.exceptions.push(error.message));
const origin='http://localhost:3105';
async function check(name,run){try{await run();result.checks.push({name,status:'passed'});}catch(error){result.checks.push({name,status:'failed',error:error.message});}}
try{
 await check('Contact draft validation, generation and invalidation',async()=>{
  await page.goto(origin+'/contact?topic=installation');
  await expect(page.locator('#contact-topic')).toHaveValue('installation');
  await page.getByRole('button',{name:'Имэйлийн бичвэр бэлтгэх'}).click();
  expect(await page.locator('#contact-name').evaluate(e=>e.validity.valueMissing)).toBe(true);
  await page.locator('#contact-name').fill('QA Туршилт');
  await page.locator('#contact-phone').fill('99112233');
  await page.locator('#contact-message').fill('Суурилуулалтын талаар туршилтын асуулт.');
  await page.getByRole('button',{name:'Имэйлийн бичвэр бэлтгэх'}).click();
  const draft=page.getByRole('link',{name:'Имэйл апп-д нээх'});
  await expect(draft).toBeVisible();
  const url=new URL(await draft.getAttribute('href'));
  expect(url.protocol).toBe('mailto:');expect(url.pathname).toBe('demchelectronics@gmail.com');
  expect(url.searchParams.get('body')).toContain('QA Туршилт');
  await expect(page.getByText('Бичвэр бэлэн. Хүсэлт хараахан илгээгдээгүй.')).toBeVisible();
  await page.locator('#contact-message').fill('Өөрчилсөн туршилтын асуулт.');await expect(draft).toHaveCount(0);
 });
 await check('FAQ and product information accordions',async()=>{
  for(const path of ['/','/products/puriday-digital']){
   await page.goto(origin+path);
   const details=page.locator('main details');expect(await details.count()).toBeGreaterThan(0);
   for(let i=0;i<await details.count();i++){
    const item=details.nth(i);const before=await item.evaluate(e=>e.open);
    await item.locator('summary').click();expect(await item.evaluate(e=>e.open)).toBe(!before);
    await item.locator('summary').click();expect(await item.evaluate(e=>e.open)).toBe(before);
   }
  }
 });
 await check('Design-system sample controls',async()=>{
  await page.goto(origin+'/design-system');
  const quantity=page.getByRole('group',{name:'Тоо ширхэгийн жишээ'});
  await quantity.getByRole('button',{name:'Тоо ширхэг нэмэх'}).click();await expect(quantity.locator('output')).toHaveText('2');
  await quantity.getByRole('button',{name:'Тоо ширхэг хасах'}).click();await expect(quantity.locator('output')).toHaveText('1');
  await page.getByRole('button',{name:'Оролтыг шалгах'}).click();await expect(page.locator('#sample-phone')).toHaveAttribute('aria-invalid','true');
  await page.locator('#sample-phone').fill('99112233');await page.getByRole('button',{name:'Оролтыг шалгах'}).click();
  await expect(page.getByText('Дугаарын формат зөв. Мэдээлэл илгээгээгүй.')).toBeVisible();
 });
 await check('Mobile category accordion and breakpoint drawer close',async()=>{
  await page.setViewportSize({width:375,height:812});await page.goto(origin+'/products');
  const summary=page.getByText('Ангилал сонгох',{exact:true});await summary.click();
  await expect(summary.locator('..')).toHaveAttribute('open','');
  await page.getByRole('button',{name:'Цэс нээх'}).click();await expect(page.getByRole('dialog',{name:'Цэс',exact:true})).toBeVisible();
  await page.setViewportSize({width:1280,height:800});await expect(page.getByRole('dialog',{name:'Цэс',exact:true})).not.toBeVisible();
  expect(await page.evaluate(()=>document.body.style.overflow)).toBe('');
 });
 await check('Normal route console audit',async()=>{
  const paths=['/','/products','/categories/water-purifiers','/categories/air-purifiers','/categories/filters','/categories/other-products',...['puriday-digital','stevoor-purifier-heater','ro-water-purifier','aqua-five-stage','samsung-air-purifier','macro-electric-boiler'].map(s=>'/products/'+s),'/services',...['delivery','installation','filter-replacement','warranty'].map(s=>'/services/'+s),'/about','/contact','/cart','/checkout','/design-system'];
  for(const path of paths){expect((await page.goto(origin+path)).status()).toBe(200);await page.locator('h1').waitFor();}
  expect(result.consoleErrors).toEqual([]);expect(result.exceptions).toEqual([]);
 });
}finally{await browser.close();await mkdir('artifacts/qa',{recursive:true});await writeFile('artifacts/qa/acceptance-results.json',JSON.stringify(result,null,2));}
console.log(JSON.stringify(result,null,2));
if(result.checks.some(c=>c.status!=='passed'))process.exitCode=1;
