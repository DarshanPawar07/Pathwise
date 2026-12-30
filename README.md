# Pathwise

**Your Goals. Your Pace. Your Path.**

Pathwise is a final-year engineering project for personalised and adaptive learning. It extends SKILLabUs and retains its React and ASP.NET Core architecture. It includes course authoring and enrollment, quizzes, instructor batch analytics, AI tutoring, coding practice, study planning, spaced revision, and Razorpay payments. See [implementation progress](IMPLEMENTATION_PROGRESS.md) for the status of Pathwise AI, Practice, Planner, Revision, Insights and Plus.

## Run locally with Neon, without Docker

Install Node.js 22 or later with npm and the .NET 10 SDK. Open the repository root in VS Code and use PowerShell. Use a dedicated Neon development branch or database. In Neon **Connect**, select the database and role, turn off connection pooling for this setup, and copy the `postgresql://...` URL.

Create the project-root `.env` if you do not already have one.

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Set `PATHWISE_DATABASE_URL` to the Neon URL, `Jwt__Secret` to a random secret, and `Database__ApplyMigrationsOnStartup=true` for a dedicated development database. The API applies migrations when it starts. Keep `.env` local and use `.env.example` to share configuration names. AI, payments, and coding execution have optional provider settings below.

Generate a JWT secret in PowerShell:

```powershell
[Convert]::ToHexString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
```

VS Code terminal 1, from the project root:

```powershell
.\scripts\start-api.ps1
```

The launcher finds a system .NET 10 SDK or a portable installation under %LOCALAPPDATA%/Pathwise/dotnet. It loads the PostgreSQL URL and JWT secret from the local file, enables TLS certificate verification, and listens on loopback port 5000. Pass -SkipMigrations to check the connection without applying schema updates. Check `http://127.0.0.1:5000/api/health/ready`.

VS Code terminal 2:

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Run `npm.cmd ci` only on first setup or when the lockfile changes. Open `http://localhost:3000`. Vite proxies the API and uploads to port 5000. If the Docker frontend already owns port 3000, stop that stack before starting the native app.

### Preserve existing data

