# Pathwise testing

## Build and development startup

Run `dotnet build Backend/SKILLabUs.sln` and `npm --prefix frontend run build`. Use a disposable PostgreSQL database and the setup in [README](README.md). Inspect the API startup output for successfully applied EF migrations and make a request to GET /api/courses. Check the Vite root and favicon responses.

## Foundation API integration suite

Run `node --test tests/foundation.test.mjs` against an isolated development instance. Set PATHWISE_TEST_API to the local API origin. To exercise instructor and admin paths, supply separately provisioned fixtures using PATHWISE_TEST_INSTRUCTOR_EMAIL, PATHWISE_TEST_ADMIN_EMAIL and PATHWISE_TEST_FIXTURE_PASSWORD. Fixture emails must belong to the respective roles. Tests write synthetic learner and course records. Run against a disposable database. Missing variables cause the corresponding tests to report skipped.

The suite checks that registration cannot assign an administrative role, access claims gate admin endpoints, the refresh cookie is HttpOnly, and parallel refresh uses one token successfully. It also covers course and lesson publication, draft isolation, duplicate enrollment, concurrent lesson completion, and role-scoped admin statistics.

See [implementation progress](IMPLEMENTATION_PROGRESS.md) for executed results and remaining coverage.


## Billing and AI integration smoke tests

From the project root in VS Code PowerShell:

```powershell
.\scripts\test-billing-ai.ps1
```

The command launches a fresh PostgreSQL cluster on a temporary loopback port, applies the migrations and runs the real API with simulated Razorpay and OpenAI responses. It leaves the project-root `.env` and its database untouched. If the cached PostgreSQL binaries are gone, pass `-PostgresBin 'C:\path\to\PostgreSQL\16\bin'`.

The suite exercises signed-in access, invalid conversation roles, free tutor responses, coding access, server-set checkout prices, order reuse, payment ownership, invalid signatures, authorization without capture, amount matching, concurrent capture, replay, full refunds and delayed capture after a refund.

For provider end-to-end testing, use a student test account and the Razorpay Test Mode flow in [README](README.md). Check successful and failed checkout, refresh after capture, the signed webhook delivery status, and access removal after a full test refund.
