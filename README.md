# DrinkTurn

DrinkTurn is a multi-tenant turn-taking and rotation management application. The current repository foundation uses Next.js App Router, React, strict TypeScript, Tailwind CSS, and Vitest.

## Requirements

- Node.js 24 (see `.nvmrc`)
- npm 11 or a compatible npm release

## Local development

```sh
npm ci
npm run dev
```

Open <http://localhost:3000>.

## Quality checks

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

`npm run build` also scans the generated browser assets for server-only secret variable names. Do not add secrets to `NEXT_PUBLIC_*` variables or commit real environment files.

## Environment configuration

Copy `.env.example` to `.env.local` when configuring integrations. The public Supabase URL and publishable/anon key are required together by the public configuration parser. Server configuration is isolated behind a `server-only` module; see `docs/architecture/deployment.md` for the environment inventory and never add service-role credentials to client code.

No production credentials are needed for the foundation tests or build.
