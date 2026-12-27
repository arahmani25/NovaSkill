import { parseDataset, createAnalytics, calculateCapacity, funnelMetrics as calculateFunnelMetrics, chartSeries, chartScale, formatNumber, growthLabel, monthName } from './generated/model.js';
import { businessCopy, launchInsight } from './generated/copy.js';
let DATA;
try {
  const response=await fetch('./data/novaskill-data.json',{cache:'no-cache'});
  if(!response.ok)throw new Error('Business dataset request failed');
  DATA=createAnalytics(parseDataset(await response.json()));
} catch(error) {
  document.querySelector('.report-body').innerHTML='<div class="note-box" role="alert">Не удалось загрузить исходные данные. Обновите страницу. / Business data could not be loaded. Please reload.</div>';
  throw error;
}
const funnelMetrics=kind=>calculateFunnelMetrics(DATA.raw.provided.funnelsPer100[kind==='warm'?'warmContacts':'hotLeads']);
const I18N = {
  "ru": {
    "nav_overview": "Обзор",
    "nav_demand": "Спрос клиентов",
    "nav_ops": "Операции",
    "nav_funnel": "Воронка",
    "nav_sim": "Симулятор команды",
    "nav_recs": "Рекомендации",
    "nav_method": "Методология",
    "nav_theme": "Тема",
    "print": "Печать",
    "main_title": "Обзор продаж",
    "kpi_warm_label": "Тёплые контакты",
    "kpi_hot_label": "Горячие лиды",
    "kpi_resp_label": "Первый ответ",
    "kpi_resp_sub": "Медианное время ответа",
    "kpi_team_label": "Команда",
    "mode_monthly": "По месяцам",
    "mode_launch": "Сравнение с запуском",
    "type_warm": "Тёплые",
    "type_hot": "Горячие",
    "timing_title": "Время обращений",
    "timing_sub": "Распределение входящего потока",
    "donut_evening_short": "Вечерний пик",
    "donut_other_short": "Прочие периоды",
    "legend_evening": "Вечерние контакты",
    "legend_other": "Прочие периоды",
    "meta_launch_lbl": "Типичный запуск",
    "ops_heading": "Операционные метрики",
    "ops_sub": "Скорость реакции и показатели текущей аутсорс-команды",
    "sla_title": "Покрытие первого контакта",
    "sla_desc": "Независимые перекрывающиеся показатели",
    "sla_15m": "Ответ в течение 15 минут",
    "sla_3h": "Ответ в течение 3 рабочих часов",
    "sla_auto": "Первично только автоматизация",
    "team_table_title": "Текущая аутсорс-команда",
    "th_metric": "Показатель",
    "th_value": "Значение",
    "op_total_mgr": "Всего менеджеров",
    "op_avg_shift": "В среднем в смене",
    "funnel_heading": "Воронка продаж",
    "sim_heading": "Симулятор команды",
    "sim_presets_lbl": "Сценарии (допущения)",
    "sim_not_fact": "Не фактические данные",
    "sim_mgr_shift": "Менеджеров в смене (план)",
    "sim_reserve": "Резерв, %",
    "sim_reset": "Сбросить",
    "sim_method": "Методология и формула",
    "gauge_util": "Загрузка",
    "sim_wait_title": "Ожидание вводных",
    "sim_wait_desc": "Укажите требуемые часы, выработку на менеджера и число смен на сотрудника для расчёта.",
    "sim_ok_title": "Мощности достаточно",
    "sim_ok_desc": "Запланированное покрытие закрывает требуемые часы с запасом.",
    "sim_over_title": "Дефицит мощности (>100%)",
    "sim_over_desc": "Требуется увеличить число менеджеров в смене или пересмотреть вводные.",
    "out_headcount": "База / всего с резервом",
    "recs_heading": "Рекомендации",
    "recs_sub": "Действия, опирающиеся исключительно на зафиксированные метрики",
    "rec1_title": "Сместить график смен на вечерний пик",
    "rec2_title": "Сократить разрыв до первого ручного ответа",
    "rec3_title": "Выделить приоритетную очередь для горячих лидов",
    "footer_method": "Методология и источники данных",
    "modal_title": "Методология: факты и допущения",
    "modal_assump_h": "Плановые допущения и формулы симулятора",
    "nodata_short": "Нет данных",
    "hrs_unit": "ч",
    "drop_lbl": "Отток",
    "rec_dialog_title": "Управленческое решение",
    "rec_open": "Открыть рекомендацию",
    "rec_dialog_action": "Проверить сценарий",
    "close": "Закрыть",
    "month_label": "Месяц отчёта",
    "language": "Язык интерфейса",
    "theme_light": "Включить светлую тему",
    "theme_dark": "Включить тёмную тему",
    "nav_mobile": "Навигация по отчёту",
    "decrease": "Убрать одного менеджера",
    "increase": "Добавить одного менеджера",
    "hint": "О показателе ответа",
    "validation": "Проверьте ввод: часы > 0, выработка ≤ 24 ч, рабочие дни — целое число от 1 до 7.",
    "one_manager": "Изменение на одного менеджера",
    "reserve_count": "Резерв",
    "employees": "чел",
    "conditional": "к прошлому этапу",
    "drop_unit": "п.п.",
    "index_note": "Доля исходной группы. Геометрия пропорциональна каждому значению.",
    "skip": "Перейти к аналитике",
    "response_axis": "24 ч",
    "response_scale": "Шкала: 0–24 ч"
  },
  "en": {
    "nav_overview": "Overview",
    "nav_demand": "Customer demand",
    "nav_ops": "Operations",
    "nav_funnel": "Funnel",
    "nav_sim": "Workforce simulator",
    "nav_recs": "Recommendations",
    "nav_method": "Methodology",
    "nav_theme": "Theme",
    "print": "Print",
    "main_title": "Sales overview",
    "kpi_warm_label": "Warm contacts",
    "kpi_hot_label": "Hot leads",
    "kpi_resp_label": "First response",
    "kpi_resp_sub": "Median first response",
    "kpi_team_label": "Team",
    "mode_monthly": "Monthly demand",
    "mode_launch": "Launch comparison",
    "type_warm": "Warm",
    "type_hot": "Hot",
    "timing_title": "Contact Timing",
    "timing_sub": "Incoming demand distribution",
    "donut_evening_short": "Evening peak",
    "donut_other_short": "Other periods",
    "legend_evening": "Evening contacts",
    "legend_other": "Other periods",
    "meta_launch_lbl": "Typical launch",
    "ops_heading": "Operations",
    "ops_sub": "Response coverage and current outsourced team metrics",
    "sla_title": "First-Contact Coverage",
    "sla_desc": "Independent overlapping metrics",
    "sla_15m": "Response within 15 minutes",
    "sla_3h": "Response within 3 working hours",
    "sla_auto": "Initially automation only",
    "team_table_title": "Current Outsourced Team",
    "th_metric": "Metric",
    "th_value": "Value",
    "op_total_mgr": "Total managers",
    "op_avg_shift": "Average per shift",
    "funnel_heading": "Sales Funnel",
    "sim_heading": "Workforce Simulator",
    "sim_presets_lbl": "Scenario presets (assumptions)",
    "sim_not_fact": "Not factual averages",
    "sim_mgr_shift": "Managers per shift (plan)",
    "sim_reserve": "Reserve, %",
    "sim_reset": "Reset",
    "sim_method": "Methodology & formula",
    "gauge_util": "Utilization",
    "sim_wait_title": "Awaiting complete inputs",
    "sim_wait_desc": "Enter required hours, hours per manager, and shifts per employee to compute utilization.",
    "sim_ok_title": "Capacity sufficient",
    "sim_ok_desc": "Planned shift coverage meets required productive hours.",
    "sim_over_title": "Capacity deficit (>100%)",
    "sim_over_desc": "Increase managers per shift or adjust planning assumptions.",
    "out_headcount": "Base / total with reserve",
    "recs_heading": "Recommendations",
    "recs_sub": "Concise actions grounded strictly in supplied metrics",
    "rec1_title": "Align shift coverage to evening peak",
    "rec2_title": "Close the manual first-response gap",
    "rec3_title": "Fast-track hot leads in a dedicated queue",
    "footer_method": "Methodology & data sources",
    "modal_title": "Methodology: facts vs. assumptions",
    "modal_assump_h": "Planning assumptions & simulator formulas",
    "nodata_short": "No data",
    "hrs_unit": "h",
    "drop_lbl": "Drop-off",
    "rec_dialog_title": "Management recommendation",
    "rec_open": "Open recommendation",
    "rec_dialog_action": "Review workforce scenario",
    "close": "Close",
    "month_label": "Reporting month",
    "language": "Interface language",
    "theme_light": "Switch to light theme",
    "theme_dark": "Switch to dark theme",
    "nav_mobile": "Report navigation",
    "decrease": "Remove one manager",
    "increase": "Add one manager",
    "hint": "About first response",
    "validation": "Check inputs: hours > 0, productivity ≤ 24h, work days must be an integer from 1 to 7.",
    "one_manager": "Capacity change per manager",
    "reserve_count": "Reserve",
    "employees": "people",
    "conditional": "from previous stage",
    "drop_unit": "pp",
    "index_note": "Share of the starting cohort. Geometry is proportional to every value.",
    "skip": "Skip to analytics",
    "response_axis": "24h",
    "response_scale": "Scale: 0–24h"
  }
};

    const state = {
      lang: readPreference('ns_lang', ['ru','en'], 'ru'),
      theme: readPreference('ns_theme', ['light','dark'], 'light'),
      month: DATA.months.at(-1).id,
      demandMode: 'monthly',
      leadType: 'warm',
      funnelMode: 'warm'
    };

    const t = (key) => (I18N[state.lang] && I18N[state.lang][key]) || key;

    function baseApplyTheme(theme) {
      state.theme = theme;
      document.documentElement.setAttribute('data-theme', theme);
      savePreference('ns_theme', theme);
    }

    function baseApplyLang(lang) {
      state.lang = lang;
      refreshBusinessCopy();
      document.documentElement.lang = lang;
      savePreference('ns_lang', lang);
      document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (I18N[lang][key]) el.textContent = I18N[lang][key];
      });
      updateMonthKPIs();
      renderDemandChart();
      renderFunnel();
      updateSimulator();
    }

    // Both month and language changes regenerate all source-dependent text,
    // including hidden dialogs, before refreshing the dependent charts.
    function refreshBusinessCopy() {
      const copy=businessCopy(DATA,state.lang,state.month);
      Object.assign(I18N[state.lang],copy);
      document.querySelectorAll('[data-i18n]').forEach(el=>{
        const key=el.dataset.i18n;
        if(Object.hasOwn(copy,key))el.textContent=copy[key];
      });
    }

    // Month Selector -> Honest KPI state
    function updateMonthKPIs() {
      const observation=DATA.months.find(m=>m.id===state.month);
      document.getElementById('kpiWarmVal').textContent = observation.warm ?? '—';
      document.getElementById('kpiHotVal').textContent = observation.hot ?? '—';
      document.getElementById('kpiWarmTag').textContent = observation.warm==null?t('kpi_nodata_tag'):monthName(state.month,state.lang);
      document.getElementById('kpiHotTag').textContent = observation.hot==null?t('kpi_nodata_tag'):monthName(state.month,state.lang);
      document.getElementById('kpiWarmSub').textContent = t(observation.warm==null?'kpi_nodata_sub':'kpi_warm_sub');
      document.getElementById('kpiHotSub').textContent = t('kpi_hot_sub');
      renderMicroCharts(observation);
    }

    // Geometry renders the typed chart series; no daily observations are synthesized.
    function baseRenderDemandChart() {
      const container=$('demandChartCanvas'),tip=$('demandTip');
      tip.classList.remove('show');tip.textContent='';
      $('demandSubtitle').textContent=t(state.demandMode==='monthly'?'demand_sub_monthly':'demand_sub_launch');
      const series=chartSeries(DATA,state.leadType,state.demandMode,state.month,state.lang);
      const scale=chartScale(series.map(p=>p.value));
      const W=Math.max(230,container.clientWidth),H=270,left=36,right=16,top=30,bottom=52;
      const plotH=H-top-bottom,plotW=W-left-right,col=plotW/series.length,bar=Math.min(88,col*.5);
      const y=v=>top+plotH-(v/scale.max)*plotH;
      const grid=scale.ticks.map(v=>`<line x1="${left}" x2="${W-right}" y1="${y(v)}" y2="${y(v)}" stroke="var(--gridline)" stroke-dasharray="4 4"/><text x="${left-8}" y="${y(v)+4}" text-anchor="end" font-size="12" fill="var(--axis-ink)">${formatNumber(v,state.lang)}</text>`).join('');
      const bars=series.map((p,i)=>{
        const cx=left+col*(i+.5),active=p.key===state.month;
        const words=p.label.split(' '),lines=smallScreen.matches&&words.length>1?words:[p.label];
        return `<g class="demand-bar" data-key="${p.key}" data-selectable="${p.selectable}" data-label="${p.label}" data-val="${p.value}">
          <rect x="${cx-bar/2}" y="${y(p.value)}" width="${bar}" height="${y(0)-y(p.value)}" rx="10" fill="url(#demandGradient)" opacity="${active?1:.75}"/>
          ${active?`<circle cx="${cx}" cy="${y(p.value)}" r="5" fill="var(--lime)" stroke="var(--bg-panel)" stroke-width="2"/>`:''}
          <text x="${cx}" y="${y(p.value)-12}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink-primary)">${formatNumber(p.value,state.lang)}</text>
          <text x="${cx}" y="${H-28}" text-anchor="middle" font-size="12" font-weight="${active?600:400}" fill="${active?'var(--royal)':'var(--ink-secondary)'}">${lines.map((line,j)=>`<tspan x="${cx}" dy="${j?15:0}">${line}</tspan>`).join('')}</text>
        </g>`;
      }).join('');
      container.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="group" aria-label="${t('demand_title')}"><defs><linearGradient id="demandGradient" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--royal)"/><stop offset="1" stop-color="var(--sky)"/></linearGradient></defs>${grid}${bars}</svg>`;
      $('demandInsight').hidden=state.demandMode!=='launch';
      $('demandInsight').textContent=state.demandMode==='launch'?launchInsight(DATA,state.leadType,state.month,state.lang):'';
      if(!reducedMotion.matches)container.animate([{opacity:.55},{opacity:1}],{duration:180,easing:'ease-out'});
    }

    // Donut interactive legend
    document.querySelectorAll('[data-donut-seg]').forEach(btn => {
      btn.addEventListener('click', () => {
        const seg = btn.dataset.donutSeg;
        document.querySelectorAll('[data-donut-seg]').forEach(b => b.classList.toggle('active', b === btn));
        const ev = document.getElementById('donutEvening');
        const ot = document.getElementById('donutOther');
        const val = document.getElementById('donutCenterVal');
        const lbl = document.getElementById('donutCenterLbl');
        if (seg === 'evening') {
          ev.style.opacity = '1'; ot.style.opacity = '0.7';
          val.textContent = `${formatNumber(DATA.evening,state.lang)}%`; lbl.textContent = t('donut_evening_short');
        } else {
          ev.style.opacity = '0.7'; ot.style.opacity = '1';
          val.textContent = `${formatNumber(DATA.otherPeriods,state.lang)}%`; lbl.textContent = t('donut_other_short');
        }
      });
    });

    // Workforce Simulator
    const mgrRange = document.getElementById('mgrShiftRange');
    const resRange = document.getElementById('reserveRange');
    const workDaysInput = document.getElementById('workDaysInput');
    const reqHoursInput = document.getElementById('reqHoursInput');
    const hrsPerMgrInput = document.getElementById('hrsPerMgrInput');
    const shiftsPerEmpInput = document.getElementById('shiftsPerEmpInput');

    // Event Listeners
    document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang)));
    document.getElementById('themeToggle').addEventListener('click', () => applyTheme(state.theme === 'light' ? 'dark' : 'light'));
    document.getElementById('themeToggleMobile').addEventListener('click', () => applyTheme(state.theme === 'light' ? 'dark' : 'light'));
    document.getElementById('printBtn').addEventListener('click', () => window.print());

    document.getElementById('monthSelect').addEventListener('change', (e) => {
      state.month = e.target.value;
      refreshBusinessCopy();
      updateMonthKPIs();
      renderDemandChart();
      updateSimulator();
    });

    document.querySelectorAll('[data-demand-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.demandMode = btn.dataset.demandMode;
        document.querySelectorAll('[data-demand-mode]').forEach(b => b.classList.toggle('active', b === btn));
        renderDemandChart();
      });
    });

    document.querySelectorAll('[data-lead-type]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.leadType = btn.dataset.leadType;
        document.querySelectorAll('[data-lead-type]').forEach(b => b.classList.toggle('active', b === btn));
        renderDemandChart();
      });
    });

    document.querySelectorAll('[data-funnel-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.funnelMode = btn.dataset.funnelMode;
        document.querySelectorAll('[data-funnel-mode]').forEach(b => b.classList.toggle('active', b === btn));
        renderFunnel();
      });
    });

    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        mgrRange.value = btn.dataset.preset;
        updateSimulator();
      });
    });

    document.getElementById('mgrMinus').addEventListener('click', () => { mgrRange.value = Math.max(Number(mgrRange.min), Number(mgrRange.value) - 1); updateSimulator(); });
    document.getElementById('mgrPlus').addEventListener('click', () => { mgrRange.value = Math.min(Number(mgrRange.max), Number(mgrRange.value) + 1); updateSimulator(); });
    [mgrRange, resRange, workDaysInput, reqHoursInput, hrsPerMgrInput, shiftsPerEmpInput].forEach(el => el.addEventListener('input', updateSimulator));

    document.getElementById('simResetBtn').addEventListener('click', () => {
      resetInputs();
      updateSimulator();
    });

    // Methodology Modal
    const modal = document.getElementById('methodModal');
    const openModal = () => showDialog(modal);
    const closeModal = () => hideDialog(modal);
    ['openMethodologyRail', 'openMethodologySim', 'openMethodologyFooter'].forEach(id => document.getElementById(id).addEventListener('click', openModal));
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

    // Scrollspy for Rail
    const sections = ['overview', 'demand', 'operations', 'funnel', 'simulator', 'recommendations'];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          document.querySelectorAll('[data-section]').forEach(a => {
            a.classList.toggle('active', a.dataset.section === entry.target.id);
          });
        }
      });
    }, { rootMargin: '-25% 0px -60% 0px' });
    sections.forEach(id => { const el = document.getElementById(id); if (el) observer.observe(el); });

    // Init
    // Initialization follows accessibility and interaction helpers below.

