# EAI Deployment Preparation Copy — Change & Verification Report

Date prepared: 2026-10-27

## Scope

Prepared from the user-supplied `eai-research-intelligence-platform.zip` as a separate copy. The original ZIP, Google AI Studio project, and live Firebase project were not modified.

## Changes made

1. Updated `package.json` production start command to `node dist/server.cjs`.
2. Added `build:production` and `preflight:production` scripts.
3. Added `scripts/preflight-production.mjs`. It blocks a production build if required Firebase Web App configuration is missing or placeholder-valued, and it requires `VITE_FIREBASE_PROJECT_ID=eai-ai`.
4. Updated `server.ts` to listen on the hosting provider's `PORT` variable, defaulting to port 3000.
5. Hardened the main EAI store so a production build with unavailable Firebase does not switch to simulated institutional data or permit demo role/custom-user switching.
6. Hardened research-assistant production paths so conversation/message persistence does not silently fall back to localStorage, and a failed AI endpoint does not generate a local heuristic answer in production. Also corrected calls that treated the `isFirebaseInitialized` function itself as a boolean instead of invoking it.
7. Updated production-facing authentication/configuration error messages to avoid describing a production failure as demo mode.
8. Added a container `Dockerfile` with health check and non-root runtime, plus `.dockerignore`.
9. Updated `.env.example` to distinguish public Firebase Web App configuration from private server-side secrets.
10. Strengthened `.gitignore` patterns for private keys and service-account files.
11. Excluded six live-audit scripts that contained embedded test-account credentials or created Firebase test accounts. The originals remain in the user's original archive / AI Studio project. One test file's hardcoded test UIDs were redacted.

## Checks performed

- `package.json` and `package-lock.json` parsed as valid JSON.
- `node --check scripts/preflight-production.mjs`: passed.
- Production preflight with no Firebase configuration: correctly failed and listed missing variables.
- Production preflight with placeholder test values for the existing `eai-ai` project: passed its validation logic. These were dummy values used only for the local preflight test, not real Firebase credentials.
- Text scan of the prepared copy found no embedded test-account email/password pairs from the removed scripts. The SMTP sanitizer test contains a deliberately fake synthetic password string used to test redaction.
- No Firebase, Auth, Firestore, security-rule, or cloud operations were performed.

## Not verified

- Full TypeScript check and production build could not be completed in this environment because `npm ci` timed out before installing dependencies.
- The real Firebase Web App API key and actual Web App ID were not present in the supplied ZIP. The production build intentionally cannot be completed until the authorized owner obtains the real values from Firebase Console and supplies them to the hosting build environment.
- No hosting provider was selected or deployed.
- No live sign-in, Firestore workflow, AI API, domain, backup, or production smoke test was performed.
- The Dockerfile is a prepared deployment path, not proof of a no-cost host. Hosting provider pricing, sleep/cold-start behavior, secret support, and terms must be checked before choosing one.

## Required next steps

1. Retrieve the actual Firebase Web App configuration for project `eai-ai` from Firebase Console → Project settings → General → Your apps.
2. Select a hosting provider only after reviewing its current free-tier terms and capabilities.
3. Set the required `VITE_FIREBASE_*` values in the build environment; set `GEMINI_API_KEY` only as a server-side runtime secret if AI endpoints are required.
4. Run `npm ci`, `npm run lint`, and `npm run build:production` in a network-enabled development environment.
5. Deploy only after the build and review pass, then run an authorized live acceptance test checklist.
