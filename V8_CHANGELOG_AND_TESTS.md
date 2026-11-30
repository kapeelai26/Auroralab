# Aurora Lab V8 — Curriculum Coverage Map

## Changes
- Added a dedicated Curriculum map navigation page for Classes 8, 9 and 10.
- Added the 13 chapter titles from NCERT Curiosity Grade 8, Reprint 2026–27.
- Added Classes 9–10 learning strands aligned to CBSE 2026–27 integrated Science without mislabelling them as official chapter titles.
- Added coverage states: In progress, Coming soon and reserved Complete.
- Added separate local learner progress with Mark studied / Studied controls.
- Added a clear distinction between content coverage and learner study progress.
- Kept the existing Explore Lessons, animated lessons, Coach, quiz and Virtual Lab code in place.
- Added curriculum sources and limitations to `CURRICULUM_ALIGNMENT.md`.

## Validation
- JavaScript syntax: `node --check app.js`, `node --check curriculum.js`.
- Browser checks: curriculum navigation, grade switching, counts, study-state persistence, open lesson action, and responsive layout.
- Regression checks: lesson filters, quiz feedback/restart, and Virtual Lab selection/run.

## Limitations
- No chapter is marked fully complete in V8. Existing material is partial.
- Classes 9–10 rows are learning strands, not official chapter titles.
- Study progress is stored locally in the browser and is not synced across devices.

### Browser test results (Chromium, injected local project assets)

| Check | Result |
|---|---:|
| Class 8 official chapter entries | 13 / 13 |
| Class 9 learning strands | 11 |
| Class 10 learning strands | 11 |
| Mark studied toggle | Passed |
| Open available lesson from map | Passed |
| Class/subject/search lesson filtering | 1 matching lesson returned in test case |
| Quiz answer feedback | Passed |
| Quiz restart | Passed |
| Virtual Lab experiment choices | 18 |
| Virtual Lab run action | Passed; status changed to running |
| Mobile viewport horizontal overflow | None detected at 390 px |
| Browser JavaScript exceptions | 0 |

The browser harness used Chromium with the project HTML, CSS and scripts loaded into an isolated page; browser storage was stubbed for this test. This validates UI interactions and app logic, not external hosting or cross-device storage sync.


## V8.1 — Electrical circuit repair

### Changes
- Replaced the decorative electricity circuit with a hands-on wiring workbench.
- Ohm’s law now requires a complete series path through the battery, resistor, ammeter and switch.
- Added visible connect/disconnect wire controls, connection status, switch state and a live current-flow readout.
- Run is blocked when a wire is missing or the switch is open; the result panel explains what is missing.
- Series and parallel bulb modes have distinct required wire paths and separate equivalent-resistance/current calculations.
- Reset clears all connections and opens the switch.

### Focused browser validation (Chromium, isolated page with project assets injected)
| Check | Result |
|---|---|
| Ohm’s law run blocked with missing wires | Passed |
| Ohm’s law complete wiring + closed switch | Passed |
| Ohm’s law current at 6 V / 6 Ω | 1.00 A · Passed |
| Reset clears connections and opens switch | Passed |
| Parallel wiring and current at 6 V / 6 Ω per bulb | 2.00 A total · Passed |
| Pendulum experiment regression | Passed |
| JavaScript syntax check | Passed |
| All 18 experiment entries selectable | Passed |

The isolated browser test harness uses injected HTML/CSS/JS because local server navigation is restricted in this environment. All 18 experiment entries were selectable. One browser-storage access warning occurred because the isolated about:blank test document blocks localStorage; this is a harness limitation, not a circuit-simulation exception. The test covers UI event logic and calculations; it is not a real electrical hardware simulation.
