# Local installation and container run

## Prerequisites

- Git
- Docker Desktop with the Linux container engine running
- For the npm development workflow: Node.js 24 LTS and npm

## Clone and configure

From PowerShell:

```powershell
git clone https://github.com/giabao182/StudyShelf-English.git
Set-Location StudyShelf-English
Copy-Item Back-end/.env.docker.example Back-end/.env
```

Create a unique JWT signing secret and place it in `Back-end/.env` as
`JWT_SECRET`. Do not commit `.env` or use the example placeholder in a
deployment:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The example database credentials are for a local demo only. Set credentials and
allowed browser origins appropriate to the target environment before exposing
the application publicly.

## Run the full stack with Docker Compose

The initial MySQL seed runs only when Docker creates a fresh project volume.
Compose keeps database data when containers are stopped:

```powershell
docker compose --profile app up -d --build --wait
docker compose ps
```

Open `http://localhost:3000`. The frontend container serves React routes with
an SPA fallback and proxies `/api` to the backend. The backend waits for MySQL,
runs ordered migrations once, and exposes `/health/live` and `/health/ready`.

The app profile requires `Back-end/.env`. Container-to-container MySQL uses
`mysql:3306`; the published host port is `3307`. Do not use `docker compose
down -v` unless you intentionally want to permanently delete the database
volume.

To stop containers without deleting data:

```powershell
docker compose --profile app down
```

## Run frontend/backend with npm and only MySQL in Docker

```powershell
docker compose up -d --wait mysql
npm --prefix Back-end ci
npm --prefix Back-end run migrate
```

In separate terminals from the repository root:

```powershell
npm --prefix Back-end start
```

```powershell
npm --prefix my-app ci
npm --prefix my-app start
```

Open `http://localhost:3000`. The local frontend API default is
`http://localhost:3001/api`. If changing it in `my-app/.env`, restart the
frontend process so Create React App reloads its build-time environment.

## Health and CI

- `GET /health/live` reports whether the backend process is serving requests.
- `GET /health/ready` returns ready only when MySQL is reachable and every
  checked-in migration is applied with the expected checksum.
- `.github/workflows/ci.yml` runs backend tests and frontend tests/build on
  pushes and pull requests.

The CI job does not deploy or require hosting credentials. A production URL,
provider, region, budget, managed database, and domain must be selected by the
project owner before deployment.

## Fresh database and existing data

`Back-end/BookHubVN.sql` is an initialization seed and includes destructive
database setup. It is not an update script. Use it only through the documented
fresh local Compose volume. For an existing database, back it up and apply the
ordered migrations with `npm --prefix Back-end run migrate`; the migration
runner does not drop or recreate the database.
