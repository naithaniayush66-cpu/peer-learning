# Deployment guide

## What Netlify hosts

Netlify hosts the React/Vite frontend from `client/dist`. It does not run the Spring Boot API or PostgreSQL database. Deploy the API as a separate HTTPS service and provision PostgreSQL before enabling sign-in or other data-backed features.

## Netlify site settings

The repository includes `netlify.toml` with these settings:

- Base directory: repository root
- Build command: `npm run build --workspace client`
- Publish directory: `client/dist`
- Node.js: 22.13.0
- SPA fallback: all client routes serve `index.html`

Set the Netlify environment variable `VITE_API_BASE_URL` to the API base URL including `/api/v1`, for example `https://api.example.com/api/v1`. Vite embeds this value into the public frontend bundle, so it must contain no secrets. If omitted, the client uses `/api/v1` on the Netlify site, which only works when an API proxy has been configured there.

## API service requirements

Configure the Spring Boot service with:

- `DATABASE_URL`, `DATABASE_USERNAME`, and `DATABASE_PASSWORD` for a managed PostgreSQL database with TLS and backups.
- `JWT_SECRET` as a randomly generated value of at least 32 bytes.
- `CLIENT_ORIGIN` as the exact deployed frontend origin, such as `https://your-site.netlify.app`.
- `COOKIE_SECURE=true` for HTTPS.
- `COOKIE_SAME_SITE=None` when the API and frontend are on different sites. Browsers may block third-party cookies; a custom domain with frontend and API on the same site (for example, `app.example.com` and `api.example.com`) is more reliable and can use `Lax`.
- Optionally `TEACHER_ADMIN_KEY` for the manual teacher review endpoints. Keep it only on the server.

The API allows credentialed CORS for the single `CLIENT_ORIGIN`. Never set server secrets as `VITE_*` variables or commit them to Git.

## Deploy workflow

1. Provision the API service and PostgreSQL; apply Flyway migrations by starting the Spring application against the empty database.
2. Set the API environment variables above and verify `https://<api-host>/api/v1/health`.
3. Connect the GitHub repository to Netlify, or deploy the repository directly with the Netlify CLI.
4. Set `VITE_API_BASE_URL` in Netlify to the API's `/api/v1` URL and trigger a new build.
5. Verify the landing page, a deep route such as `/login`, and browser Network/Console behavior. Then test registration, login, profile update, and logout against the deployed API.
6. Configure a custom domain and same-site API hostname if third-party cookie behavior prevents authentication.

## Current constraints and troubleshooting

- A frontend-only Netlify publish is a static demo; API-backed sign-in and features need the separate backend and database.
- `401` responses can mean the session cookie was not sent or was blocked. Confirm HTTPS, `COOKIE_SECURE=true`, `COOKIE_SAME_SITE`, credentialed CORS, and the exact frontend origin.
- CORS errors usually mean `CLIENT_ORIGIN` does not exactly match the browser origin (including scheme and hostname).
- A blank deep link indicates the SPA fallback was not applied; confirm `netlify.toml` is at the repository root and publish directory is `client/dist`.
- Never use local/demo credentials in production. The legacy SQLite database is ignored by Git and is not migrated automatically.

## Repository

The source repository is https://github.com/naithaniayush66-cpu/peer-learning. Connect this repository to Netlify and select the main branch to enable automatic frontend deployments after pushes.

## GitHub Pages frontend preview

The .github/workflows/pages.yml workflow builds and publishes the client to GitHub Pages on each push to main. It uses the /peer-learning/ asset base and hash-based routing. This is a frontend preview only; backend and database features need a separately hosted Spring API and PostgreSQL database. Configure VITE_API_BASE_URL in the workflow environment after an API host is available.
