import { chromium,expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:640,height:450},reducedMotion:'reduce'});
const results=[];
try{
 await page.goto('http://localhost:3105/products/ro-water-purifier');
 await page.getByRole('button',{name:'Сагсанд нэмэх',exact:true}).first().click();
 await expect(page.getByText('Сагсанд нэмэгдлээ · Сагс үзэх')).toBeVisible();
 await page.goto('http://localhost:3105/checkout');
 await expect(page.getByRole('button',{name:'Захиалга үүсгэх',exact:true})).toBeDisabled();results.push('Out-of-stock checkout blocked');
 for(const path of ['/','/products','/checkout']){
  await page.goto('http://localhost:3105'+path);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  expect(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
 }results.push('640 CSS pixel reflow (1280px at 200% equivalent), reduced motion');
 await page.goto('http://localhost:3105/');await page.keyboard.press('Tab');
 await expect(page.locator('.skip-link')).toBeFocused();await page.keyboard.press('Enter');
 expect(new URL(page.url()).hash).toBe('#main');results.push('Keyboard skip link reaches main');
 const links=await page.locator('a[href^="tel:"],a[href^="mailto:"]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
 expect(links.every(h=>/^tel:\+?\d+$/.test(h)||h==='mailto:demchelectronics@gmail.com')).toBe(true);results.push('Contact link destinations match supplied information; no calls/emails initiated');
 console.log(results);
 await writeFile('artifacts/qa/extra-results.json',JSON.stringify({results},null,2));
}finally{await browser.close();}
