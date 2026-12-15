# ITQAN website and dashboard (Next.js)

The public website and the admin dashboard (`/admin`) of ITQAN Technology Solution (ITS). Content managed in the dashboard (brand identity, products, modules, blog, partners, media) is read from the Express API in `../api`; the rest of the content (services, help center, FAQs, About, contact details) lives in `lib/`.

## Run locally

```bash
cp .env.example .env.local   # API_URL=http://localhost:4000
npm install
npm run dev                  # http://localhost:3000 (start the API first: npm run dev:api from the repository root)
```

## Scripts

| Command | |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build (needs the API running, so published content can be pre-rendered) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

## Where things are

| Path | |
|---|---|
| `app/(site)/` | Public pages |
| `app/admin/` | Dashboard (sign-in at `/admin/login`) |
| `components/` | UI components (`admin/` for the dashboard) |
| `lib/company.ts`, `lib/brand.ts` | Company profile, contact details, name and main button |
| `lib/services.ts`, `lib/help.ts`, `lib/faqs.ts`, `lib/about.ts` | Code-managed page content |
| `app/theme/brand.css`, `app/globals.css` | Design tokens (brand colours are set in Admin → Brand identity) |

Deployment settings and steps: `../docs/DEPLOYMENT.md`.
