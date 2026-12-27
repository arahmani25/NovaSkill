import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {parseDataset,createAnalytics,calculateCapacity,growth,funnelMetrics,chartSeries,launchComparison} from '../generated/model.js';
import {businessCopy} from '../generated/copy.js';
const source=JSON.parse(await readFile(new URL('../data/novaskill-data.json',import.meta.url),'utf8'));
const data=parseDataset(source),analytics=createAnalytics(data);
test('official baseline rounds shift, base and reserve in sequence: 7 / 10 / 12',()=>{
  assert.equal(analytics.baseline.status,'balance');
  assert.equal(analytics.defaults.managers,7);
  assert.equal(analytics.baseline.minimumShift,7);assert.equal(analytics.baseline.base,10);
  assert.equal(analytics.baseline.reserveCount,2);assert.equal(analytics.baseline.total,12);
  assert.equal(analytics.baseline.available,49);assert.equal(analytics.baseline.required,48);
  assert.equal(analytics.baseline.surplus,1);assert.equal(analytics.baseline.utilization,48/49*100);
});

test('staffing states follow the workload minimum, including exact coverage and reserve independence',()=>{
  for(const [required,hoursPerManager,minimum] of [[48,7,7],[49,7,7],[49.1,7,8],[30,6,5],[42,8,6],[1,7,1],[2.1,.3,7],[.9,.3,3]]){
    for(const reserve of [0,20,100]){
      for(const delta of [-1,0,1]){
        const managers=minimum+delta;if(managers<1)continue;
        const result=calculateCapacity({...analytics.defaults,required,hoursPerManager,managers,reserve});
        assert.equal(result.minimumShift,minimum);
        assert.equal(result.status,delta<0?'deficit':delta===0?'balance':'reserve');
        assert.equal(result.available,managers*hoursPerManager);
      }
    }
  }
  assert.equal(calculateCapacity({...analytics.defaults,required:.9,hoursPerManager:.3,managers:3}).surplus,0);
});

test('every selected month drives bilingual recommendations and launch context from the original dataset',()=>{
  for(const lang of ['ru','en'])for(const month of analytics.months){
    const copy=businessCopy(analytics,lang,month.id);
    const name=new Intl.DateTimeFormat(lang,{month:'long',timeZone:'UTC'}).format(new Date(`${month.id}-01T00:00:00Z`));
    assert.ok(copy.rec3_text.includes(name));
    assert.match(copy.rec3_text,new RegExp(`${month.hot} ${lang==='ru'?'горячих лидов':'hot leads per day'}`));
    assert.equal(launchComparison(analytics,'warm',month.id).ratio,690/month.warm);
    assert.equal(launchComparison(analytics,'hot',month.id).ratio,86/month.hot);
  }
});

