# Visual and functional verification

CloudForce was inspected from the supplied local image before any application code was written, and was also opened in Chrome. The implementation uses its compact navigation, outlined rounded cards, integrated micrographics, tabular number hierarchy, asymmetrical composition and controlled blue/cyan/lime distribution. NovaSkill uses an original mark and contains no CloudForce branding.

## Screenshot-led refinement

Three substantive review passes were performed against actual Chrome screenshots, followed by final production captures. Intermediate evidence is retained in `artifacts/pass1`, `artifacts/pass2` and `artifacts/pass3`.

| Review | Observed issue | Implemented correction |
| --- | --- | --- |
| Pass 1 | Tall mobile header, single-column KPI stack, funnel clipping and exaggerated minimum 7% bar height | Compact mobile header, two-column KPIs, vertical mobile funnel, exact stage proportions, responsive controls and dialog access |
| Pass 2 | Small mobile SVG labels, overlapping funnel value/shape, ambiguous response-scale graphic and approximate donut arcs | SVG reflow with readable text, separate stage/value positions, explicit 0–24h response scale, exact 64/36 segment proportions and contextual explanations |
| Pass 3 | Clipped mobile axis values, poor active-section behavior at report bottom, bright-button contrast in dark mode, weak workspace use at 1920px | Fixed plotting margin, report-bottom scroll handling, stronger contrast, outside funnel labels, full-width desktop workspace, aligned mobile KPI rows and segmented capacity ring |

Final review covered card proportions, spacing, hierarchy, navigation, color balance, chart labels, exact funnel geometry, report continuity and mobile overflow. Functional motion is limited to changing values, chart states, utilization and dialogs; reduced-motion preferences are respected.

## Original design screenshot matrix

Each size has a viewport capture at the exact requested dimensions and an additional full-report capture. Files are generated from the production `dist/` build.

| Viewport | Light | Dark |
| --- | --- | --- |
| 1440 × 900 | [Viewport](artifacts/final/1440-light-viewport.png) | [Viewport](artifacts/final/1440-dark-viewport.png) |
| 1920 × 1080 | [Viewport](artifacts/final/1920-light-viewport.png) | [Viewport](artifacts/final/1920-dark-viewport.png) |
| 390 × 844 | [Viewport](artifacts/final/390-light-viewport.png) | [Viewport](artifacts/final/390-dark-viewport.png) |
| 360 × 800 | [Viewport](artifacts/final/360-light-viewport.png) | [Viewport](artifacts/final/360-dark-viewport.png) |

Full-report counterparts omit `-viewport` from each filename. All eight final layouts have document width equal to viewport width; there is no horizontal page overflow.

Additional `*-overload-example.png` captures show the explicitly entered test assumptions of 500 required weekly hours, 6 productive hours per shift and 5 shifts per employee. These yield 420 available hours, an 80-hour deficit and 119% utilization; they are test inputs, not invented source observations or application defaults. `recommendation-dialog.png` records the rendered recommendation modal.

## Official dataset integration

The subsequent integration uses `data/novaskill-data.json` unchanged as the runtime source. TypeScript now calculates the three monthly daily-average observations, growth, launch comparisons, funnel conversions, headcount and bilingual business statements. The previous missing-data limitation is resolved.

The default simulator now shows **7 managers per shift, 10 base employees and 12 employees with a 20% planning reserve**. It compares 48 required hours per day with 49 available hours. The reduced preset has 6 managers, 42 available hours and 114% utilization. The earlier weekly overload screenshots above are historical test evidence and do not describe the current default model.

The updated visual review preserves the original composition while checking the newly populated microcharts, monthly bars, growth labels, daily units and methodology. A screenshot and accessibility review identified insufficient contrast in the light-theme capacity surplus; its text color was darkened. Operational labels distinguish per-manager daily activity from the separate productive-hours estimate.

Current captures are generated from the production build:

| Viewport | Light | Dark |
| --- | --- | --- |
| 1440 × 900 | [Viewport](artifacts/official-data/1440-light-viewport.png) | [Viewport](artifacts/official-data/1440-dark-viewport.png) |
| 1920 × 1080 | [Viewport](artifacts/official-data/1920-light-viewport.png) | [Viewport](artifacts/official-data/1920-dark-viewport.png) |
| 390 × 844 | [Viewport](artifacts/official-data/390-light-viewport.png) | [Viewport](artifacts/official-data/390-dark-viewport.png) |
| 360 × 800 | [Viewport](artifacts/official-data/360-light-viewport.png) | [Viewport](artifacts/official-data/360-dark-viewport.png) |

Full-report counterparts omit `-viewport`. Earlier passes remain archived as design history.

## Automated and manual coverage

- Nine model tests verify the exact 7/10/12 baseline, monthly growth, launch values, exact funnel losses, conditional conversions, staffing arithmetic, reserve rounding, invalid assumptions, source-driven copy and overload.
- Fourteen browser scenarios exercise period selection, microchart controls, keyboard chart selection, chart modes, donut legends, funnel geometry, simulator presets and step controls, reset, invalid inputs, dialog focus trapping/restoration, RU/EN persistence, theme persistence, navigation, all requested viewport sizes, touch interaction and print. Runtime JSON substitution verifies that the charts, calculations and recommendations respond to changed source values without UI-code changes. A failed dataset request produces a visible error without invented fallback values.
- Axe WCAG A/AA checks found zero violations at 1440px and 360px in both themes. This is an automated audit, not a claim of exhaustive accessibility certification.
- Production resources are local. Browser tests check for page errors and failed requests.

Business units, source provenance and the official staffing formulas are documented in [README.md](README.md). The reserve remains an adjustable planning assumption. Launch contact counts do not establish peak workload hours, so baseline headcount is not presented as guaranteed launch coverage.
