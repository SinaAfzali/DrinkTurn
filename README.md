# DrinkTurn

DrinkTurn is a multi-tenant turn-taking and rotation management application. The current repository foundation uses Next.js App Router, React, strict TypeScript, and Tailwind CSS.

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