function readPreference(key, allowed, fallback) {
  try { const value=localStorage.getItem(key);return allowed.includes(value)?value:fallback; } catch{return fallback;}
}
function savePreference(key,value){try{localStorage.setItem(key,value);}catch{/* Browser storage is optional. */}}
const $=id=>document.getElementById(id);
const smallScreen=matchMedia('(max-width: 700px)');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let lastFunnel=null, activeDialog=null, dialogOrigin=null, funnelAnimation=0;



function setPressed(){
  document.querySelectorAll('.seg-btn,.lang-btn,.preset-btn,[data-donut-seg]').forEach(el=>el.setAttribute('aria-pressed',el.classList.contains('active')));
}
function applyTheme(theme){
  baseApplyTheme(theme);
  ['themeToggle','themeToggleMobile'].forEach(id=>$(id).setAttribute('aria-label',t(theme==='dark'?'theme_light':'theme_dark')));
  if($('demandChartCanvas').children.length)renderDemandChart();
}
function applyLang(lang){
  baseApplyLang(lang);
  document.querySelectorAll('[data-section]').forEach(el=>{
    const key={overview:'nav_overview',demand:'nav_demand',operations:'nav_ops',funnel:'nav_funnel',simulator:'nav_sim',recommendations:'nav_recs'}[el.dataset.section];
    el.setAttribute('aria-label',t(key));el.title=t(key);
  });
  const attrs={monthSelect:'month_label',mgrMinus:'decrease',mgrPlus:'increase',closeModalBtn:'close',closeRecBtn:'close',responseHint:'hint',openMethodologyRail:'nav_method',printBtn:'print'};
  Object.entries(attrs).forEach(([id,key])=>$(id)?.setAttribute('aria-label',t(key)));
  document.querySelector('.lang-switch').setAttribute('aria-label',t('language'));
  document.querySelector('.mobile-nav').setAttribute('aria-label',t('nav_mobile'));
  document.querySelector('.rail').setAttribute('aria-label',t('nav_mobile'));
  document.querySelectorAll('[role="group"]').forEach(el=>{
    if(el.querySelector('[data-funnel-mode]'))el.setAttribute('aria-label',t('funnel_heading'));
    if(el.querySelector('[data-demand-mode]'))el.setAttribute('aria-label',t('demand_title'));
    if(el.querySelector('[data-lead-type]'))el.setAttribute('aria-label',`${t('type_warm')} / ${t('type_hot')}`);
  });
  document.querySelector('.mgmt-badge').setAttribute('aria-label',t('rec_open'));
  document.querySelector('[data-donut-seg].active')?.click();
  renderSourceMetrics();
  const distribution=$('donutEvening').closest('svg');distribution.setAttribute('aria-label',`${t('legend_evening')}: ${DATA.evening}%; ${t('legend_other')}: ${DATA.otherPeriods}%`);
  document.querySelector('.gauge-row svg').setAttribute('aria-label',t('gauge_util'));

  applyTheme(state.theme);setPressed();
}
function updateSimulator(){
  const managers=Number(mgrRange.value),reserve=Number(resRange.value);
  $('mgrShiftOut').textContent=managers;$('reserveOut').textContent=`${reserve}%`;
  mgrRange.setAttribute('aria-valuetext',`${managers} ${t('sim_mgr_shift')}`);
  resRange.setAttribute('aria-valuetext',`${reserve}%`);
  $('mgrMinus').disabled=managers<=Number(mgrRange.min);$('mgrPlus').disabled=managers>=Number(mgrRange.max);
  const inputs=[workDaysInput,reqHoursInput,hrsPerMgrInput,shiftsPerEmpInput];
  inputs.forEach(el=>{const invalid=el.value!==''&&!el.checkValidity();el.setAttribute('aria-invalid',invalid);el.classList.toggle('input-error',invalid);});
  const result=calculateCapacity({managers,reserve,required:reqHoursInput.value===''?null:Number(reqHoursInput.value),hoursPerManager:hrsPerMgrInput.value===''?null:Number(hrsPerMgrInput.value),daysPerEmployee:shiftsPerEmpInput.value===''?null:Number(shiftsPerEmpInput.value),operatingDays:Number(workDaysInput.value)});
  const complete=inputs.every(el=>el.value!=='');
  if(!result||inputs.some(el=>!el.checkValidity())){
    updatePresets(null);
    document.querySelector('.sim-output-panel').removeAttribute('data-staffing-status');
    ['gaugePct','outReqHrs','outAvailHrs','outBalance'].forEach(id=>{cancelAnimationFrame(Number($(id).dataset.animation));delete $(id).dataset.value;});
    $('gaugeArc').setAttribute('stroke-dasharray','0 302');$('gaugePct').textContent='—';
    $('simStatusTitle').textContent=t(complete?'validation':'sim_wait_title');
    $('simStatusDesc').textContent=t('sim_wait_desc');
    ['outReqHrs','outAvailHrs','outBalance','outHeadcount'].forEach(id=>$(id).textContent='—');
    $('outBalance').className='sim-metric-val tabular';$('capacityDetail').textContent=t('source_note');
    setPressed();return;
  }
  updatePresets(result.minimumShift);
  document.querySelector('.sim-output-panel').dataset.staffingStatus=result.status;
  const {available,required,surplus,utilization,base,reserveCount,total,oneManagerCapacity}=result;
  const fmt=(n,d=1)=>new Intl.NumberFormat(state.lang,{maximumFractionDigits:d}).format(n);
  $('gaugeArc').setAttribute('stroke-dasharray',`${Math.min(utilization,100)/100*301.59} 301.59`);
  $('gaugeArc').setAttribute('stroke',result.status==='deficit'?'var(--warn-ink)':'var(--royal)');
  animateNumber($('gaugePct'),utilization,n=>`${fmt(n,0)}%`);
  $('simStatusTitle').textContent=t(`staffing_${result.status}`);
  $('simStatusDesc').textContent=t(`staffing_${result.status}_desc`);
  const unit=t('hrs_unit');
  animateNumber($('outReqHrs'),required,n=>`${fmt(n)} ${unit}`);
  animateNumber($('outAvailHrs'),available,n=>`${fmt(n)} ${unit}`);
  animateNumber($('outBalance'),surplus,n=>`${n>=0?'+':''}${fmt(n)} ${unit}`);
  $('outBalance').className=`sim-metric-val tabular ${surplus>=0?'ok':'warn'}`;
  $('outHeadcount').textContent=`${base} / ${total}`;
  $('capacityDetail').textContent=`${t('one_manager')}: +${fmt(oneManagerCapacity)} ${unit} / ${state.lang==='ru'?'день':'day'}. ${t('reserve_count')}: ${reserveCount} ${t('employees')}. ${t('minimum_shift')}: ${result.minimumShift}. ${t('launch_limit')}`;
  setPressed();
}
function updatePresets(minimumShift){
  document.querySelectorAll('.preset-btn').forEach((button,index)=>{
    const managers=minimumShift===null?null:minimumShift+index-1;
    button.dataset.preset=managers===null?'':String(managers);
    button.disabled=managers===null||managers<Number(mgrRange.min)||managers>Number(mgrRange.max);
    button.textContent=`${t(['staffing_deficit','staffing_balance','staffing_reserve'][index])} (${managers??'—'})`;
    button.classList.toggle('active',!button.disabled&&managers===Number(mgrRange.value));
  });
}
function animateNumber(el,value,format){
  cancelAnimationFrame(Number(el.dataset.animation));
  const before=Number(el.dataset.value??value);el.dataset.value=value;
  if(reducedMotion.matches){el.textContent=format(value);return;}
  const start=performance.now();
  const frame=now=>{const p=Math.min(1,(now-start)/280);el.textContent=format(before+(value-before)*(1-(1-p)**3));if(p<1)el.dataset.animation=requestAnimationFrame(frame);};
  el.dataset.animation=requestAnimationFrame(frame);
}
function showTip(el,tip,wrap,text){
  const r=el.getBoundingClientRect(),w=wrap.getBoundingClientRect();
  tip.textContent=text;tip.style.left=`${Math.max(90,Math.min(w.width-90,r.left-w.left+r.width/2))}px`;
  tip.style.top=`${r.top-w.top-6}px`;tip.classList.add('show');
}
function renderDemandChart(){
  baseRenderDemandChart();
  const canvas=$('demandChartCanvas'),svg=canvas.querySelector('svg');
  if(svg){
    svg.setAttribute('role','group');
    svg.querySelectorAll('linearGradient stop').forEach((el,i)=>el.setAttribute('stop-color',i===0?(state.leadType==='warm'?'var(--royal)':'var(--cyan)'):(state.leadType==='warm'?'var(--sky)':'var(--lavender)')));
    canvas.querySelectorAll('.demand-bar').forEach((el,i)=>{
      const month=el.dataset.key;const selectable=el.dataset.selectable==='true';
      el.setAttribute('role','button');el.setAttribute('tabindex','0');el.setAttribute('aria-label',`${el.dataset.label}: ${el.dataset.val}`);if(selectable)el.setAttribute('aria-pressed',state.month===month);
      const show=()=>showTip(el,$('demandTip'),$('demandChartWrap'),`${el.dataset.label}: ${el.dataset.val}`);
      el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show();});
      el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')$('demandTip').classList.remove('show');});
      el.addEventListener('focus',show);el.addEventListener('blur',()=>$('demandTip').classList.remove('show'));
      const select=()=>{if(selectable){$('monthSelect').value=month;$('monthSelect').dispatchEvent(new Event('change'));updateMicroPeriods();}else show();};
      el.addEventListener('click',select);el.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select();$('demandChartCanvas').querySelectorAll('.demand-bar')[i]?.focus();}});
    });
  }
  updateMicroPeriods();setPressed();
}
function updateMicroPeriods(){
  document.querySelectorAll('[data-micro-month]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.microMonth===state.month));
}
function renderFunnel(){
  const container=$('funnelSvgContainer'),tip=$('funnelTip');tip.classList.remove('show');tip.textContent='';
  const metrics=funnelMetrics(state.funnelMode),vals=metrics.map(s=>s.value);
  const labels=[t('stage_1'),t('stage_2'),t('stage_3'),t('stage_4')];
  const mobile=smallScreen.matches,W=mobile?Math.max(240,container.clientWidth):1000,H=mobile?420:228;
  const colors=['var(--royal)','var(--sky)','var(--cyan)','var(--cyan)'];
  const format=n=>new Intl.NumberFormat(state.lang,{maximumFractionDigits:1}).format(n);
  let parts='';
  metrics.forEach((s,i)=>{
    const x=mobile?12:20+i*246, y=mobile?i*103+39:100-130*s.value/200;
    const width=mobile?(W-24)*s.value/100:220,height=mobile?32:130*s.value/100;
    parts+=`<g class="funnel-stage" tabindex="0" role="button" aria-label="${labels[i]}: ${s.value}%, ${t('drop_lbl')}: ${s.drop} ${t('drop_unit')}" data-index="${i}">
      <rect x="${mobile?0:x-6}" y="${mobile?i*103:0}" width="${mobile?W:232}" height="${mobile?100:228}" fill="transparent" rx="8"/>
      <rect class="funnel-shape" data-value="${s.value}" x="${x}" y="${y}" width="${width}" height="${height}" rx="${Math.min(12,height/2,width/2)}" fill="url(#funnelGrad${i})"/>
      <text class="funnel-number" x="${mobile?W-12:x+110}" y="${mobile?i*103+24:y-12}" text-anchor="${mobile?'end':'middle'}" font-size="${mobile?21:24}" font-weight="600" fill="var(--ink-primary)">${s.value}%</text>
      <text x="${mobile?12:x+110}" y="${mobile?i*103+22:190}" text-anchor="${mobile?'start':'middle'}" font-size="${mobile?13:14}" fill="var(--ink-control)">${labels[i]}</text>
      <text x="${mobile?12:x+110}" y="${mobile?i*103+91:215}" text-anchor="${mobile?'start':'middle'}" font-size="12" fill="var(--ink-secondary)">${i?`${s.conversion===null?'—':format(s.conversion)}% ${t('conditional')}${mobile?'':` · −${s.drop} ${t('drop_unit')}`}`:t('index_note').split('.')[0]}</text>
      ${mobile&&i?`<text x="${W-12}" y="${i*103+91}" text-anchor="end" font-size="12" fill="var(--ink-secondary)">−${s.drop} ${t('drop_unit')}</text>`:''}
    </g>`;
  });
  container.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="group" aria-label="${t('funnel_heading')}"><defs>${colors.map((color,i)=>`<linearGradient id="funnelGrad${i}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${color}"/><stop offset="1" stop-color="${i<2?'var(--sky)':'var(--cyan)'}"/></linearGradient>`).join('')}</defs>${parts}</svg><p class="funnel-detail">${t('index_note')}</p>`;
  const stages=container.querySelectorAll('.funnel-stage');
  stages.forEach((el,i)=>{
    const show=()=>{
      stages.forEach(s=>s.style.opacity=s===el?'1':'.5');
      showTip(el,tip,container,`${labels[i]}: ${vals[i]}% · ${t('drop_lbl')}: ${metrics[i].drop} ${t('drop_unit')}`);
    };
    const hide=()=>{stages.forEach(s=>s.style.opacity='1');tip.classList.remove('show');};
    el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show();});
    el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hide();});
    el.addEventListener('focus',show);el.addEventListener('blur',hide);el.addEventListener('click',show);
    el.addEventListener('keydown',e=>{if(e.key==='Escape')hide();if(['Enter',' '].includes(e.key)){e.preventDefault();show();}});
  });
  cancelAnimationFrame(funnelAnimation);
  if(lastFunnel&&!reducedMotion.matches){
    const previous=lastFunnel,start=performance.now();
    const frame=now=>{
      const p=Math.min(1,(now-start)/360),ease=1-(1-p)**3;
      stages.forEach((el,i)=>{const v=previous[i]+(vals[i]-previous[i])*ease,rect=el.querySelector('.funnel-shape');
        if(mobile)rect.setAttribute('width',(W-24)*v/100);else{rect.setAttribute('height',130*v/100);rect.setAttribute('y',100-130*v/200);}
        el.querySelector('.funnel-number').textContent=`${Math.round(v)}%`;
      });if(p<1)funnelAnimation=requestAnimationFrame(frame);
    };funnelAnimation=requestAnimationFrame(frame);
  }
  lastFunnel=vals;setPressed();
}

function showDialog(dialog){
  if(activeDialog)hideDialog(activeDialog);
  dialogOrigin=document.activeElement;activeDialog=dialog;
  dialog.classList.add('open');dialog.removeAttribute('aria-hidden');document.body.style.overflow='hidden';
  document.querySelector('.shell').inert=true;document.querySelector('.rail').inert=true;document.querySelector('.mobile-nav').inert=true;
  dialog.querySelector('button').focus();
}
function hideDialog(dialog){
  if(!dialog?.classList.contains('open'))return;
  dialog.classList.remove('open');dialog.setAttribute('aria-hidden','true');activeDialog=null;
  document.body.style.overflow='';document.querySelector('.shell').inert=false;document.querySelector('.rail').inert=false;document.querySelector('.mobile-nav').inert=false;
  dialogOrigin?.focus();
}
document.addEventListener('keydown',e=>{
  if(!activeDialog)return;
  if(e.key==='Escape'){hideDialog(activeDialog);return;}
  if(e.key==='Tab'){
    const focusable=[...activeDialog.querySelectorAll('button,a[href],input,select,[tabindex="0"]')].filter(el=>el.getClientRects().length);
    const first=focusable[0],last=focusable.at(-1);
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
});

// Reuse the generated components for required actions and data explanations.
const skip=document.createElement('a');skip.href='#overview';skip.className='skip-link';skip.dataset.i18n='skip';document.body.prepend(skip);
const recommendation=document.querySelector('.mgmt-badge'),recButton=document.createElement('button');
recButton.type='button';recButton.className=recommendation.className;recButton.dataset.i18n=recommendation.dataset.i18n;recommendation.replaceWith(recButton);
const recDialog=document.createElement('div');recDialog.id='recommendationModal';recDialog.className='modal-backdrop';recDialog.setAttribute('role','dialog');recDialog.setAttribute('aria-modal','true');recDialog.setAttribute('aria-labelledby','recDialogTitle');recDialog.setAttribute('aria-hidden','true');
recDialog.innerHTML=`<div class="modal"><div class="modal-head"><h3 class="modal-title" id="recDialogTitle" data-i18n="rec_dialog_title"></h3><button class="tool-btn" id="closeRecBtn" type="button">×</button></div><p data-i18n="rec_dialog_intro"></p>${[1,2,3,4].map(i=>`<div class="modal-section"><h4 data-i18n="rec${i}_title"></h4><p data-i18n="rec${i}_text"></p></div>`).join('')}<button class="tool-btn" id="reviewScenarioBtn" data-i18n="rec_dialog_action" type="button"></button></div>`;
document.body.append(recDialog);recButton.addEventListener('click',()=>showDialog(recDialog));$('closeRecBtn').addEventListener('click',()=>hideDialog(recDialog));
recDialog.addEventListener('click',e=>{if(e.target===recDialog)hideDialog(recDialog);});
$('reviewScenarioBtn').addEventListener('click',()=>{hideDialog(recDialog);$('simulator').scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth'});mgrRange.focus({preventScroll:true});});
modal.setAttribute('aria-hidden','true');
const capacityDetail=document.createElement('div');capacityDetail.id='capacityDetail';capacityDetail.className='capacity-detail';capacityDetail.setAttribute('role','status');document.querySelector('.sim-output-panel').append(capacityDetail);
workDaysInput.max='7';shiftsPerEmpInput.max='7';hrsPerMgrInput.max='24';mgrRange.min='1';mgrRange.max='30';resRange.max='100';resRange.step='1';
workDaysInput.step='1';shiftsPerEmpInput.step='1';hrsPerMgrInput.step='0.1';reqHoursInput.step='0.1';
const observation=document.createElement('p');observation.className='donut-observation';observation.dataset.i18n='legend_note';document.querySelector('.meta-strip').after(observation);
document.querySelectorAll('.kpi-card').forEach((card,i)=>{
  if(i<2){
    card.querySelector('.kpi-micro').removeAttribute('aria-hidden');card.querySelector('.kpi-micro svg').setAttribute('aria-hidden','true');
    const growth=document.createElement('div');growth.className='growth-note';growth.id=i===0?'warmGrowth':'hotGrowth';card.querySelector('.kpi-sub').after(growth);
    const periods=document.createElement('div');periods.className='micro-periods';periods.innerHTML=DATA.months.map((month,i)=>`<button type="button" data-micro-month="${month.id}" data-i18n="m_${['jun','jul','aug'][i]}"></button>`).join('');card.querySelector('.kpi-micro').append(periods);
    periods.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{$('monthSelect').value=b.dataset.microMonth;$('monthSelect').dispatchEvent(new Event('change'));}));
  }
});
const hint=document.createElement('button');hint.type='button';hint.id='responseHint';hint.className='hint-button';hint.innerHTML='<i data-lucide="info" style="width:15px;height:15px"></i>';
document.querySelectorAll('.kpi-top')[2].append(hint);hint.addEventListener('click',()=>{showDialog(modal);$('modalTitle').textContent=t('hint');});
['openMethodologyRail','openMethodologySim','openMethodologyFooter'].forEach(id=>$(id).addEventListener('click',()=>$('modalTitle').textContent=t('modal_title')));
const responseExplain=document.createElement('p');responseExplain.dataset.i18n='response_detail';responseExplain.className='note-box';document.querySelector('.modal-section').prepend(responseExplain);
// Segment the utilization ring without changing the numeric scale above 100%.
const gauge=$('gaugeArc').closest('svg');
gauge.insertAdjacentHTML('afterbegin','<defs><mask id="capacitySegments"><circle cx="62" cy="62" r="48" fill="none" stroke="white" stroke-width="15" stroke-dasharray="7 2.42478" transform="rotate(-90 62 62)"/></mask></defs>');
gauge.querySelectorAll('circle').forEach(el=>{if(!el.closest('defs'))el.setAttribute('mask','url(#capacitySegments)');});
$('gaugeArc').setAttribute('stroke-linecap','butt');
// Use the local Lucide distribution, retaining the generated icon sizes and colors.
const navIcons={overview:'layout-dashboard',demand:'chart-no-axes-column',operations:'gauge',funnel:'filter',simulator:'users-round',recommendations:'lightbulb'};
document.querySelectorAll('[data-section]').forEach(a=>{const svg=a.querySelector('svg');if(svg){const icon=document.createElement('i');icon.dataset.lucide=navIcons[a.dataset.section];icon.style.width='18px';icon.style.height='18px';svg.replaceWith(icon);}});
const mobileRec=document.createElement('a');mobileRec.href='#recommendations';mobileRec.className='rail-btn';mobileRec.dataset.section='recommendations';mobileRec.innerHTML='<i data-lucide="lightbulb" style="width:18px;height:18px"></i>';document.querySelector('.mobile-nav').insertBefore(mobileRec,$('themeToggleMobile'));
lucide.createIcons({attrs:{'stroke-width':1.75,'aria-hidden':'true'}});
document.addEventListener('click',()=>queueMicrotask(setPressed));
smallScreen.addEventListener('change',()=>{renderDemandChart();renderFunnel();});
let layoutWidth=innerWidth,resizeFrame=0;
addEventListener('resize',()=>{if(layoutWidth===innerWidth)return;layoutWidth=innerWidth;cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{renderDemandChart();renderFunnel();});});
let scrollQueued=false;
function updateActiveSection(){
  scrollQueued=false;let current='overview';
  for(const id of sections)if($(id).getBoundingClientRect().top<=innerHeight*.32)current=id;
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)current='recommendations';
  document.querySelectorAll('[data-section]').forEach(el=>{const active=el.dataset.section===current;el.classList.toggle('active',active);if(active)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current');});
}
observer.disconnect();
addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(updateActiveSection);}},{passive:true});
function initializeDataControls(){
  document.querySelectorAll('.brand-name').forEach(el=>el.textContent=DATA.raw.company);
  $('monthSelect').innerHTML=DATA.months.map((month,i)=>`<option value="${month.id}" data-i18n="month_${['jun','jul','aug'][i]}"></option>`).reverse().join('');
  $('monthSelect').value=state.month;
  document.querySelectorAll('.preset-btn').forEach((el,i)=>el.dataset.preset=DATA.presets[i]);
  const insight=document.createElement('p');insight.id='demandInsight';insight.className='note-box';insight.hidden=true;$('demandChartWrap').after(insight);
  document.querySelector('.kpi-card:nth-child(4) .kpi-value').id='kpiTeamVal';
}
function resetInputs(){
  mgrRange.value=DATA.defaults.managers;resRange.value=DATA.defaults.reserve;
  workDaysInput.value=DATA.defaults.operatingDays;reqHoursInput.value=DATA.defaults.required;
  hrsPerMgrInput.value=DATA.defaults.hoursPerManager;shiftsPerEmpInput.value=DATA.defaults.daysPerEmployee;
}
function renderMicroCharts(observation){
  for(const [index,kind] of ['warm','hot'].entries()){
    const card=document.querySelectorAll('.kpi-card')[index],svg=card.querySelector('.kpi-micro svg');
    const max=Math.max(...DATA.months.map(m=>m[kind]),1);
    const from=kind==='warm'?'var(--royal)':'var(--cyan)',to=kind==='warm'?'var(--sky)':'var(--lavender)';
    svg.setAttribute('viewBox','0 0 180 56');
    svg.innerHTML=`<defs><linearGradient id="micro-${kind}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>${DATA.months.map((m,i)=>{const h=m[kind]/max*46;return `<rect data-value="${m[kind]}" x="${8+i*60}" y="${52-h}" width="44" height="${h}" rx="6" fill="url(#micro-${kind})" opacity="${m.id===state.month?1:.4}"/>`;}).join('')}`;
    const growth=observation[`${kind}Growth`],el=$(kind==='warm'?'warmGrowth':'hotGrowth');
    el.textContent=`${growthLabel(growth,state.lang)}${growth===null?'':state.lang==='ru'?' к пред. месяцу':' vs prior month'}`;
    el.title=growth===null?t('no_growth'):(state.lang==='ru'?'Изменение среднего количества за день':'Change in the daily average');
  }
}
function renderSourceMetrics(){
  const p=DATA.raw.provided,r=p.response,team=p.outsourcedTeam,activity=team.perManagerPerDay;
  const fmt=n=>formatNumber(n,state.lang);
  const values=[team.headcount,team.averageManagersPerShift,activity.callAttempts,activity.messages,activity.phoneMinutesIncludingRinging,activity.recordedActivityHours];
  document.querySelectorAll('.ops-val').forEach((el,i)=>el.textContent=fmt(values[i]));
  document.querySelectorAll('.sla-item').forEach((el,i)=>{
    const value=[r.replyWithin15MinutesPct,r.replyWithin3WorkingHoursPct,r.initiallyAutomationOnlyPct][i];
    el.querySelector('.sla-val').textContent=`${fmt(value)}%`;el.querySelector('.sla-fill').style.width=`${value}%`;
  });
  const circumference=2*Math.PI*62;
  $('donutEvening').setAttribute('stroke-dasharray',`${circumference*DATA.evening/100} ${circumference}`);
  $('donutOther').setAttribute('stroke-dasharray',`${circumference*DATA.otherPeriods/100} ${circumference}`);
  $('donutOther').setAttribute('stroke-dashoffset',`${-circumference*DATA.evening/100}`);
  document.querySelectorAll('[data-donut-seg]').forEach(el=>el.querySelector('strong').textContent=`${fmt(el.dataset.donutSeg==='evening'?DATA.evening:DATA.otherPeriods)}%`);
  $('kpiTeamVal').textContent=fmt(DATA.baseline.total);
  const cards=document.querySelectorAll('.kpi-card');
  const response=cards[2].querySelector('.kpi-micro svg'),position=4+172*DATA.medianResponseMinutes/(24*60);
  response.innerHTML=`<rect x="4" y="24" width="172" height="8" rx="4" fill="var(--border)"/><rect x="4" y="24" width="${position-4}" height="8" rx="4" fill="var(--orange)" fill-opacity=".35"/><circle cx="${position}" cy="28" r="6" fill="var(--orange)"/><text x="4" y="50" fill="var(--ink-secondary)" font-size="11">0</text><text x="176" y="50" text-anchor="end" fill="var(--ink-secondary)" font-size="11">${t('response_axis')}</text>`;
  const staffing=cards[3].querySelector('.kpi-micro svg'),segment=168/DATA.baseline.total;
  staffing.innerHTML=Array.from({length:DATA.baseline.total},(_,i)=>`<rect x="${4+i*segment}" y="22" width="${Math.max(1,segment-2)}" height="24" rx="3" fill="${i<DATA.baseline.base?'var(--royal)':'var(--lime)'}"/>`).join('');
}
initializeDataControls();resetInputs();
applyTheme(state.theme);applyLang(state.lang);updateActiveSection();
  
