# Secure Coach backend — future GPT connection

The current Coach is local/offline. No GPT request is made and no provider key is stored in this project.

`ai/coach.js` defines `window.AuroraCoachProvider`. It defaults to `mode: "local"`. If a future deployment chooses `mode: "gpt"`, the browser sends only the question, chosen/correct answer, concept context and grade to a same-origin endpoint (default `/api/coach`).

## Required server-side safeguards

1. Keep the provider API key in a server environment variable or secret manager. Never place it in `app.js`, `coach.js`, HTML, a `.env` file served publicly, or browser storage.
2. Authenticate users or apply an appropriate anonymous-use policy; rate-limit requests and cap request/response sizes.
3. Validate all fields and treat student input as untrusted. Do not send personal information or school records to the model.
4. Use a strict system prompt for age-appropriate school science explanations, require a structured JSON response (`wrongReason`, `concept`, `analogy`, `check`), and validate that response on the server.
5. Use HTTPS, log only minimal operational data, and provide a local fallback when the backend is unavailable.
6. Add content-safety checks and teacher/parent review before enabling a public student-facing GPT feature.

## Expected endpoint contract

`POST /api/coach` with JSON fields:

- `question`
- `selectedAnswer`
- `correctAnswer`
- `concept`
- `wrongReason`
- `analogy`
- `check`
- `grade`

Expected JSON response:

```json
{
  "wrongReason": "A short explanation of the misconception.",
  "concept": "A simple, accurate explanation of the science.",
  "analogy": "An age-appropriate everyday analogy.",
  "check": "One short question to check understanding."
}
```

The endpoint is not included or enabled in this offline package. The browser adapter falls back to the bundled local explanation if the future endpoint is unavailable.
