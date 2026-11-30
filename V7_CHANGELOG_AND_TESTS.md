# Aurora Lab V7 — chapter-wise learning and stronger Experiment Coach

**Build date:** 9 November 2026

## Changes

### Chapter-wise navigation
- Reworked Explore Lessons into Class → Subject Area → Chapter navigation.
- Added chapter chips, lesson counts, chapter dropdown, search and live course summary.
- Chapter options now update when class or subject changes; selecting a chapter chip filters the lesson cards.
- Added clear curriculum coverage notes so the interface does not imply that missing chapters are complete.

### Lesson library and animation
- Expanded the library to 36 lessons across Classes 8–10.
- Added Class 8 Biology themes: health, ecosystem relationships and Earth systems.
- Added Class 9 Biology: cell structure, diversity and reproduction; Class 9 Chemistry: mixtures/separation and atoms/molecules; Class 9 Physics: force/laws, sound, work/energy; Earth systems.
- Added Class 10 Chemistry lessons for chemical reactions and formative acids/bases/salts, plus magnetic effects of current.
- Added original HTML/CSS visual scenes for every lesson. A visual audit found no lesson using the generic concept fallback.
- Changed lesson narration to speak a matching explanation paragraph alongside each of the three scenes, then recap and ask the lesson's quick-check question.

### Experiment Coach and quiz
- Added structured local Coach provider adapter (`ai/coach.js`) with a future same-origin backend contract.
- Wrong-answer feedback now includes the selected answer, why it does not fit, the correct answer, a simple explanation, an analogy and one short check question.
- Quiz restart and end-of-quiz replay remain available.
- No GPT key, API call or secret is included in the frontend.

### Virtual Lab
- Added live-preview feedback text when controls change.
- Reset reagent state when switching experiments so one experiment cannot inherit a previous experiment's sample/indicator state.
- Added run-state animations for magnetic field lines, rays, chemistry reactions, chromatography, gas bubbles, water-cycle rain/clouds, erosion runoff, greenhouse heat retention and filtration apparatus.
- Kept experiment outputs as simplified educational models.

## Automated checks

Executed a Chromium interaction test using the project's HTML, CSS and JavaScript loaded into a browser DOM (the environment blocks normal navigation to local web-server URLs, so assets were injected into the browser test page instead).

| Test | Result |
|---|---|
| Entry screen button removes welcome overlay | PASS |
| Explore Lessons navigation | PASS |
| Class 8 Biology filter | PASS — 6 lessons in the tested filter |
| Chapter chip and chapter dropdown | PASS |
| Class 9 Physics filter | PASS — 4 lessons in the tested filter |
| Class 9 Chemistry filter | PASS — 3 lessons |
| Class 9 Earth & Environment filter | PASS — 1 lesson |
| Class 10 Chemistry filter | PASS — 2 lessons |
| Class 10 Biology filter | PASS — 6 lessons |
| Class 10 Physics filter | PASS — 3 lessons |
| Search for photosynthesis | PASS — 1 result |
| Lesson play advances scene sequence | PASS — advanced to Scene 2 of 3 during the timed test |
| Wrong quiz answer Coach response | PASS — all four explanation sections present |
| Quiz restart and end-of-quiz replay | PASS |
| Motion cart live values and run animation | PASS |
| Pendulum length control | PASS |
| Ohm's law current and bulb glow | PASS |
| Chemistry indicator interaction | PASS |
| All 18 experiment models can be run | PASS — no missing result state detected |
| Lesson scene audit | PASS — 36 lessons, 3 scenes each, no generic visual fallback |
| Mobile learning view horizontal overflow | PASS — none detected at 390 px viewport |
| Browser JavaScript errors | PASS — none detected |
| `node --check app.js` | PASS |
| `node --check lab.js` | PASS |
| `node --check ai/coach.js` | PASS |

## Remaining limitations

- Animated lessons are original HTML/CSS scene sequences, not prerecorded MP4 videos or 3D films.
- The library is selected chapter coverage, not a complete NCERT/CBSE syllabus.
- Class 8 schools may use different NCERT edition/transition materials; confirm exact chapter titles with the school.
- The Coach is rule-based and local; GPT is not connected.
- The experiment simulations are simplified models and not validated as calibrated laboratory equipment.
