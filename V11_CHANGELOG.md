# Aurora Lab V11 — 3D Interactive Virtual Lab

## Major upgrade
The Virtual Lab now has a Three.js-based 3D workbench instead of relying only on flat HTML/CSS apparatus. The camera supports horizontal 360-degree orbit, zoom and a top view. Students can inspect parts, toggle Move objects and reposition equipment by pointer drag or accessible arrow nudges. Per-experiment object positions are kept while changing controls and can be reset.

## Experiment models
All 18 existing experiment visual types now map to 3D scenes: friction, motion, pendulum, density, reflection, refraction, Ohm's law, series/parallel bulbs, magnetic field, acid/base test tube, displacement reaction, chromatography, particles, gas reaction, water cycle, erosion, greenhouse effect and filtration. The existing science controls continue to drive each model.

## Electrical execution
Ohm's law and bulb-circuit scenes include 3D batteries, resistors / bulbs, an ammeter and a switch. The student can connect or disconnect each wire from the 3D panel, close or open the switch, and run the experiment. When the path is complete and the switch is closed, animated charge markers travel along the wires. The ammeter / bulb state updates. A one-click Auto-build & run demo is provided to make the full execution visible immediately.

## Run requirements
Use Node.js 18 or later. In the project folder run `npm install`, configure `.env` from `.env.example`, then run `npm start` and open `http://localhost:3000`. The local Express server exposes the installed Three.js module under `/vendor/three`. Opening the HTML file directly or using a basic static server will not load the 3D module.

## Verification and limitations
- JavaScript syntax checks pass for the classic scripts and the V11 ES module. Package JSON parses successfully.
- A full interactive browser run could not be completed in the build environment; Chromium navigation to local project URLs was blocked in prior attempts, and npm dependency installation timed out in this environment. Install dependencies on the user's machine before launching.
- The 3D models are interactive visual teaching models, not calibrated physical simulations. Some small visual components are simplified geometries. The 2D HTML/CSS apparatus is retained as a fallback when WebGL is unavailable.
- Student progress remains browser-local; this release does not add cross-device persistence.
