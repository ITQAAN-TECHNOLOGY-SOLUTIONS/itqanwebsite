# ITQAAN API

Express 5 REST API for the ITQAAN website and admin dashboard, with Prisma 7
and PostgreSQL on Neon. Architecture: see `docs/PHASE_0_PROJECT_DISCOVERY.md`.

## Run locally

```bash
# from the repository root
npm install
cp api/.env.example api/.env     # then fill in DATABASE_URL (optional at first)
npm run dev:api                  # http://localhost:4000/api/health
```

Without `DATABASE_URL` the API still runs; `/api/health` reports
`"database": "not_configured"`.

## Scripts (run from the repository root)

| Command | What it does |
|---|---|
| `npm run dev:api` | Builds `@itqaan/shared`, generates the Prisma client, starts the API with reload |
| `npm test` | Shared + API test suites (Vitest + Supertest) |
| `npm run typecheck` | Strict TypeScript check |
| `npm run build` | Compiles shared and API to `dist/` |
| `npm run start -w @itqaan/api` | Runs the compiled API |

## Environment

| Variable | Default | Notes |
|---|---|---|
| `NODE_ENV` | `development` | `production` requires `DATABASE_URL`, https origins and Supabase storage |
| `PORT` / `HOST` | `4000` / `0.0.0.0` | |
| `DATABASE_POOL_MAX` | driver default (10) | Set `1` for the local `prisma dev` server |
| `DATABASE_URL` | none | Neon connection string (`postgresql://…?sslmode=require`) |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated website and admin origins |
| `LOG_LEVEL` | `info` | `debug` locally |
| `TRUST_PROXY` | `0` | Number of proxies in front of the API |
| `JSON_BODY_LIMIT` | `100kb` | |
| `STORAGE_DRIVER` | `local` | `local` (development) or `supabase` |
| `LOCAL_STORAGE_DIR` | `storage` | Local driver folder (git-ignored) |
| `SUPABASE_URL` / `SUPABASE_SECRET_KEY` | none | Required for `supabase`; the key is server-side only |
| `SUPABASE_STORAGE_BUCKET` | `itqaan-media` | Public bucket for images |
| `MEDIA_PUBLIC_BASE_URL` | bucket or API address | Optional custom domain/CDN in front of the files |

Invalid configuration stops the server at startup with a list of problems
(variable names only, never values).

## Staff sign-in (Phase 3)

| Endpoint | Auth | Purpose |
|---|---|---|
| `POST /api/auth/login` | – | `{ email, password }` → session (user + access and refresh tokens) |
| `POST /api/auth/refresh` | – | `{ refreshToken }` → new session (the old refresh token stops working) |
| `POST /api/auth/logout` | – | `{ refreshToken }` → 204, ends that session |
| `POST /api/auth/logout-all` | Bearer | Ends every session of the user, immediately |
| `GET /api/auth/me` | Bearer | Current user |
| `PATCH /api/auth/me` | Bearer | `{ themePreference: "LIGHT" \| "DARK" \| "SYSTEM" }` |

- **Passwords:** bcrypt (cost 12), at least 12 characters.
  - Wrong passwords and unknown emails get the same answer and take the same time.
  - 5 wrong passwords lock the account for 15 minutes.
  - Sign-in is also rate-limited per IP and email.
- **Access tokens:** JWT (HS256), 15 minutes. Every request re-checks the user, so disabling an account, changing a role or "sign out everywhere" applies at once.
- **Refresh tokens:**
  - Random 256-bit tokens, stored only as SHA-256 hashes.
  - They rotate on every use.
  - Replaying an old one (after a 20-second grace for parallel requests) revokes the whole session.
- **Roles:** `requireAuth` then `requireRole("ADMIN")`. Roles come from the database, not the token.

**Create the first administrator** (there is no public sign-up):

```bash
npm run user:create -w @itqaan/api -- --email you@itqanict.com --name "Your Name"            # ADMIN
npm run user:create -w @itqaan/api -- --email editor@itqanict.com --name "Editor" --role EDITOR
npm run user:create -w @itqaan/api -- --email you@itqanict.com --reset-password             # also signs them out everywhere
```

The password is prompted (hidden), or taken from `ITQAAN_USER_PASSWORD`. It is never accepted as an argument.

**Database migrations:**
- `npm run db:migrate -w @itqaan/api` creates and applies a migration in development.
- `npm run db:deploy -w @itqaan/api` applies pending migrations (production and CI).

