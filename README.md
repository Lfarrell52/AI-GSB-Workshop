# Prep. — AI Interview Simulator

A Next.js + Anthropic API app for practicing behavioral (STAR), open-ended case, and situational judgment interview questions with structured AI feedback.

## Setup

1. `npm install`
2. Create `.env.local` with:
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```
3. Edit `CLAUDE.md` in the project root with your background (industry, experience, target role, etc.). The server reads it at request time.
4. `npm run dev` — open http://localhost:3000

> Note: if your shell already exports `ANTHROPIC_API_KEY` (even as an empty string), it will override `.env.local`. Run `unset ANTHROPIC_API_KEY` or start the server with `env -u ANTHROPIC_API_KEY npm run dev`.

## Deploy to Vercel

1. Push to GitHub.
2. Import in Vercel.
3. Set the `ANTHROPIC_API_KEY` environment variable in Project Settings → Environment Variables.
4. Deploy.

The API key is only ever read server-side (never prefixed with `NEXT_PUBLIC_`).

## Architecture

- `app/api/generate` — POST → returns `{ question, rubric, choices? }`
- `app/api/feedback` — POST → returns `{ overallScore, strengths, improvements, starScores?, modelAnswer }`
- `app/api/jd-fetch` — POST `{ url }` → `{ text }` (HTML→text fallback; paste text directly if it fails)
- `lib/prompts.ts` — system + user prompt templates with strict JSON output contract
- `lib/llm.ts` — calls Claude, extracts JSON, validates with Zod, one retry on malformed output
- `lib/personalization.ts` — reads `CLAUDE.md` + optional browser-local override
- Prompt caching enabled on the system prompt (profile + rubric)

## Customization

- Swap the model in `lib/anthropic.ts` (`MODEL` const)
- Edit tone / rubric in `lib/prompts.ts`
- Edit the personalization template in `app/profile/page.tsx` and `CLAUDE.md`
