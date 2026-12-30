# Pathwise project context

**Pathwise – An AI-Enhanced Full-Stack EdTech Platform for Course Creation, Enrollment, Personalised Learning, and Adaptive Progress Tracking.**

**Your Goals. Your Pace. Your Path.**

Pathwise is a final-year engineering project and a subscription-based learning platform. It serves students and self-directed learners, instructors and cohort managers, and administrators. Support programming, DSA, CS, mathematics, academics, professional skills, corporate training and other technical or non-technical subjects. The product has its own branding, UI and educational content.

## Product scope

- Core platform provides course authoring, discovery, enrollment, lessons, assessments, progress and administration.
- Pathwise AI provides context-aware tutoring, coding/debugging assistance, graduated hints and generated study tools.
- Pathwise Planner schedules study from goals, availability and performance.
- Pathwise Practice provides coding challenges, submission feedback and problem progress.
- Pathwise Insights tracks adaptive learning and powers course and batch-level analytics.
- Pathwise Revision provides review, flashcards and spaced repetition.
- Pathwise Plus provides subscription and purchase entitlements. Gamification includes XP, achievements, badges, streaks and optional leaderboards.

TakeUForward is a functional reference for adaptive study plans, coding practice and graduated hints. [TakeUForward product site](https://takeuforward.org/)

## Mandatory academic requirements

| IDs | Requirements |
|---|---|
| 1–4 | Secure authentication, JWT, role-based authorization, Student/Instructor/Admin roles. |
| 5–7 | Course creation/content management, discovery, student enrollment. |
| 8–10 | Razorpay integration, secure processing, RESTful APIs. |
| 11–14 | Student progress, AI coding assistant, context-aware hints, instructor-facing batch weakness detection. |
| 15–18 | Continuous AI progress monitoring, personalised recommendations, instructor dashboard, performance/completion analytics. |
| 19–20 | AI provider integration and appropriate response storage/cache. |

The four central original contributions are coding assistance, context-aware hints, continuous adaptive progress analysis, and batch-level weakness detection. Each should have observable acceptance criteria and evidence in a realistic demo.

## Architecture handoff

Existing frontend is React 18, TypeScript 5.7, Vite 6, Tailwind 3.4, Axios and Zustand with TanStack Query configured. The backend is ASP.NET Core net10.0 with EF/Npgsql, PostgreSQL, JWT and BCrypt. Keep this stack. The richer Backend/src/SKILLabUs.API project is the proposed canonical build. The root solution currently targets a separate graph. Detached controllers provide reusable skill, roadmap and gamification logic subject to integration and schema reconciliation. No live AI server was found. Gemini is a candidate based on upstream intent. No local model selection has been established.

Existing implementation evidence supports instructor authoring, learner enrollment, admin operations, notifications and partial progress in the richer API. Missing student quiz, chat, AI monitoring and analytics endpoints are integration gaps. The release baseline must address role escalation, public content leakage, refresh contract mismatch and duplicate completion. Audit was static with blocked builds. See [audit](PROJECT_AUDIT.md) for exact routes/schema and [matrix](FEATURE_MATRIX.md) for feature status.

## Development rules

1. Work in this local project. Preserve compatible behavior and route contracts where feasible. Reuse architecture and code before adding dependencies or refactoring.
2. Treat frontend state as a presentation concern. Enforce role, ownership, enrollment, entitlement, limits and business rules in the API. Use actionable validation and consistent HTTP responses.
3. Keep one tested migration chain with upgrade/backfill evidence. Preserve data, use transactions, and design around retries, idempotency and concurrency.
4. Treat learning events as evidence, deterministic scoring and mastery as authoritative, and AI output as validated assistance. Keep data access scoped and keep sensitive content out of logs and shared caches.
5. Implement real database-backed views. Test critical paths including cross-role access and external provider failure. Document engineering decisions.
6. Preserve product originality and original license/attribution. Rebrand user-visible text through a reviewed inventory.
7. The implementation request authorizes changes in this checkout. Follow the [phased plan](IMPLEMENTATION_PLAN.md) and record actual status in [implementation progress](IMPLEMENTATION_PROGRESS.md).

## Original attribution

Pathwise extends SKILLabUs, from the original [JayDimatulac/SKILLabUS repository](https://github.com/JayDimatulac/SKILLabUS). Keep the local [MIT license](LICENSE) and the exact “Copyright (c) 2026 Youuusoff” notice and permission text in copies or substantial portions. Preserve applicable [Figma attributions](docs/ui-ux/figma-exports/ATTRIBUTIONS.md).

