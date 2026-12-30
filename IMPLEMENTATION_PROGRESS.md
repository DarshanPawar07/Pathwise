# Pathwise implementation progress

The original [audit](PROJECT_AUDIT.md) and [matrix](FEATURE_MATRIX.md) describe the starting checkout. This log tracks changed capabilities. Git metadata was absent, so version-control status could not be inspected.

| Feature | Status | Relevant files and changes | Verification and remaining work |
|---|---|---|---|
| Backend baseline | TESTED | Backend/SKILLabUs.sln now builds Backend/src. The canonical projects use aligned EF Core/Npgsql and IdentityModel versions. API startup migrations are opt-in. | Built with the temporary .NET 10.0.404 SDK. Fresh PostgreSQL 16 startup and migration succeeded. Existing database upgrade and Compose were not exercised. |
| Frontend baseline and Pathwise identity | TESTED | frontend/index.html, public/favicon.svg, public/auth/dashboard views, and README. Removed fabricated marketing counters and reviews. Retained internal identifiers and original LICENSE. | Locked dependencies installed, frontend built, and Vite served branded HTML and the icon. Full browser journeys and responsive review remain. |
| Account registration, login, JWT and refresh | TESTED | Canonical AuthService, AuthController, JwtService, Program, frontend auth flow and api.ts. Public signup assigns Student. Refresh uses an HttpOnly cookie, hashed storage and conditional token rotation. Status and role checks use PostgreSQL. Uses existing Users columns. | Real API tests cover signup, wrong password, role gate, rotation, duplicate refresh and logout. A mixed EF 9/10 runtime failure was corrected by aligning the graph. One refresh slot per user. Old tokens require a new login. Concurrent signup uniqueness and distributed authentication controls remain. |
| Course discovery, authoring and enrollment | TESTED | CoursesController, InstructorCoursesController, courseService, course and lesson pages. Resolved instructor path mismatches, publication, owned list queries and student enrollment. Migration adds unique learner/course index. | Catalog/courses/lessons and duplicate enrollments exercised through the API. Existing duplicate rows need review before upgrade. Search and instructor frontend UI require browser smoke tests. |
| Lesson materials | IMPLEMENTED | InstructorLessonsController, LessonMaterialsController, Program and courseService. New files use private storage. Legacy public lesson URL access is restricted. Downloads use authenticated attachment requests. | Build verified. Live uploads, legacy media, content scanning, video streaming and download coverage remain. |
| Lesson completion | TESTED | LessonCompletion entity, AppDbContext, TrackLessonCompletion migration, ProgressController and course details. Records are keyed by enrollment/lesson. Requires published lesson and enrollment. | Concurrent completion and draft/unenrolled rejection tested against PostgreSQL. Older aggregates remain intact, so legacy aggregate progress and verified lesson counts may differ. |
| Admin dashboard | TESTED | frontend/src/pages/admin/Dashboard.tsx now reads /api/admin/stats. Source fixtures removed. | Admin stats endpoint exercised with real DB records. Browser rendering remains unverified. No revenue statistics yet. |
| Instructor analytics foundation | TESTED | InstructorAnalyticsController and InstructorAnalyticsPage. Reads owned course totals, completion, enrollment trends and per-course learner progress. Existing AnalyticsService reused. | Foundation tests include course analytics and learner access. Batch cohorts, weakness methodology, exports and pagination beyond the current 100-row display limit remain. |
| Instructor quiz authoring | TESTED | Existing InstructorQuizzesController retained. Instructor quiz course picker now calls the owned list. | Tests exercise authoring and reject learner access to the instructor question route. Student quiz launch, scoring and answer history are still missing. |
| Development deployment | IMPLEMENTED | Backend/Dockerfile, docker/docker-compose.yml, frontend/nginx.conf, .env.example files, and API health routes. | Docker runtime unavailable locally. Production HTTPS, client IP forwarding, shared rate limits, private media scanning and release migration procedures require staging checks. |

## Executed checks

- Backend solution build passed with zero warnings and errors. API startup applied the EF migration chain against a fresh PostgreSQL 16 database.
- The Node integration suite passed all 3 tests with zero skips. It covers JWT role gates, parallel refresh rotation, publication, enrollment, quiz authoring authorization, completion idempotency, instructor course/student analytics and admin counts.
- Vite served the Pathwise document and favicon over loopback. This was an HTTP smoke check.

## Remaining phases

