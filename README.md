# Event Management & Registration Platform — Frontend (EMRP)

Single-page app for **organizers** (events, landing builder, forms, tickets, participants) and **attendees** (public registration, confirmation, QR tickets). Optional **platform admin** panel.

Built with **Vite + React (JSX)**, **Tailwind CSS v4**, **React Query**, **React Router**, **axios**, **react-hook-form + zod**, and **Sonner**.

Backend API: [`Event_Management_and_Registration_Platform`](../Event_Management_and_Registration_Platform).

---

## Quick start

```bash
cd Event_Management_and_Registration_Platform_frontend
cp .env.example .env
npm install
npm run dev
```

| Service | URL |
|---------|-----|
| Frontend (dev) | http://localhost:3000 |
| Backend API | http://localhost:3005/api/v1 |

The dev server is fixed to **port 3000** (`vite.config.js`). The backend must set `FRONTEND_URL=http://localhost:3000` for CORS and ticket/e-mail links.

### Environment

[`.env.example`](.env.example):

```env
VITE_API_BASE_URL=http://localhost:3005/api/v1
VITE_GOOGLE_CLIENT_ID=          # same Web client ID as backend GOOGLE_CLIENT_ID
```

---

## NPM scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite dev server (port 3000) |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | Oxlint |

---

## What's implemented

### Organizer (role 1)

- Auth: sign up with e-mail OTP, login, Google, forgot/reset password, complete organization
- Dashboard summary and events list (filters, pagination)
- Event wizard: details → landing → form → tickets → participants → overview
- Landing builder (sections, theme, templates, preview, publish checklist)
- Form builder (field types, validation rules; ▲▼ reorder)
- Tickets & registration window
- Participants: search/filters in URL, drawer, cancel, CSV export
- Event overview: publish/unpublish, close regs, stats chart (lazy-loaded Recharts)
- Profile & change password

### Public

- `/event/:slug` — published event landing + live registration
- `/event/:slug/confirmation/:code` — success state, **Cloudinary ticket image** + QR preview, PDF/PNG download
- Organizer preview: `/events/:eventId/preview` (draft read-only; live when published)

### Admin (bonus)

- `/admin/login` → `/admin`: stats, organizations (activate/deactivate), events (take down)

---

## Routes (summary)

| Path | Audience |
|------|----------|
| `/login`, `/signup`, `/verify-email`, `/forgot-password`, `/reset-password` | Guest |
| `/complete-organization` | Org (missing profile) |
| `/dashboard`, `/events/*`, `/profile` | Organization |
| `/event/:slug`, `/event/:slug/confirmation/:code` | Public |
| `/admin/login`, `/admin` | Platform admin |

SPA hosting: [`vercel.json`](vercel.json), [`public/_redirects`](public/_redirects) for client-side routing.

---

## Project structure

```
src/
├── main.jsx
├── app/                    # router, AuthProvider, guards
├── lib/                    # api (axios + refresh), errors, format, download
├── constants/api.js        # enums (status, roles, field types)
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── events/
│   ├── landing-builder/    # builder + LandingPageRenderer
│   ├── form-builder/
│   ├── tickets/
│   ├── participants/
│   ├── public-event/       # PublicEventPage, confirmation, dynamic form
│   ├── profile/
│   └── admin/
└── components/             # UI, layouts, ImageUploader, Pagination, …
```

**Convention:** each feature has `api.js` → `hooks.js` → pages/components. Use `@/` path alias (`vite.config.js` + `jsconfig.json`).

---

## API integration

- Base URL: `VITE_API_BASE_URL`
- Success body: `response.data.data`
- Pagination: `response.data.meta.pagination`
- Access token refresh on `401` + `code: TOKEN_EXPIRED` (see `src/lib/api.js`)
- Blob downloads: CSV export, ticket PDF/PNG (`src/lib/download.js`)
- Public registration `422`: field errors object keyed by `field_key`

Full error shapes and endpoint tables: **[docs/IMPLEMENTATION_GUIDE.md](docs/IMPLEMENTATION_GUIDE.md)**.

---

## Tickets & QR (confirmation page)

1. On registration, the **backend** uploads ticket **PNG/PDF** to Cloudinary and returns `ticket_png_url` / `ticket_pdf_url`.
2. The confirmation page shows the **hosted ticket image** (includes QR).
3. Scanning the QR opens the Cloudinary PNG on mobile.
4. **Download** buttons fetch via the API as blobs (avoids CORP/CORS issues with the API origin).

Requires backend **`CLOUDINARY_URL`** and DB columns (`npm run db:ticket-urls` on backend).

---

## Production checklist

1. Build: `npm run build`
2. Deploy `dist/` to static hosting (Vercel, Netlify, etc.).
3. Set `VITE_API_BASE_URL` to production API.
4. Set backend `FRONTEND_URL` to production SPA URL.
5. Configure Google OAuth authorized origins if using Google login.

---

## Optional / not in scope

| Item | Status |
|------|--------|
| `@dnd-kit` drag reorder (sections/fields) | ▲▼ buttons only |
| Public form `file` field type | Not wired (bonus) |
| Automated tests | None |
| TypeScript | Not used (JSX + JSDoc) |

---

## Documentation

| Document | Content |
|----------|---------|
| [README.md](README.md) (this file) | Setup, scripts, features, deployment |
| [Backend README](../Event_Management_and_Registration_Platform/README.md) | API setup, env, tickets, scripts |

---

## License

Private / assignment project — see repository owner.