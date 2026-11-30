# Ocean Trims at https://ilhaansq.com/oceanstrims

Deploy this repository as a **separate Coolify application**, using the existing PostgreSQL resource. The portfolio remains its own application at the root domain.

1. Create database `oceantrims` in the PostgreSQL resource if it does not already exist. Use a dedicated database login with permission to create tables in this database.
2. Add an application from this repository, branch `main`, build pack **Dockerfile**, Dockerfile `/Dockerfile`, port **3000**.
3. Domain: `https://ilhaansq.com/oceanstrims`. In Advanced > Proxy > Path prefixes select **Keep paths as-is**. The Next.js application handles the prefix; stripping it breaks routing. Keep the portfolio domain `https://ilhaansq.com` on its existing application.
4. Build and runtime variable: `NEXT_PUBLIC_BASE_PATH=/oceanstrims` (also the Dockerfile default). Changing this requires rebuilding.
5. Runtime secrets: `DATABASE_URL` = the internal PostgreSQL URL with the database name changed from `/postgres` to `/oceantrims`; `APP_ORIGIN=https://ilhaansq.com`. The origin must contain no path or trailing slash. Never commit the database password. The app must share a Docker network with the database; in Coolify, connect to the predefined network when required.
6. Add persistent storage at `/app/apps/web/public/images` for uploaded product and brand images. Ensure the volume is writable by container user `node` (UID 1000), and retains the bundled image files. Back up this volume and PostgreSQL.
7. Deploy. Startup applies Prisma migrations before launching the API and website. Set any Coolify HTTP health check to `/oceanstrims/api/health`, port 3000; the Docker health check already uses this path and checks database connectivity.
8. To create the first administrator, temporarily add runtime secrets `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` (8–128 characters). Open the **Oceantrims application terminal**, not the PostgreSQL terminal, and run `npm run admin:create`. Remove `ADMIN_PASSWORD` afterward. This command refuses to overwrite an existing super admin. Sign in at `https://ilhaansq.com/oceanstrims/login`.
9. Optional: run `npm run db:seed` in the application terminal to import the supplied product catalogue. Review seed behavior before using it with an existing catalogue.

Verify the homepage, `/oceanstrims/products`, login, authenticated `/oceanstrims/admin`, a product update, an uploaded image after redeploy, and a contact inquiry in the admin inbox. A portfolio-only deployment cannot provide this application's backend or admin login.

Production password recovery does not expose reset tokens publicly. An administrator can manage staff accounts in the workspace; do not rely on email recovery until an actual mail delivery integration is configured.
