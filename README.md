# NovaSkill · Sales Intelligence

Single-page RU/EN analytics dashboard with light/dark themes, custom charts, sales funnels and workforce planning. The CloudForce-inspired visual system is preserved; local Inter fonts and Lucide icons require no external CDN.

## Run and build

Requires Node.js 20+ and npm. On Windows PowerShell, use `npm.cmd` if script execution is disabled.

```sh
npm ci
npm run dev
```

Open http://localhost:5174. Development startup compiles the TypeScript calculation modules. After editing `src/*.ts`, run `npm run compile` and refresh the browser. JSON data changes are loaded on refresh without compilation.

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

The production artifact is `dist/`. Deploy its complete contents, including `data/`, `generated/` and `assets/`, to any static host. To serve production alongside development, run `node scripts/serve.mjs dist 5175`.

## Official source and units

[`data/novaskill-data.json`](data/novaskill-data.json) is the sole business-data source. It is fetched at startup, validated, and copied unchanged into the production build. A missing or malformed dataset produces a visible error; no demonstration data is substituted.

The source is a fictional employer assessment, Task 1, screenshots 2 and 3. Figures are aggregated observations, not individual CRM records.

- Monthly numbers are **daily averages**: warm contacts 92 / 127 / 176 and hot leads 9 / 14 / 18 for June / July / August 2026. Warm and hot groups are never summed.
- Only these daily averages vary with the selected month. Staffing estimates, launch figures, response indicators, operational activity and funnel cohorts remain fixed.
- Launch comparison uses 420 average new contacts per launch day, 690 peak new contacts per launch day, and 86 peak hot leads per day. No hot-lead launch average is supplied, so none is shown. No daily or hourly series is fabricated.
- Operational activity is **per manager per day**. The 128 phone minutes include ringing. Recorded activity of 6.2 hours is distinct from the employer's estimated 7 productive hours per manager shift.
- Funnel stages are initial contacts, conversation started, order/deposit and fully paid within 14 days. Each is a separate cohort indexed to 100. Drop-offs use percentage points of the initial cohort; conditional conversions use the previous stage as denominator.
- Response-performance percentages overlap and must not be added together.

## TypeScript calculation flow

`src/model.ts` defines and validates the data contract. It computes month-over-month changes, chart series and scales, launch ratios, conditional funnel conversions, drop-offs, final conversion comparison, staffing defaults and scenario results.

`src/copy.ts` creates bilingual business statements from those same values. Recommendations and methodology text update with the source data. `app.js` renders the resulting values and handles interaction; SVG dimensions and animations are presentation geometry, not separate business formulas.

TypeScript strict mode emits browser-compatible ES modules into `generated/`. The source JSON remains a runtime dependency rather than a second embedded dataset.

## Staffing calculation

The official starting estimates are 48 required productive hours per day, 7 productive hours per manager shift, 7 operating days per week and 5 working days per employee per week.

| Step | Formula | Default result |
| --- | --- | --- |
| Minimum shift | ceil(required daily hours / productive hours per shift) | ceil(48 / 7) = **7** |
| Base employees | ceil(managers per shift × operating days / employee work days) | ceil(7 × 7 / 5) = **10** |
| Total with reserve | ceil(integer base × (100 + reserve%) / 100) | ceil(10 × 120 / 100) = **12** |

Reserve headcount is total minus base. The default 20% comes from `scenarioAssumptions`, not employer-provided operating data. It is adjustable and does not guarantee launch coverage.

Daily capacity = managers per shift × productive hours per shift. Default capacity is 49 h/day, surplus is 1 h/day and utilization is 48/49 = 97.96% (displayed as 98%). Reserve employees are not added to normal productive shift capacity.

The presets are derived from the minimum shift: reduced = minimum − 1, balanced = minimum, additional = minimum + 1. Defaults are 6 / 7 / 8. Six managers provide 42 h/day, a 6-hour deficit and 114.29% utilization. The display supports values above 100%.

Staffing has three states, calculated from the current workload and productive hours: **Deficit** is below `ceil(required / hours per manager)`, **Balance** is exactly that minimum, and **Reserve** is above it. The presets recalculate when either hours input changes; presets outside the manager slider's range are disabled. The adjustable employee reserve affects total headcount separately from shift capacity. Exact decimal-hour boundaries are protected against floating-point rounding noise.

The executive recommendation at the beginning of the dashboard calls for a phased in-house pilot with seven managers per shift and 12 employees including the planned 20% reserve. The final transition depends on measured pilot performance and a comparison of in-house and outsourced costs. These baseline figures come from the source dataset and remain distinct from temporary simulator inputs.

Every month control regenerates business copy for both visible cards and hidden/open dialogs, then updates KPIs, chart context and simulator labels. June / July / August hot-lead recommendations show 9 / 14 / 18 immediately, without reloading or switching language.

User changes are temporary scenario inputs; they do not mutate the source JSON. Reset restores all official inputs and the default reserve. Peak contact counts cannot be converted into productive hours without additional handling-time assumptions, so the app does not claim that the baseline covers launch peaks.

## Verification

With a server running:

```sh
npm run test:browser
npm run test:submission
npm run test:accessibility
npm run test:visual
```

Set `NOVASKILL_URL` to test another local port, including the production preview. Browser tests use installed Chrome via Playwright.

- 12 model tests cover the exact 7/10/12 baseline, growth, launch values, funnels, reserve rounding, overload, invalid inputs, source-driven copy, validation, dynamic staffing states, decimal boundaries and the bilingual executive decision.
- 14 browser scenarios cover all controls, data units, keyboard/touch interactions, dialog focus, RU/EN, themes, reset, printing, error states and runtime JSON substitution. The substitution test verifies that changing source figures updates every analytical area and recommendations without changing application code.
- The submission matrix runs all interactions in RU/EN and light/dark at 360, 390, 768, 860, 861, 1024, 1440 and 1920px: 32 configurations. It checks every month entry point, recommendation dialogs, calculations against the original JSON, charts, simulator controls and changing thresholds, error handling, focus, navigation, persistence, printing and overflow.
- Axe checks both languages and themes at desktop and 360px, including all three staffing states and both dialogs: 40 scans. Submission screenshots capture 1440, 1920, 390 and 360px in both languages and themes.

For the submission matrix, serve the production build with `node scripts/serve.mjs dist 5185`. It defaults to `http://127.0.0.1:5185`; all browser scripts accept `NOVASKILL_URL` to select another server. Current evidence is in `artifacts/submission/`, `artifacts/browser-results.json` and `artifacts/accessibility.json`.

See [QA_REPORT.md](QA_REPORT.md) for the final results, dataset calculations and screenshot links.

`artifacts/official-data/` contains the data-integrated visual review; earlier `pass1`, `pass2`, `pass3` and `final` captures document the original design work. `design/juice.html` is the archived visual specification and is not part of the production runtime.

Screenshots and design references are local review artifacts and are excluded from Git. Run the screenshot command above to generate fresh captures in a checkout.

See [VISUAL_REVIEW.md](VISUAL_REVIEW.md) for the visual review history. Only language/theme preferences persist in browser storage. There is no backend, telemetry or external business-data request.
