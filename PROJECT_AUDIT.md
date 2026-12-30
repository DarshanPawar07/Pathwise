# SKILLabUs repository audit

Audit date: 6 December 2026. Scope: the downloaded local tree. Findings distinguish source implementation from runtime verification. See [feature matrix](FEATURE_MATRIX.md) and [implementation plan](IMPLEMENTATION_PLAN.md).

## Executive summary

Retain React, ASP.NET Core and PostgreSQL. Course authoring, enrollment, notifications, role claims and basic progress have database-backed code in the richer backend tree. The root solution builds a different project graph. The student quiz flow, Gus chat, AI monitoring and instructor analytics lack matching server endpoints in either build graph. Skills and roadmaps have useful code outside both graphs. The release blockers are project consolidation, registration privilege escalation, public content leakage, broken session renewal and unreliable completion data. Payments, coding practice and an adaptive worker are new engineering work.

## System and repository structure

| Location | Role and evidence |
|---|---|
| [frontend](frontend/src/main.tsx) | React SPA. Main mounts RouterProvider, QueryClientProvider, next-themes and Sonner. Active router is [routes.tsx](frontend/src/routes.tsx). The other router file provides no active routing. |
| [Root solution](Backend/SKILLabUs.sln) | References Backend/API, Application, Domain, Infrastructure and Persistence. This is the CI build graph, with auth and gamification controllers under API. |
| [Richer API](Backend/src/SKILLabUs.API/SKILLabUs.API.csproj) | References sibling projects under Backend/src. Has course, lesson, quiz authoring, progress, admin, upload and notifications. Its persistence project owns checked-in EF migrations. Docker publish intends to select this API. |
| [Detached controllers](Backend/SKILLabUs.API/Controllers) | Skills, tracking, paths, roadmaps and duplicate gamification. The SDK project roots and references do not include these files. Backend/SKILLabUs.Domain and Backend/SKILLabUs.Persistence also contain detached copies. |
| [database](database) | EF migrations live under Backend/src. Separate handwritten phase scripts and schema/seed placeholders require reconciliation. |
| [ai](ai), [docs](docs) | AI module READMEs, architecture/design documents, HTML prototype, Figma export and document generators. Prototype components are separate from the SPA. ZIP snapshots and a .bak service are non-entry-point artifacts. |

The browser sends JSON or multipart over Axios to /api. Vite listens on 3000 and proxies /api to localhost:5000. API middleware handles errors, HTTPS redirection, public static files, CORS, JWT authentication and authorization. Controllers use EF queries through IAppDbContext or concrete AppDbContext, then project records/DTOs and return JSON. Program registers scoped context, JWT, BCrypt password and AuthService. There is no separate repository pattern or hosted worker. Startup calls Database.Migrate() before requests. Public file storage is local wwwroot/uploads.

### Versions

[Frontend manifest](frontend/package.json) declares React 18.3.1, React Router 6.28, TypeScript 5.7, Vite 6.0, Tailwind 3.4, Axios 1.7, TanStack Query 5.62, Zustand 5, Recharts 2.15, Radix, React Hook Form and Zod using semver ranges. The lockfile resolves React 18.3.1, React Router 6.30.4, TypeScript 5.9.3, Vite 6.4.3, Tailwind 3.4.19, Axios 1.16.1, React Query 5.101.0, Zustand 5.0.14 and Recharts 2.15.4. BCrypt.Net-Next is declared as 4.x in the richer Infrastructure graph. Both API projects target net10.0. [Root API](Backend/API/SKILLabUs.API.csproj) pins JwtBearer and EF Design 9.0.0 and Swashbuckle 6.9.0. The richer graph uses floating 10.x JWT, OpenAPI, EF and Npgsql dependencies and IdentityModel.Tokens 8.19.1 in the API. BCrypt is in Infrastructure. PostgreSQL 16 is the Compose image. Docker API still uses .NET 9 and frontend uses Node 20.

### Frontend behavior

Public landing, login and registration sit under RootLayout. RequireAuth wraps student, instructor and admin subtrees and DashboardLayout renders role navigation, notification panel and theme. Zustand stores session identity and chat. Axios stores the access token in memory and queues concurrent refresh attempts. React Query is configured globally, while many screens fetch imperatively with useEffect and local state. Tailwind, global theme variables, Radix wrappers, inline styles and iconography form the current design system. Static review found a lazy-route spinner, local loading indicators and toasts, and several catch paths that substitute empty data or log to console. Actual responsive layout, keyboard behavior and error recovery need browser verification.

