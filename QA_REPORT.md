# NovaSkill final QA — 27 December 2026

All requested fixes are implemented in the workspace. The production artifact is `dist/`. No new Vercel deployment was performed.

## Changes verified

- Every month selector, KPI microchart and demand-chart control immediately refreshes the KPIs, recommendation cards, recommendation dialog and launch context. Changing language or refreshing the page is unnecessary. An already-open recommendation dialog also receives the current month’s text.
- The dashboard begins with the requested Russian/English recommendation for a phased in-house pilot: seven managers per shift and 12 employees including the planned 20% reserve. The accompanying condition ties the final transition to measured pilot performance and a comparison of in-house and outsourced costs.
- Deficit, Balance and Reserve depend on the current workload and productive hours. Presets recalculate with those inputs. Balance means the minimum integer shift covering the workload, including any surplus caused by rounding up; Reserve means staffing above that minimum. Employee reserve is calculated separately from shift capacity.
- Exact decimal-hour boundaries no longer create false deficits from floating-point noise. Touch chart details remain visible after a tap. The light-theme deficit value passes text-contrast checks.
- The existing dashboard typography, theme palette, layouts, navigation, charts and controls are retained. The new recommendation component follows the archived design direction and uses the existing theme tokens.

## Results

Testing used the actual production files served from `dist/` at `http://127.0.0.1:5185`, with installed Chrome through Playwright.

| Check | Result |
| --- | --- |
| TypeScript typecheck and production build | Passed |
| Model tests | 12 passed |
| Existing browser regression scenarios | 14 passed |
| Complete interaction configurations | 32 passed |
| Normal-motion and rapid-input scenarios | 8 passed |
| WCAG A/AA automated accessibility scans | 40 passed; zero violations |
| Unexpected browser errors, failed requests and HTTP errors in interaction matrix | Zero |
| Horizontal page/section overflow across tested configurations | None |
| Production files compared byte-for-byte with current source/compiled modules | Match |
| Original source JSON compared with production JSON | Match |

The 32 interaction configurations cover Russian and English, light and dark, at **360, 390, 768, 860, 861, 1024, 1440 and 1920px**. Widths below 861px use touch/mobile emulation. Every configuration exercises all month entry points, recommendation refreshes, chart modes and details, donut controls, funnels, every simulator input and control, changing staffing thresholds, invalid/incomplete inputs, reset, dialogs, keyboard focus, navigation, language/theme persistence, printing and overflow.

The accessibility matrix covers both languages and themes at 360px and 1440px, checking Balance, Deficit, Reserve, the recommendation dialog and the methodology dialog. Normal-motion checks cover both languages/themes at 360px and 1440px, including rapid simulator and funnel changes.

## Original dataset calculations

The sole business source remains [data/novaskill-data.json](data/novaskill-data.json). Its contents were not changed.

| Month | Warm contacts, daily average | Hot leads, daily average | Recommendation/dialog |
| --- | ---: | ---: | --- |
| June | 92 | 9 | June / 9, immediately |
| July | 127 | 14 | July / 14, immediately |
| August | 176 | 18 | August / 18, immediately |

Staffing minimum: `ceil(48 / 7) = 7` managers per shift. Base employees: `ceil(7 × 7 / 5) = 10`. Total with planned reserve: `ceil(10 × 120 / 100) = 12`. Reserve employees are excluded from normal daily shift capacity.

| Managers per shift | State | Capacity, h/day | Daily surplus/deficit | Utilization | Base / total employees |
| ---: | --- | ---: | ---: | ---: | --- |
| 6 | Deficit | 42 | −6 | 114.29% | 9 / 11 |
| 7 | Balance | 49 | +1 | 97.96% | 10 / 12 |
| 8 | Reserve | 56 | +8 | 85.71% | 12 / 15 |

Checks also verify month-over-month growth; launch values of 420 average / 690 peak new contacts and 86 peak hot leads; every selected month’s launch ratio; 64% evening contacts; the 8h 40m response median and overlapping 6% / 34% / 65% indicators; all operational activity values; warm funnel `100 → 64 → 18 → 7`; hot funnel `100 → 82 → 61 → 43`; conditional conversions, drop-offs, geometry and the 36-percentage-point final-conversion difference.

Monthly demand changes with the selected month. Staffing estimates, operational activity, response indicators and funnel cohorts remain fixed, as specified by the original dataset.

## Evidence and reruns

- [Complete interaction results](artifacts/submission/results.json)
- [Browser regression results](artifacts/browser-results.json)
- [Accessibility scan results](artifacts/accessibility.json)
- [Normal-motion results](artifacts/submission/motion-results.json)
- [Desktop Russian/light](artifacts/submission/1440-ru-light-viewport.png), [desktop English/dark](artifacts/submission/1440-en-dark-viewport.png)
- [360px Russian/light](artifacts/submission/360-ru-light-viewport.png), [360px English/dark](artifacts/submission/360-en-dark-viewport.png)
- Full-page captures for 360, 390, 1440 and 1920px, both languages and themes, are saved in `artifacts/submission/`.

Run `npm run typecheck`, `npm test` and `npm run build`. Serve production with `node scripts/serve.mjs dist 5185`. Set `NOVASKILL_URL=http://127.0.0.1:5185` for `npm run test:browser` and `npm run test:accessibility`; `npm run test:submission` uses that URL by default.
