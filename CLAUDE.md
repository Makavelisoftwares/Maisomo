# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

MAiSOMO is an AI-assisted learning management system: instructors create courses made of chapters, students enrol and ask an AI about the material. It uses Next.js 15 (App Router), React 19, plain JavaScript/JSX, Prisma with MySQL, NextAuth and Meta's Astryx design system (no Tailwind). `README.md` is unmodified `create-next-app` boilerplate.

## Commands

```bash
npm install          # postinstall runs `prisma generate && prisma db push`
docker compose up -d --build   # app + MySQL; needs NEXTAUTH_SECRET in .env (see .env.example)
npm run dev          # http://localhost:3000
npm run build
npm run lint         # next lint
npm run astryx -- component Button   # props and usage for any Astryx component
npx prisma generate  # regenerate the client after editing the schema
npx prisma db push   # apply the schema to the database
npm run db:seed      # add missing course categories (prisma/seed.js); Docker Compose runs it on startup
```

There is no test framework or test script.

`npm install` **changes the schema of whatever database `DATABASE_URL` points to**, so check that value first. The project has no migrations folder and syncs the schema with `db push`. The Prisma CLI reads `.env`, not `.env.local`.

Environment variables: `DATABASE_URL`, `CLIENT_ID` and `CLIENT_SECRET` (Google OAuth), `NEXTAUTH_SECRET`, `AI_API_KEY` (Google Generative AI), plus `UPLOADTHING_SECRET` and `UPLOADTHING_APP_ID`, which the UploadThing library reads itself.

## Architecture

### Dependencies

Node 20.9 or newer. `package.json` `overrides` force patched `postcss`, `sharp` and `uuid`, and let `@uploadthing/react` 5 install alongside React 19. Keep `useSemanticHTML={false}` on Quill components: Quill 2.0.3 has an unpatched XSS in its semantic HTML export. In Next 15, `params` is a Promise and must be awaited. `@hookform/resolvers` is held at `~5.2.2`: 5.9 adds an `ajv` peer that makes `npm ci` (used by the Dockerfile) reject the lockfile.

### Routing

Folders in parentheses are route groups and do not appear in URLs: `app/api/(course)/course/enrol/route.js` serves `/api/course/enrol`. Components private to a section live in its `_components` folder; shared ones are in `components/`. Imports use the `@/` alias for the repo root.

### Data flow

- **Reads:** async server components query Prisma directly, using the client exported as `Prisma` (capital P) from `lib/db.js`.
- **Writes:** client components call API routes with `axios`, show a toast (`useToast` from `@astryxdesign/core/Toast`), then call `router.refresh()` to re-render the server data. There are no server actions.

Some route verbs don't match what they do:

| Request | Effect |
|---|---|
| `PUT /api/course` | toggles `published` |
| `PUT /api/course/[courseId]` | **deletes** the course |
| `POST /api/course/enrol` | toggles enrolment (enrols or withdraws) |

In `dashboard/(courses)/enrolled/[id]/chapter/[name]`, `[name]` is the chapter **id**.

### UI

Build screens from Astryx components, imported one per path (`@astryxdesign/core/Button`). Astryx is in beta and changes between releases, so check props with `npm run astryx -- component <Name>` and don't guess them. Don't run `astryx init` without asking: it writes into agent instruction files.

- Layout comes from component props (`VStack`, `HStack`, `Grid`, `Card`), not utility classes. `app/globals.css` only styles the body and third-party widgets (Quill, video), using Astryx CSS variables so dark mode works.
- The stylesheet import order in `app/layout.jsx` matters.
- Theme, router links and toasts are wired in `providers/AppProviders.jsx`. Colour mode is stored in `localStorage` (`hooks/use-theme-mode.js`), and an inline script applies it before first paint.
- Server components can render Astryx components but cannot pass functions or icon components to client ones; pass elements (`icon={<Plus size={16} />}`).
- The dashboard shell and role-based navigation are in `app/(dashboard)/_components/DashboardShell.jsx`. `app/(dashboard)/layout.jsx` redirects signed-out visitors.

### Auth and roles

NextAuth (`utils/AuthOptions.js`) offers Google and email/password with JWT sessions and the Prisma adapter. Server code calls `ServerSession()` from `utils/ServerSession.js`. The session carries no user id or role, so code looks the user up by `email` each time.

New users have role `NONE` and `/dashboard` redirects them to `/role` to choose one. The role decides the sidebar links (`DashboardShell.jsx`) and which dashboard renders.

There is **no middleware**, and protection is not centralised. Many API routes (chapter create/delete, course publish/delete, enrol, AI) check neither session nor ownership, and some trust a `userId` sent by the client. Don't treat an existing route as a secure template; new routes need their own checks.

Many route `catch` blocks only log and return no response, so a server error reaches the client as a generic 500.

### Course authoring and uploads

The chapter dialog (`components/Modals/UnitModal.jsx`) is mounted globally through `providers/Modal.js` and opened with the `useModal` zustand store (`hooks/use-store.js`). It takes the course id from the URL (`pathname.split("/")[3]`), so it only works under `/dashboard/new/[id]`. Videos go to UploadThing (`app/api/uploadthing/core.js`) and the returned URL is saved on the chapter.

### AI

`utils/AI.js` exports a Gemini model (`gemini-pro`). `/api/ai` generates a chapter's key concepts and `/api/question` answers a student's question; both build the prompt from the course and chapter titles only, not the chapter content.

`next.txt` is a stray copy of an old schema; `prisma/schema.prisma` is the source of truth.
