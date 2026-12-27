import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const report=[];
for(const width of [1440,360])for(const theme of ['light','dark'])for(const lang of ['ru','en']){
 const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
 const page=await context.newPage();
 await page.addInitScript(({theme,lang})=>{localStorage.setItem('ns_theme',theme);localStorage.setItem('ns_lang',lang);},{theme,lang});
 await page.goto(process.env.NOVASKILL_URL||'http://127.0.0.1:5174',{waitUntil:'networkidle'});
 const analyze=async state=>{
  const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  report.push({width,theme,lang,state,violations:result.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});
  console.log(JSON.stringify(report.at(-1)));
 };
 await analyze('balance');
 await page.locator('#mgrMinus').click();await analyze('deficit');
 await page.locator('#mgrPlus').click();await page.locator('#mgrPlus').click();await analyze('reserve');
 await page.locator('#simResetBtn').click();
 await page.locator('.mgmt-badge').click();await analyze('recommendation dialog');await page.keyboard.press('Escape');
 await page.locator('#openMethodologySim').click();await analyze('methodology dialog');
 await context.close();
}
await browser.close();await mkdir('artifacts',{recursive:true});await writeFile('artifacts/accessibility.json',JSON.stringify(report,null,2));
if(report.some(r=>r.violations.length))process.exitCode=1;
