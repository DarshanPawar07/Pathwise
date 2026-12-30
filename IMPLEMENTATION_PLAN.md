# Pathwise implementation plan

This is a proposal for the next phase. Priorities refer to the [feature matrix](FEATURE_MATRIX.md). Preserve the existing application and valid data throughout.

## P0 — Establish a secure baseline

1. Use the richer Backend/src graph as the proposed canonical application because it contains course, lesson, quiz authoring, progress, admin, notification and migration code. Build both graphs with .NET 10 and inventory differences. Merge only necessary behavior from the root/detached projects after ownership and migration review. Point CI, solution, IDE and container at the same graph. Pin resolved backend dependencies and validate an exact frontend lockfile install. Keep ports and API contracts explicit.
2. Reconcile schema before feature migrations. Compare EF history and SQL fixtures using fresh and representative upgraded databases. Adopt one EF migration chain, reconcile Phase9/Phase10 table/column and seed differences, and preserve existing identifiers. Preflight duplicate normalized emails and enrollments, remediate deliberately, then create unique indexes. Apply additive changes first with upgrade tests and a backup/restore rehearsal.
3. Fix public registration, stale role/account authorization and request validation before external access. Support short-lived JWTs and revocable hashed refresh sessions with atomic rotation. Align browser credential transport with server contracts, define CSRF and origin controls, and test concurrent requests. Standardize error handling and use separate administrative role assignment and audit events.
4. Separate public metadata from published authorized content. Add explicit course ownership, enrollments and entitlement policy checks. Move protected uploads behind private storage/authorized retrieval, enforce size and content validation and apply bounded pagination. Preserve permitted previews.
5. Add per-lesson completion records keyed by learner and lesson, with source and timestamps. Derive course totals from authorized published curriculum and record confidence for migrated aggregate-only progress. Feed real dashboard values and expose unavailable states while metrics are pending.

Exit criteria: one buildable path, repeatable migration, role/ownership tests, tested login refresh, published-only catalog, private content boundary and trusted lesson completion.

## P1 — Academic MVP and commerce

### Assessment and event pipeline

Reuse instructor quiz CRUD and lesson/course ownership. Add student lesson viewing and quiz delivery, version questions and answers, store attempt start/finalization and item responses, enforce timers and limits server-side, and score without exposing answer keys during attempts. Add transactional LearningEvent/Outbox with source ID, scope, schema version, user, timestamps and a deduplication key. Use a durable worker with leases, bounded retries and dead-letter visibility. Backfill only evidence that existing rows support. Add tests for crash/retry, duplicates, concurrent completion and late events.

### Pathwise AI and Pathwise Practice

- Reuse GusPage, GusAssistant and the chat service shape where compatible. Introduce provider adapter and prompt versions on the server. Evaluate an available Gemini model using test fixtures and establish latency, schema conformance and cost budgets. Fixtures and a fake provider support CI.
- Implement scoped conversations/messages, AI usage and bounded reusable artifact cache. Cache shared public material only where appropriate. Private results require user/entitlement scope. Key by tool, model, prompt, source version and input fingerprint. Invalidate with context changes. Separate user deletion/retention policy from cache expiry. Meter retries and enforce quotas server-side.
- Build the academic coding assistant around a problem, learner-submitted code, language, recent attempts, redacted diagnostics and topic mastery. Validate structured output, label uncertainty and require explicit escalation between conceptual hints, approach and pseudocode. Use authorized CRUD and input bounds. Evaluate hint relevance, correctness and premature solution disclosure on held-out examples.
- Introduce versioned Problem, ProblemSkill, TestCase, Submission and SubmissionResult. Start with one supported language. Separate evaluation infrastructure from API and database credentials. Use least-privilege isolated execution, network isolation, ephemeral storage, bounded resources and output limits. Keep hidden tests and reference solutions out of user responses and AI context. Add language support after reliability tests.

### Pathwise Insights and instructor intelligence

- Add LearnerProfile, SkillEvidence, a mastery projection, Recommendation and AnalysisRun. Reuse the existing Skills and relationships after their graph is reconciled. Keep deterministic mastery and recommendation eligibility independent of generated text. Track confidence and use performance evidence, recency and difficulty. Version the algorithm for reproducible evaluations.
- For the continuous agent, trigger incremental work after learning events and schedule periodic reconciliation. Update projections first and request AI explanation when evidence changes meaningfully. Persist sources, version, reason and update time. The dashboard should surface progress and “why this recommendation” with timestamps. Test sparse histories and data drift.
- Add batches linked to course with instructor ownership, unique membership, and historical membership dates. Aggregate topic-wise performance with denominators and minimum evidence thresholds. Detect common mistakes from item responses and sanitized verdict categories. Generate aggregate teaching suggestions from evidence. Validate across batches and against labeled weakness cases. Provide true course completion and attempt metrics through the missing instructor dashboard APIs.

### Pathwise Plus and Razorpay

- Create versioned plan/price and SKU definitions, Order/OrderItem, Payment, Subscription, Entitlement and WebhookEvent records. Use currency and integer minor units, immutable price snapshots, unique provider IDs, and verified-to-entitlement transactions. Support free default and one test recurring tier first.
- Use server-owned checkout intent with signed provider confirmations and payment status checks. Authenticate raw webhook payloads before processing, deduplicate event IDs, handle out-of-order renewal/cancellation, and reconcile with provider data. Keep failed and pending records for diagnostics. Use sandbox credentials for acceptance. Verify actual recurring capabilities before promising billing intervals.
- Add plan comparison, checkout status, subscription dashboard and admin plan editing. Server entitlements gate premium tools and assets. Enrollment and entitlement are independent. Apply explicit activation, expiration, cancellation and refunds. Track and consume AI quota with atomic limits tied to server identity and plan.

