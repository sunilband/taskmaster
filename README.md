# Task Master

A task and notes app built with Next.js (Cache Components / partial prerendering), React, shadcn/ui, Tailwind CSS and MongoDB.

## Run it locally

```bash
cp .env.example .env   # then fill in the values
npm install
npm run dev
```

Password reset emails are sent through Gmail, so `MAILER_PASS` must be a Gmail app password.

## Checks

```bash
npm test
npm run lint
npm run build
```

## How it fits together

- `/` is the static landing page. Logged-in visitors are sent to `/tasks` by `proxy.ts`.
- `/tasks` is a static shell; the user menu, toolbar and task list stream in through `<Suspense>`.
- Failed logins are limited per visitor and per account, and reset emails to two a day per account (`utils/backend/rateLimit.ts`).
- Search, filters, sorting and paging live in the URL (`utils/taskQuery.ts`) and run as MongoDB queries (`utils/backend/tasks.ts`).
- Changes go through server actions in `app/actions`.
- Descriptions are Quill HTML. They are sanitized on the server when shown (`utils/backend/richText.ts`).
