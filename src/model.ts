export type LeadKind = 'warm' | 'hot';
export type Language = 'ru' | 'en';
export interface Funnel { initial:number; conversationStarted:number; orderOrDeposit:number; fullyPaidWithin14Days:number }
export interface BusinessDataset {
  company:string; source:string;
  provided:{
    monthlyDailyAverages:Array<{month:string;newWarmContacts:number;hotLeads:number}>;
    launch:{averageNewContactsPerLaunchDay:number;peakNewContactsPerLaunchDay:number;peakHotLeadsPerDay:number;typicalDurationDays:number};
    demand:{eveningContactSharePct:number;operatingDaysPerWeek:number};
    outsourcedTeam:{headcount:number;averageManagersPerShift:number;perManagerPerDay:{callAttempts:number;messages:number;phoneMinutesIncludingRinging:number;recordedActivityHours:number}};
    response:{medianFirstContact:{hours:number;minutes:number};replyWithin15MinutesPct:number;replyWithin3WorkingHoursPct:number;initiallyAutomationOnlyPct:number};
    funnelsPer100:{warmContacts:Funnel;hotLeads:Funnel};
    staffingInputs:{estimatedProductiveHoursRequiredPerDay:number;estimatedProductiveHoursPerManagerShift:number;workingDaysPerEmployeePerWeek:number};
  };
  scenarioAssumptions:{defaultReservePct:number;note:string}; usage:string[];
}
/** Fail visibly on malformed source data, without substituting a demo dataset. */
export function parseDataset(input:unknown):BusinessDataset {
  if(!input||typeof input!=='object')throw new Error('Invalid business dataset');
  const d=input as BusinessDataset;
  const finite=(value:unknown,min=0,max=Infinity):value is number=>typeof value==='number'&&Number.isFinite(value)&&value>=min&&value<=max;
  try{
    if(typeof d.company!=='string'||typeof d.source!=='string'||!Array.isArray(d.usage)||!d.usage.every(x=>typeof x==='string'))throw 0;
    const p=d.provided, s=p.staffingInputs, r=p.response, team=p.outsourcedTeam;
    if(!Array.isArray(p.monthlyDailyAverages)||!p.monthlyDailyAverages.length)throw 0;
    const seen=new Set<string>();
    for(const row of p.monthlyDailyAverages){
      if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(row.month)||seen.has(row.month)||!finite(row.newWarmContacts)||!finite(row.hotLeads))throw 0;
      seen.add(row.month);
    }
    if(![p.launch.averageNewContactsPerLaunchDay,p.launch.peakNewContactsPerLaunchDay,p.launch.peakHotLeadsPerDay].every(v=>finite(v))||!finite(p.launch.typicalDurationDays,1)||p.launch.peakNewContactsPerLaunchDay<p.launch.averageNewContactsPerLaunchDay)throw 0;
    if(!finite(p.demand.eveningContactSharePct,0,100)||!finite(p.demand.operatingDaysPerWeek,1,7)||!Number.isInteger(p.demand.operatingDaysPerWeek))throw 0;
    const activity=team.perManagerPerDay;
    if(!finite(team.headcount,1)||!Number.isInteger(team.headcount)||!finite(team.averageManagersPerShift)||![activity.callAttempts,activity.messages,activity.phoneMinutesIncludingRinging,activity.recordedActivityHours].every(v=>finite(v)))throw 0;
    if(!finite(r.medianFirstContact.hours)||!finite(r.medianFirstContact.minutes,0,59)||![r.replyWithin15MinutesPct,r.replyWithin3WorkingHoursPct,r.initiallyAutomationOnlyPct].every(v=>finite(v,0,100)))throw 0;
    for(const funnel of [p.funnelsPer100.warmContacts,p.funnelsPer100.hotLeads]){
      const values=funnelValues(funnel);
      if(funnel.initial!==100||!values.every((v,i)=>finite(v,0,100)&&(i===0||v<=values[i-1]!)))throw 0;
    }
    if(!finite(s.estimatedProductiveHoursRequiredPerDay,Number.MIN_VALUE)||!finite(s.estimatedProductiveHoursPerManagerShift,Number.MIN_VALUE,24)||!finite(s.workingDaysPerEmployeePerWeek,1,7)||!Number.isInteger(s.workingDaysPerEmployeePerWeek))throw 0;
    if(!finite(d.scenarioAssumptions.defaultReservePct,0,100)||typeof d.scenarioAssumptions.note!=='string')throw 0;
  }catch{throw new Error('The official business dataset is incomplete or invalid');}
  return d;
}
export function growth(current:number,previous:number|null):number|null{return previous===null||previous===0?null:(current-previous)/previous*100;}
export function funnelValues(f:Funnel):number[]{return [f.initial,f.conversationStarted,f.orderOrDeposit,f.fullyPaidWithin14Days];}
export function funnelMetrics(f:Funnel){const stages=funnelValues(f);return stages.map((value,i)=>({value,drop:i?stages[i-1]!-value:0,conversion:i?(stages[i-1]===0?null:value/stages[i-1]!*100):100}));}
export interface CapacityInputs {managers:number;reserve:number;required:number|null;hoursPerManager:number|null;daysPerEmployee:number|null;operatingDays:number}
function minimumShiftSize(required:number,hoursPerManager:number){
  const ratio=required/hoursPerManager;
  // Decimal-hour inputs can divide to an integer plus floating-point noise.
  return Math.max(1,Math.ceil(ratio-Number.EPSILON*ratio));
}
export function calculateCapacity(v:CapacityInputs){
  const {managers,reserve,required,hoursPerManager,daysPerEmployee,operatingDays}=v;
  if(!Number.isInteger(managers)||managers<1||managers>100||!Number.isFinite(reserve)||reserve<0||reserve>100)return null;
  if(required===null||hoursPerManager===null||daysPerEmployee===null)return null;
  if(![required,hoursPerManager,daysPerEmployee,operatingDays].every(x=>Number.isFinite(x)&&x>0))return null;
  if(hoursPerManager>24||!Number.isInteger(daysPerEmployee)||!Number.isInteger(operatingDays)||daysPerEmployee>7||operatingDays>7)return null;
  const minimumShift=minimumShiftSize(required,hoursPerManager);
  const available=managers*hoursPerManager;
  const difference=available-required;
  const surplus=Math.abs(difference)<=Number.EPSILON*Math.max(available,required)*2?0:difference;
  const base=Math.ceil(managers*operatingDays/daysPerEmployee);
  // Apply reserve to the already rounded integer base; avoid a floating-point extra employee.
  const total=Math.ceil(base*(100+reserve)/100);
  const status:'deficit'|'balance'|'reserve'=managers<minimumShift?'deficit':managers===minimumShift?'balance':'reserve';
  return {status,minimumShift,available,required,surplus,utilization:required/available*100,base,reserveCount:total-base,total,oneManagerCapacity:hoursPerManager,managersNeeded:Math.max(0,minimumShift-managers)};
}
export function createAnalytics(data:BusinessDataset){
  const p=data.provided, s=p.staffingInputs;
  const defaults:CapacityInputs={managers:minimumShiftSize(s.estimatedProductiveHoursRequiredPerDay,s.estimatedProductiveHoursPerManagerShift),reserve:data.scenarioAssumptions.defaultReservePct,required:s.estimatedProductiveHoursRequiredPerDay,hoursPerManager:s.estimatedProductiveHoursPerManagerShift,daysPerEmployee:s.workingDaysPerEmployeePerWeek,operatingDays:p.demand.operatingDaysPerWeek};
  const baseline=calculateCapacity(defaults);if(!baseline)throw new Error('Invalid staffing defaults');
  const monthly=[...p.monthlyDailyAverages].sort((a,b)=>a.month.localeCompare(b.month));
  const months=monthly.map((m,i)=>({id:m.month,warm:m.newWarmContacts,hot:m.hotLeads,warmGrowth:growth(m.newWarmContacts,monthly[i-1]?.newWarmContacts??null),hotGrowth:growth(m.hotLeads,monthly[i-1]?.hotLeads??null)}));
  const warmFinal=p.funnelsPer100.warmContacts.fullyPaidWithin14Days,hotFinal=p.funnelsPer100.hotLeads.fullyPaidWithin14Days;
  return {raw:data,months,defaults,baseline,presets:[Math.max(1,defaults.managers-1),defaults.managers,defaults.managers+1],evening:p.demand.eveningContactSharePct,otherPeriods:100-p.demand.eveningContactSharePct,conversionGap:hotFinal-warmFinal,conversionRatio:warmFinal===0?null:hotFinal/warmFinal,medianResponseMinutes:p.response.medianFirstContact.hours*60+p.response.medianFirstContact.minutes};
}
export type Analytics=ReturnType<typeof createAnalytics>;
export function monthName(id:string,lang:Language,withYear=false){return new Intl.DateTimeFormat(lang,{month:'long',...(withYear?{year:'numeric'}:{}),timeZone:'UTC'}).format(new Date(`${id}-01T00:00:00Z`));}
export function formatNumber(value:number,lang:Language,digits=1){return new Intl.NumberFormat(lang,{maximumFractionDigits:digits}).format(value);}
export function growthLabel(value:number|null,lang:Language){return value===null?(lang==='ru'?'— · нет предыдущего периода':'— · no prior period'):`${value>=0?'+':''}${formatNumber(value,lang)}%`;}
export function chartSeries(a:Analytics,kind:LeadKind,mode:'monthly'|'launch',selected:string,lang:Language){
  if(mode==='monthly')return a.months.map(m=>({key:m.id,label:monthName(m.id,lang),value:m[kind],selectable:true}));
  const m=a.months.find(m=>m.id===selected)!;const launch=a.raw.provided.launch;
  const comparison=[{key:m.id,label:monthName(m.id,lang),value:m[kind],selectable:false}];
  if(kind==='warm')comparison.push({key:'launch-average',label:lang==='ru'?'Средний запуск':'Launch average',value:launch.averageNewContactsPerLaunchDay,selectable:false});
  comparison.push({key:'launch-peak',label:lang==='ru'?'Пик запуска':'Launch peak',value:kind==='warm'?launch.peakNewContactsPerLaunchDay:launch.peakHotLeadsPerDay,selectable:false});
  return comparison;
}
export function chartScale(values:number[]){
  const max=Math.max(1,...values),rough=max/4,power=10**Math.floor(Math.log10(rough));
  const step=Math.ceil(rough/power)*power,top=Math.ceil(max/step)*step;
  return {max:top,ticks:Array.from({length:Math.round(top/step)+1},(_,i)=>top-i*step)};
}
export function launchComparison(a:Analytics,kind:LeadKind,monthId:string){const month=a.months.find(m=>m.id===monthId)!;const peak=kind==='warm'?a.raw.provided.launch.peakNewContactsPerLaunchDay:a.raw.provided.launch.peakHotLeadsPerDay;return {peak,ratio:month[kind]===0?null:peak/month[kind]};}