| Area | Status | Next action and dependency |
|---|---|---|
| Pathwise Plus and Razorpay | NOT STARTED | Implement configurable plan, order, payment, webhook, subscription and entitlement models and additive migrations. Integrate Razorpay against the sandbox. Current course enrollment has no payment gate. |
| Pathwise Practice | NOT STARTED | Build versioned problems and submission records. Live evaluation requires a separately deployed isolated execution service. |
| Pathwise AI and hints | NOT STARTED | The Gus UI was rebranded. /api/gus/chat still needs a real implementation, scoped context, validated output, storage, usage limits and provider credentials. |
| Adaptive learning and batch intelligence | NOT STARTED | Add trusted quiz outcomes and an event outbox before building learner evidence, mastery, worker projections, batches and weakness analysis. Course analytics is the reusable reporting baseline. |
| Planner and revision | NOT STARTED | Add learner goals, availability, schedules, recall events and due-date calculation. |
| Further LMS, gamification and engagement | NOT STARTED | Build student quizzes, complete learner and admin workflows and integrate the detached skills/gamification code against the canonical migration history. |
| Final UI, seed and release documentation | IN PROGRESS | Foundation documentation and API tests exist. Remaining product screens, cross-role browser tests, realistic demo seed and production-readiness checks follow the corresponding feature implementations. |

## Reproduce

See [README](README.md) for the canonical startup commands and [TESTING](TESTING.md) for the integration fixture variables. The PostgreSQL integration suite creates data only in its dedicated database. Existing databases were not modified. Remaining feature dependencies and acceptance criteria are in the [implementation plan](IMPLEMENTATION_PLAN.md).


## Student assessments

- Student quiz delivery and scoring are implemented under the enrolled course's **Course assessments** link. The learner can start or reopen an active attempt, answer choice and identification questions, submit, and view scored history. Reopening restores the server session and deadline; unsent answers remain in page memory.
- The StudentQuizSessions EF migration adds per-learner sessions with a server-side assessment snapshot and submitted item evidence linked to the existing QuizAttempts result. Instructor edits after an attempt starts do not change scoring for that attempt.
- Publication, enrollment, answer membership, deadline and attempt limits are checked server-side. Expired starts count toward the limit. Repeat submissions return the stored score. Correct answers stay server-side.
- Course quiz insights recommend reviewing assessments when the learner's latest recorded result is below the passing mark. This rule does not calculate topic mastery or run an adaptive background agent.
- Remaining work includes Pathwise Plus and Razorpay, coding practice, AI coding and hints, topic mastery and adaptive processing, batch weakness detection, Planner, Revision, and remaining LMS and release tasks.
- Verification: the frontend production build passed, the new migration applied on a clean PostgreSQL 16 database, and all three real-database integration tests passed. The expanded suite covers draft and enrollment access, answer-key redaction, concurrent starts and submissions, attempt limits, history, and below-pass review suggestions.

### Instructor question insights

Course analytics now includes **Questions to revisit** for each owned course. It compares the latest scored attempt per enrolled learner and assessment in the previous 90 days. Results are grouped by assessment snapshot so a changed assessment is evaluated separately. A version needs at least three learners before any question metrics appear. A question is surfaced below 60% accuracy, sorted by accuracy and number of responses. The view shows aggregate counts only. Courses exceeding 5,000 qualifying latest submissions return an explicit reporting-limit state.

This is course-wide analysis. Named batches, batch comparisons, adaptive topic mastery, and AI-suggested interventions remain open.

Verification: frontend production build and backend Docker publish passed. All three PostgreSQL integration tests passed, including role restrictions, hiding results for too few learners, ignoring repeat submissions as additional learners, and returning the expected aggregate for three distinct learners.

## Named course batches and comparisons

Instructor Analytics now lets the owning instructor create named course batches and add or remove enrolled learners. Names are unique per course ignoring case. Membership is tied to enrollment so unenrolling removes the associated memberships. A learner can belong to more than one batch.

The comparison table reports member count, completion, average course progress, and the mean of the latest score per learner and quiz. An empty metric is shown without a numeric value. Selecting a batch scopes Questions to revisit to that batch and preserves the existing three-learner reporting minimum. The member picker uses the existing course roster response, which is capped at 100 learners.

Database migration: NamedCourseBatches adds CourseBatches and CourseBatchMembers. No new credentials are needed. Payments, AI hints, isolated coding practice, Planner and Revision remain open.

