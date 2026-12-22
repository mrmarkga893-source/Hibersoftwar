# Hibret Software Solutions

<<<<<<< HEAD
A monorepo with the public website and the internal staff portal. Each side has its own frontend and backend. The portal sends published content to the website backend, so the website shows what the team publishes. Both frontends use Tailwind CSS v4.

## Folder structure
=======
A monorepo with the public website and the internal staff portal. Both Next.js apps use one NestJS API. Supabase is optional.

- `apps/web`: public website on port 3000.
- `apps/portal`: staff portal on port 3001.
- `apps/api`: NestJS API on port 4000.

The public website design follows the attached source HTML. Its content presents the products the team has built: digital menu and QR ordering, restaurant and hotel systems, full ERP and customization, cargo and logistics systems, e-commerce, websites, inventory management, schedule management and a chat app.

## Design analysis

The source is a long single page with a white, navy, and blue visual system.

- **Header:** fixed translucent white bar, logo, nine section links, active-link underline, `Start a project` button, and a menu below 1180px.
- **Hero:** blue dotted background, headline, two calls to action, three stats, and a canvas animation that turns a tangled "Problem" into an "Idea" and a working "Solution".
- **Why we exist:** two wide cards, three pillar cards with green, yellow, and red top borders, and four "manual to automated" rows with animated bars.
- **Planner:** free-text need, topic chips for digital menu and QR ordering, restaurant and hotel systems, ERP, cargo and logistics, e-commerce and websites, schedule and chat apps, matched services, similar work, email action, and a save to the NestJS API.
- **Featured builds:** four isometric SVG systems: Digital Menu & QR Ordering, Full ERP System, Cargo & Logistics System and Chat App. Each layer can be selected, and the description updates.
- **Products and systems:** search, category chips, technology chips, result count, reset, product cards, and a native details dialog. Eleven products: Digital Menu & QR Ordering, Restaurant Management System, Hotel Management System, Full ERP System & Customization, Inventory Management System, Cargo Management System, Logistics Management System, E-commerce Store, Business Website Development, Schedule Management System and Chat App.
- **Services:** eight cards, with one AI card and an `AI` badge.
- **Industries and reach:** two moving rows of organisation types, six "hope to serve" cards, and four animated stats.
- **Team and process:** two team cards (Tibebu Tefer and Mequannt Gashew) and five numbered process steps.
- **Academy:** four-step path, level filter, six courses, local course list, register handoff, and notice form.
- **Join:** three tabs with dynamic forms. Details save through the API, and the same message can open in the email app.
- **Contact and mobile actions:** call, email, copy email, social buttons, a mobile bottom bar, a back-to-top button, and a scroll progress meter.

The source CSS is kept in `apps/web/src/app/globals.css`. `apps/web/src/app/custom.css` adds only the Next.js font variables, a scroll limit for the mobile menu, and small status/helper styles. The team photo was extracted from the attachment into `apps/web/public/team/tibebu-tefer.jpg`.

## Stack

- **Web:** Next.js 16 App Router, React 19, TypeScript, lucide-react, `next/font` (Bricolage Grotesque and Figtree).
- **API:** NestJS 12, class-validator DTOs, Supabase JS client.
- **Database:** Supabase Postgres with row level security enabled and no public policies. The browser never receives the service role key.
- **Workspace:** npm workspaces with `apps/web` and `apps/api`.
>>>>>>> origin/main

