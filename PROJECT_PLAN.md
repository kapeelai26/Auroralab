# Aurora Lab — project plan

## Current build: V7

A plain HTML/CSS/JavaScript science learning project for Classes 8–10. It includes a chapter-filtered lesson library, 36 original animated lesson scene sequences, browser speech narration, an offline Experiment Coach, a quiz, browser-local progress and 18 interactive virtual lab models.

## Delivered in V7

- Class → subject area → chapter navigation with chapter chips, dynamic filters, search and counts.
- Selected Biology, Physics, Chemistry and Earth/Environment themes across the three classes.
- Three custom animated scenes for every lesson; narration is split so the explanation follows the scene being shown.
- Wrong-answer Coach feedback with misconception explanation, correct concept, analogy and one check question.
- Local Coach provider adapter with a documented secure same-origin backend contract for future GPT integration.
- 18 experiment models with live value previews, run-state motion and resettable reagent state.

## Current limitations

- This is selected chapter coverage, not the complete NCERT/CBSE syllabus. Class 8 school editions and transition materials may differ.
- Lesson scenes are animated HTML/CSS diagrams, not finished MP4 videos or full 3D simulations.
- The Coach is local/rule-based. GPT is not connected.
- The virtual lab uses simplified teaching models, not a physically validated engine.
- Browser speech synthesis varies by device and installed voices.
- No login, cloud sync, teacher dashboard or cross-device progress sync.

## Next build sequence

1. Map every chapter and practical from the current official Class 8 NCERT book and CBSE Class 9/10 curriculum, showing covered, partial and not-yet-built status.
2. Add missing lesson content, practical activities and teacher-reviewed worked examples for each chapter.
3. Upgrade selected lesson sequences with more granular diagrams, camera-like transitions and interactive pauses; retain the lightweight offline fallback.
4. Expand experiment interactions so every apparatus can be manipulated directly, with clearer observation tables and prediction-versus-result comparison.
5. Expand the offline Coach's verified knowledge base and add misconception-specific practice by chapter.
6. Add accessibility, teacher review tools and progress export.
7. Consider secure GPT integration only as an optional later enhancement. Keep provider keys on a protected server, never in frontend code.