Verification: frontend build and backend Docker publish passed. The migration applied to a fresh PostgreSQL 16 instance. All three integration suites passed, including duplicate name rejection, concurrent member assignment, enrollment checks, comparison totals, member removal, and scoped question reports.

## Course Planner and Revision

Enrolled students can open **Planner and Revision** from a published course. The Planner saves minutes per day, a target date and an optional weekdays-only schedule. It distributes unfinished lessons and scheduled quiz reviews into study blocks, splits longer work across days, and reports minutes that do not fit before the target. The plan is recalculated as lesson completions and review dates change.

Revision starts with assessments whose latest score is below the pass mark. Students can record recall when an item is due. Needs-practice reviews return in one day. Successful recall starts at three days and doubles on subsequent recalls up to 30 days. A new below-pass attempt brings the corresponding review forward. The API checks the attempt ID and review count before applying a rating so concurrent retries cannot advance the interval twice. Review dates use UTC calendar days.

The CoursePlannerAndRevision migration adds enrollment-scoped preferences and revision state. Planner is per course and revision is assessment-level. Cross-course calendars, reminders, flashcards and AI-generated explanations remain open, along with payments, AI hints, and isolated coding practice.

Verification: frontend production build and backend publish passed. The full EF migration chain applied to isolated PostgreSQL 16. All three integration suites passed, including planning limits, enrollment restrictions, answer-key redaction, concurrent review handling, completed-lesson removal and bringing a new below-pass quiz attempt forward for review.

## PostgreSQL-backed uploads

Applied the PersistUploadsInPostgres migration to the configured Neon database and imported 3 existing files. The importer reported 0 referenced lesson files unavailable or outside the allowed size. It preserves the source files and can be rerun without duplicating stored files.

All three PostgreSQL integration suites passed, including upload bytes, image-signature rejection, unauthorized download rejection, and a video range spanning two database chunks. An isolated legacy import test copied both fixture files and a repeat copied zero. The live backend needs a restart to load the new handlers. A maximum-size 500 MiB upload was not used in testing.

## Pathwise Plus and AI Tutor

- Pathwise Plus supports a configurable, fixed-term pass through Razorpay Orders and Standard Checkout. The backend controls the price, verifies the checkout signature, checks captured payment details and handles signed capture and refund webhooks. A full refund revokes access. Students can view recent orders and their access expiry.
- The free Pathwise AI tutor connects to the OpenAI Responses API and can optionally use the learner's own enrolled course titles and progress. Coding Assistant provides explanations, debugging guidance and progressive hints for pasted code and requires an active Plus pass. It does not execute code.
- The PathwisePlusOrders migration and payment and tutor flows were verified against disposable PostgreSQL 16 using simulated provider responses. Verified pending-order reuse, captured-payment activation, concurrent confirmation, replay handling, account isolation, full refund revocation and the coding access gate. Backend and frontend builds passed.
- Live provider testing requires Razorpay test keys, a reachable test webhook, and a configured OpenAI model and API key. Automatic renewals, individual-course purchases and the isolated coding practice environment are still outstanding.

## Learning Insights, Practice, Plus and revision upgrades

- Learning Insights groups each student's latest results by instructor-defined topic and suggests a quiz review or the next unfinished lesson.
- Coding Practice includes a starter catalog, a browser editor, private submission history, and Python and JavaScript grading through an independently deployed Judge0 service.
- Razorpay now supports individual paid courses and monthly Plus subscriptions alongside the fixed-term pass. Capture and refund events update access. Recurring Plus can be cancelled at the end of the current cycle.
- The cross-course study calendar combines upcoming tasks and due reviews. Learners can create private flashcards, practise them at spaced intervals, and request AI guidance for missed questions.
- The LearningPracticeAndCommerce migration is generated. The migration run, browser flows and live provider checks are tracked in PATHWISE_TEST_BACKLOG.md.

## Integration verification

The integration suite now runs against disposable PostgreSQL and covers existing foundation flows, topic mastery, flashcards and AI revision, paid-course capture and refund, recurring Plus lifecycle events, and coding practice provider outcomes. Testing found and fixed the quiz authoring request validation. The new migration passed on an empty database and preserved populated legacy fixtures on upgrade. A real unpaid Razorpay sandbox order and a synthetic OpenAI Responses request passed. See PATHWISE_TEST_BACKLOG.md for the remaining hosted checkout, webhook, judge and staging tests.