```
hibret-software-solutions/
├── apps/
<<<<<<< HEAD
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
=======
│   ├── portal/                              # Staff portal (Next.js, port 3001)
│   │   └── src/
│   │       ├── app/                         # Layout, fonts, portal CSS, entry page
│   │       ├── components/
│   │       │   ├── PortalApp.tsx            # Session, shell, view switch, toast
│   │       │   ├── Login.tsx                # Sign in and demo roles
│   │       │   ├── Drawer.tsx               # Pipeline entry details and notes
│   │       │   ├── Icon.tsx                 # Local icon registry
│   │       │   └── views/                   # Dashboard, Website, Team, Pipeline,
│   │       │                                # Projects, Payments, Customers
│   │       ├── hooks/useConfirm.ts          # Two-step remove confirm
│   │       └── lib/                         # API client, types, helpers
│   ├── web/
│   │   ├── public/team/tibebu-tefer.jpg
│   │   └── src/
│   │       ├── app/                         # App Router entry, fonts, global CSS
│   │       │   ├── globals.css              # Original visual system
│   │       │   ├── custom.css               # Font variables and small helpers
│   │       │   ├── icon.svg
│   │       │   ├── layout.tsx
│   │       │   └── page.tsx
│   │       ├── components/
│   │       │   ├── layout/                  # Header, footer, scroll chrome
│   │       │   │   ├── Chrome.tsx
│   │       │   │   ├── Footer.tsx
│   │       │   │   └── SiteHeader.tsx
│   │       │   └── ui/
│   │       │       └── Icon.tsx             # One local icon registry
│   │       ├── content/
│   │       │   └── site.ts                  # All text, cards, courses, forms
│   │       ├── features/                    # One folder per page feature
│   │       │   ├── academy/Academy.tsx
│   │       │   ├── builds/
│   │       │   │   ├── Builds.tsx
│   │       │   │   └── isometric.ts         # Pure SVG geometry
│   │       │   ├── contact/Contact.tsx
│   │       │   ├── hero/
│   │       │   │   ├── Hero.tsx
│   │       │   │   └── HeroCanvas.tsx       # Particle animation
│   │       │   ├── home/HomePage.tsx        # Composition root
│   │       │   ├── industries/
│   │       │   │   ├── Hope.tsx
│   │       │   │   └── Partners.tsx
│   │       │   ├── join/
│   │       │   │   ├── Join.tsx
│   │       │   │   └── join-utils.ts        # Pure form helpers
│   │       │   ├── planner/
│   │       │   │   ├── Planner.tsx
│   │       │   │   └── planner-engine.ts    # Pure match and email logic
│   │       │   ├── process/Process.tsx
│   │       │   ├── services/Services.tsx
│   │       │   ├── stats/Stats.tsx
│   │       │   ├── team/Team.tsx
│   │       │   ├── vision/Vision.tsx
│   │       │   └── work/WorkFinder.tsx
│   │       ├── hooks/
│   │       │   ├── useMediaQuery.ts
│   │       │   └── useReveal.ts
│   │       └── lib/api.ts                    # Typed POST helpers
│   └── api/
│       └── src/
│           ├── main.ts
│           ├── app.module.ts
│           ├── health.controller.ts
│           ├── portal/                       # Staff portal API (auth, roles, data)
│           │   ├── portal.controller.ts
│           │   ├── portal.service.ts         # In-memory demo store and role checks
│           │   ├── portal.seed.ts            # Demo data
│           │   ├── portal.dto.ts             # Validation contracts
│           │   ├── portal.types.ts
│           │   └── portal.module.ts
│           ├── supabase/                     # Server-only Supabase client
│           └── submissions/
│               ├── dto/                      # Validation contracts
│               ├── *.controller.ts
│               ├── submissions.service.ts
│               └── submissions.module.ts
>>>>>>> origin/main
├── supabase/schema.sql
├── .env.example
└── README.md
```

<<<<<<< HEAD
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

=======
>>>>>>> origin/main
## Quick start

```bash
npm install
npm run dev
```

<<<<<<< HEAD
`npm run dev` starts all four apps with `concurrently`: website (3000), portal (3001), website API (4000), portal API (4100).

## Staff portal

=======
- Website: http://127.0.0.1:3000
- Staff portal: http://127.0.0.1:3001
- API: http://127.0.0.1:4000/api
- Health: http://127.0.0.1:4000/api/health

## Staff portal

The portal is the internal tool for the Hibret team. It is a Next.js app in `apps/portal`. The NestJS API in `apps/api/src/portal` stores the data and checks each role on every change.

>>>>>>> origin/main
Demo sign-in (password `demo123` for both):

| Role | Name | Email |
| --- | --- | --- |
| Admin | Tibebu Tefer | `tibebu@hibretcore.demo` |
| Trainer | Mequannt Gashew | `mequannt@hibretcore.demo` |

<<<<<<< HEAD
Role areas:
=======
The login page also has role buttons that fill these details.

What each role can open:
>>>>>>> origin/main

- **Admin:** Dashboard, Projects, Payments, Customers, Organisation requests, Students and interns, Join applications, Website content, Team.
- **Sales Manager:** Dashboard, Organisation requests, Customers, Projects, Payments, Join applications.
- **Trainer:** Dashboard, Students and interns, Projects.
- **Content Editor:** Dashboard, Website content.

<<<<<<< HEAD
The portal data is saved in the shared Postgres table `portal_state`, and the published website content is saved in `site_content`. Data stays after a restart. Sign-in sessions stay in portal API memory, so sign in again after a restart. The portal session token is kept in browser local storage.

## Environment variables

Root `.env` (copy from `.env.example`):
=======
Portal areas:

- **Dashboard:** items that need attention (overdue invoices, late projects, unassigned requests), key numbers, pipeline bars and recent activity.
- **Website content:** edit and publish text blocks, upload images (2 MB limit) and set them Live or Draft, manage services, choose which customers and team members show on the website.
- **Team:** add members with a role, remove members (two-step confirm), see what each role can open. You cannot remove yourself.
- **Students and interns / Join applications / Organisation requests:** search, filter by status, open a row to change status, assign a team member and add follow-up notes. A Won request can create a customer and a project.
- **Projects:** add projects and move them through Planning, Building, Testing and Delivered on a board.
- **Payments:** totals for collected, waiting and overdue, add invoices, mark paid, and prepare a reminder for overdue invoices.
- **Customers:** add customers, see their projects and money totals, show or hide them on the website.

