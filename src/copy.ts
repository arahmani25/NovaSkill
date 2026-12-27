import {type Analytics,type Language,formatNumber,monthName,launchComparison,funnelValues} from './model.js';

/** Localized business statements bind directly to the same validated dataset as the charts. */
export function businessCopy(a:Analytics,lang:Language,selected:string):Record<string,string>{
  const ru=lang==='ru',n=(v:number,d=1)=>formatNumber(v,lang,d),p=a.raw.provided;
  const b=a.baseline,s=p.staffingInputs,r=p.response,team=p.outsourcedTeam,activity=team.perManagerPerDay,launch=p.launch;
  const month=a.months.find(m=>m.id===selected)!,finalWarm=p.funnelsPer100.warmContacts.fullyPaidWithin14Days,finalHot=p.funnelsPer100.hotLeads.fullyPaidWithin14Days;
  const period=`${monthName(a.months[0]!.id,lang)} – ${monthName(a.months.at(-1)!.id,lang,true)}`;
  const median=ru?`${r.medianFirstContact.hours}ч ${r.medianFirstContact.minutes}м`:`${r.medianFirstContact.hours}h ${r.medianFirstContact.minutes}m`;
  const baseline=ru?`${b.base} базовых + ${b.reserveCount} резервных = ${b.total} сотрудников`:`${b.base} base + ${b.reserveCount} reserve = ${b.total} employees`;
  const conversion=ru?`${n(finalWarm)}% против ${n(finalHot)}% (+${n(a.conversionGap)} п.п., ${a.conversionRatio===null?'—':n(a.conversionRatio,2)}×)`:`${n(finalWarm)}% vs ${n(finalHot)}% (+${n(a.conversionGap)} pp, ${a.conversionRatio===null?'—':n(a.conversionRatio,2)}×)`;
  const monthList=a.months.map(m=>`${monthName(m.id,lang)}: ${n(m.warm)} / ${n(m.hot)}`).join('; ');
  const shortfall=ru?'Резерв — плановое допущение; покрытие запусков не гарантировано.':'Reserve is a planning assumption; launch coverage is not guaranteed.';
  const executive=ru?`Рекомендуем поэтапный переход на собственный отдел продаж с пилотной командой из ${b.minimumShift} менеджеров в смене и общей численностью ${b.total} сотрудников с учётом планового резерва ${n(a.defaults.reserve)}%.`:`We recommend a phased transition to an in-house sales department, starting with ${b.minimumShift===7?'seven':n(b.minimumShift)} managers per shift and ${b.total} employees including a planned ${n(a.defaults.reserve)}% reserve.`;
  const transition=ru?'Окончательный переход зависит от измеренных результатов пилота и сравнения затрат собственного отдела с аутсорсингом.':'The final transition depends on measured pilot performance and a comparison of in-house and outsourced costs.';
  const texts:Record<string,[string,string]>={
    executive_title:['Управленческое решение','Executive recommendation'],
    executive_badge:[`Пилот · ${b.minimumShift} в смене · ${b.total} всего`,`Pilot · ${b.minimumShift} per shift · ${b.total} total`],
    executive_recommendation:[executive,executive],
    executive_condition:[transition,transition],
    staffing_deficit:['Дефицит','Deficit'],
    staffing_balance:['Баланс','Balance'],
    staffing_reserve:['Резерв','Reserve'],
    staffing_deficit_desc:['Продуктивных часов недостаточно. Увеличьте смену до минимума по текущей нагрузке.','Insufficient productive hours. Increase shift staffing to the minimum for the current workload.'],
    staffing_balance_desc:['Минимальная смена покрывает требуемые продуктивные часы. Пики запусков требуют отдельного плана.','Minimum staffing covers the required productive hours. Launch peaks require a separate plan.'],
    staffing_reserve_desc:['Дополнительная мощность смены сверх минимальной численности. Плановый резерв сотрудников учитывается отдельно.','Additional shift capacity above minimum staffing. Planned reserve employees are calculated separately.'],
    reporting_period:[`Период: ${period}`,`Period: ${period}`],
    mgmt_rec_badge:[`${b.minimumShift} в смене · ${b.base} базовых + ${b.reserveCount} резерв`,`${b.minimumShift} per shift · ${b.base} base + ${b.reserveCount} reserve`],
    mgmt_rec_note:[`Резерв ${n(a.defaults.reserve)}% — плановое допущение`,`Reserve ${n(a.defaults.reserve)}% is a planning assumption`],
    kpi_warm_sub:['Среднее за день в выбранном месяце','Daily average in selected month'],kpi_hot_sub:['Среднее за день · отдельная группа','Daily average · separate cohort'],
    kpi_resp_val:[median,median],kpi_resp_chip:[`${n(r.replyWithin15MinutesPct)}% ≤ 15 мин`,`${n(r.replyWithin15MinutesPct)}% ≤ 15 min`],
    kpi_team_chip:[`${b.base} + ${b.reserveCount} резерв`,`${b.base} + ${b.reserveCount} reserve`],
    kpi_team_sub:[`${b.minimumShift} менеджеров в смене`,`${b.minimumShift} managers per shift`],
    demand_sub_monthly:['Среднее за день · три месячных наблюдения','Daily averages · three monthly observations'],
    demand_sub_launch:[`Средний день и дни запуска · длительность ${launch.typicalDurationDays} дня`,`Daily average vs launch days · ${launch.typicalDurationDays}-day duration`],
    demand_title:['Клиентский спрос','Customer demand'],
    meta_days_val:[`${p.demand.operatingDaysPerWeek} дней`,`${p.demand.operatingDaysPerWeek} days`],
    meta_launch_val:[`${launch.typicalDurationDays} дня`,`${launch.typicalDurationDays} days`],
    meta_days_lbl:['Работа в неделю','Operating week'],
    sla_note:[`Показатели перекрываются: ${n(r.replyWithin15MinutesPct)}% и ${n(r.replyWithin3WorkingHoursPct)}% описывают скорость ответа; ${n(r.initiallyAutomationOnlyPct)}% — первичную автоматизацию. Их нельзя складывать.`,`Indicators overlap: ${n(r.replyWithin15MinutesPct)}% and ${n(r.replyWithin3WorkingHoursPct)}% measure response speed; ${n(r.initiallyAutomationOnlyPct)}% measures initial automation. Do not add them together.`],
    team_table_desc:['Общая численность и средняя смена; активность — на менеджера в день','Team and shift counts; activity figures are per manager per day'],
    op_calls:['Попытки звонка / менеджер / день','Call attempts / manager / day'],op_msgs:['Сообщения / менеджер / день','Messages / manager / day'],
    op_mins:['Телефон с дозвоном, мин / менеджер / день','Phone incl. ringing, min / manager / day'],op_prod_hrs:['Активность, ч / менеджер / день','Recorded activity, h / manager / day'],
    ops_capacity_note:[`Учтено ${n(activity.recordedActivityHours)} ч активности на менеджера в день. Для расчёта численности в задании дана отдельная оценка: ${n(s.estimatedProductiveHoursPerManagerShift)} продуктивных ч на смену.`,`Recorded activity is ${n(activity.recordedActivityHours)} h per manager per day. The assignment provides a separate staffing estimate of ${n(s.estimatedProductiveHoursPerManagerShift)} productive h per shift.`],
    funnel_insight:[conversion,conversion],funnel_card_title:['Конверсия на 100 исходных контактов','Conversion per 100 starting contacts'],
    funnel_card_desc:['Две отдельные группы · полная оплата в течение 14 дней','Two separate cohorts · full payment within 14 days'],
    stage_1:['Контакты','Contacts'],stage_2:['Начат диалог','Conversation'],stage_3:['Заказ / депозит','Order / deposit'],stage_4:['Оплата за 14 дней','Paid in 14 days'],
    sim_sub:['Оценки из задания · резерв и сценарии можно менять','Assignment estimates · adjustable reserve and scenarios'],
    preset_low:[`Сниженное (${a.presets[0]})`,`Reduced (${a.presets[0]})`],preset_bal:[`Баланс (${a.presets[1]})`,`Balanced (${a.presets[1]})`],preset_high:[`Доп. мощность (${a.presets[2]})`,`Additional (${a.presets[2]})`],
    sim_workdays:['Дней работы в неделю','Operating days per week'],sim_req_hours:['Требуемые часы в день','Required hours per day'],sim_hrs_mgr:['Продуктивных ч / смена','Productive hours / shift'],sim_shifts_emp:['Дней на сотрудника в неделю','Work days per employee / week'],
    out_req_hrs:['Требуемые часы / день','Required hours / day'],out_avail_hrs:['Мощность, ч / день','Capacity, h / day'],out_balance:['Профицит / дефицит в день','Daily surplus / deficit'],
    baseline_title:['Расчёт по исходным оценкам','Baseline from assignment estimates'],baseline_text:[`${baseline}. ${shortfall}`,`${baseline}. ${shortfall}`],
    source_note:['Проверьте положительные часы и график в пределах недели.','Enter positive hours and a valid weekly schedule.'],
    no_growth:['Для первого наблюдения предыдущий месяц отсутствует.','No earlier observation is available for the first month.'],
    response_detail:[`Медиана первого контакта — ${median}; ${n(r.replyWithin15MinutesPct)}% получают ответ за 15 минут. Показатели не образуют временной ряд.`,`Median first contact is ${median}; ${n(r.replyWithin15MinutesPct)}% receive a reply within 15 minutes. These metrics do not form a time series.`],
    rec_dialog_intro:[`${executive} ${transition} ${baseline}; минимум ${b.minimumShift} в смене. Это расчёт из ${n(s.estimatedProductiveHoursRequiredPerDay)} ч спроса и ${n(s.estimatedProductiveHoursPerManagerShift)} ч на смену. ${shortfall}`,`${executive} ${transition} ${baseline}; minimum ${b.minimumShift} per shift. Calculated from ${n(s.estimatedProductiveHoursRequiredPerDay)} required h and ${n(s.estimatedProductiveHoursPerManagerShift)} h per shift. ${shortfall}`],
    rec1_tag:[`${n(a.evening)}% вечером · запуск ${launch.typicalDurationDays} дня`,`${n(a.evening)}% evening · ${launch.typicalDurationDays}-day launch`],
    rec1_text:[`${n(a.evening)}% контактов поступают вечером. Планируйте вечерние смены и отдельное покрытие запусков: средний приток ${n(launch.averageNewContactsPerLaunchDay)}, пик ${n(launch.peakNewContactsPerLaunchDay)} новых контактов в день.`,`${n(a.evening)}% of contacts arrive in the evening. Plan evening shifts and separate launch coverage: ${n(launch.averageNewContactsPerLaunchDay)} new contacts per launch day on average, ${n(launch.peakNewContactsPerLaunchDay)} at peak.`],
    rec2_tag:[`Медиана ${median} · ${n(r.replyWithin15MinutesPct)}% ≤ 15 мин`,`Median ${median} · ${n(r.replyWithin15MinutesPct)}% ≤ 15 min`],
    rec2_text:[`${n(r.initiallyAutomationOnlyPct)}% контактов первично обрабатывает только автоматизация. Настройте передачу человеку и контролируйте время первого ответа.`,`${n(r.initiallyAutomationOnlyPct)}% of contacts initially receive automation only. Establish a human handoff and monitor first-response time.`],
    rec3_tag:[conversion,conversion],
    rec3_text:[`Горячая воронка: ${n(finalHot)}% оплат за 14 дней против ${n(finalWarm)}% у тёплой. Период «${monthName(month.id,lang)}»: ${n(month.hot)} горячих лидов в среднем за день. Приоритизируйте эту очередь.`,`Hot leads: ${n(finalHot)}% fully paid within 14 days versus ${n(finalWarm)}% for warm contacts. ${monthName(month.id,lang)} averages ${n(month.hot)} hot leads per day. Prioritize this queue.`],
    sim_ok_desc:['Базовая дневная потребность покрыта. Пики запусков требуют отдельного плана.','Baseline daily demand is covered. Launch peaks require a separate plan.'],
    rec4_tag:[`${b.minimumShift} в смене · ${b.total} с резервом`,`${b.minimumShift} per shift · ${b.total} with reserve`],
    rec4_title:['Утвердить базовую команду и план запусков','Set baseline staffing and a launch plan'],
    rec4_text:[`${baseline}. Базовая мощность ${n(b.available)} ч/день при потребности ${n(b.required)}. Пик горячих лидов — ${n(launch.peakHotLeadsPerDay)} в день. Без норм обработки нельзя пересчитать пики контактов в часы.`,`${baseline}. Baseline capacity is ${n(b.available)} h/day for ${n(b.required)} required h. Hot leads peak at ${n(launch.peakHotLeadsPerDay)} per day. Peak counts cannot be converted into workload hours without handling-time assumptions.`],
    footer_left:[`${a.raw.company} Sales Intelligence · ${period}`,`${a.raw.company} Sales Intelligence · ${period}`],
    modal_facts_h:['Данные учебного задания работодателя','Employer assessment data'],
    modal_f1:[`Средние за день (тёплые / горячие): ${monthList}. Это агрегированные наблюдения, не CRM-записи.`,`Daily averages (warm / hot): ${monthList}. These are aggregates, not individual CRM records.`],
    modal_f2:[`Первый контакт: медиана ${median}; ${n(r.replyWithin15MinutesPct)}% ≤15 мин; ${n(r.replyWithin3WorkingHoursPct)}% ≤3 рабочих ч; ${n(r.initiallyAutomationOnlyPct)}% первично только автоматизация.`,`First contact: median ${median}; ${n(r.replyWithin15MinutesPct)}% ≤15 min; ${n(r.replyWithin3WorkingHoursPct)}% ≤3 working h; ${n(r.initiallyAutomationOnlyPct)}% initially automation only.`],
    modal_f3:[`${n(a.evening)}% обращений вечером. Работа ${p.demand.operatingDaysPerWeek} дней в неделю. Запуск обычно ${launch.typicalDurationDays} дня; среднее ${n(launch.averageNewContactsPerLaunchDay)}, пик ${n(launch.peakNewContactsPerLaunchDay)} новых контактов/день; пик горячих ${n(launch.peakHotLeadsPerDay)}/день.`,`${n(a.evening)}% evening contacts. ${p.demand.operatingDaysPerWeek} operating days per week. Typical launch: ${launch.typicalDurationDays} days; average ${n(launch.averageNewContactsPerLaunchDay)}, peak ${n(launch.peakNewContactsPerLaunchDay)} new contacts/day; peak hot leads ${n(launch.peakHotLeadsPerDay)}/day.`],
    modal_f4:[`Команда: ${team.headcount} человек, ${n(team.averageManagersPerShift)} в смене. На менеджера в день: ${activity.callAttempts} попыток звонка, ${activity.messages} сообщений, ${activity.phoneMinutesIncludingRinging} мин с дозвоном, ${n(activity.recordedActivityHours)} ч активности.`,`Team: ${team.headcount} people, ${n(team.averageManagersPerShift)} per shift. Per manager per day: ${activity.callAttempts} call attempts, ${activity.messages} messages, ${activity.phoneMinutesIncludingRinging} phone minutes including ringing, ${n(activity.recordedActivityHours)} activity hours.`],
    modal_f5:[`На 100 контактов: тёплые ${funnelValues(p.funnelsPer100.warmContacts).join(' → ')}; горячие ${funnelValues(p.funnelsPer100.hotLeads).join(' → ')}. Группы не суммируются.`,`Per 100 contacts: warm ${funnelValues(p.funnelsPer100.warmContacts).join(' → ')}; hot ${funnelValues(p.funnelsPer100.hotLeads).join(' → ')}. Do not add the cohorts together.`],
    modal_a1:[`Минимальная смена = ceil(${s.estimatedProductiveHoursRequiredPerDay} / ${s.estimatedProductiveHoursPerManagerShift}) = ${b.minimumShift}. База = ceil(${b.minimumShift} × ${p.demand.operatingDaysPerWeek} / ${s.workingDaysPerEmployeePerWeek}) = ${b.base}. Всего = ceil(${b.base} × (1 + ${a.defaults.reserve}/100)) = ${b.total}.`,`Minimum shift = ceil(${s.estimatedProductiveHoursRequiredPerDay} / ${s.estimatedProductiveHoursPerManagerShift}) = ${b.minimumShift}. Base = ceil(${b.minimumShift} × ${p.demand.operatingDaysPerWeek} / ${s.workingDaysPerEmployeePerWeek}) = ${b.base}. Total = ceil(${b.base} × (1 + ${a.defaults.reserve}/100)) = ${b.total}.`],
    modal_a2:[`Пресеты пересчитываются по текущим часам нагрузки и выработки: минимум −1 / минимум / минимум +1 (исходно ${a.presets.join(' / ')}). Дефицит — ниже минимума; баланс — минимальная смена; резерв — сверх минимума. Резерв сотрудников ${a.defaults.reserve}% регулируется отдельно. ${shortfall}`,`Presets follow the current workload and productive hours: minimum −1 / minimum / minimum +1 (initially ${a.presets.join(' / ')}). Deficit is below the minimum; balance is minimum staffing; reserve is above the minimum. The ${a.defaults.reserve}% employee reserve is adjusted separately. ${shortfall}`],
    modal_a3:['Доступная мощность в день = менеджеров в смене × продуктивных часов на смену. Резерв не входит в обычную сменную мощность.','Daily capacity = managers per shift × productive hours per shift. Reserve is excluded from normal shift capacity.'],
    modal_a4:['Загрузка = требуемые часы в день / доступная мощность в день × 100%. Дефицит показывается и при загрузке выше 100%.','Utilization = required daily hours / available daily capacity × 100%. Deficits remain visible above 100%.'],
    modal_a5:['Каждый этап численности округляется вверх отдельно. Меняется только месячный среднедневной спрос; отклики, воронки, активность и оценки трудозатрат не зависят от выбранного месяца.','Round up each headcount step separately. Only monthly daily averages vary with the selected month; response, funnel, activity and staffing estimates remain fixed.'],
    legend_note:[`${n(a.evening)}% обращений вечером: согласуйте график с этим распределением.`,`${n(a.evening)}% of contacts arrive in the evening: align shift coverage with this distribution.`],
    minimum_shift:['Минимум по нагрузке','Minimum for workload'],
    launch_limit:['Покрытие пиков требует отдельной оценки трудозатрат.','Peak coverage requires a separate workload estimate.']
  };
  const result=Object.fromEntries(Object.entries(texts).map(([key,value])=>[key,value[ru?0:1]]));
  for(const [index,id] of ['jun','jul','aug'].entries())if(a.months[index]){result[`month_${id}`]=monthName(a.months[index]!.id,lang,true);result[`m_${id}`]=monthName(a.months[index]!.id,lang);}
  return result;
}
export function launchInsight(a:Analytics,kind:'warm'|'hot',month:string,lang:Language){const c=launchComparison(a,kind,month);const ratio=c.ratio===null?'—':formatNumber(c.ratio,lang,2);return lang==='ru'?`Пик: ${formatNumber(c.peak,lang)} в день · ${ratio}× к среднему за ${monthName(month,lang)}. Число контактов не равно трудозатратам.`:`Peak: ${formatNumber(c.peak,lang)} per day · ${ratio}× the ${monthName(month,lang)} daily average. Contact counts are not workload hours.`;}