- Student Dashboard and ProgressPage call progressService and courseService. CoursesPage and CourseDetailPage have discovery and enroll/unenroll wiring. No active student lesson player or quiz-taking route in routes.tsx. RoadmapPage, SkillPathPage, SkillDetailPage and GamificationPage call their respective service modules. GusPage issues chat requests directly while GusAssistant uses chatStore.
- InstructorCourseList, InstructorCourseForm, LessonManagementPage and QuizManagementPage call corresponding management APIs. Instructor dashboard loads course data via courseService.getAll and filters in the client. InstructorAnalyticsPage depends on four absent routes.
- Admin UsersPage and CoursesPage call DB-backed operations. Admin Dashboard defines fixed stats, activity and system health in source despite AdminController.Stats. AIMonitoringPage calls an absent API. All roles mount admin/SettingsPage, where password change has a route and userService profile/avatar routes are absent. NotificationPanel uses notificationService and compiled notification routes in the richer graph.
- docs/ui-ux/figma-exports has its own routes and mock screens, including LessonViewer, QuizInterface and QuizResults. These are design references.

### API inventory

Relative paths below use /api. Compiled refers to source inclusion only.

| Richer graph controller | Method and path | Access |
|---|---|---|
| AuthController | POST /auth/login, /auth/register, /auth/refresh, /auth/logout. GET /auth/me. PUT /auth/change-password | First three public. Others JWT. |
| CoursesController | GET /courses, /courses/{id}, /courses/enrolled. POST and DELETE /courses/{id}/enroll | List/detail public. Enrollment operations JWT. |
| InstructorCoursesController | GET and POST /instructor/courses. GET, PUT, DELETE /instructor/courses/{id}. PATCH /instructor/courses/{id}/publish | Instructor and owned course. |
| InstructorLessonsController | GET and POST /instructor/courses/{courseId}/lessons. POST /instructor/courses/{courseId}/lessons/reorder. PUT and DELETE /instructor/lessons/{lessonId}. PATCH /instructor/lessons/{lessonId}/publish and /unpublish. POST /lessons/{lessonId}/materials | Instructor with ownership checks. |
| InstructorQuizzesController | GET and POST /instructor/courses/{courseId}/quizzes. GET, PUT, DELETE /instructor/quizzes/{quizId}. PATCH /instructor/quizzes/{quizId}/publish and /unpublish. POST /instructor/quizzes/{quizId}/questions. PUT and DELETE /instructor/quizzes/{quizId}/questions/{questionId} | Instructor with ownership checks. Authoring only. |
| ProgressController | GET /progress/summary, /progress/courses, /progress/lessons/{lessonId}, /progress/quizzes, /progress/quizzes/summary. POST /progress/lessons/{lessonId}/complete. PATCH /progress/lessons/{lessonId} | JWT and user-scoped enrollment/attempt queries. |
| AdminController | GET and POST /admin/users, PATCH /admin/users/{id}/role, /deactivate, /activate. GET /admin/courses, PATCH /admin/courses/{id}/publish and /unpublish, DELETE /admin/courses/{id}. GET /admin/stats | Admin. |
| NotificationsController in NotificationsControllers.cs | GET /notifications and /unread-count. PATCH /notifications/{id}/read and /read-all. DELETE /notifications/{id} and /clear-read. POST /notifications/send | JWT and user ownership. Send requires Admin. |
| UploadController | POST /upload/image | Any authenticated user. |
| Program | GET /openapi/v1.json in Development, GET static assets | No app-level authorization on these mappings. |

Root Program exposes Swagger JSON and UI in Development. Root solution includes auth routes except change-password plus GamificationController (GET /gamification/badges, /achievements, /streak, /my-summary, /leaderboard and POST /gamification/check, authenticated). Its graph needs compilation and schema validation. Detached routes: GET /skills, /skills/{id}, /skills/my-progress, /skills/gap-analysis (JWT), GET /skill-paths, /roadmaps, /roadmaps/{id} (public), POST /skill-tracking/{lessonId or attemptId or courseId} under lesson-complete, quiz-complete and course-complete respectively, and GET /skill-tracking/leaderboard (JWT). See [controller directory](Backend/SKILLabUs.API/Controllers).

Frontend contracts with no handler include /gus/chat, /admin/ai/stats, /users/me and /users/me/avatar, /lessons/{id}/quiz, student /quizzes/{id} and its /submit, /attempts, /attempts/last and /results, /instructor/analytics/{summary,courses,enrollments} and /instructor/courses/{id}/students. See frontend/src/services and AIMonitoringPage.

