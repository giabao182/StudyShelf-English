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
an SPA fallback and proxies `/api` to the backend. Compose runs MySQL, ordered
migrations, the additive learning catalog seed, then the backend and frontend.
The backend exposes `/health/live` and `/health/ready`.

The base SQL contains 34 legacy books. The separate catalog seed adds up to 32
reviewed English editions with learning metadata and two path templates. Existing
ISBNs, admin edits and templates are preserved; a repeated seed does not reset
prices or stock. The exact total depends on existing ISBNs, not a fixed 96 books.
The backend image contains the catalog CSV and seed files needed for this step.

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
node Back-end/scripts/seed-catalog.cjs --confirm-add-catalog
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

Migrations 041 and 042 add persistent password-reset challenges and checkout
request fingerprints. Apply migrations before starting the updated backend.
Reset links issued by the old version have no persisted challenge and must be
requested again. An old checkout key without a fingerprint returns a conflict;
check order history before starting a new checkout.

The additive application seed above reads the configured `Back-end/.env` and
requires `--confirm-add-catalog`. The original `seed-learning.cjs --database ...`
CLI remains restricted to test/preview databases. Existing ISBNs with missing
metadata are intentionally preserved; repair those through the admin API.

`populate_rich_data.js` is an optional destructive, non-idempotent fixture tool,
not an installation or deployment step. It does not read the application `.env`.
It requires explicit `FIXTURE_DB_HOST`, `FIXTURE_DB_PORT`, `FIXTURE_DB_USER`,
`FIXTURE_DB_PASSWORD`, a `FIXTURE_DB_NAME` matching `studyshelf_fixture_...` and
`--confirm-overwrite`. Prepare a disposable schema with migrations first. It is
refused in production and for application DB names; delete/recreate only that
disposable DB to reset its synthetic data. Do not use its numbers as real revenue.
