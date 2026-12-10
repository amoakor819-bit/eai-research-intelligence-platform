# EAI Research Intelligence Platform

A web platform for institutional research work at [Educate Africa Institute](https://educateafricainstitute.org) (EAI), a Ghana-based education NGO. It brings research source retrieval, evidence tracking, data analysis, policy monitoring and document drafting into one workspace, with role-based access enforced on the server.

I built it as a research-support tool for EAI's work. It is my own project, not an official EAI publication or a statement of EAI policy.

## What it does

- **Knowledge centre** for research sources, documents and institutional knowledge items, with a canonical source registry and retrieval.
- **Evidence matrix** and cross-source comparison, so a claim can be traced back to the sources behind it.
- **Data analysis workspace** for uploaded datasets, cross-tabulation and contingency views.
- **Policy monitoring workspace** and decision-support workspace for tracking issues, options and institutional considerations.
- **Research assistant and AI assist endpoints** that draft analysis from the records in the workspace, backed by Google Gemini.
- **Document generation and export** to PDF, plus institutional email dispatch over SMTP with an audit log.
- **Roles and permissions** (administrator, executive director, staff, researcher) checked against Firebase ID tokens on every protected API route.

The staff names, projects and records that ship in `src/data/mockData.ts` are labelled illustrative test fixtures. They are not real EAI records. Live data comes from Firebase Firestore.

## Stack

- React 19, TypeScript, Vite 6, Tailwind CSS 4
- Express API server (`server.ts`), run with `tsx` in development and bundled with esbuild for production
- Firebase Authentication and Cloud Firestore, with the Firebase Admin SDK on the server
- Google Gemini through `@google/genai`
- Nodemailer for outbound email
- Three.js for visualisation, jsPDF for exports

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env      # then fill in your own values
npm run dev               # serves the app and the API on http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

There is also a `Dockerfile` for a single-origin container build.

### Environment variables

All secrets are read from the environment. Nothing sensitive is committed to this repo.

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Server-side key for the research assistant. Without it the AI endpoints report as unconfigured. |
| `PORT` | Port for the Express server (default `3000`). |
| `APP_URL` | Public URL of the deployment, used in server-generated links. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | SMTP account for institutional email. Leave blank to keep email dispatch disabled. |
| `EXECUTIVE_SALT` | Server-side salt of at least 32 characters used to hash Executive Director activation codes. The activation feature refuses to run without it. |
| `VITE_FIREBASE_*` | Public Firebase web-app configuration. These values ship in the browser bundle by design and are not secrets; point them at your own Firebase project. |

Without Firebase configuration the app falls back to an institutional demo mode that keeps data locally in the browser, so you can look around without connecting a project.

## Security notes

- No API keys, tokens, passwords or private keys are stored in this repository, and `.env` files, key material and service-account JSON are ignored by git.
- Protected API routes verify a Firebase ID token and resolve the caller's role from Firestore before doing anything.
- The executive activation flow stores only an HMAC hash of each activation code, never the code itself.

## Status

Under active development. Built and maintained by [Richard Amoako](https://github.com/amoakor819-bit).
