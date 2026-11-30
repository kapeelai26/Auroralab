# Aurora Lab V5 — Change log and verification

## Implemented
- Animated full-screen entry page with Aurora Lab identity and an Enter action.
- Lesson player now uses topic-specific CSS illustrations and continuous motion rather than rotating emoji-only slides.
- Play, pause/resume, replay, stop voice, scene captions and progress indicator.
- Spoken lesson introduction, scene descriptions, core explanation and a recap/check question.
- Lab narration now explains the purpose, significance, every step, the reason behind each step, the underlying science and the calculated/modelled result.
- Added subject-specific explanatory narration for the existing experiment set.
- Added animation effects for carts, pendulums, particles, electrical circuits, reaction beakers, water and field models.
- Voice queues cancel when the user switches experiment or navigates away.

## Verification performed
- `node --check app.js` — passed.
- `node --check lab.js` — passed.
- Checked the HTML IDs referenced by the new lesson-player controls against `index.html`.
- Attempted a Chromium browser smoke test, but this environment blocks local `file://` and localhost navigation with `ERR_BLOCKED_BY_ADMINISTRATOR`; therefore a full interactive browser test could not be completed here.

## Honest limitations
- Narration uses browser/device text-to-speech. Voice quality and availability depend on the device; no prerecorded voice tracks are bundled.
- Lessons are animated scene sequences, not exported video files.
- This release improves the existing 18 virtual experiments; it does not add complete NCERT coverage or convert the simulations into a physically calibrated 3D laboratory.
- Final testing should be done in Chrome using VS Code Live Server, including speech playback on the target student devices.
