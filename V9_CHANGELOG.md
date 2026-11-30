# Aurora Lab V9 — Accounts, Lesson Player & Game-based Lab

## Added
- Student registration/sign-in and admin sign-in UI. With the included Node backend, users are authenticated with server-side sessions; student passwords are hashed with bcrypt. Admin account is provisioned from environment variables.
- Local demo mode remains available for classroom preview. Demo mode is not secure authentication and admin access is disabled without the backend.
- Scene-based lesson timeline with draggable seek slider, 10-second back/forward controls, play/pause and replay. Lessons are animated HTML/CSS/JS scenes with narration, not prerecorded video files.
- GPT Experiment Coach endpoint. Browser calls `/api/coach-chat`; the OpenAI API key remains in the server `.env` and is never sent to the browser.
- Game layer: experiment completion XP, mission prompts and progress badges.
- Admin overview and local progress export.

## Setup
1. Install Node.js 18 or later.
2. In this folder run `npm install`.
3. Copy `.env.example` to `.env`; set a long random `SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optionally `OPENAI_API_KEY` / `OPENAI_MODEL`.
4. Run `npm start` and open `http://localhost:3000`.
5. Register a student account. Admin signs in using the configured environment credentials.

If `OPENAI_API_KEY` is not configured, the app uses the built-in offline tutor fallback. Never commit `.env` or real credentials.

## Important limitations
- Student account records are stored in `data/users.json` for this prototype. For public deployment, use a managed database, HTTPS, CSRF protection, email verification, backups and stronger operational monitoring.
- The admin dashboard is a prototype content/status view, not a full content management system.
- Lesson scrubbing maps a 60-second virtual timeline across the animated scenes; it does not seek inside a video file.
- XP is a motivational layer, not an academic grade.
