# LexiSmithAI

![Next.js](https://img.shields.io/badge/Next.js_16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-gpt--4o--mini-412991?logo=openai&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

A full-stack AI content generator. Write a prompt, choose a format (blog post, social media post, email or ad copy), and LexiSmithAI drafts it with OpenAI. Every generation is saved to PostgreSQL.

## Interface

![LexiSmithAI content generator](screenshots/content-generator.png)

The interface is a single chat-style card. Your prompt and the AI's reply appear as message bubbles above the input. Pick the content type from the dropdown and click **Generate**.

## Features

- **Four content types:** blog post, social media post, email, ad copy
- **OpenAI generation** with `gpt-4o-mini`
- **Offline fallback:** if the OpenAI call fails (no key, no quota, network error), the backend returns a structured draft (introduction, main discussion, conclusion) so the app keeps working
- **Persistent history:** every prompt and result is stored in PostgreSQL through Prisma
- **Chat-style UI** built with Next.js App Router and Tailwind CSS v4

## Architecture

```
┌──────────────────────┐   POST /api/generate-content   ┌────────────────────────┐
│  Next.js frontend    │ ─────────────────────────────▶ │  Express backend       │
│  localhost:3000      │ ◀───────────────────────────── │  localhost:5001        │
└──────────────────────┘        { content: {...} }      └──────────┬─────────────┘
                                                                   │
                                                 ┌─────────────────┴───────────────┐
                                                 ▼                                 ▼
                                       ┌──────────────────┐             ┌────────────────────┐
                                       │ OpenAI API       │             │ PostgreSQL (Prisma)│
                                       │ gpt-4o-mini      │             │ User,              │
                                       │ (local fallback) │             │ ContentGeneration  │
                                       └──────────────────┘             └────────────────────┘
```

## Project Structure

```
lexismith-ai/
├── lexismithai-backend/
│   ├── prisma/
│   │   ├── schema.prisma          # User and ContentGeneration models
│   │   └── migrations/
│   ├── src/
│   │   ├── server.ts              # Express app entry point (port 5001)
│   │   ├── routes/content.ts      # POST /api/generate-content, OpenAI call and fallback
│   │   ├── prisma/client.ts       # Shared Prisma client
│   │   └── ...
│   ├── .env.example
│   └── package.json
└── lexismithai-frontend/
    ├── app/                       # Next.js App Router (layout, page, globals.css)
    ├── components/
    │   ├── ContentGenerator.tsx   # Prompt form and message list
    │   ├── ChatBubble.tsx
    │   └── Navbar.tsx
    └── package.json
```

## Getting Started

### Prerequisites

- Node.js 20 or later
- PostgreSQL 14 or later
- An [OpenAI API key](https://platform.openai.com/api-keys). This is optional, because without one the app uses the fallback draft

### 1. Clone

```bash
git clone https://github.com/pramanik-souvik/lexismith-ai.git
cd lexismith-ai
```

### 2. Backend

```bash
cd lexismithai-backend
npm install
cp .env.example .env          # then fill in DATABASE_URL and OPENAI_API_KEY
npx prisma migrate deploy     # create the tables
npx prisma generate
```

The frontend currently sends requests as user `1`, so create that user once:

```bash
psql "$DATABASE_URL" -c "INSERT INTO \"User\" (email, name, subscription) VALUES ('demo@example.com', 'Demo', 'free');"
```

Start the API:

```bash
npm run dev                   # http://localhost:5001
```

### 3. Frontend

In a second terminal:

```bash
cd lexismithai-frontend
npm install
npm run dev                   # http://localhost:3000
```

Open http://localhost:3000, type a prompt, choose a content type and click **Generate**.

## Environment Variables

The backend reads these from `lexismithai-backend/.env`:

| Variable         | Description                                  | Example                                                  |
|------------------|----------------------------------------------|----------------------------------------------------------|
| `DATABASE_URL`   | PostgreSQL connection string                 | `postgresql://user:password@localhost:5432/lexismithai`  |
| `OPENAI_API_KEY` | OpenAI key. Leave it empty to use the fallback | `sk-...`                                               |
| `PORT`           | API port                                     | `5001`                                                   |

> The frontend calls `http://localhost:5001`. If you change `PORT`, update the URL in `lexismithai-frontend/components/ContentGenerator.tsx` to match.

## API

### `POST /api/generate-content`

Request:

```json
{
  "userId": 1,
  "prompt": "Benefits of remote work for small teams",
  "contentType": "blog-post"
}
```

`contentType` is one of `blog-post`, `social-post`, `email` or `ad-copy`.

Response:

```json
{
  "content": {
    "id": 12,
    "userId": 1,
    "prompt": "Benefits of remote work for small teams",
    "contentType": "blog-post",
    "content": "…generated text…",
    "createdAt": "2025-10-23T00:31:08.000Z"
  }
}
```

The API returns `400` if any field is missing and `500` on a server or database error.

## Roadmap

- [ ] User accounts and authentication, replacing the fixed `userId`
- [ ] A history and dashboard page for past generations
- [ ] Tone selection (formal, casual, persuasive)
- [ ] An API base URL setting for the frontend

## Author

- **Name:** Souvik Pramanik
- **GitHub:** [pramanik-souvik](https://github.com/pramanik-souvik)

## License

MIT
