# Hibret Software Solutions

A monorepo with the public website and the internal staff portal. Each side has its own frontend and backend. The portal sends published content to the website backend, so the website shows what the team publishes. Both frontends use Tailwind CSS v4.

## Folder structure

```
hibret-software-solutions/
├── apps/
│   ├── website/
│   │   ├── frontend/                     # Public website (Next.js, port 3000)
│   │   │   ├── public/team/tibebu-tefer.jpg
│   │   │   └── src/
│   │   │       ├── app/
│   │   │       │   ├── globals.css       # Tailwind entry + @theme tokens + @apply component classes
│   │   │       │   ├── layout.tsx
│   │   │       │   └── page.tsx          # Server page: loads /api/content and renders HomePage
│   │   │       ├── components/
│   │   │       │   ├── layout/           # SiteHeader, Footer, Chrome (mobile bar, top button, meter)
│   │   │       │   └── ui/Icon.tsx       # One local icon registry
│   │   │       ├── content/
│   │   │       │   ├── site.ts           # Default text, cards, courses, forms
│   │   │       │   └── SiteContentContext.tsx  # Client provider for portal content
│   │   │       ├── features/             # One folder per page section
│   │   │       │   ├── academy/  builds/  contact/  gallery/  hero/
│   │   │       │   ├── home/HomePage.tsx # Composition root
│   │   │       │   ├── industries/  join/  planner/
│   │   │       │   └── process/  services/  stats/  team/  vision/  work/
│   │   │       ├── hooks/                # useMediaQuery, useReveal
│   │   │       └── lib/
│   │   │           ├── api.ts            # Typed POST helpers for forms
│   │   │           └── site-content.ts   # Server fetch of GET /api/content
│   │   └── backend/                      # Website API (NestJS, port 4000)
│   │       └── src/
│   │           ├── main.ts               # CORS, X-Internal-Key header
│   │           ├── app.module.ts
│   │           ├── health.controller.ts
│   │           ├── content/              # Published site content store and routes
│   │           ├── database/             # Shared Postgres pool (Supabase pooler)
│   │           └── submissions/          # Planner, messages, notifications
│   └── portal/
│       ├── frontend/                     # Staff portal (Next.js, port 3001)
│       │   └── src/
│       │       ├── app/                  # Layout, fonts, Tailwind entry (globals.css)
│       │       ├── components/           # PortalApp, Login, Drawer, Icon, views/*
│       │       ├── hooks/useConfirm.ts
│       │       └── lib/                  # api.ts, types.ts, portal.ts, ui.ts (Tailwind class helpers)
│       └── backend/                      # Portal API (NestJS, port 4100)
│           └── src/
│               ├── main.ts
│               ├── health.controller.ts
│               ├── database/             # Shared Postgres pool (Supabase pooler)
│               └── portal/               # Auth, roles, data store, website-sync service
├── supabase/schema.sql
├── .env.example
└── README.md
```

## Ports

| App | URL | Folder |
| --- | --- | --- |
| Website frontend | http://127.0.0.1:3000 | `apps/website/frontend` |
| Portal frontend | http://127.0.0.1:3001 | `apps/portal/frontend` |
| Website backend | http://127.0.0.1:4000/api | `apps/website/backend` |
| Portal backend | http://127.0.0.1:4100/api | `apps/portal/backend` |

## Data exchange between portal and website

The portal is the editor. The website is the public view.

1. The portal backend keeps the full portal state (texts, services, customers, team, images) and saves it to the shared Postgres table `portal_state` after each change.
2. After each website-related action (publish text, add or toggle an image, add or toggle a service, show or hide a customer, show or hide or add or remove a team member), the portal backend builds a published snapshot in `src/portal/website-sync.ts`.
3. `WebsiteSyncService` sends that snapshot to `POST http://127.0.0.1:4000/api/internal/content/sync` with the `X-Internal-Key` header. It is queued and has a 4 s timeout. A failed sync never breaks the portal action.
4. The website backend validates the snapshot and stores it in the shared Postgres table `site_content`.
5. The website page (`apps/website/frontend/src/app/page.tsx`) is dynamic. On each request it reads `GET /api/content` and passes the result to the page through `SiteContentProvider`.

What the website takes from the portal:

- **Texts:** hero headline, hero intro, announcement pill, contact phone.
- **Services:** title and description cards in the Services section.
- **Customers:** customer chips in the Industries section.
- **Team:** which team members show, and their titles. Only people in the site `TEAM` list are shown.
- **Images:** Live images with a source show in a photo gallery section. Draft images stay in the portal.

When the website backend is down or returns nothing, the website uses its default content from `site.ts`.

### Website backend routes

| Method | Route | Who calls it | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/content` | Website frontend (public) | Read the published content |
| `POST` | `/api/internal/content/sync` | Portal backend only | Replace the published content; needs `X-Internal-Key` |
| `GET` | `/api/health` | Anyone | Service status and storage mode |
| `POST` | `/api/planner` | Website forms | Save a project need |
| `POST` | `/api/messages` | Website forms | Save a contact, career, or learning form |
| `POST` | `/api/notifications` | Website forms | Save an email and selected courses |

Validation rejects unknown fields, invalid emails, oversized text, and missing required data with HTTP 400. A wrong or missing internal key returns HTTP 401.

### Portal backend routes

All portal routes use `/api/portal/...` and need `Authorization: Bearer <token>`. Each route checks the role before it changes data.

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/portal/auth/login`, `/api/portal/auth/logout` | Sign in and sign out |
| `GET` | `/api/portal/state` | User, permissions and data |
| `POST` | `/api/portal/site/...` | Publish text, add or toggle images, manage services |
| `POST` | `/api/portal/team`, `/api/portal/team/:id/...` | Add, remove or show team members |
| `POST` | `/api/portal/pipelines/:kind/:id/...` | Update status and owner, add notes, convert a won request |
| `POST` | `/api/portal/customers`, `/api/portal/customers/:id/...` | Add, remove or show customers |
| `POST` | `/api/portal/projects`, `/api/portal/projects/:id/move` | Add projects and move them on the board |
| `POST` | `/api/portal/invoices`, `/api/portal/invoices/:id/...` | Add invoices, mark paid, prepare reminders |
| `GET` | `/api/health` | Service status |

