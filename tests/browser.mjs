import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
const official=JSON.parse(await readFile(new URL('../data/novaskill-data.json',import.meta.url),'utf8'));
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
const errors=[],requests=[],results=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('requestfailed',r=>requests.push(r.url()));
const check=async(name,fn)=>{await fn();results.push(name);console.log(`PASS ${name}`);};
await page.goto(process.env.NOVASKILL_URL||'http://127.0.0.1:5174',{waitUntil:'networkidle'});
await check('RU defaults and actual source facts',async()=>{
  assert.equal(await page.locator('html').getAttribute('lang'),'ru');
  assert.equal(await page.locator('#kpiWarmVal').innerText(),'176');
  assert.equal(await page.locator('#kpiHotVal').innerText(),'18');
  assert.equal(await page.locator('#gaugePct').textContent(),'98%');
  assert.equal(await page.locator('#mgrShiftRange').inputValue(),'7');
  assert.equal(await page.locator('#outHeadcount').textContent(),'10 / 12');
  assert.equal(await page.locator('#simStatusTitle').textContent(),'Баланс');
  assert.match(await page.locator('#warmGrowth').textContent(),/38,6%/);
  assert.match(await page.locator('#hotGrowth').textContent(),/28,6%/);
  assert.equal(await page.locator('section').count(),6);
});
await check('monthly daily averages and growth synchronize while staffing stays fixed',async()=>{
  await page.selectOption('#monthSelect','2026-06');
  assert.equal(await page.locator('#kpiWarmVal').textContent(),'92');
  assert.equal(await page.locator('#kpiHotVal').textContent(),'9');
  assert.match(await page.locator('#warmGrowth').textContent(),/нет предыдущего/);
  assert.equal(await page.locator('#outHeadcount').textContent(),'10 / 12');
  await page.locator('[data-micro-month="2026-08"]').first().click();
  assert.equal(await page.locator('#monthSelect').inputValue(),'2026-08');
  assert.equal(await page.locator('#kpiWarmVal').textContent(),'176');
  await page.locator('.demand-bar').nth(1).focus();await page.keyboard.press('Enter');
  assert.equal(await page.locator('#monthSelect').inputValue(),'2026-07');
  assert.equal(await page.locator('#kpiWarmVal').textContent(),'127');
  assert.equal(await page.locator('#kpiHotVal').textContent(),'14');
  assert.match(await page.locator('#hotGrowth').textContent(),/55,6%/);
  await page.selectOption('#monthSelect','2026-08');
});
await check('real chart modes and accurate lead counts',async()=>{
  await page.locator('[data-lead-type="hot"]').click();
  assert.equal(await page.locator('.demand-bar').last().getAttribute('data-val'),'18');
  await page.locator('[data-demand-mode="launch"]').click();
  assert.deepEqual(await page.locator('.demand-bar').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.val))),[18,86]);
  await page.locator('[data-lead-type="warm"]').click();
  assert.deepEqual(await page.locator('.demand-bar').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.val))),[176,420,690]);
  assert.match(await page.locator('#demandInsight').textContent(),/3,92/);
  await page.locator('[data-demand-mode="monthly"]').click();
  await page.locator('[data-lead-type="warm"]').click();
});
await check('donut legend changes selected value without inventing time points',async()=>{
  await page.locator('[data-donut-seg="other"]').click();
  assert.equal(await page.locator('#donutCenterVal').textContent(),'36%');
  await page.locator('[data-donut-seg="evening"]').click();
  assert.equal(await page.locator('#donutCenterVal').textContent(),'64%');
});
await check('funnel source values, proportional geometry and accessible details',async()=>{
  assert.deepEqual(await page.locator('.funnel-shape').evaluateAll(nodes=>nodes.map(n=>Number(n.getAttribute('data-value')))),[100,64,18,7]);
  const heights=await page.locator('.funnel-shape').evaluateAll(nodes=>nodes.map(n=>Number(n.getAttribute('height'))));
  assert.ok(Math.abs(heights[3]/heights[0]-.07)<.00001);
  await page.locator('[data-funnel-mode="hot"]').click();
  assert.deepEqual(await page.locator('.funnel-shape').evaluateAll(nodes=>nodes.map(n=>Number(n.getAttribute('data-value')))),[100,82,61,43]);
  await page.locator('.funnel-stage').last().focus();
  assert.equal(await page.locator('#funnelTip').evaluate(e=>e.classList.contains('show')),true);
  await page.locator('[data-funnel-mode="warm"]').click();
});
await check('workforce flow covers calculations, a manager delta, overload, reserve and reset',async()=>{
  assert.equal(await page.locator('#reqHoursInput').inputValue(),'48');
  assert.equal(await page.locator('#hrsPerMgrInput').inputValue(),'7');
  assert.equal(await page.locator('#shiftsPerEmpInput').inputValue(),'5');
  await page.locator('#mgrMinus').click();
  assert.equal(await page.locator('#simStatusTitle').textContent(),'Дефицит');
  assert.match(await page.locator('#outAvailHrs').textContent(),/42/);
  assert.equal(await page.locator('#gaugePct').textContent(),'114%');
  assert.equal(await page.locator('#outHeadcount').textContent(),'9 / 11');
  await page.locator('#mgrPlus').click();
  assert.match(await page.locator('#outAvailHrs').textContent(),/49/);
  assert.match(await page.locator('#capacityDetail').textContent(),/\+7/);
  await page.locator('[data-preset="8"]').click();
  assert.equal(await page.locator('#simStatusTitle').textContent(),'Резерв');
  assert.equal(await page.locator('#gaugePct').textContent(),'86%');
  assert.equal(await page.locator('#outHeadcount').textContent(),'12 / 15');
  await page.locator('[data-preset="7"]').click();
  await page.locator('#reserveRange').fill('25');
  assert.equal(await page.locator('#outHeadcount').textContent(),'10 / 13');
  assert.match(await page.locator('#outAvailHrs').textContent(),/49/);
  await page.fill('#shiftsPerEmpInput','8');assert.equal(await page.locator('#gaugePct').textContent(),'—');
  await page.locator('#simResetBtn').click();
  assert.equal(await page.locator('#mgrShiftRange').inputValue(),'7');
  assert.equal(await page.locator('#reserveRange').inputValue(),'20');
  assert.equal(await page.locator('#gaugePct').textContent(),'98%');
  assert.equal(await page.locator('#outHeadcount').textContent(),'10 / 12');
  await page.fill('#reqHoursInput','2.1');await page.fill('#hrsPerMgrInput','0.7');
  assert.deepEqual(await page.locator('.preset-btn').evaluateAll(nodes=>nodes.map(node=>Number(node.dataset.preset))),[2,3,4]);
  await page.locator('[data-preset="3"]').click();
  assert.equal(await page.locator('#simStatusTitle').textContent(),'Баланс');
  assert.equal(await page.locator('#outBalance').textContent(),'+0 ч');
  assert.equal(await page.locator('#gaugeArc').getAttribute('stroke'),'var(--royal)');
  await page.locator('#simResetBtn').click();
});
await check('methodology and recommendation dialogs trap focus and restore it',async()=>{
  await page.locator('#openMethodologySim').click();
  assert.equal(await page.locator('#methodModal').getAttribute('aria-hidden'),null);
  assert.equal(await page.locator('#closeModalBtn').evaluate(el=>el===document.activeElement),true);
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('#closeModalBtn').evaluate(el=>el===document.activeElement),true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#openMethodologySim').evaluate(el=>el===document.activeElement),true);
  await page.locator('.mgmt-badge').click();
  assert.equal(await page.locator('#recommendationModal').evaluate(el=>el.classList.contains('open')),true);
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.locator('#reviewScenarioBtn').evaluate(el=>el===document.activeElement),true);
  await page.locator('#reviewScenarioBtn').click();
  assert.equal(await page.locator('#mgrShiftRange').evaluate(el=>el===document.activeElement),true);
});
await check('language and theme translate visible UI and persist across reloads',async()=>{
  await page.locator('[data-lang="en"]').click();
  assert.equal(await page.locator('h1').textContent(),'Sales overview');
  assert.equal(await page.locator('[data-section="funnel"]').first().getAttribute('aria-label'),'Funnel');
  const remaining=await page.locator('body').evaluate(body=>{
    const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT);const values=[];
    while(walker.nextNode()){const n=walker.currentNode,e=n.parentElement;if(!e||['SCRIPT','STYLE'].includes(e.tagName)||!e.getClientRects().length)continue;if(/[А-Яа-яЁё]/.test(n.textContent))values.push(n.textContent.trim());}return values;
  });assert.deepEqual(remaining,[]);
  await page.locator('#themeToggle').click();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
});
await check('sidebar anchors and automatic current-section state',async()=>{
  await page.locator('.rail [data-section="recommendations"]').click();
  await page.waitForTimeout(100);
  assert.equal(await page.locator('.rail [aria-current="location"]').getAttribute('data-section'),'recommendations');
});
await check('responsive layouts at all requested sizes and both languages',async()=>{
  for(const [width,height] of [[1440,900],[1920,1080],[390,844],[360,800]]){
    await page.setViewportSize({width,height});
    for(const lang of ['ru','en']){
      await page.locator(`[data-lang="${lang}"]`).click();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`Overflow at ${width} ${lang}`);
      const bounds=await page.locator('#funnelSvgContainer svg').boundingBox();assert.ok(bounds.width<=width);
      if(width<700){
        assert.equal(await page.locator('.mobile-nav').isVisible(),true);
        const ratios=await page.locator('.funnel-shape').evaluateAll(nodes=>nodes.map(n=>Number(n.getAttribute('width'))));
        assert.ok(Math.abs(ratios[3]/ratios[0]-.07)<.00001);
        await page.locator('.mobile-nav [data-section="simulator"]').click();await page.waitForTimeout(100);
        assert.equal(await page.locator('.mobile-nav [aria-current="location"]').getAttribute('data-section'),'simulator');
      }
    }
  }
});
await check('mobile touch controls, funnel detail and themes work in a touch context',async()=>{
  const context=await browser.newContext({viewport:{width:360,height:800},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const touch=await context.newPage();touch.on('pageerror',e=>errors.push(e.message));
  await touch.goto(process.env.NOVASKILL_URL||'http://127.0.0.1:5174');
  await touch.locator('.mobile-nav [data-section="simulator"]').tap();
  await touch.locator('#mgrMinus').tap();assert.match(await touch.locator('#outAvailHrs').textContent(),/42/);
  await touch.locator('#openMethodologySim').tap();await touch.locator('#closeModalBtn').tap();
  await touch.locator('.mobile-nav [data-section="funnel"]').tap();await touch.locator('[data-funnel-mode="hot"]').tap();
  await touch.locator('.funnel-stage').last().tap();assert.match(await touch.locator('#funnelTip').textContent(),/43%/);
  await touch.locator('#themeToggleMobile').tap();assert.equal(await touch.locator('html').getAttribute('data-theme'),'dark');
  await context.close();
});
await check('runtime JSON is the source for every analytical area and recommendations',async()=>{
  const changed=structuredClone(official),p=changed.provided;
  p.monthlyDailyAverages[2].newWarmContacts=200;p.monthlyDailyAverages[2].hotLeads=22;
  p.launch.peakNewContactsPerLaunchDay=800;p.demand.eveningContactSharePct=70;
  p.outsourcedTeam.headcount=13;p.outsourcedTeam.perManagerPerDay.messages=120;
  p.response.replyWithin15MinutesPct=8;p.funnelsPer100.hotLeads.fullyPaidWithin14Days=45;
  p.staffingInputs.estimatedProductiveHoursRequiredPerDay=50;changed.scenarioAssumptions.defaultReservePct=25;
  const context=await browser.newContext({reducedMotion:'reduce'}),probe=await context.newPage();
  await probe.route('**/data/novaskill-data.json',route=>route.fulfill({json:changed}));
  await probe.goto(process.env.NOVASKILL_URL||'http://127.0.0.1:5174');
  await probe.locator('[data-lang="en"]').click();
  assert.equal(await probe.locator('#kpiWarmVal').textContent(),'200');
  assert.equal(await probe.locator('#kpiHotVal').textContent(),'22');
  assert.equal(await probe.locator('#donutCenterVal').textContent(),'70%');
  assert.equal(await probe.locator('.ops-val').first().textContent(),'13');
  assert.equal(await probe.locator('.ops-val').nth(3).textContent(),'120');
  assert.equal(await probe.locator('.sla-val').first().textContent(),'8%');
  assert.equal(await probe.locator('#mgrShiftRange').inputValue(),'8');
  assert.equal(await probe.locator('#outHeadcount').textContent(),'12 / 15');
  assert.equal(await probe.locator('#kpiTeamVal').textContent(),'15');
  await probe.locator('[data-funnel-mode="hot"]').click();
  assert.equal(await probe.locator('.funnel-shape').last().getAttribute('data-value'),'45');
  await probe.locator('[data-demand-mode="launch"]').click();
  assert.equal(await probe.locator('.demand-bar').last().getAttribute('data-val'),'800');
  assert.match(await probe.locator('[data-i18n="rec3_text"]').first().textContent(),/22 hot leads per day/);
  await context.close();
});
await check('data loading failure is visible and never serves invented fallback metrics',async()=>{
  const context=await browser.newContext(),probe=await context.newPage();
  await probe.route('**/data/novaskill-data.json',route=>route.fulfill({status:503,body:'Unavailable'}));
  await probe.goto(process.env.NOVASKILL_URL||'http://127.0.0.1:5174');
  await probe.locator('[role="alert"]').waitFor();
  assert.match(await probe.locator('[role="alert"]').textContent(),/Business data could not be loaded/);
  assert.equal(await probe.locator('#kpiWarmVal').count(),0);await context.close();
});
await check('print action, print layout and runtime have no unexpected failures',async()=>{
  await page.evaluate(()=>{window.print=()=>{window.__printed=true;};});
  await page.locator('#printBtn').click();assert.equal(await page.evaluate(()=>window.__printed),true);
  await page.emulateMedia({media:'print'});
  assert.equal(await page.locator('.mobile-nav').isVisible(),false);
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
});
await mkdir('artifacts',{recursive:true});
await writeFile('artifacts/browser-results.json',JSON.stringify({passed:results,errors,requests},null,2));
await browser.close();
console.log(`${results.length} browser scenarios passed.`);