test('executive recommendation states the transition decision, staffing and measurable conditions in both languages',()=>{
  const ru=businessCopy(analytics,'ru','2026-08'),en=businessCopy(analytics,'en','2026-08');
  assert.equal(ru.executive_recommendation,'Рекомендуем поэтапный переход на собственный отдел продаж с пилотной командой из 7 менеджеров в смене и общей численностью 12 сотрудников с учётом планового резерва 20%.');
  assert.equal(en.executive_recommendation,'We recommend a phased transition to an in-house sales department, starting with seven managers per shift and 12 employees including a planned 20% reserve.');
  assert.match(ru.executive_condition,/измеренных результатов пилота и сравнения затрат/);
  assert.match(en.executive_condition,/measured pilot performance and a comparison of in-house and outsourced costs/);
  assert.ok(en.rec_dialog_intro.includes(en.executive_recommendation));
  const changed=structuredClone(source);changed.provided.staffingInputs.estimatedProductiveHoursRequiredPerDay=50;
  assert.match(businessCopy(createAnalytics(changed),'en','2026-08').executive_recommendation,/8 managers per shift and 15 employees/);
});
test('monthly observations are separate daily averages with actual growth',()=>{
  assert.deepEqual(analytics.months.map(m=>[m.warm,m.hot]),[[92,9],[127,14],[176,18]]);
  assert.equal(analytics.months[0].warmGrowth,null);assert.equal(analytics.months[1].warmGrowth,35/92*100);
  assert.equal(analytics.months[2].warmGrowth,49/127*100);assert.equal(analytics.months[2].hotGrowth,4/14*100);
  assert.equal(growth(10,0),null);assert.equal(growth(0,10),-100);
});
test('launch comparison uses known daily values and never fabricates a hot average',()=>{
  assert.deepEqual(chartSeries(analytics,'warm','launch','2026-08','en').map(p=>p.value),[176,420,690]);
  assert.deepEqual(chartSeries(analytics,'hot','launch','2026-08','en').map(p=>p.value),[18,86]);
  assert.equal(launchComparison(analytics,'warm','2026-08').ratio,690/176);
  assert.equal(launchComparison(analytics,'hot','2026-06').ratio,86/9);
});
test('funnel losses and conditional conversion use separate per-100 cohorts',()=>{
  const warm=funnelMetrics(data.provided.funnelsPer100.warmContacts),hot=funnelMetrics(data.provided.funnelsPer100.hotLeads);
  assert.deepEqual(warm.map(s=>s.drop),[0,36,46,11]);assert.deepEqual(hot.map(s=>s.value),[100,82,61,43]);
  assert.equal(hot[3].conversion,43/61*100);assert.equal(analytics.conversionGap,36);assert.equal(analytics.conversionRatio,43/7);
});
test('one manager changes daily capacity by seven hours, overload is not clamped',()=>{
  const low=calculateCapacity({...analytics.defaults,managers:6}),high=calculateCapacity({...analytics.defaults,managers:8});
  assert.equal(low.available,42);assert.equal(low.surplus,-6);assert.equal(low.utilization,48/42*100);
  assert.equal(high.available,56);assert.equal(high.base,12);assert.equal(high.total,15);
  assert.equal(high.available-analytics.baseline.available,7);
});
test('reserve applies after the base is rounded and never adds normal shift capacity',()=>{
  for(const [reserve,total] of [[0,10],[1,11],[10,11],[20,12],[25,13]]){
    const result=calculateCapacity({...analytics.defaults,reserve});assert.equal(result.total,total);assert.equal(result.available,49);
  }
  const result=calculateCapacity({...analytics.defaults,managers:8,reserve:20});assert.equal(result.base,12);assert.equal(result.total,15);
});
test('invalid inputs do not produce plausible-looking recommendations',()=>{
  for(const hoursPerManager of [null,0,NaN,25])assert.equal(calculateCapacity({...analytics.defaults,hoursPerManager}),null);
  for(const daysPerEmployee of [0,2.5,8])assert.equal(calculateCapacity({...analytics.defaults,daysPerEmployee}),null);
  assert.equal(calculateCapacity({...analytics.defaults,required:null}),null);
});
test('source changes propagate through typed analytics and recommendations',()=>{
  const changed=structuredClone(source);changed.provided.staffingInputs.estimatedProductiveHoursRequiredPerDay=50;
  changed.provided.monthlyDailyAverages[2].hotLeads=21;changed.scenarioAssumptions.defaultReservePct=25;
  const a=createAnalytics(parseDataset(changed));assert.equal(a.defaults.managers,8);assert.equal(a.baseline.base,12);assert.equal(a.baseline.total,15);
  assert.match(businessCopy(a,'en','2026-08').rec3_text,/21 hot leads per day/);
  assert.match(businessCopy(a,'en','2026-08').rec_dialog_intro,/12 base \+ 3 reserve = 15/);
  assert.equal(source.provided.staffingInputs.estimatedProductiveHoursRequiredPerDay,48);
});
test('malformed official data is rejected instead of falling back to hardcoded values',()=>{
  for(const change of [d=>delete d.provided.launch.peakHotLeadsPerDay,d=>d.provided.demand.eveningContactSharePct=101,d=>d.provided.monthlyDailyAverages[1].month='2026-06',d=>d.provided.funnelsPer100.warmContacts.orderOrDeposit=90]){
    const bad=structuredClone(source);change(bad);assert.throws(()=>parseDataset(bad),/invalid/);
  }
});