## Stack

- **Frontends:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4 (`tailwindcss`, `@tailwindcss/postcss`), lucide-react icons, `next/font` (Bricolage Grotesque and Figtree).
- **Backends:** NestJS 12, class-validator DTOs, Postgres (`pg`) through the shared Supabase pooler.
- **Workspace:** npm workspaces with the four apps above.

Styling notes:

- Portal frontend: Tailwind utility classes in JSX. Shared class strings live in `apps/portal/frontend/src/lib/ui.ts`. `globals.css` holds only the Tailwind import, `@theme` tokens and base rules.
- Website frontend: one Tailwind entry file, `apps/website/frontend/src/app/globals.css`. It has the Tailwind import, `@theme` tokens, and a `@layer components` block with `@apply` and plain CSS for complex parts (SVG, keyframes, marquee, pseudo selectors). There is no separate custom stylesheet.

## Quick start

```bash
npm install
npm run dev
```

`npm run dev` starts all four apps with `concurrently`: website (3000), portal (3001), website API (4000), portal API (4100).

## Staff portal

Demo sign-in (password `demo123` for both):

| Role | Name | Email |
| --- | --- | --- |
| Admin | Tibebu Tefer | `tibebu@hibretcore.demo` |
| Trainer | Mequannt Gashew | `mequannt@hibretcore.demo` |

Role areas:

- **Admin:** Dashboard, Projects, Payments, Customers, Organisation requests, Students and interns, Join applications, Website content, Team.
- **Sales Manager:** Dashboard, Organisation requests, Customers, Projects, Payments, Join applications.
- **Trainer:** Dashboard, Students and interns, Projects.
- **Content Editor:** Dashboard, Website content.

The portal data is saved in the shared Postgres table `portal_state`, and the published website content is saved in `site_content`. Data stays after a restart. Sign-in sessions stay in portal API memory, so sign in again after a restart. The portal session token is kept in browser local storage.

## Environment variables

Root `.env` (copy from `.env.example`):

```dotenv
API_PORT=4000
HOST=127.0.0.1
CORS_ORIGIN=http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001
PORTAL_API_PORT=4100
INTERNAL_API_KEY=hibret-internal-dev-key
WEBSITE_API_URL=http://127.0.0.1:4000
DATABASE_URL=postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres?pgbouncer=true
DIRECT_URL=postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres
```

`INTERNAL_API_KEY` must be the same for both backends. `WEBSITE_API_URL` is the website backend URL that the portal backend and the website frontend server use. `DATABASE_URL` is used by both backends. `DIRECT_URL` is the session-mode pooler URL, used only for schema setup or migrations by hand.

Frontend env files (copy the `.env.example` in each folder):

```dotenv
# apps/website/frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:4000

# apps/portal/frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:4100
```

`API_PORT` and `PORTAL_API_PORT` are used instead of `PORT` so a desktop-reserved `PORT` value does not collide with the APIs.

## Shared database (Supabase Postgres)

Both backends use the same Postgres database. One `DATABASE_URL` in the root `.env` is read by the portal API and the website API.

- `DATABASE_URL`: Supabase pooler, transaction mode, port 6543 (IPv4 only). Both backends use it for all queries.
- `DIRECT_URL`: Supabase pooler, session mode, port 5432. Use it only for schema setup or migrations by hand.
- URL-encode special characters in the password (for example `@` becomes `%40`).

Tables created on startup when they are missing: `portal_state`, `site_content`, `project_plans`, `messages`, `course_notifications`. You can also run `supabase/schema.sql` by hand, but it is not required.

`GET /api/health` reports `"storage":"postgres"` when the database is connected. If `DATABASE_URL` is empty, or the database cannot be reached, both APIs start in memory mode and reset on restart.

## Scripts

```bash
npm run dev            # all four apps
npm run dev:web        # website frontend only (3000)
npm run dev:portal     # portal frontend only (3001)
npm run dev:api        # website backend only (4000)
npm run dev:portal-api # portal backend only (4100)
npm run typecheck      # all four workspaces
npm run build          # production build for all four workspaces
npm run start          # run all four production builds
```

## Run in VS Code

1. Open the project folder in VS Code.
2. **Terminal -> Run Task -> Hibret: Install packages** (first time only).
3. **Terminal -> Run Task -> Hibret: Run full project (website + portal + APIs)**, or press `Ctrl+Shift+B`.
4. Open http://127.0.0.1:3000 for the website and http://127.0.0.1:3001 for the staff portal.
5. Press `Ctrl+C` in the task terminal to stop all apps.

## Notes for production

- Set `HOST=0.0.0.0` on the backend host if the platform requires it.
- Set `CORS_ORIGIN` to the deployed website and portal origins.
- Set `NEXT_PUBLIC_API_URL` at build time for each frontend.
- Set the same strong `INTERNAL_API_KEY` on both backends. Set `WEBSITE_API_URL` to the website backend URL in the portal backend.
- The website page is dynamic because it reads portal content. Keep the website backend reachable from the website frontend server.
- Set the same `DATABASE_URL` for both backends and keep the database password in a secret, not in the repository.