### Database lineage and integrity

Source: [context](Backend/src/SKILLabUs.Persistence/AppDbContext.cs), [migrations](Backend/src/SKILLabUs.Persistence/Migrations), [domain](Backend/src/SKILLabUs.Domain/Entities), and [SQL scripts](database/migrations).

| Migration or design source | Tables, relationships and indexes |
|---|---|
| InitialCreate | Integer Id PKs. Users store role/status/password hash and refresh token. Courses reference Users as instructors. Enrollments reference Courses and Users and store aggregate progress/completion. Lessons reference Courses. LessonMaterials reference Lessons. FK indexes exist. No unique email or user-course index in this migration. |
| AddQuizTables | Integer Id PKs. Quizzes reference Courses. QuizQuestions reference Quizzes. QuizAnswers reference QuizQuestions. QuizAttempts reference Quizzes and Users, with FK indexes. No compiled scoring pipeline or normalized per-question response event. |
| Phase9_SkillSystem | Integer Id PKs, skill category FK, directed prerequisite links, course/lesson skill links, user skill progress and its mastery events, skill path items referencing skills, and roadmap → phase → milestone. Unique pairs on prerequisite links, course skills, lesson skills, user skill progress and path items. SkillMasteryEvents indexes its SkillProgressId. |
| AddNotifications | Integer Id PK, user FK/index and per-user read status. |
| Phase10_Migration.sql | Badges, Achievements, UserBadges, UserAchievements and Streaks with user indexes and seed content. Outside the richer EF snapshot. Root and detached contexts model gamification records. |
| Phase9_Migration.sql and fix_dependencies.sql | Separate handwritten schema/data path. In particular Phase9 names SkillProgress singular while EF migration creates SkillProgresses. Applying both histories blindly can produce inconsistent keys and data. |

Course.Price is descriptive data only. No payment, order, subscription, entitlement, coding problem/test/submission, batch, revision schedule, AI conversation or AI usage model exists in the API EF graph. No per-lesson progress entity. SkillMasteryEvents is a narrower signal than an append-only learning activity stream. 001_initial_schema.sql contains comments only. 001_seed_roles.sql assumes a Roles table and uses Administrator, while the application stores role strings on Users and policies require Admin. EF startup migration is unsuitable as a production deployment gate for multiple replicas or mixed schema histories. Inspect actual migration history in a disposable or authorized environment before backfills.

### Gus and analytics

[README](README.md) describes Gemini via server HttpClient. Searches of compiled server code, dependencies and startup found no provider, model, chat route, prompt templates or AI orchestration. AI module README directories provide no executable implementation. [GusPage](frontend/src/pages/student/GusPage.tsx) and [chatStore](frontend/src/store/chatStore.ts) keep messages in component/Zustand memory. [gusService](frontend/src/services/gusService.ts) expects a reply string from POST /gus/chat with message, prior role/content pairs and optional caller-supplied context. Both send the current message separately and include it in history construction. No persisted history, semantic learner memory, verified course context, quiz data retrieval, model output validation, provider credential wiring, rate limiting, cache, usage tracking, background analysis or adaptive plan exists. Landing and chat copy advertise quiz, flashcards, planning and assistance. AI monitoring is a disconnected client.

[Detached SkillTrackingController](Backend/SKILLabUs.API/Controllers/SkillTrackingController.cs) increments XP to MaxXp and derives mastery as XP divided by MaxXp. SkillsController.GapAnalysis derives gap information from user skill records and catalog metadata. This is deterministic source logic outside the API graphs. Roadmap and skill path source can be reused as curated structures. ProgressController already reads enrollment/attempt data but summary hardcodes skillsMastered and obtains lesson totals by rounding aggregate percentages. Reuse the chat UI and domain links. Build server-side context retrieval, specialized tools, durable usage and learning events before personalization.

### Security and quality findings

