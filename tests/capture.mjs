import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const pass=process.argv[2]||'final';
await mkdir(`artifacts/${pass}`,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
for(const [width,height] of [[1440,900],[1920,1080],[390,844],[360,800]]){
  for(const theme of ['light','dark']){
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(theme=>{localStorage.setItem('ns_theme',theme);localStorage.setItem('ns_lang','ru');},theme);
    await page.goto(process.env.NOVASKILL_URL||'http://127.0.0.1:5174',{waitUntil:'networkidle'});
    await page.evaluate(theme=>{document.documentElement.dataset.theme=theme;document.documentElement.classList.toggle('dark',theme==='dark');},theme);
    await page.screenshot({path:`artifacts/${pass}/${width}-${theme}.png`,fullPage:true});
    await page.screenshot({path:`artifacts/${pass}/${width}-${theme}-viewport.png`});
    const dimensions=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight}));
    console.log(JSON.stringify({width,height,theme,...dimensions}));
    await page.close();
  }
}
await writeFile(`artifacts/${pass}/console-errors.json`,JSON.stringify(errors,null,2));
await browser.close();
if(errors.length)throw new Error(errors.join('\n'));
