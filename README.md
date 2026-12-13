# Bio-Jaratman

Bio-Jaratman is a biology learning platform for Kyrgyz- and Russian-speaking students. Its mission is to make biology accessible in the languages students use to learn and to give them ways to practice what they study, from core school topics to olympiad preparation.

[Visit the hosted Bio-Jaratman site](https://bio-jaratman.vercel.app)

## Features

- Browse structured courses and individual lessons.
- Practice with lesson quizzes, course exams, a biology glossary, and olympiad exercises.
- Play interactive activities, including a DNA game and quiz battles.
- Use a student account to save notes, track progress, and view achievements.
- Configure a supported AI provider to enable the study tutor.

The web app uses Next.js App Router, React, TypeScript, and Tailwind CSS. Clerk handles sign-in, next-intl handles localization, and Prisma connects to PostgreSQL.

## Development content

This checkout includes a sample lesson, a glossary entry, and the existing quiz battle questions. The course and olympiad interfaces accept additional datasets with redistribution permission. Account features use your own Clerk and PostgreSQL instances.

## Run locally

You need Git, Node.js 20.9 or later, npm, a development PostgreSQL database, and a Clerk development application. Use test credentials and a database dedicated to development.

1. Clone the repository and install the locked dependencies. This step also generates Prisma Client.

   ```sh
   git clone https://github.com/aman2013876213-source/bio-jaratman.git
   cd bio-jaratman
   npm ci
   ```

2. Copy `.env.example` to `.env` and fill in your PostgreSQL URLs and Clerk development keys. If you connect directly to PostgreSQL, both database variables can use the same connection string. With a connection pooler, use the unpooled address for `DIRECT_URL`.

   ```sh
   cp .env.example .env
   ```

   In PowerShell, use `Copy-Item .env.example .env`.

3. Create the schema in your development database and start the web app.

   ```sh
   npx prisma db push
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000). Kyrgyz is the default locale. Use the language switcher to try Russian.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection used by the application. |
| `DIRECT_URL` | Direct PostgreSQL connection used for schema changes. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Public key from your Clerk development application. |
| `CLERK_SECRET_KEY` | Server-side secret from the same Clerk application. |
| `ADMIN_EMAIL` | Optional administrator email for the development Clerk application. |
| `GEMINI_API_KEY`, `GROQ_API_KEY`, `NVIDIA_API_KEY`, `OPENROUTER_API_KEY` | Optional server-side credentials for the AI tutor. Use credentials from your own provider accounts. |

Learn how to create a development instance in the [Clerk Next.js quickstart](https://clerk.com/docs/nextjs/getting-started/quickstart).

## Project layout

| Path | Contents |
| --- | --- |
| `src/app/` | Localized routes and Next.js layouts |
| `src/components/` | Shared UI |
| `src/actions/` | Server actions for learning and account features |
| `src/i18n/` and `messages/` | Locale routing and Kyrgyz and Russian translations |
| `src/data/` | Learning datasets |
| `prisma/schema.prisma` | PostgreSQL schema |
| `public/` | Static assets |

## Development

```sh
npx tsc --noEmit
npm run lint
npm run build
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the contribution process and guidelines for educational materials.

## License

Bio-Jaratman is released under the [MIT License](LICENSE).
