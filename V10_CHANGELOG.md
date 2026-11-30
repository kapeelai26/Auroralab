# Aurora Lab V10 — Game-style Virtual Lab Missions

## What changed
- Added a mission panel to the Virtual Lab for all 18 registered experiment models.
- Each experiment now has a guided mission loop: change a variable, advance through a lab step, run the experiment, change a variable after observing, run again, and pass a science checkpoint.
- Added 18 experiment-specific checkpoint questions with explanatory feedback.
- Added +20 XP for first-time mission checkpoint completion, in addition to the existing first-completion experiment XP.
- Mission rewards are stored locally per browser. XP remains motivational feedback, not a grade.
- Electrical circuit missions explicitly track wire connections and switch closure before showing the build objective as complete. The circuit now includes a visual wiring map with connected paths and animated current-flow dashes when the circuit runs.
- Improved the magnetic-field scene with animated field arrows, current-direction labels, a tap-to-test compass, and a current-strength indicator.
- Added more experiment-specific motion to optics, water cycle, soil erosion, greenhouse, filtration, chromatography and density scenes.
- Added reduced-motion CSS handling and responsive mission controls.

## Existing behavior preserved
- Existing lesson library, student/admin authentication architecture, secure GPT backend design, quiz, video-style lesson player and all 18 experiment models remain in place.
- Existing electrical circuit validation still blocks an incomplete circuit or an open switch from running.
- Existing chemistry acid/indicator setup still requires the sample and indicator before running.

## Current limitations
- This milestone adds a game mission and checkpoint layer around the existing simulations; it does not replace every experiment with a bespoke physics engine or 3D game.
- Most experiment apparatus still uses simplified educational models and CSS/DOM animation. They are not calibrated laboratory instruments.
- XP and mission history are stored in the current browser profile. Cross-device student progress requires database-backed persistence.
- The interactive browser test could not be completed in this environment because Chromium navigation to local project URLs was blocked by the runtime. JavaScript syntax checks and static project checks were completed.