**Tests:**
- The integration tests use `TEST_DATABASE_URL` only, and wipe it.
- They refuse to run if it equals `DATABASE_URL`, or if it contains any account outside `@itqaan.test`.
- With a local `prisma dev` server, use a **separate instance** for tests: that server ignores the database name in the URL.

## Media library (Phase 4)

Endpoints (signed-in ADMIN or EDITOR; logos ADMIN only):

| Method | Path | |
|---|---|---|
| `POST` | `/api/admin/media` | multipart: `file`, optional `altText`, `purpose` (`CONTENT`/`LOGO`) |
| `GET` | `/api/admin/media` | `page`, `pageSize` (≤100), `search`, `purpose` |
| `GET` | `/api/admin/media/:id` | item and where it is used |
| `PATCH` | `/api/admin/media/:id` | `{ altText }` |
| `DELETE` | `/api/admin/media/:id` | 409 while in use |

**Every upload is checked and re-encoded:**
- The real file type is read from its content (the name and browser type are ignored).
- Content images: JPEG, PNG, WebP or AVIF up to 10 MB. Logos: PNG or WebP up to 1 MB.
- SVG, GIF and anything else are refused.
- Metadata (GPS location, camera details) is stripped; photos are rotated upright.
- Images are scaled to at most 2560 px on the longest side; AVIF is stored as WebP.
- A tiny blur preview is saved for loading placeholders.
- Files get random names under `media/YYYY/MM/` and are never overwritten, so they are cached for a year.

**Supabase Storage setup (production):**
1. In the Supabase dashboard → **Storage**, create a bucket named `itqaan-media` (or set `SUPABASE_STORAGE_BUCKET`) and mark it **Public**, so the website can show images without signing in. Optionally restrict it there to `image/jpeg, image/png, image/webp` and 10 MB.
2. Add no upload policies for visitors: only the API writes, using the server-side **secret key** (Project Settings → API Keys: an `sb_secret_…` key, or the legacy `service_role` key). Never put this key in the website or anywhere a browser can read it.
3. On the API set `STORAGE_DRIVER=supabase`, `SUPABASE_URL` (e.g. `https://abcdefgh.supabase.co`) and `SUPABASE_SECRET_KEY`.
4. On the website set `MEDIA_PUBLIC_BASE_URL` to the bucket's public address, `https://abcdefgh.supabase.co/storage/v1/object/public/itqaan-media`, so Next.js may optimise those images.

The database stays on Neon; Supabase is used for file storage only.

## Brand identity (Phase 5)

| Method | Path | Who | |
|---|---|---|---|
| `GET` | `/api/brand` | public | Colours, readable text colours and logos for the website |
| `GET` | `/api/admin/brand` | ADMIN | Same, for the settings page |
| `PUT` | `/api/admin/brand` | ADMIN | `{ colors: { primary, secondary, accent }, logoId, logoDarkId }` |

- One `brand_settings` row (id 1, enforced by the database). Until it exists, the approved defaults apply (`BRAND_COLOR_DEFAULTS`).
- Colours must be `#RRGGBB` (checked by the API and by a database constraint). Text on each colour is computed: white or ink, whichever reads better.
- Logos are media-library images uploaded as logos (PNG or WebP, kept to 1200 px). A logo in use can't be deleted from the media library.
- Without a database, `GET /api/brand` still answers with the defaults.
- The website caches these settings and refreshes them the moment an administrator saves, with no redeploy.

## Products (Phase 6)

| Method | Path | Who | |
|---|---|---|---|
| `GET` | `/api/products` | public | Published products, in display order |
| `GET` | `/api/products/:slug` | public | One published product |
| `GET` `POST` | `/api/admin/products` | ADMIN, EDITOR | List (`search`, `status`, `categoryId`) / create |
| `GET` `PUT` | `/api/admin/products/:id` | ADMIN, EDITOR | Read / update (including status) |
| `DELETE` | `/api/admin/products/:id` | ADMIN | Delete |
| `GET` `POST` | `/api/admin/product-categories` | ADMIN, EDITOR | List (with product counts) / create |
| `PUT` | `/api/admin/product-categories/:id` | ADMIN, EDITOR | Update |
| `DELETE` | `/api/admin/product-categories/:id` | ADMIN | Delete (409 while products use it) |

