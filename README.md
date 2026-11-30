# Aurora Lab — V7 Chapter-wise Learning & Experiment Coach

Aurora Lab is a student-friendly, offline-first science learning project for Classes 8, 9 and 10. It combines a chapter-filtered learning library, original animated lesson scenes, an offline Experiment Coach, quizzes and an interactive virtual experiment bench.

## Quick setup (required for the 3D lab)

Aurora Lab V11 uses Three.js for the rotatable 3D workbench. Run it through the Node server so the local Three.js module is served correctly.

1. Extract the ZIP and open the `Aurora_Lab` folder in VS Code.
2. Open the VS Code terminal in that folder.
3. Run `npm install` (the first install downloads the Three.js dependency).
4. Copy `.env.example` to `.env` and set `SESSION_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` for the account features.
5. Run `npm start`.
6. Open `http://localhost:3000` in the latest Chrome or Microsoft Edge.

Opening `index.html` directly or using a basic static server will not load the V11 3D renderer. The older 2D apparatus is retained as a compatibility fallback when WebGL is unavailable. Never commit `.env`.

## What is implemented in V7 / V8

### Learning library
- 36 chapter-tagged lessons across Classes 8, 9 and 10.
- Navigation by **Class → Subject area → Chapter** with chapter chips, chapter dropdown, search and lesson counts.
- Subject areas are Biology, Physics, Chemistry and Earth & Environment. Class 9 and 10 CBSE Science remains an integrated subject; these labels are learning filters, not separate board examinations.
- Class 8 includes added Biology learning themes for the invisible living world, health, ecosystem relationships and Earth as a life-supporting system.
- Class 9 includes cell structure, tissues, diversity, reproduction, mixtures, atoms and molecules, motion, force, work/energy, sound and Earth systems.
- Class 10 includes Life Processes, Control and Coordination, Reproduction, Heredity, Our Environment, Light, Electricity, Magnetic Effects, Chemical Reactions, and a formative-learning lesson on acids/bases/salts.

### Animated lessons
- Every lesson has three topic-specific HTML/CSS animated scenes.
- Each scene has its own caption and a matching explanation segment in the narrated lesson sequence.
- Play, pause, resume, replay, stop voice and voice on/off controls are available.
- The scenes are original lightweight web animations/diagrams. They are **not recorded MP4 videos or full 3D simulations**.

### Experiment Coach and quizzes
- The quiz contains 29 questions and restarts cleanly.
- Wrong-answer feedback identifies the selected option, explains why it does not fit, gives the correct answer and teaches the concept in simple language.
- The Coach adds an everyday analogy and one short check-for-understanding question.
- `ai/coach.js` provides a provider adapter. The default provider is local/offline. It is structured to call a future same-origin backend endpoint, but no GPT service is enabled by default.

### Virtual Lab
- 18 interactive experiment models are included.
- Controls update apparatus previews; Run Experiment triggers visible movement/animation and a result explanation.
- **Electrical circuit bench (V8.1):** Ohm’s law and bulb circuits require students to connect the listed wires and close the switch before current flows. Incomplete circuits are blocked with an explanation. Series and parallel circuits use different connection paths and current calculations. Reset clears the wires and opens the switch.
- Models include motion, friction, pendulum, density, reflection, refraction, Ohm's law, series/parallel bulbs, magnetic field, acid/base indicator, displacement reaction, chromatography, particle motion, gas formation, water cycle, erosion, greenhouse effect and filtration.
- V11 adds a real-time Three.js 3D workbench for all 18 experiment models. Students can orbit the camera through a full horizontal 360° view, zoom, select individual equipment, move parts with pointer dragging or directional nudge controls, and restore the layout. The 3D scene responds to experiment values and Run actions.

## Curriculum alignment and coverage status

This is a **selected, growing learning library**, not a complete NCERT/CBSE syllabus replacement. The chapter chips show only chapter themes for which lesson content currently exists. Some Class 8 and Class 9 topics are explicitly labelled as foundation or extension content; schools may prescribe different Class 8 textbook editions. Class 9 and 10 board Science is integrated even though the app offers subject-area filters.

See [`CURRICULUM_ALIGNMENT.md`](CURRICULUM_ALIGNMENT.md) for the current alignment notes and official references. Always confirm the textbook edition and school teaching plan with your teacher.

## Project files

- `index.html` — page structure and navigation
- `styles.css` — responsive cosmic theme, lesson scenes and lab apparatus animations
- `app.js` — lesson data, chapter filters, narration, quiz, offline tutor and Coach UI
- `lab.js` — experiment data, controls, 2D fallback apparatus, circuit validation and simulation results
- `three-lab.js` — Three.js 3D workbench, orbit camera, selectable/movable equipment, animated circuit current and 3D experiment models
- `ai/coach.js` — local/provider adapter for future secure backend integration
- `CURRICULUM_ALIGNMENT.md` — coverage and syllabus caveats
- `V7_CHANGELOG_AND_TESTS.md` — implementation summary and test results
- `SECURE_COACH_BACKEND.md` — safe design notes for a future GPT backend

## Important limitations

