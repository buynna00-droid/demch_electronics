import { chromium,expect } from '@playwright/test';
import { mkdir,writeFile } from 'node:fs/promises';
const browser=await chromium.launch();const page=await browser.newPage({reducedMotion:'reduce'});
const errors=[];const results=[];
page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
await mkdir('artifacts/design',{recursive:true});
try{
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:900});await page.goto('http://localhost:3105/');
  await page.getByRole('heading',{level:1}).waitFor();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  const rail=page.getByRole('region',{name:'Бүтээгдэхүүний ангиллууд'});
  await expect(rail.locator('article')).toHaveCount(4);
  await expect(page.getByRole('button',{name:'Өмнөх',exact:true})).toBeDisabled();
  await page.getByRole('button',{name:'Дараа',exact:true}).click();
  await expect.poll(()=>rail.evaluate(e=>e.scrollLeft)).toBeGreaterThan(100);
  await page.getByRole('button',{name:'Өмнөх',exact:true}).click();
  await expect.poll(()=>rail.evaluate(e=>e.scrollLeft)).toBeLessThan(2);
  await rail.focus();await page.keyboard.press('ArrowRight');
  await expect.poll(()=>rail.evaluate(e=>e.scrollLeft)).toBeGreaterThan(0);
  await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'});
  const scan=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','best-practice']}}));
  results.push({width,violations:scan.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:scan.incomplete.map(v=>v.id)});
  await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:`artifacts/design/home-${width}.png`,fullPage:true});
 }
 expect(errors).toEqual([]);
}finally{await browser.close();await writeFile('artifacts/design/results.json',JSON.stringify({results,errors},null,2));}
console.log(JSON.stringify({results,errors},null,2));
if(results.some(r=>r.violations.length))process.exitCode=1;
