# Ocean Trims

Next.js App Router + Tailwind CSS 4 frontend, NestJS API, Prisma ORM 7, and PostgreSQL.

The public homepage retains the centered branding and the two-panel About Us/product gateway. The supplied logo symbol and wordmark are separate images, aligned in one centered row and sized for mobile and desktop.

## Staff workspace

Open http://localhost:3000/login to sign in. The dashboard is at `/admin`.

The requested local accounts are provisioned:

- `superadmin@oceantrims.com` — super admin
- `admin@oceantrims.com` — admin

Use the passwords supplied by the project owner. Passwords are not stored in source or documentation.

| Capability | Admin | Super admin |
| --- | --- | --- |
| View dashboard and collection activity | Yes | Yes |
| Create, edit, publish and delete products | Yes | Yes |
| Search products and filter by draft/published | Yes | Yes |
| Change own password | Yes | Yes |
| Add staff and assign roles | No | Yes |
| Deactivate/reactivate staff accounts | No | Yes |
| View staff access activity | No | Yes |

Products support an accessory kind, type, generated code, unique slug, description, category, material, and optional image URL. Drafts stay private. Publishing makes a product available in the public catalogue. The public API returns up to 100 published products, grouped by accessory kind; the admin library returns up to 1,000 records.

## Product codes and sample catalogue

Codes follow `PREFIX+TYPE+0001`, including the literal plus signs. For example, `BUTT+FOURHOLE+0001`, `BUTT+FOURHOLE+0002`, `BUTT+SHANK+0001`, and `ZIP+METAL+0001`. Each kind/type combination has its own sequence, starting at 0001. The serial expands beyond four digits when needed. A PostgreSQL atomic counter allocates codes inside the product creation transaction; failed creates do not consume a number. Deleted codes are never reused.

Kinds and prefixes: buttons `BUTT`, zippers `ZIP`, snaps `SNAP`, elastics `ELAS`, labels `LABL`, tapes `TAPE`, drawcords `CORD`, hooks `HOOK`, eyelets `EYLT`, rivets `RIVT`, buckles `BUCK`, and other accessories `OTHR`. Types accept 1–10 uppercase letters/numbers, with suggestions in the editor. Kind, type and code are fixed after creation so existing jar stickers keep their meaning. Other product details remain editable.

Twelve clearly marked dummy products are included: four buttons, three zippers, a press snap, woven elastic, cotton drawcord, woven label and metal rivet. The sample flag can be changed in the editor. Local SVG illustrations represent sample products rather than product photographs.

```powershell
node scripts/build-sample-art.mjs
npm run db:seed
```

The seed is repeatable: it skips existing sample slugs and preserves owner edits and other products. On fresh setups, run it after migrations.

## Jar and pot stickers

Open `/admin/stickers` or use a product row's printer icon. Both admin roles can select products, search by code, set 1–100 copies per product, and print up to 500 labels per job.

- Default: **40 × 20 mm** for small jars.
- Other sizes: **30 × 15 mm** for small pots and **50 × 25 mm** for larger jars.
- A4 mode: 10 mm page margins and 2 mm cutting gaps, with complete-label pagination.
- Roll mode: one sticker per page at the selected physical size.
- Brand and code are always printed; product name and material are optional.

The print stylesheet removes workspace navigation and controls, uses black text on white, and sets label dimensions in millimetres. Print at **100% / actual size**, disable browser headers/footers, and choose matching stock in the printer dialog. Browser “Save as PDF” is also available through that dialog. Physical printer calibration has not been tested.

The website retains its original canvas and sage backgrounds. Navigation, text, buttons and small accents use the logo's blue, teal, orange, red, green and purple palette.

The workspace uses real database counts and audit events. Access changes revoke the affected user's sessions immediately. Accounts are deactivated instead of deleted to preserve activity history. Super admins cannot deactivate or demote themselves; the API also protects the last active super admin.

## Requirements

- Node.js 22.12+ and npm
- PostgreSQL, or Docker Compose for the bundled database

## Fresh local setup

From the repository root in PowerShell:

```powershell
npm install
Copy-Item .env.example .env
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env.local
```

Do not overwrite an existing local environment file. Configure `DATABASE_URL` in `apps/api/.env`. For Docker, choose `POSTGRES_PASSWORD` in the root `.env` and use the same password in the API connection URL. URL-encode special characters. Skip Docker if using an existing PostgreSQL instance.

```powershell
docker compose up -d --wait
npm run db:generate
npm run db:migrate
```

On a fresh database only, set `ADMIN_EMAIL`, `ADMIN_NAME`, and `ADMIN_PASSWORD` in the API environment and create the first super admin:

```powershell
npm run admin:create
```

The bootstrap command refuses to run when an active super admin already exists. Remove `ADMIN_PASSWORD` from the environment after setup. Subsequent accounts are added through **People & access** in the workspace. There is no public registration endpoint and no built-in default password.

```powershell
npm run dev
```

This starts the Next.js frontend on port 3000 and the NestJS API on port 3001. Both reload when their source changes.

- Website: http://localhost:3000
- Products: http://localhost:3000/products
- Sign in: http://localhost:3000/login
- Workspace: http://localhost:3000/admin
- API process health: http://localhost:3001/api/health
- Public product data: http://localhost:3001/api/products

`APP_ORIGIN` defaults to `http://localhost:3000`. Development also accepts the equivalent `127.0.0.1` origin on the same port. If using another frontend port, update `APP_ORIGIN`. `API_URL` is a server-only Next.js environment variable.

## Authentication and API