| Severity | Source finding and remediation |
|---|---|
| Critical | AuthDtos.RegisterRequest exposes RoleName, AuthService.RegisterAsync assigns it, and JwtService signs it as role. Both auth graphs need server-owned public role selection and administrative promotion. |
| High | CoursesController.GetAll accepts caller publication filters with no enforced published-only default. GetById returns all lesson/material URLs for published courses. Public static routing serves uploaded materials. Split metadata from authorized content, filter published lessons and centralize entitlement and ownership policy. |
| High | AuthService stores raw refresh tokens in User and refresh lookup excludes status checks. Login/refresh return body tokens. api.ts posts an empty refresh body expecting a cookie, but AuthController expects a token DTO. ChangePasswordAsync does not revoke refresh state and issued JWTs can retain stale roles/status. Use hashed session tokens, atomic rotation, replay handling and explicit revocation policy. AuthController.Me expects uid/name claims absent from JwtService. |
| High | Both appsettings.json files contain checked-in JWT signing and DB credential settings. Treat any values used outside development as compromised and rotate them. Compose embeds predictable database settings and uses key names mismatched with Program. No provider secret was identified in active AI code. |
| High | InstructorLessonsController.UploadMaterial and UploadController.UploadImage trust declared MIME and preserve client filename extension under public webroot. Use byte validation, restricted storage and authorized downloads. Program permits a global 500 MB request budget. |
| High | ProgressController accepts mutable course-level progress from lesson writes and lacks a per-lesson completion key. Detached SkillTrackingController needs authoritative completion verification and event deduplication before registration. Add unique constraints and transaction boundaries for enrollment, awards and progress. |
| Medium | Existing ownership filters on instructor courses, lessons and quizzes and recipient checks on notifications are reusable. Add integration coverage for nested parent-child IDs and cross-role requests. Enrollment uses generic authorization and offers no paid access enforcement. |
| Medium | DTO validation is uneven. APIs mix {message}, {error}, framework validation and bare status codes. Bound pagination and request sizes. Avoid controller-level repeated Includes for counts and multi-query dashboards. Admin/streak/status UI placeholders need data-backed or explicitly unavailable states. |
| Medium | Client role checks and persisted auth state can drift. Browser theme and chat state should be scoped/reset appropriately on session changes. Avoid swallowing transport failures as empty records. Review duplicate router, duplicate project trees, generated build files and unused dependencies through CI evidence. |
| Design | Future AI needs prompt/data separation, scoped retrieval, structured output checks, bounded input/output and user-scoped cache keys. Do not grant model output authority over grading, payments, or access. |

### Baseline build and test results

- Node v24.21.0 and npm 11.15.0 available. frontend/node_modules absent. npm run build reached tsc and failed because tsc was unavailable. npm run test failed because the script is missing.
- .NET host/runtime 10.0.11 is installed without an SDK. Both solution and richer API builds and solution test are blocked before compilation. No application test project or suite was identified. No dependency restore or runtime database test was run.
- git status reports no Git repository metadata in this download. CI builds the root solution and frontend. Despite job labels, .github/workflows/ci.yml invokes neither lint nor tests.
- Docker baseline is source-reviewed only. Backend/Dockerfile flattens project copies before restore, then publishes a src path, and uses 9.0 images against net10.0. Compose uses ../backend casing, mismatched ConnectionStrings__DefaultConnection and JwtSettings__Secret names, and an uploads mount outside wwwroot/uploads. Frontend Dockerfile refers to absent nginx.conf. Production SPA fallback and /api reverse proxy need validation.

### Local setup for later smoke testing

1. Use .NET 10 SDK and the frontend's CI Node version with npm. Install existing locked dependencies via npm ci in frontend. Use a disposable PostgreSQL database with permissions appropriate for startup migrations.
2. For the richer graph configure ConnectionStrings__Default, Jwt__Secret, Jwt__Issuer and Jwt__Audience via environment or local secret storage. Use a fresh strong key. Do not apply the standalone phase SQL alongside EF without reviewing alignment. Keep the API loopback-only until role and content checks are fixed.
3. Run dotnet build Backend/src/SKILLabUs.API/SKILLabUs.API.csproj. Run dotnet run --project Backend/src/SKILLabUs.API/SKILLabUs.API.csproj --no-launch-profile -- --urls http://localhost:5000 with ASPNETCORE_ENVIRONMENT=Development. Check HTTPS redirection and proxy settings locally.
4. In frontend, run npm run dev and open localhost:3000. Default API base is /api in api.ts. Smoke test auth, publication, enrollment and notifications with isolated fixtures. Check solution build separately to measure divergence. These commands are proposed setup steps and have no successful execution result here.

### Attribution

Preserve the full [MIT LICENSE](LICENSE), including “Copyright (c) 2026 Youuusoff,” and [design attributions](docs/ui-ux/figma-exports/ATTRIBUTIONS.md) where relevant. The user supplied the original [SKILLabUS repository](https://github.com/JayDimatulac/SKILLabUS).