- **Workflow:** `DRAFT` → `PUBLISHED` → `ARCHIVED`. Only published products reach the website. The first publication date is kept when a product is edited or re-published. Publishing requires at least one feature and one benefit.
- **Content:** the page sections (sectors, app screen labels, benefits, features, steps, FAQs) are JSON checked by `productInputSchema` in `@itqaan/shared`. Icons are names from `PRODUCT_ICON_NAMES`.
- **Accent colour (D6):** a brand token (`primary`, `secondary`, `accent`), which follows Brand identity and dark mode, or a custom `#RRGGBB`.
- **Images:** a main image and up to 12 screenshots from the media library (content images). An image in use can't be deleted there.
- **Web addresses (slugs)** are unique; a duplicate gets a 409 `slug_taken`.
- **Sample products:** `npm run products:import-samples -w @itqaan/api` imports the three sample products (marked "Sample") into an empty catalogue, so the site shows what it showed before Phase 6. It does nothing if products already exist. Replace them with the real products before launch.

## Product modules (Phase 7)

A module (sub-product, decision D4) is part of a product, such as "Fees & payments" in the School Management System. Published modules are listed on their product's page and each has its own page at `/products/<product>/<module>`.

| Method | Path | Who | |
|---|---|---|---|
| `GET` `POST` | `/api/admin/sub-products` | ADMIN, EDITOR | List (`productId`, `status`, `search`) / create |
| `GET` `PUT` | `/api/admin/sub-products/:id` | ADMIN, EDITOR | Read / update (including status) |
| `DELETE` | `/api/admin/sub-products/:id` | ADMIN | Delete |

- Published modules are included with each published product in `GET /api/products` and `GET /api/products/:slug` (`modules`, in display order). A module only appears on the website while its product is published.
- Same `DRAFT` → `PUBLISHED` → `ARCHIVED` workflow as products; publishing needs at least one feature.
- A module's web address is unique within its product (two products can each have a `fees` module).
- Deleting a product deletes its modules. Images a module uses can't be deleted from the media library.

## Blog (Phase 8)

| Method | Path | Who | |
|---|---|---|---|
| `GET` | `/api/blog/posts` | public | Live posts, newest first, without bodies; plus `nextScheduledAt` |
| `GET` | `/api/blog/posts/:slug` | public | One live post with its body and the images it uses |
| `GET` `POST` | `/api/admin/blog-posts` | ADMIN, EDITOR | List (`search`, `status` incl. `SCHEDULED`, `categoryId`) / create |
| `GET` `PUT` | `/api/admin/blog-posts/:id` | ADMIN, EDITOR | Read / update (including status and date) |
| `DELETE` | `/api/admin/blog-posts/:id` | ADMIN | Delete |
| `GET` `POST` | `/api/admin/blog-categories` | ADMIN, EDITOR | List (with post counts) / create |
| `PUT` | `/api/admin/blog-categories/:id` | ADMIN, EDITOR | Update |
| `DELETE` | `/api/admin/blog-categories/:id` | ADMIN | Delete (409 while posts use it) |

- **Live** means `PUBLISHED` with `publishedAt` reached. A published post with a future date is **scheduled**: the website shows it from that moment (its cache refreshes when the next scheduled post is due).
- **Article body:** a list of blocks (paragraph, heading, subheading, bulleted or numbered list, quote, image), checked by `articleBlockSchema` in `@itqaan/shared`. No HTML is stored, so posts always match the design and can't carry scripts.
- Publishing needs a cover image and an article. Reading time is computed at about 220 words a minute.
- Only one post is **featured** (shown large at the top of `/blog`); featuring another one replaces it. The database enforces this too.
- Category colours are a brand token or `#RRGGBB` (decision D6). Images used as covers or inside articles can't be deleted from the media library.
- **Sample posts:** `npm run blog:import-samples -w @itqaan/api` imports the three starter posts from the company profile (with their categories and cover photos from `api/samples/blog-covers/`) into an empty blog. It does nothing if posts already exist. Replace them with real articles before launch.

## Conventions

- **Errors:** every error response is `{ "error": { "code", "message", "details?" } }`
  (type `ApiErrorBody` in `@itqaan/shared`). Throw `HttpError` from routes;
  unexpected errors become a generic 500 and are logged with the request id.
- **Validation:** `validate({ body, query, params })` with Zod schemas, ideally
  shared with the dashboard through `@itqaan/shared`.
- **Origins:** browser requests from origins not in `CORS_ORIGINS` get 403;
  requests without an `Origin` (server-to-server) are allowed.
- **Logs:** JSON lines in production, pretty locally; auth headers, cookies,
  passwords and tokens are redacted. Each response carries `X-Request-Id`.
- **Database:** models are added per phase in `prisma/schema.prisma`; the
  client is generated into `src/generated/prisma` (git-ignored).
