# Aurora Lab V14 – Search, advanced lessons and Nemo

## Changes
- Added live search to the curriculum map. Search matches chapter titles, emojis, descriptions and coverage terms within the selected class. Added a clear-search action and empty-state message.
- Added Nemo, a responsive cartoon raccoon-robot website guide. Nemo provides page-aware help for Home, Explore Lessons, Curriculum Map, Lesson Player, Virtual Lab, Quiz Zone and AI Tutor.
- Nemo uses the browser's built-in SpeechSynthesis API with a higher pitch and lively rate to create a chipmunk-like voice. Voice availability and sound quality depend on the browser and installed voices. Mute, repeat and speak controls are provided.
- Enhanced lesson film scene transitions with a cinematic entrance and atmospheric motion while preserving existing lesson content, narration, seeking and pause/replay controls.

## Notes and limitations
- No external voice service, API key, or network dependency is required. The browser controls the actual voice and may not provide a true chipmunk voice on every device.
- Nemo explains how to use the website; it is not an autonomous AI agent and does not operate the lab or change student data.
- Curriculum search filters the selected class; switch class to search that class's mapped entries.
- Existing project features and backend startup command are preserved.
