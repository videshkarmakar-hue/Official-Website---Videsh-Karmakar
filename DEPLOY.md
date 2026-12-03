# Deploying the owner tools (Manage apps + Upcoming APK)

The portfolio is a React SPA plus a small Express server (`server.ts`). The owner tools need
that server, because they write `portfolio-state.json` and store `.apk` files on disk.
A static host (the current Vercel deployment) can only serve the read-only portfolio.

## What the server expects

| Variable   | Purpose                                   | Hosted value              |
| ---------- | ----------------------------------------- | ------------------------- |
| `PORT`     | HTTP port (hosts inject this)             | provided by the host      |
| `HOST`     | bind address                              | `0.0.0.0`                 |
| `DATA_DIR` | state file + uploaded APKs, **persistent** | the disk mount, e.g. `/var/data` |
| `NODE_ENV` | `production` serves the built `dist/`     | `production`              |
| `SITE_URL` | origin used in `/apps/<slug>` preview tags | this service's public URL |

Build and run:

```bash
npm ci && npm run build:all   # vite build + esbuild server.ts -> dist-server/server.js
npm start                     # node dist-server/server.js
```

Health check: `GET /api/health`.

## Option A — Render (blueprint, disk configured for you)

Prerequisite: this code must be on GitHub (`main`), because Render deploys from Git.

1. Commit and push the current work:
   ```bash
   git add -A && git commit -m "Owner tools, APK uploader, Node deployment config"
   git push origin main
   ```
2. Sign up at <https://dashboard.render.com/register> (GitHub sign-in).
3. **New +** → **Blueprint** → connect the
   `Official-Website---Videsh-Karmakar` repository → **Apply**.
4. Render reads `render.yaml`: Node service, `npm ci && npm run build:all`, `npm start`,
   1 GB disk mounted at `/var/data`, `DATA_DIR=/var/data`, health check `/api/health`.
5. Wait for the first build, then open `https://<service>.onrender.com`.
6. Visit `https://<service>.onrender.com/?owner=1` → **Manage apps** → create the owner passcode.

Cost: the disk requires the Starter instance type (about $7/month + $0.25/GB disk). The free
instance type cannot have a disk, and without one every redeploy wipes state and APKs.

## Option B — Railway (no GitHub push needed)

Railway can upload the local folder with its CLI, so uncommitted work deploys too.
`.railwayignore` keeps `node_modules`, `dist`, `data/` (owner state + APKs) and logs out of the
upload; `.nvmrc` pins Node 22 for the build.

1. Sign up at <https://railway.com> (GitHub or email), then add a payment method (Hobby plan).
2. In the project, run:
   ```bash
   npx @railway/cli login     # opens the browser once for a token
   npx @railway/cli init      # create a new project
   npx @railway/cli up        # uploads and builds this folder
   ```
3. In the Railway canvas: **+ New** → **Volume** → attach it to the service → mount path `/data`.
4. Service → **Variables**:
   - `DATA_DIR=/data`
   - `HOST=0.0.0.0`
   - `NODE_ENV=production`
   - `SITE_URL=https://<your-service>.up.railway.app` (after generating the domain,
     so shared app links preview against this host)
5. **Settings** → **Networking** → **Generate domain**, then open it with `?owner=1`.

`railway.json` already sets the build/start commands and the `/api/health` health check. The
build runs `npm ci --include=dev` because `NODE_ENV=production` would otherwise skip Vite and
esbuild from `devDependencies`.

## Option C — any Docker host (Fly.io, VPS, Coolify…)

```bash
docker build -t vk-portfolio .
docker run -p 3000:3000 -v vk-data:/data vk-portfolio
```

The image builds the SPA and the server bundle, prunes dev dependencies, and stores state in
`/data`. Keep `DATA_DIR=/data` and mount a volume there.

## Domain notes

- `videshkarmakarlive.vercel.app` belongs to Vercel; it cannot point at a Node host.
- A Node deployment gets its own hostname (`*.onrender.com`, `*.up.railway.app`, …).
- To keep a single public address, add a custom domain you own to the Node service and point
  its DNS at the host; keep the Vercel deployment or delete it, but the two copies do not
  share data.

## Security notes

- The owner passcode is stored as scrypt hash + salt in `portfolio-state.json`; never commit
  the `data/` directory.
- Login attempts are limited to 8 failures per IP per 15 minutes.
- Owner tools are hidden in the UI (`?owner=1` or `Ctrl + Shift + M`) but the API is the real
  gate: every write requires a bearer session token.
- APK uploads are limited to 200 MB and `.apk` files.