The portal data lives in API memory. It starts from the demo data on each API restart. The portal session token is kept in the browser local storage, so a page refresh keeps you signed in.

## Run in VS Code

1. Open VS Code.
2. Select **File -> Open Folder**.
3. Choose the project folder that contains this `README.md`.
4. Select **Terminal -> Run Task** and pick **Hibret: Install packages** (only the first time).
5. Select **Terminal -> Run Task** and pick **Hibret: Run full project (web + portal + API)**. It is also the default build task, so `Ctrl+Shift+B` starts it.
6. Open http://127.0.0.1:3000 for the website and http://127.0.0.1:3001 for the staff portal. The API runs on http://127.0.0.1:4000.
7. Press `Ctrl+C` in the task terminal to stop both servers.

You can also open a terminal in VS Code with `Ctrl+`` ` and run `npm run dev`.

From a Windows terminal, open the folder directly with:

```powershell
code "C:\Users\tibeb\.config\freebuff-desktop\local-projects\a5461ddd-01c4-44be-b7df-4b973f14ba6f"
```

The API works before Supabase is configured. In that mode writes stay in process memory and `/api/health` reports `"storage":"memory"`. Restarting the API clears those records.

## Connect Supabase

1. Create a Supabase project.
2. Open the SQL editor and run `supabase/schema.sql`.
3. Copy `.env.example` to `.env` in the project root.
4. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from **Project Settings -> API**.
5. Copy `apps/web/.env.example` to `apps/web/.env.local`, and `apps/portal/.env.example` to `apps/portal/.env.local`. Set `NEXT_PUBLIC_API_URL` when the API is not on `http://localhost:4000`.
6. Restart `npm run dev`.
7. Open `/api/health`. `"storage":"supabase"` means the API is connected.

The schema creates `project_plans`, `messages`, and `course_notifications`. RLS is enabled and public access is revoked, so only the server-side service role key can write.

## Environment variables

Root `.env` for the API:
>>>>>>> origin/main

```dotenv
API_PORT=4000
HOST=127.0.0.1
CORS_ORIGIN=http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001
<<<<<<< HEAD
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
=======
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

`apps/web/.env.local` and `apps/portal/.env.local` for the two Next.js apps:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:4000
```

`API_PORT` is used instead of `PORT` so a desktop-reserved `PORT` value does not collide with the API.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service status and active storage mode |
| `POST` | `/api/planner` | Save a project need, suggested services, and similar work |
| `POST` | `/api/messages` | Save a contact, career, or learning form |
| `POST` | `/api/notifications` | Save an email and selected courses |
| `POST` | `/api/portal/auth/login` | Sign in to the portal and get a session token |
| `POST` | `/api/portal/auth/logout` | End the portal session |
| `GET` | `/api/portal/state` | Portal user, permissions and data |
| `POST` | `/api/portal/site/...` | Publish text, add or toggle images, manage services, show or hide customers and team |
| `POST` | `/api/portal/team`, `/api/portal/team/:id/...` | Add, remove or show team members |
| `POST` | `/api/portal/pipelines/:kind/:id/...` | Update status and owner, add notes, convert a won request |
| `POST` | `/api/portal/customers`, `/api/portal/customers/:id/...` | Add, remove or show customers |
| `POST` | `/api/portal/projects`, `/api/portal/projects/:id/move` | Add projects and move them on the board |
| `POST` | `/api/portal/invoices`, `/api/portal/invoices/:id/...` | Add invoices, mark paid, prepare reminders |

Portal routes need the `Authorization: Bearer <token>` header. Each route checks the role before it changes data.

Example request:

```bash
curl -X POST http://127.0.0.1:4000/api/messages \
  -H "Content-Type: application/json" \
  -d '{"kind":"contact","name":"Test User","email":"test@example.com","message":"Hello"}'
```

Validation rejects unknown fields, invalid emails, oversized text, and missing required messages with HTTP 400.
>>>>>>> origin/main

## Scripts

```bash
<<<<<<< HEAD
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
=======
npm run dev          # website, portal and API together
npm run dev:web      # website only (port 3000)
npm run dev:portal   # portal only (port 3001)
npm run dev:api      # NestJS watch mode (port 4000)
npm run typecheck    # all three workspaces
npm run build        # production build for API, website and portal
npm run start        # run all three production builds
```

## Notes for production

- Set `HOST=0.0.0.0` on the API host if the platform requires it.
- Set `CORS_ORIGIN` to the deployed web origin.
- Set `NEXT_PUBLIC_API_URL` to the deployed API URL at build time.
- Keep `SUPABASE_SERVICE_ROLE_KEY` on the API server only.
- The Next.js page is statically rendered. Content lives in `apps/web/src/content/site.ts`; dynamic form submissions go to Postgres through NestJS.
- VS Code tasks live in `.vscode/tasks.json`.
# Hibret-Software-Solutions
>>>>>>> origin/main