Authentication runs in NestJS. Passwords use salted scrypt hashes. Login issues a random 256-bit session token; only its SHA-256 hash is stored in PostgreSQL. The browser receives an HttpOnly, SameSite=Lax cookie with an eight-hour expiry. Cookies are Secure when the API runs in production mode. Authentication responses are not cached.

Every protected API request verifies the current session, account status, and current role against the database. Mutations validate the request Origin, including login. DTO validation rejects unknown properties. Login/password-change endpoints are rate limited. Logout, password changes, and staff access changes revoke sessions. Product changes and access management are recorded in the database audit log.

Browser requests use the Next.js `/api/*` proxy. It forwards only the application's session cookie and the required headers. Credentials and session tokens are never stored in localStorage or returned as JSON. Server-rendered admin pages also check access before fetching protected content.

| Endpoint | Access |
| --- | --- |
| `POST /api/auth/login` | Public, rate limited, origin checked |
| `GET /api/auth/me` | Signed-in staff |
| `POST /api/auth/logout` | Signed-in staff |
| `POST /api/auth/password` | Signed-in staff; current password required |
| `GET /api/admin/overview` | Staff |
| `GET, POST /api/admin/products` | Staff |
| `PUT, DELETE /api/admin/products/:id` | Staff |
| `GET, POST /api/admin/users` | Super admin |
| `PUT /api/admin/users/:id` | Super admin |

## Verification

```powershell
npm run typecheck
npm run build
npm test
```

Integration tests use the configured PostgreSQL connection to create an isolated schema, apply the SQL migrations, and start a separate API process. They remove that schema after completion. The database role needs schema creation permission. Tests cover password hashing, cookies, session expiry, login errors, rate limits, Origin checks, validation, role enforcement, product publishing, account deactivation, and session revocation.

## Production configuration

Set `NODE_ENV=production` and `APP_ORIGIN` to the exact HTTPS website origin on the API. The API refuses production startup without an HTTPS origin. Configure the Next.js server's `API_URL` to reach the API. Keep database credentials in the deployment environment.

```powershell
npm run db:migrate
npm run build
npm run start -w @ocean-trims/api
# In a second terminal:
npm run start -w @ocean-trims/web
```

Processes bind to loopback for the local setup; configure the listen host when deploying in containers. The current rate limiter is in memory and sees the API peer (the Next.js proxy). A deployment with multiple API instances should use shared rate-limit storage and a configured trusted proxy chain. Product images are linked by URL; object storage, file uploads, and email delivery are not configured.

## Docker deployment

The root `Dockerfile` builds the complete workspace. One container runs the Next.js
website on `0.0.0.0:3000` and the NestJS API internally on `127.0.0.1:3001`.
Database migrations run before either server starts; a migration failure stops startup.
If either server exits, the container stops so the deployment platform can restart it.

For a deployment platform using the Dockerfile build pack, configure:

| Setting | Value |
| --- | --- |
| Repository | `https://github.com/ilhaansiddique-coder/oceantrims.git` |
| Base/build directory | `/` (repository root) |
| Dockerfile location | `/Dockerfile` |
| Application port | `3000` |
| Website domain | `https://oceantrims.com` |
| HTTP health check | `/api/health` on port `3000` |

Set these **runtime** environment variables in the deployment platform:

```dotenv
DATABASE_URL=postgresql://USER:URL_ENCODED_PASSWORD@DATABASE_HOST:5432/oceantrims?schema=public
APP_ORIGIN=https://oceantrims.com
```

Use the database hostname reachable from the application container. `localhost`
and `127.0.0.1` refer to the application container itself, not a separate PostgreSQL
service. The existing `compose.yaml` provides a local database only; provision a
PostgreSQL service on your deployment platform separately. No database credentials
are needed for the image build, and local environment files are excluded from it.
`NODE_ENV`, the internal `API_URL`, and the default website port are set by the image.

Commit and push the Dockerfile, `.dockerignore`, and production startup script to
the branch selected by your deployment platform, then redeploy. A server that
still reports a missing Dockerfile is using a different branch, commit, or build directory.

After the first successful deployment, create the first super admin from the
container terminal at `/app`: temporarily set `ADMIN_EMAIL`, `ADMIN_NAME`, and
`ADMIN_PASSWORD`, run `npm run admin:create`, and remove `ADMIN_PASSWORD` afterward.
Run `npm run db:seed` there only if you want the optional sample products.

Uploaded files are stored under `/app/apps/web/public/images/products` and
`/app/apps/web/public/images/site`. Configure persistent storage for these paths
to retain uploads across deployments. If your platform mounts empty storage over
an existing directory, copy the bundled product illustrations into it before use.
Ensure the mounted directories are writable by the container's `node` user (UID 1000).

For a local Docker smoke check with production environment variables in a file:

```powershell
docker build -t oceantrims .
docker run --rm --env-file .env.production -p 3000:3000 oceantrims
```

Keep `.env.production` out of Git. Configure an HTTPS reverse proxy in front of
port 3000; secure production session cookies require HTTPS in the browser.

## Structure

```text
apps/web/app/                    Public pages, login, protected admin routes, API proxy
apps/web/components/             Tailwind UI, shared branding, product and staff forms
apps/web/lib/                    Typed client/server API helpers
apps/web/postcss.config.mjs      Tailwind CSS 4 PostCSS integration
apps/api/src/auth/               Password hashing, sessions, Origin/role guards
apps/api/src/admin/              Product and staff management endpoints
apps/api/prisma/                 PostgreSQL models and versioned SQL migrations
apps/api/test/                   Isolated PostgreSQL integration tests
compose.yaml                    Local database with persistent storage
```
#   o c e a n t r i m s  
 