- The Coach currently runs locally with bundled explanations and rules; it is not GPT.
- The browser's speech engine determines available voices and pronunciation.
- Animated lesson scenes are web animations, not downloadable video files.
- Experiment calculations are simplified teaching models. They are not calibrated scientific instruments and must not be used as a substitute for supervised physical experiments.
- Some lab results are conceptual indicators, not quantitative predictions (for example greenhouse effect, erosion and filtration).
- The app stores progress in browser local storage on the current device.

## Safety

Use virtual chemical experiments only as learning models. Do not taste or handle real chemicals based on an app simulation. Physical laboratory activities should be performed only with teacher supervision and the school's safety instructions.

## V8 — Curriculum coverage map

Use **Curriculum map** in the top navigation to inspect the chapter inventory for Classes 8, 9 and 10. The map separates two ideas:

- **Aurora content coverage:** `In progress` means related lesson material exists but the full chapter is not yet covered; `Coming soon` means no dedicated lesson is available yet. `Complete` is reserved for a future editorially verified chapter package, so V8 does not mark any chapter fully complete.
- **Your study progress:** use **Mark studied** to track chapters you have reviewed on this browser. This is personal progress and does not certify syllabus completion.

Class 8 uses the 13 chapter titles from NCERT *Curiosity*, Grade 8, Reprint 2026–27. Classes 9 and 10 are represented as learning strands aligned to CBSE's integrated Science curriculum, not as official textbook chapter titles. See `CURRICULUM_ALIGNMENT.md` for sources and limitations.

## V8.1 — Electrical circuit wiring

In **Ohm’s law circuit**, connect Battery (+) → Resistor → Ammeter → Switch → Battery (−), then close the switch and run the model. In **Series & parallel bulb circuits**, choose the connection type first, connect every wire shown, close the switch and run. Green wire buttons indicate connected wires. The ammeter/current readout remains off while the path is incomplete or the switch is open. Use **Reset bench** to start the wiring task again.


## V9: Student/Admin accounts, animated lesson controls and GPT Coach

For the full account and GPT experience, use Node.js 18+: run `npm install`, copy `.env.example` to `.env`, set `SESSION_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`, optionally set `OPENAI_API_KEY` and `OPENAI_MODEL`, then run `npm start` and visit `http://localhost:3000`. The API key stays on the server. Never commit `.env`.

Student registration is enabled. Admin credentials are provisioned from `.env`; do not use a shared or default password. Without the backend, choose “Continue in local demo mode”; this is only for previews and does not provide secure login or GPT.


## V10 — Game-style Virtual Lab
- Every registered experiment now has a mission panel with interactive objectives and a science checkpoint.
- Students change settings, explore steps, run and compare results, then answer a concept question to earn a first-time mission reward.
- Electrical missions track complete wiring and switch closure; the magnetic-field experiment includes a tap-to-test compass and animated field-direction cues.
- See `V10_CHANGELOG.md` for implementation notes and current limitations.


## V11 — 3D interactive experiment workbench

- The Virtual Lab now renders its apparatus as interactive Three.js models on a 3D bench. Drag the empty workspace to rotate the camera, scroll to zoom, and use Reset view / Top view to change the camera.
- Turn on **Move objects** to drag individual equipment across the bench. On touch devices, tap Move objects first. The part selector and arrow nudge controls provide a non-drag way to reposition the selected object. Reset layout restores the equipment positions.
- The 18 experiment types have 3D apparatus scenes, including motion carts, friction blocks, pendulums, buoyancy tanks, mirrors, glass blocks, circuits, magnetic fields, chemistry glassware, chromatography, particles, water-cycle, erosion, greenhouse and filtration models. Values from the existing controls update their matching scenes.
- For Ohm's law and series/parallel circuits, connect the wires using the on-scene 3D wire panel and close the switch. Running the model animates charge markers through the connected wires; the ammeter and bulbs respond. The **Auto-build & run demo** button is available as a guided demonstration.
- Electrical simulations remain simplified educational models. Their animations demonstrate the concept; they are not laboratory-grade circuit or component physics.
- The Three.js renderer needs WebGL and the npm dependency. If the browser cannot create a WebGL context, the original 2D apparatus remains available.


## V12 — Direct manipulation update

See `V12_CHANGELOG.md` for direct 3D apparatus movement, rotation controls, stronger bulb glow, animated CO₂ fizzing, and explicit sunlight / infrared greenhouse visuals. Apparatus can be dragged by default; drag empty bench space to orbit the camera.


## V13 apparatus interaction update
- Selecting a 3D apparatus now reveals a contextual action button for equipment that performs a lab operation.
- Magnetic field compass can be tested; needle responds to current direction and current strength controls field-line intensity.
- Acid/base test-tube workflow supports sample addition, indicator addition, and rinsing from the 3D dropper/test tube. Liquid colour reflects the selected model sample pH after indicator is added.
- Water filtration now has separate gravel, sand, charcoal and cloudy-water equipment. Select each part and use its action button to build layers, pour water, and run the filter.
- Filter completion checks that at least one layer is added and cloudy water has been poured.
- These are educational qualitative models, not chemical lab measurements or water-safety certification.