Neon holds the relational database. Operation of the API, frontend, and file storage is separate from the database. Existing passwords, roles, courses, and progress can be transferred together with the EF migration history using [Neon's PostgreSQL dump and restore guide](https://neon.com/docs/import/migrate-from-postgres). When the old Docker database is reachable, make a PostgreSQL dump and restore it to a new Neon database using a direct connection. Keep the original Docker volume until you verify your data on Neon. An empty Neon database starts with no existing accounts or courses.

Current uploads are stored in PostgreSQL and travel with a full database dump. If an earlier Docker deployment stored uploads on disk, copy the legacy volume files and follow the upload import steps below. Store deployment credentials in your hosting platform secret settings.

### Optional Docker workflow

Docker Compose files remain available for existing local work and recovery of data from the old volumes. The Neon workflow above requires neither Docker Desktop nor a local PostgreSQL installation.

### Faster starts and frontend edits

Build the images on the first run with `docker compose --env-file .env -f docker/docker-compose.yml up -d --build`. For everyday startup, use `docker compose --env-file .env -f docker/docker-compose.yml up -d` to reuse the existing images. If only frontend source changed and the API is already running, use `docker compose --env-file .env -f docker/docker-compose.yml up -d --no-deps --build frontend` to rebuild only the frontend.

For repeated UI changes, keep PostgreSQL and the API in Docker and run Vite in the VS Code terminal. Vite updates the browser as you save files, while proxying API requests and uploads to the loopback API port.

```powershell
docker compose --env-file .env -f docker/docker-compose.yml -f docker/docker-compose.dev.yml up -d api
cd frontend
npm.cmd ci
npm.cmd run dev -- --port 3001 --strictPort
```

Run `npm.cmd ci` on first setup or when the lockfile changes. Visit http://localhost:3001 for Vite. The Docker frontend can stay on port 3000.

## Build and test

- `dotnet build Backend/SKILLabUs.sln`
- `npm --prefix frontend run build`
- See [testing](TESTING.md) for the real API integration suite and its fixture requirements.

## Project references

- [Project context](PROJECT_CONTEXT.md)
- [Original checkout audit](PROJECT_AUDIT.md)
- [Feature matrix](FEATURE_MATRIX.md)
- [Implementation plan](IMPLEMENTATION_PLAN.md)
- [Implementation progress](IMPLEMENTATION_PROGRESS.md)

## Attribution

Based on [JayDimatulac/SKILLabUS](https://github.com/JayDimatulac/SKILLabUS). The [original MIT license](LICENSE) retains “Copyright (c) 2026 Youuusoff.” See also [design attributions](docs/ui-ux/figma-exports/ATTRIBUTIONS.md).


## Upload persistence in PostgreSQL

New thumbnails and lesson materials are stored as binary chunks in the configured PostgreSQL database. Authorized lesson downloads support HTTP byte ranges. Multipart requests may temporarily spool to the host during upload, but the final file does not depend on host disk storage. Thumbnails are limited to 10 MiB and lesson files to 500 MiB. These bytes count toward the database storage quota.

After applying the PersistUploadsInPostgres migration, run this once from the project root to copy older files from the API's wwwroot/uploads and private-uploads directories into the configured database:

```powershell
.\scripts\start-api.ps1 -ImportLegacyUploads
```

The importer preserves source files and existing URLs. Repeat runs skip assets already copied. If files exist only in old Docker volumes, copy those into the matching API directories first. Review the reported missing or unsupported lesson file count before removing any old storage.

## Pathwise Plus and Pathwise AI

The Pathwise Plus page sells a fixed-duration pass to the Coding Assistant. Free courses and the general tutor remain available. Configure the pass price in paise with `PathwisePlus__AmountPaise` and its duration with `PathwisePlus__AccessDays`. One purchase grants one pass. A learner can buy another after their access expires.

1. Apply the PathwisePlusOrders migration to a development database.
2. Set `Razorpay__KeyId`, `Razorpay__KeySecret`, and `Razorpay__WebhookSecret` in the backend environment or the project-root `.env` used by the development launcher. Start with test-mode keys, a test webhook, and automatic payment capture.
3. Configure Razorpay to deliver `payment.captured` and `refund.processed` to the public HTTPS endpoint `/api/plus/webhook`. Use the matching webhook secret. The API checks the signature and fetches current payment details before updating access. A full refund revokes the pass.
4. Set `OPENAI_API_KEY` and `PathwiseAI__Model` to enable the tutor and coding modes. The configured model must support the Responses API. Plus checkout is enabled only once both providers and a valid pass price are configured.
5. Start the API and frontend. Sign in as a student, open Pathwise Plus, and confirm the test payment before opening Coding Assistant. Verify that a test refund removes access.

Test and live orders are separated by Razorpay key ID. Rotating the key ID requires reconciling outstanding orders and active passes before cutover. Keep test and live deployments on separate databases. Keep provider secrets on the backend.

Pathwise AI sends the question, recent chat, and any code snippet to OpenAI. The tutor includes the current learner’s enrolled course titles and progress only when selected. The coding modes provide explanations, debugging guidance, and hints. They do not run submitted code.

## Remaining-feature setup

Apply the LearningPracticeAndCommerce migration on a development database before opening the new screens.

- **Learning Insights** uses the latest score per assessment. Instructors can set an optional mastery topic when editing a quiz. Untagged assessments are reported individually. Recommendations update when the learner opens Insights.
- **Coding Practice** includes Python and JavaScript exercises and private submission history. To enable execution, set `PracticeJudge__Url` to your isolated Judge0 CE HTTPS base URL and `PracticeJudge__Token` if authentication is enabled. The configured judge must support language IDs 71 and 63 and enforce resource limits and network isolation. Pathwise sends source and test cases to that service.
- **Course purchases** use the existing Razorpay checkout and webhook. A positive course price is in INR and requires payment for new learners. Existing enrollments remain available. A full refund revokes the purchased enrollment while retaining its existing records.
- **Recurring Plus** uses a configured monthly INR Razorpay plan. Set `Razorpay__PlusPlanId` and `Razorpay__PlusCycles`. Register a second HTTPS webhook at `/api/plus/subscriptions/webhook` using the same webhook secret, and subscribe it to subscription events, including `subscription.charged` and cancellation or retry events. Keep the existing payment and refund webhook active. The subscription uses hosted authorization and grants access after a captured charge is verified.
- **Study Calendar** combines the date-based course plans and shows in-app reminders for due assessments and flashcards. Course Planner and Revision includes private recall cards and optional AI hints for a learner's missed questions.

Keep the deferred end-to-end checks in [PATHWISE_TEST_BACKLOG.md](PATHWISE_TEST_BACKLOG.md).

## Run the disposable integration suite

Run `./scripts/test-billing-ai.ps1 -PostgresBin <path-to-postgresql-bin>` from the project root with Node.js and the .NET 10 SDK available. It starts an isolated PostgreSQL instance, runs the billing, tutor, coding practice and foundation tests, and checks the migration with existing fixtures.

The optional browser suite uses the production frontend build. After running `npm --prefix frontend run build`, set `PATHWISE_PLAYWRIGHT` to the installed Playwright module path and `PATHWISE_BROWSER_EXE` to a Chromium executable, then run the same script. Both suites use provider fixtures and disposable data.
