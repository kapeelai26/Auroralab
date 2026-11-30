# Aurora Lab V6 — change log and test status

## Changes
- Added nine Biology lessons for Classes 8–10: plant water transport, digestion, cellular respiration, human double circulation, excretion, flowering plant reproduction, heredity, ecosystems and nervous coordination.
- Added eight Biology quiz questions.
- Added individual animated scene artwork for the new Biology lessons and custom scenes for microorganisms, tissues, respiration, friction and motion.
- Added continuous lesson-stage motion and a more cinematic scene reveal.
- Lab sliders/selects now rebuild the scene as a live preview. Run triggers movement; changing a control updates the displayed object/apparatus.
- Added drag interaction for the block, cart, density object and chemistry dropper. Dropping the dropper on the test tube adds the virtual sample.
- Improved CSS-drawn cart movement, friction block movement, density object movement, pendulum motion and circuit bulb glow.
- Added a moving aurora light sweep to the entry page.

## Verification
- JavaScript syntax: `node --check app.js` passed.
- JavaScript syntax: `node --check lab.js` passed.
- Full browser interaction test: not completed in this environment. Please test locally in Chrome/Edge and report any specific experiment that still fails.

## Known limitations
- Biology coverage is a topic-aligned starter set, not the complete official syllabus for every school/session.
- Lesson visuals are CSS/HTML animated scenes, not rendered MP4/3D videos.
- Lab models simplify real science and should be used for learning concepts, not precise experimental measurement.
- Voice narration depends on browser speech synthesis and installed voices.