Exit criteria: demonstrate real enroll → learn → attempt → adapt → explain → instructor insight, with a verified coding hint path and a sandbox purchase that changes server entitlement. Every core academic requirement maps to acceptance evidence in the [matrix](FEATURE_MATRIX.md).

## P2 and P3 — Personalisation depth and commercial expansion

Build Pathwise Planner with goals, timezone, study windows, deadline, baseline assessment, versioned StudyPlan, StudySession and Milestone. Start with deterministic schedule feasibility. Use AI for explanations, then adapt future sessions while respecting user overrides. Build Pathwise Revision with decks/cards, RecallReview, RevisionSchedule, bookmarks and private notes. Prioritize weak topics and incorrect attempts, schedule due work and use existing notifications for reminders. Test timezone and overdue handling.

Reconcile gamification migrations and award from verified event IDs. Add streaks based on learning activity, optional leaderboard visibility and auditable award rules. Expand monthly billing to annual, lifetime or individual courses after reconciliation coverage. Add billing history, invoices after tax requirements review, revenue summaries, robust admin tooling, assignments, certificates and reviews according to the matrix.

## Branding migration inventory and sequence

| Surface | Evidence and planned move |
|---|---|
| Browser metadata | frontend/index.html and docs/ui-ux/figma-exports/index.html. Update application title and metadata. Check actual favicon links and assets in built pages. The live index references /favicon.svg, but the source listing has no matching file. |
| Product chrome and marketing | frontend/src/pages/LandingPage.tsx, layouts/DashboardLayout.tsx, auth/RegisterPage.tsx and auth/LoginPage.tsx. Review wordmarks, badges, navigation and responsive views. Replace user-visible copy with Pathwise identity and tagline. |
| Companion and analytics | student/GusPage.tsx, components/ai/GusAssistant.tsx, store/chatStore.ts, pages/admin/AIMonitoringPage.tsx, pages/student/Dashboard.tsx and routes.tsx. Change product text to Pathwise AI. Preserve old bookmarks via redirect if transitioning /student/gus. Migrate API paths only with compatibility checks. |
| Preferences and settings | store/authStore.ts, hooks/useDarkMode.ts, pages/admin/SettingsPage.tsx. Review local storage identifiers and visible copy. Preserve preference/session integrity when moving keys. |
| Email/notifications | No runtime email templates identified. Review NotificationsControllers.cs and NotificationPanel.tsx for generated/caller-controlled content. Brand future templates centrally and preserve historical messages. |
| Design and assets | docs/ui-ux/skillabus_working_prototype.html, docs/ui-ux/figma-exports, docs/architecture, docs/database, docs/_tools/doc-generator, Backend generator scripts and AI Development. Distinguish historic design assets from maintained UI and documentation. Inspect provenance before reusing assets. |
| Build/configuration identity | frontend/package.json and lockfile, .env.example files, Backend/API and Backend/src appsettings, .csproj files, solution, workspace file, SQL, Docker/CI and ZIP snapshots. Keep existing namespaces, migration IDs, package/storage names, JWT issuer/audience and DB name until a migration has an operational reason and tested rollout. Avoid rotating issuer as a side effect of copy edits. |
| Attribution | Keep LICENSE with original copyright and permission text, link the upstream repository in README and preserve applicable Figma attributions. |

Inventory case variants and icons before edits. Update visible branding after baseline stabilization, including new Pathwise Planner, Practice, Insights, Revision and Plus when each exists. Review metadata, keyboard navigation, favicon display and mobile layouts. Keep generated document and archive history identifiable.

## Verification and deployment

- CI: install locked frontend dependencies and .NET 10 SDK, build both targets during convergence, run TypeScript/ESLint checks once valid configuration is in place, and run unit/integration/e2e suites. Use seeded PostgreSQL for API and migration tests. Cover account suspension, token reuse, paid/free authorization, uploads, quiz limits/history, case/skill deduplication and role boundaries.
- AI/evaluation: test malformed output, unsupported context, cross-account cache isolation, quota exhaustion, prompt injection resistance and cost. Track recommendation precision, hint reveal severity, learner usefulness and strength of batch evidence. Human review determines rubric quality.
- Payments: use signed sandbox fixtures and staging webhooks. Exercise retries, duplicate or delayed events, wrong amount, refund, cancellation, renewal and revocation. Grant access only from verified reconciled state.
- Deployment: .NET 10 images, consistent project paths, SPA fallback and same-origin API routing, isolated DB and worker, HTTPS, secrets outside tracked configuration and private storage. Use one controlled migration job, health/readiness endpoints, structured logs without secrets or transcripts, monitoring and backups. Validate static/public assets and restore drills. Run pilot with restricted users before launch.

## Risks and blockers

Local SDK and frontend dependencies block baseline execution. Multiple schema lineages and absent Git metadata make provenance and safe migrations essential. Gemini and Razorpay require separately provisioned credentials and sandbox capacity. Code execution requires an isolated worker deployment. Sparse learner data can overstate mastery or expose tiny batches, so use minimum support and explain confidence. Procurement, provider rates, pricing, retention and access rules must be decided before production rollout.
