# Chibueze Williams Obodo — Portfolio

A multi-page portfolio built with Next.js App Router, TypeScript, Tailwind CSS, and Framer Motion.

## Features

- Home, about, skills, project showcase, project case studies, and contact pages.
- Project-aware assistant with keyword retrieval over public JSON knowledge documents and server-side Groq streaming.
- Optional forwarding of visitor questions through Gmail SMTP.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `GROQ_API_KEY` in `.env.local` for assistant responses. `GROQ_MODEL` selects the model and defaults to `openai/gpt-oss-20b`. The key is only read by the server route. To enable question forwarding, configure `PORTFOLIO_OWNER_EMAIL`, `PORTFOLIO_FROM_EMAIL`, and `GMAIL_APP_PASSWORD`. Without email configuration, the application reports that forwarding is unavailable and does not claim delivery.

`NEXT_PUBLIC_SITE_URL` sets the public site URL used in forwarded inquiry notifications and site metadata.

## Knowledge and project evidence

Assistant knowledge documents live in `src/data/knowledge/`. Retrieval ranks documents by keyword overlap and optional selected project, then supplies the best matches to the model. Every document is treated as public portfolio content; do not put credentials, private notes, or visitor data there. The two recently added project entries are explicitly marked unverified where implementation details are absent from this repository.

The assistant uses Groq's OpenAI-compatible chat completions endpoint and normalizes streamed response chunks to the existing SSE client format. The configured model can be changed with `GROQ_MODEL`.

## Useful commands

```bash
npm run lint
npm run build
npm start
```
