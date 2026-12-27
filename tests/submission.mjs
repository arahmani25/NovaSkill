import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {readFile,mkdir,writeFile} from 'node:fs/promises';

const url=process.env.NOVASKILL_URL||'http://127.0.0.1:5185';
const source=JSON.parse(await readFile(new URL('../data/novaskill-data.json',import.meta.url),'utf8'));
const p=source.provided,s=p.staffingInputs;
const rows=p.monthlyDailyAverages;
const report={url,source:'data/novaskill-data.json',configurations:[],errors:[],failedRequests:[],httpErrors:[]};
const directory='artifacts/submission';
await mkdir(directory,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const widths=[360,390,768,860,861,1024,1440,1920];
const waitFor=async(fn,message)=>{
  for(let i=0;i<30;i++){if(await fn())return;await new Promise(r=>setTimeout(r,30));}
  assert.fail(message);
};
try{
 for(const width of widths)for(const lang of ['ru','en'])for(const theme of ['light','dark']){
  const name=`${width}-${lang}-${theme}`,touch=width<861;
  const context=await browser.newContext({viewport:{width,height:width<861?800:900},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
  const page=await context.newPage();
  page.on('pageerror',error=>report.errors.push({name,message:error.message}));
  page.on('requestfailed',request=>report.failedRequests.push({name,url:request.url(),error:request.failure()?.errorText}));
  page.on('response',response=>{if(response.status()>=400)report.httpErrors.push({name,url:response.url(),status:response.status()});});
  await page.addInitScript(({lang,theme})=>{if(!sessionStorage.getItem('submission_initialized')){localStorage.setItem('ns_lang',lang);localStorage.setItem('ns_theme',theme);sessionStorage.setItem('submission_initialized','true');}},{lang,theme});
  await page.goto(url,{waitUntil:'networkidle'});
  const click=async selector=>touch?page.locator(selector).tap():page.locator(selector).click();
  const text=selector=>page.locator(selector).textContent();
  const n=(value,digits=1)=>new Intl.NumberFormat(lang,{maximumFractionDigits:digits}).format(value);
  const status=async expected=>{
    assert.equal(await page.locator('.sim-output-panel').getAttribute('data-staffing-status'),expected);
    assert.equal(await text('#simStatusTitle'),({ru:{deficit:'Дефицит',balance:'Баланс',reserve:'Резерв'},en:{deficit:'Deficit',balance:'Balance',reserve:'Reserve'}})[lang][expected]);
  };
  const checkCapacity=async({managers,required=48,hours=7,days=5,operating=7,reserve=20})=>{
    const available=managers*hours,base=Math.ceil(managers*operating/days),total=Math.ceil(base*(100+reserve)/100);
    assert.equal(await text('#outReqHrs'),`${n(required)} ${lang==='ru'?'ч':'h'}`);
    assert.equal(await text('#outAvailHrs'),`${n(available)} ${lang==='ru'?'ч':'h'}`);
    assert.equal(await text('#outBalance'),`${available>=required?'+':''}${n(available-required)} ${lang==='ru'?'ч':'h'}`);
    assert.equal(await text('#gaugePct'),`${n(required/available*100,0)}%`);
    assert.equal(await text('#outHeadcount'),`${base} / ${total}`);
    const minimum=Math.ceil(required/hours);
    await status(managers<minimum?'deficit':managers===minimum?'balance':'reserve');
  };
  const assertMonth=async row=>{
    assert.equal(await page.locator('html').getAttribute('lang'),lang,'Month change must not switch language');
    assert.equal(await page.locator('html').getAttribute('data-theme'),theme,'Month change must not switch theme');
    assert.equal(await page.locator('#monthSelect').inputValue(),row.month);
    assert.equal(await text('#kpiWarmVal'),String(row.newWarmContacts));
    assert.equal(await text('#kpiHotVal'),String(row.hotLeads));
    const month=new Intl.DateTimeFormat(lang,{month:'long',timeZone:'UTC'}).format(new Date(`${row.month}-01T00:00:00Z`));
    const copies=await page.locator('[data-i18n="rec3_text"]').allTextContents();
    assert.equal(copies.length,2,'Card and dialog must both be verified');
    for(const copy of copies){
      assert.ok(copy.includes(month),`${name}: stale month in recommendation: ${copy}`);
      assert.ok(copy.includes(`${row.hotLeads} ${lang==='ru'?'горячих лидов':'hot leads per day'}`),copy);
    }
    assert.equal(await page.locator('[data-micro-month][aria-pressed="true"]').count(),2);
    assert.deepEqual(await page.locator('[data-micro-month][aria-pressed="true"]').evaluateAll(nodes=>nodes.map(node=>node.dataset.microMonth)),[row.month,row.month]);
    const index=rows.indexOf(row),previous=rows[index-1];
    if(previous){
      assert.ok((await text('#warmGrowth')).includes(`${n((row.newWarmContacts-previous.newWarmContacts)/previous.newWarmContacts*100)}%`));
      assert.ok((await text('#hotGrowth')).includes(`${n((row.hotLeads-previous.hotLeads)/previous.hotLeads*100)}%`));
    }else assert.match(await text('#hotGrowth'),lang==='ru'?/нет предыдущего/:/no prior period/);
  };

  await checkCapacity({managers:7});
  assert.equal(await page.locator('.exec-rec').isVisible(),true);
  assert.equal(await text('.exec-rec-main'),lang==='ru'
    ?'Рекомендуем поэтапный переход на собственный отдел продаж с пилотной командой из 7 менеджеров в смене и общей численностью 12 сотрудников с учётом планового резерва 20%.'
    :'We recommend a phased transition to an in-house sales department, starting with seven managers per shift and 12 employees including a planned 20% reserve.');
  assert.match(await text('.exec-rec-support'),lang==='ru'?/измеренных результатов пилота и сравнения затрат/:/measured pilot performance and a comparison/);
  assert.equal(await page.locator('.exec-rec').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight),true,'Decision must be near dashboard beginning');

  // Every entry point selects every month without reload or language switching.
  for(const entry of ['selector','warm microchart','hot microchart','demand click','demand keyboard']){
    for(const row of [rows[0],rows[2],rows[1],rows[0]]){
      if(entry==='selector')await page.selectOption('#monthSelect',row.month);
      else if(entry.includes('microchart')){
        const index=entry.startsWith('warm')?0:1;
        const control=page.locator(`[data-micro-month="${row.month}"]`).nth(index);
        if(touch)await control.tap();else await control.click();
      }else if(entry==='demand click')await click(`.demand-bar[data-key="${row.month}"]`);
      else{await page.locator(`.demand-bar[data-key="${row.month}"]`).focus();await page.keyboard.press(row.month===rows[2].month?'Space':'Enter');}
      await assertMonth(row);
    }
  }
  await click('.mgmt-badge');
  assert.equal(await page.locator('#recommendationModal').isVisible(),true);
  assert.equal(await page.locator('#closeRecBtn').evaluate(el=>el===document.activeElement),true);
  // Even an already-open dialog must refresh if the selected month changes.
  await page.evaluate(month=>{const select=document.getElementById('monthSelect');select.value=month;select.dispatchEvent(new Event('change'));},rows[1].month);
  await assertMonth(rows[1]);
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.locator('#reviewScenarioBtn').evaluate(el=>el===document.activeElement),true);
  await click('#reviewScenarioBtn');
  assert.equal(await page.locator('#mgrShiftRange').evaluate(el=>el===document.activeElement),true);
  await click('.mgmt-badge');await page.keyboard.press('Escape');
  assert.equal(await page.locator('.mgmt-badge').evaluate(el=>el===document.activeElement),true);
  await click('.mgmt-badge');await click('#closeRecBtn');
  await click('.mgmt-badge');
  await page.locator('#recommendationModal').click({position:{x:2,y:2}});
  assert.equal(await page.locator('#recommendationModal').isVisible(),false);

  for(const kind of ['warm','hot']){
    await click(`[data-lead-type="${kind}"]`);
    assert.deepEqual(await page.locator('.demand-bar').evaluateAll(nodes=>nodes.map(node=>Number(node.dataset.val))),rows.map(row=>kind==='warm'?row.newWarmContacts:row.hotLeads));
    await click('[data-demand-mode="launch"]');
    for(const row of rows){
      await page.selectOption('#monthSelect',row.month);await assertMonth(row);
      const daily=kind==='warm'?row.newWarmContacts:row.hotLeads;
      const peak=kind==='warm'?p.launch.peakNewContactsPerLaunchDay:p.launch.peakHotLeadsPerDay;
      assert.deepEqual(await page.locator('.demand-bar').evaluateAll(nodes=>nodes.map(node=>Number(node.dataset.val))),kind==='warm'?[daily,p.launch.averageNewContactsPerLaunchDay,peak]:[daily,peak]);
      assert.ok((await text('#demandInsight')).includes(`${n(peak/daily,2)}×`));
      await click('.demand-bar:last-child');
      assert.equal(await page.locator('#demandTip').evaluate(el=>el.classList.contains('show')),true,`${name} ${kind} ${row.month}: launch tooltip`);
    }
    await click('[data-demand-mode="monthly"]');
  }
  for(const [segment,expected] of [['other',36],['evening',64]]){
    await click(`[data-donut-seg="${segment}"]`);
    assert.equal(await text('#donutCenterVal'),`${expected}%`);
    assert.equal(await page.locator(`[data-donut-seg="${segment}"]`).getAttribute('aria-pressed'),'true');
  }
  assert.deepEqual(await page.locator('.ops-val').allTextContents(),['12',n(9.2),'96','118','128',n(6.2)]);
  assert.deepEqual(await page.locator('.sla-val').allTextContents(),['6%','34%','65%']);
  assert.equal(await text('#kpiRespVal'),lang==='ru'?'8ч 40м':'8h 40m');
  for(const kind of ['warm','hot']){
    await click(`[data-funnel-mode="${kind}"]`);
    const funnel=kind==='warm'?p.funnelsPer100.warmContacts:p.funnelsPer100.hotLeads;
    const values=[funnel.initial,funnel.conversationStarted,funnel.orderOrDeposit,funnel.fullyPaidWithin14Days];
    assert.deepEqual(await page.locator('.funnel-shape').evaluateAll(nodes=>nodes.map(node=>Number(node.dataset.value))),values);
    const dimensions=await page.locator('.funnel-shape').evaluateAll(nodes=>nodes.map(node=>Number(node.getAttribute(matchMedia('(max-width: 700px)').matches?'width':'height'))));
    for(let i=0;i<4;i++)assert.ok(Math.abs(dimensions[i]/dimensions[0]-values[i]/100)<1e-8);
    for(let i=0;i<4;i++){
      const stage=page.locator('.funnel-stage').nth(i);
      if(touch)await stage.tap();else{await stage.focus();await page.keyboard.press('Enter');}
      assert.ok((await text('#funnelTip')).includes(`${values[i]}%`));
      if(i)assert.ok((await stage.textContent()).includes(`${n(values[i]/values[i-1]*100)}%`));
    }
  }

  // Presets, steppers, sliders, every numeric field and changed thresholds.
  await click('[data-preset="6"]');await checkCapacity({managers:6});
  await click('#mgrPlus');await checkCapacity({managers:7});
  await click('#mgrPlus');await checkCapacity({managers:8});
  await click('#mgrMinus');await checkCapacity({managers:7});
  await page.locator('#mgrShiftRange').fill('6');await checkCapacity({managers:6});
  await page.locator('#reserveRange').fill('100');await checkCapacity({managers:6,reserve:100});
  await status('deficit');
  await click('#simResetBtn');await checkCapacity({managers:7});
  await page.fill('#reqHoursInput','63');
  assert.deepEqual(await page.locator('.preset-btn').evaluateAll(nodes=>nodes.map(node=>Number(node.dataset.preset))),[8,9,10]);
  await status('deficit');
  await click('[data-preset="9"]');await checkCapacity({managers:9,required:63});
  await click('[data-preset="10"]');await checkCapacity({managers:10,required:63});
  await page.fill('#hrsPerMgrInput','9');
  assert.deepEqual(await page.locator('.preset-btn').evaluateAll(nodes=>nodes.map(node=>Number(node.dataset.preset))),[6,7,8]);
  await click('[data-preset="7"]');await checkCapacity({managers:7,required:63,hours:9});
  await page.fill('#workDaysInput','6');await page.fill('#shiftsPerEmpInput','4');
  await page.locator('#reserveRange').fill('25');await checkCapacity({managers:7,required:63,hours:9,operating:6,days:4,reserve:25});
  await page.fill('#reqHoursInput','63.1');await status('deficit');
  await click('[data-preset="8"]');await checkCapacity({managers:8,required:63.1,hours:9,operating:6,days:4,reserve:25});
  await page.fill('#reqHoursInput','1');await page.fill('#hrsPerMgrInput','7');
  assert.equal(await page.locator('.preset-btn').first().isDisabled(),true,'No impossible zero-manager preset');
  await page.fill('#reqHoursInput','1000');
  assert.equal(await page.locator('.preset-btn:disabled').count(),3,'Presets beyond slider range must not silently clamp');
  for(const [field,value] of [['reqHoursInput',''],['reqHoursInput','0'],['hrsPerMgrInput','25'],['workDaysInput','8'],['shiftsPerEmpInput','2.5']]){
    await click('#simResetBtn');await page.fill(`#${field}`,value);
    assert.equal(await text('#gaugePct'),'—');assert.equal(await text('#outHeadcount'),'—');
    assert.equal(await page.locator('.sim-output-panel').getAttribute('data-staffing-status'),null);
  }
  await click('#simResetBtn');await checkCapacity({managers:7});
  for(const id of ['openMethodologySim','openMethodologyFooter',...(!touch?['openMethodologyRail']:[])]){
    await click(`#${id}`);assert.equal(await page.locator('#methodModal').isVisible(),true);
    assert.match(await text('#methodModal'),/48/);assert.match(await text('#methodModal'),/12/);
    await page.keyboard.press('Tab');assert.equal(await page.locator('#closeModalBtn').evaluate(el=>el===document.activeElement),true);
    await page.keyboard.press('Escape');assert.equal(await page.locator(`#${id}`).evaluate(el=>el===document.activeElement),true);
  }
  await click('#responseHint');assert.equal(await page.locator('#methodModal').isVisible(),true);await click('#closeModalBtn');
  const nav=touch?'.mobile-nav':'.rail';
  for(const section of ['overview','demand','operations','funnel','simulator','recommendations']){
    await click(`${nav} [data-section="${section}"]`);
    await waitFor(async()=>await page.locator(`${nav} [aria-current="location"]`).getAttribute('data-section')===section,`${name}: navigation ${section}`);
  }
  const themeToggle=touch?'#themeToggleMobile':'#themeToggle';
  await click(themeToggle);assert.equal(await page.locator('html').getAttribute('data-theme'),theme==='light'?'dark':'light');
  await click(themeToggle);assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
  await click(`[data-lang="${lang==='ru'?'en':'ru'}"]`);
  await click(`[data-lang="${lang}"]`);
  if(lang==='en'){
    const cyrillic=await page.locator('body').evaluate(body=>{
      const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT),matches=[];
      while(walker.nextNode()){const node=walker.currentNode,el=node.parentElement;if(el&&!['STYLE','SCRIPT'].includes(el.tagName)&&el.getClientRects().length&&/[А-Яа-яЁё]/.test(node.textContent))matches.push(node.textContent.trim());}
      return matches;
    });assert.deepEqual(cyrillic,[]);
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${name}: page overflow`);
  const overflow=await page.locator('section,.exec-rec,.mobile-nav').evaluateAll(nodes=>nodes.filter(el=>el.getClientRects().length).filter(el=>{const r=el.getBoundingClientRect();return r.left<-.5||r.right>innerWidth+.5;}).map(el=>el.id||el.className));
  assert.deepEqual(overflow,[],`${name}: clipped content`);
  await page.selectOption('#monthSelect',rows[2].month);
  await click('[data-lead-type="warm"]');await click('[data-funnel-mode="warm"]');
  await page.evaluate(()=>scrollTo(0,0));
  if([360,390,1440,1920].includes(width)){
    await page.screenshot({path:`${directory}/${name}.png`,fullPage:true});
    await page.screenshot({path:`${directory}/${name}-viewport.png`});
  }
  await page.evaluate(()=>{window.print=()=>{window.__printed=true;};});
  await click('#printBtn');assert.equal(await page.evaluate(()=>window.__printed),true);
  await page.emulateMedia({media:'print'});
  assert.equal(await page.locator('.mobile-nav').isVisible(),false);
  assert.equal(await page.locator('.exec-rec').isVisible(),true);
  await page.emulateMedia({media:'screen'});
  await page.reload({waitUntil:'networkidle'});
  assert.equal(await page.locator('html').getAttribute('lang'),lang);
  assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
  await checkCapacity({managers:7});
  report.configurations.push({width,lang,theme,pass:true,checks:['month controls and dialog synchronization','executive decision','charts and launch ratios','donut','source metrics','funnel geometry and conversions','all workforce controls and dynamic states','invalid inputs','dialogs and focus','navigation','language and theme persistence','overflow','printing']});
  console.log(`PASS ${name}: all interactive controls and original-dataset calculations`);
  await context.close();
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.failedRequests,[]);assert.deepEqual(report.httpErrors,[]);
}catch(error){report.failure={message:error.message,stack:error.stack};throw error;}
finally{await writeFile(`${directory}/results.json`,JSON.stringify(report,null,2));await browser.close();}
console.log(`${report.configurations.length} complete interaction configurations passed.`);
