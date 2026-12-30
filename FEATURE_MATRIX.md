# SKILLabUs to Pathwise feature matrix

Statuses are source-based. COMPLETE means an end-to-end source path is present. PARTIAL means usable source or a meaningful fragment exists. BROKEN means a wired path has a known blocking contract gap. MOCKED means displayed results are fixtures. MISSING means no executable feature was found. REQUIRES VERIFICATION means the evidence is insufficient to resolve an implementation claim. Runtime was unverified across the matrix because the local toolchain and dependencies could not run the application. “API-backed” below describes wiring only. See [audit findings](PROJECT_AUDIT.md).

Academic requirements are numbered in brackets. TakeUForward was supplied as a product reference. Tutor and coding help map to C/D, adaptive paths to E, Planly-like planning to F, revision to G, instructor intelligence to H, gamification to I, and free/premium access to B. The public product page shows goal and weekly-hours inputs, rescheduling, TUFY guidance, coding submissions and Plus. Other inspiration items are taken from the Pathwise brief. [TakeUForward product site](https://takeuforward.org/)

P0 = unblock baseline and close critical risks. P1 = academic or commercial MVP. P2 = next release. P3 = expansion. L = small local change, M = multi-file feature, H = cross-layer design or infrastructure. Evidence codes resolve to exact source families and routes below. A “None” entry indicates a search found no dedicated source or schema.

## A — Core learning management

| Feature | Status | Functional evidence | Source code | Gap and required change | Complexity | Dependencies | Priority |
|---|---|---|---|---|---|---|---|
| Secure authentication and JWT [1,2] | PARTIAL | Partial source | auth | Fix refresh contract and revocation, normalize claims, hash session tokens | H | Canonical API | P0 |
| Role access and Student, Instructor, Admin [3,4] | PARTIAL | Partial source | auth | Reject public role assignment, enforce server policies and ownership | H | Session model | P0 |
| User management | PARTIAL | Partial source | admin | Add self-service profile, admin audit and safe last-admin handling | M | Role policies | P0 |
| Course creation and content management [5] | PARTIAL | Partial source | author | Verify authorization, publishing, owned edits and safe media | M | Canonical API, storage | P0 |
| Course discovery [6] | PARTIAL | Partial source | catalog | Enforce published catalog and improve searchable metadata | M | Publication rules | P0 |
| Student enrollment [7] | PARTIAL | Partial source | enroll | Enforce role, unique enrollment and access policy | M | Users, courses, entitlements | P0 |
| Video lessons | PARTIAL | Partial source | author | Add authorized playback and lesson route | M | Private storage | P1 |
| Text lessons | PARTIAL | Partial source | author | Add rich text model and authorized accessible reader | M | Lesson model | P1 |
| Downloadable resources | PARTIAL | Partial source | author | Validate storage and authenticated downloads | M | Entitlements, private storage | P0 |
| Quiz authoring and assessment | PARTIAL | Partial source | quiz | Keep authoring, add student attempt lifecycle and version rules | H | Lesson access, quiz schema | P1 |
| Quiz delivery and automatic scoring | BROKEN | Unmatched API | quiz | Add server scoring, attempt limits and option redaction | H | Quiz authoring | P1 |
| Assignments | MISSING | Absent | none | Build assignment and submission lifecycle | H | Course content, assessment | P3 |
| Progress tracking [11] | PARTIAL | Partial source | progress | Persist verified per-lesson progress and derive projections | H | Enrollment, lesson access | P0 |
| Certificates | MISSING | Absent | none | Issue verifiable completion certificates | M | Trusted completion | P3 |
| Ratings and reviews | MISSING | Absent | none | Allow enrolled users to review with moderation | M | Enrollment | P3 |
| RESTful HTTP APIs [10] | PARTIAL | Partial source | catalog | Normalize errors, validation and OpenAPI contract tests | M | Canonical API | P0 |

## B — Subscription and payments

| Feature | Status | Functional evidence | Source code | Gap and required change | Complexity | Dependencies | Priority |
|---|---|---|---|---|---|---|---|
| Free membership | PARTIAL | Partial source | subscription | Define default tier and server access policy | M | Entitlements | P1 |
| Premium monthly membership | MISSING | Absent | none | Add versioned monthly offer and recurring entitlement | H | Razorpay subscriptions | P1 |
| Premium annual membership | MISSING | Absent | none | Add annual offer and test renewals | M | Recurring workflow | P2 |
| Lifetime access | MISSING | Absent | none | Add lifetime SKU and durable grant plus refund revocation | M | One-time orders | P2 |
| Individual course purchases | MISSING | Absent | subscription | Create course SKU and order-backed course grants | H | Orders, entitlements | P2 |
| Razorpay gateway [8] | MISSING | Absent | none | Build server adapter and sandbox checkout | H | Test account, pricing | P1 |
| Secure processing and verification [9] | MISSING | Absent | none | Verify signature and amount, bind order to user, reconcile status | H | Gateway, ledger | P1 |
| Recurring subscriptions | MISSING | Absent | none | Handle mandate, renewal, cancellation and expiry | H | Gateway account capability | P1 |
| Webhooks | MISSING | Absent | none | Verify raw payload signature and deduplicate durable events | H | Gateway, reconciliation | P1 |
| Subscription management | MISSING | Absent | none | Add current status and cancellation workflows | M | Recurring state machine | P2 |
| Premium feature access | MISSING | Absent | none | Enforce entitlement policy at API and asset boundaries | H | Membership ledger | P1 |
| AI usage limits | MISSING | Absent | aiadmin | Reserve and settle quota per user and tool atomically | H | Metering, entitlement | P1 |
| Billing history | MISSING | Absent | none | Add user-scoped ledger view | M | Orders and payments | P2 |
| Invoices | MISSING | Absent | none | Plan receipt and tax data with payment validation | M | Ledger and billing requirements | P3 |
| Admin revenue analytics | MISSING | Absent | health | Aggregate captured and refunded amounts | M | Ledger and reconciliation | P2 |
| Configurable subscription plans | MISSING | Absent | none | Add admin plan versions, prices and immutable order snapshots | M | Commerce catalog | P1 |

## C — Pathwise AI

| Feature | Status | Functional evidence | Source code | Gap and required change | Complexity | Dependencies | Priority |
|---|---|---|---|---|---|---|---|
| General AI tutor and concept explanations | BROKEN | Unmatched API | chat | Implement authenticated provider chat and safe rendering | H | Provider key and model selection | P1 |
| Context-aware tutoring | PARTIAL | Partial source | chat | Resolve server-authorized lesson and history context | H | Tutor, lesson access | P1 |
| Personalised recommendations [16] | MISSING | Absent | skills | Rank candidates using mastery evidence and course availability | H | Learner projection, catalog | P1 |
| AI quiz generation | MISSING | Absent | quiz | Validate structured draft and require review before publish | H | AI adapter, quiz authoring | P2 |
| AI flashcard generation | MISSING | Absent | chat | Validate structured card and ground in source | M | AI adapter, revision model | P2 |
| Student learning memory | MISSING | Absent | chat | Store scoped preferences and summaries with retention controls | H | Learner profile, privacy | P2 |
| Personalised study planning | MISSING | Absent | chat | Generate feasible schedules against actual goals and time | H | Planner and learner profile | P2 |
| AI coding assistant [12] | MISSING | Absent | chat | Add code and diagnostic context, return teaching-oriented feedback | H | AI adapter, practice or snippet UX | P1 |
| Debugging assistance | MISSING | Absent | chat | Ground responses in authorized submission diagnostics | H | Coding assistant, evaluation | P1 |
| Context-aware progressive hints [13] | MISSING | Absent | chat | Track hint levels, use recent attempts, enforce reveal policy | H | Problem rubric, learner evidence | P1 |
| Progress analysis | MISSING | Absent | progress | Summarize deterministic metric changes with evidence links | H | Worker, mastery projection | P1 |
| Revision assistance | MISSING | Absent | chat | Recommend revision from recall and low-confidence skills | M | Revision schedule, mastery | P2 |
| AI provider integration [19] | MISSING | Absent | chat | Implement server adapter, provider timeout and fallback handling | H | Provider credentials | P1 |
| AI response storage and caching [20] | MISSING | Absent | chat | Store conversation and validated artifacts, scope cache and retention | H | AI context and usage schema | P1 |

## D — Pathwise Practice

| Feature | Status | Functional evidence | Source code | Gap and required change | Complexity | Dependencies | Priority |
|---|---|---|---|---|---|---|---|
| Coding problem catalog | MISSING | Absent | none | Create authored problems and publish searchable catalog | H | Content owners | P1 |
| Problem descriptions | MISSING | Absent | none | Add constrained statement, examples and versioned rubric | M | Problem catalog | P1 |
| Difficulty levels | MISSING | Absent | none | Set versioned challenge difficulty | L | Problem catalog | P1 |
| Topic tags | MISSING | Absent | skills | Map problems to shared Skills | M | Skill taxonomy | P1 |
| Code editor | MISSING | Absent | none | Build accessible editor with language and draft state | M | Problem workflow | P1 |
| Multiple programming languages | MISSING | Absent | none | Specify per-language runtime and quotas | H | Isolated worker | P2 |
| Secure execution | MISSING | Absent | none | Use isolated execution service with strict quotas and no external access | H | Deployment and threat model | P1 |
| Public and hidden tests | MISSING | Absent | none | Version cases and keep hidden data server-side | H | Worker and problem version | P1 |
| Submission history | MISSING | Absent | none | Persist verdict and sanitized diagnostics per user | M | Worker and storage | P1 |
| Problem-solving progress | MISSING | Absent | progress | Project trusted submission outcomes | M | Learning events | P1 |
| AI debugging and progressive hints | MISSING | Absent | chat | Integrate module C tools with submission history | H | Practice, AI and hint policy | P1 |

## E — Pathwise Insights and adaptive learning

| Feature | Status | Functional evidence | Source code | Gap and required change | Complexity | Dependencies | Priority |
|---|---|---|---|---|---|---|---|
| Student activity tracking | PARTIAL | Partial source | progress | Record immutable verified quiz, lesson and practice events | H | Trusted progress and assessments | P1 |
| Persistent learner profiles | MISSING | Absent | skills | Store goals, activity preferences and mastery evidence | H | Identity and learning events | P1 |
| Topic-wise mastery | PARTIAL | Detached source | skills | Integrate model, replace unverified XP with scored evidence and confidence | H | Learning events and taxonomy | P1 |
| Strength and weakness detection | PARTIAL | Detached source | skills | Bring detached gap logic into project and improve evidence rules | H | Mastery and thresholds | P1 |
| Continuous AI progress monitoring [15] | MISSING | Absent | progress | Add durable outbox, worker, versioned analysis and replay | H | Event stream, AI adapter | P1 |
| Performance-based recommendations | MISSING | Absent | skills | Persist reasoned recommendations tied to events | H | Mastery and eligible resources | P1 |
| Difficulty adjustment | MISSING | Absent | none | Define thresholds and allow learner overrides | H | Calibrated performance data | P2 |
| Personalised revision recommendations | MISSING | Absent | skills | Rank weak skills and overdue recall | M | Revision model | P2 |
| Automatic study plan adjustment | MISSING | Absent | none | Replan remaining sessions after meaningful changes | H | Planner and worker | P2 |
| Learning progress summaries | PARTIAL | Partial source | progress | Replace derived placeholders with verified measurements | M | Learning events | P1 |
| Interactive roadmaps and adaptive learning paths | PARTIAL | Detached source | skills | Compile and reconcile curated roadmap, then add learner-specific choices | H | Taxonomy, mastery, eligible content | P2 |

## F — Pathwise Planner

| Feature | Status | Functional evidence | Source code | Gap and required change | Complexity | Dependencies | Priority |
|---|---|---|---|---|---|---|---|
| Goal setting | MISSING | Absent | none | Store goals and scope | M | Learner profile | P2 |
| Available study hours | MISSING | Absent | none | Store timezone and availability windows | M | Learner profile | P2 |
| Target completion dates | MISSING | Absent | none | Validate deadlines and feasibility | L | Goal settings | P2 |
| Skill assessments | PARTIAL | Partial source | quiz | Use diagnostic attempts to initialize mastery | H | Student quiz scoring | P2 |
| Personalised schedules | MISSING | Absent | chat | Build constraint-based scheduling and optional AI explanations | H | Goals, availability and content | P2 |
| Daily tasks | MISSING | Absent | none | Add dated actionable sessions | M | Schedule model | P2 |
| Weekly milestones | MISSING | Absent | none | Aggregate actionable targets and completion rules | M | Schedule model | P2 |
| Study calendar | MISSING | Absent | none | Render sessions in learner timezone | M | Schedule model | P2 |
| Adaptive rescheduling | MISSING | Absent | none | Protect completed work and version edits | H | Schedule, worker | P2 |
| Progress-based plan adjustments | MISSING | Absent | progress | Trigger bounded recalculation from verified outcomes | H | Worker, planner | P2 |
| Study reminders | MISSING | Absent | notice | Schedule deduplicated reminder jobs with preference controls | M | Plan dates, worker | P2 |

## G — Pathwise Revision

| Feature | Status | Functional evidence | Source code | Gap and required change | Complexity | Dependencies | Priority |
|---|---|---|---|---|---|---|---|
| Flashcards | MISSING | Absent | chat | Store decks and validated author/generated cards | M | Revision model | P2 |
| Spaced repetition | MISSING | Absent | none | Track recall outcomes and compute next due time | H | Cards, review events | P2 |
| Revision scheduling | MISSING | Absent | none | Combine due dates and study capacity | M | Recall and planner | P2 |
| Incorrect-answer review | MISSING | Absent | quiz | Persist responses and show authorized feedback | M | Versioned scoring | P2 |
| Weak-topic revision | MISSING | Absent | skills | Map weak skills to published resources | M | Mastery and catalog | P2 |
| Bookmarking | MISSING | Absent | none | Add unique learner/resource bookmarks | L | Resource access | P2 |
| Personal learning notes | MISSING | Absent | none | Add private notes with export/delete support | M | User and lesson access | P2 |
| Recall performance tracking | MISSING | Absent | none | Persist review events and trend projection | M | Card review | P2 |
| Revision reminders | MISSING | Absent | notice | Notify for due sessions with deduplication | M | Revision schedule, worker | P2 |

## H — Instructor intelligence

| Feature | Status | Functional evidence | Source code | Gap and required change | Complexity | Dependencies | Priority |
|---|---|---|---|---|---|---|---|
| Instructor dashboard [17] | PARTIAL | Partial source | instructor | Use owned, bounded aggregate queries | M | Instructor ownership | P1 |
| Course performance and completion analytics [18] | BROKEN | Unmatched API | instructor | Implement missing projections and expose cohort denominators | H | Trusted assessment and progress | P1 |
| Student batches | MISSING | Absent | none | Create Instructor/Course batch model | M | Ownership policy | P1 |
| Batch management | MISSING | Absent | none | Add member CRUD and membership audit | M | Batches, enrollments | P1 |
| Topic-wise batch performance | MISSING | Absent | skills | Aggregate skill outcomes and minimum sample sizes | H | Batch membership, mastery | P1 |
| Batch-level weakness detection [14] | MISSING | Absent | instructor | Implement evidence-based ranking and instructor explanations | H | Batch aggregates, AI adapter | P1 |
| Student risk identification | MISSING | Absent | progress | Define transparent inactivity and performance signals with review | H | Activity, batch policy | P2 |
| Common mistake analysis | MISSING | Absent | quiz | Group question and rubric errors with counts | H | Item responses and test diagnoses | P1 |
| Performance heatmaps | MISSING | Absent | instructor | Render topic/cohort matrix and suppressed cells | M | Batch aggregates | P2 |
| AI teaching recommendations | MISSING | Absent | chat | Generate actionable aggregate-only teaching guidance | H | Batch weakness signals | P2 |
| Exportable reports | MISSING | Absent | instructor | Add authorized bounded exports with privacy controls | M | Analytics and privacy policy | P2 |

## I — Gamification

| Feature | Status | Functional evidence | Source code | Gap and required change | Complexity | Dependencies | Priority |
|---|---|---|---|---|---|---|---|
| XP points | PARTIAL | Split graph | game | Integrate event-backed award path and idempotent ledger | H | Learning events | P2 |
| Badges | PARTIAL | Split graph | game | Reconcile EF seed and deterministic unlock rules | M | Awards ledger and migration | P2 |
| Achievements | PARTIAL | Split graph | game | Verify unlock progress and deduplicate rewards | M | Achievement rules, events | P2 |
| Learning streaks | PARTIAL | Split graph | game | Track real learning days and make summary read-only | M | Event clock, timezone | P2 |
| Daily goals | MISSING | Absent | none | Measure configurable daily goals | M | Learner goals, events | P2 |
| Daily challenges | MISSING | Absent | none | Create versioned daily challenges and eligibility | M | Content and rewards | P3 |
| Weekly challenges | MISSING | Absent | none | Add week periods and cap reward replay | M | Challenge framework | P3 |
| Optional leaderboards | PARTIAL | Split graph | game | Add opt-in, visibility and cohort scope | M | Gamification and privacy | P3 |
| Learning milestones | PARTIAL | Detached source | skills | Persist learner milestone completion tied to evidence | M | Roadmap and mastery | P2 |

## J — Administration

| Feature | Status | Functional evidence | Source code | Gap and required change | Complexity | Dependencies | Priority |
|---|---|---|---|---|---|---|---|
| Admin user management | PARTIAL | Partial source | admin | Wire richer graph as baseline and audit privileged mutations | M | Role integrity | P0 |
| Admin instructor management | PARTIAL | Partial source | admin | Add instructor lifecycle with approval and audit | M | Role management | P1 |
| Admin course management | PARTIAL | Partial source | health | Validate moderation and content history | M | Canonical API | P1 |
| Subscription management | MISSING | Absent | none | Expose read and controlled correction flows | M | Subscription ledger | P2 |
| Pricing configuration | MISSING | Absent | subscription | Manage plans/SKUs with versioned effective prices | M | Commerce catalog | P1 |
| Revenue analytics | MISSING | Absent | health | Use reconciled payment totals and date/currency filters | M | Payment ledger | P2 |
| Payment records | MISSING | Absent | none | Provide audit-friendly transaction views | M | Orders, webhook receipts | P2 |
| AI usage analytics | BROKEN | Unmatched API | aiadmin | Implement admin aggregate endpoint without exposing transcripts | M | Usage ledger | P1 |
| Notifications | COMPLETE | API-backed | notice | Smoke test recipient isolation, pagination and admin send | L | Richer API and DB | P1 |
| System monitoring | MOCKED | Fixture | health | Use health probes and operational metrics | M | Deployment telemetry | P1 |
| Admin dashboard statistics | MOCKED | Fixture | health | Replace static arrays with AdminController.Stats plus recent events | M | Canonical API | P1 |

## Evidence index

Page paths are relative to frontend/src/pages. Other frontend paths are relative to frontend/src. Backend controller names resolve to Backend/src/SKILLabUs.API/Controllers unless marked root or detached. API routes are relative to /api. See the [full route inventory](PROJECT_AUDIT.md#api-inventory).

| Code | Frontend | Backend | Entities | Routes |
|---|---|---|---|---|
| auth | auth/LoginPage.tsx, auth/RegisterPage.tsx, services/api.ts | AuthController, Application/Auth/AuthService.cs, Infrastructure/Auth/JwtService.cs | Users | /auth/{login,register,refresh,logout,me} |
| admin | admin/UsersPage.tsx, services/userService.ts | AdminController | Users | /admin/users, /admin/users/{id}/{role,activate,deactivate} |
| catalog | student/CoursesPage.tsx, student/CourseDetailPage.tsx | CoursesController | Courses, Lessons, LessonMaterials | GET /courses, /courses/{id} |
| author | instructor/InstructorCourseForm.tsx, InstructorCourseList.tsx, LessonManagementPage.tsx | InstructorCoursesController, InstructorLessonsController | Courses, Lessons, LessonMaterials | /instructor/courses, /instructor/courses/{id}/lessons, POST /lessons/{id}/materials |
| enroll | student/CourseDetailPage.tsx | CoursesController | Enrollments, Courses | /courses/enrolled, POST/DELETE /courses/{id}/enroll |
| quiz | instructor/QuizManagementPage.tsx, services/quizService.ts | InstructorQuizzesController, ProgressController | Quizzes, QuizQuestions, QuizAnswers, QuizAttempts | /instructor/quizzes/{id}, /progress/quizzes. Student /quizzes/{id}/submit absent |
| progress | student/ProgressPage.tsx, student/Dashboard.tsx | ProgressController | Enrollments, Lessons, QuizAttempts | /progress/{summary,courses,quizzes}, /progress/lessons/{id} |
| chat | student/GusPage.tsx, components/ai/GusAssistant.tsx, store/chatStore.ts | No server. ai/tutor/README.md | None | POST /gus/chat absent |
| aiadmin | admin/AIMonitoringPage.tsx | No handler | None | GET /admin/ai/stats absent |
| subscription | student/CourseDetailPage.tsx | CoursesController (free enrollment only) | Courses.Price, Enrollments | /courses/{id}/enroll only |
| skills | student/SkillPathPage.tsx, RoadmapPage.tsx, SkillDetailPage.tsx, services/skillService.ts | Detached SkillsController, SkillPathsController, RoadmapsController, SkillTrackingController | Skills, SkillProgresses, SkillMasteryEvents, SkillPaths, Roadmaps | /skills, /skills/{my-progress,gap-analysis}, /roadmaps, /skill-paths (detached) |
| instructor | instructor/Dashboard.tsx, InstructorAnalyticsPage.tsx, services/analyticsService.ts | CoursesController, InstructorCoursesController. No analytics handler | Courses, Enrollments, QuizAttempts | GET /courses. /instructor/analytics/{summary,courses,enrollments} and /instructor/courses/{id}/students absent |
| game | student/GamificationPage.tsx, components/student/StreakWidget.tsx, services/gamificationService.ts | Root API GamificationController, detached SkillTrackingController | Badges, Achievements, UserBadges, UserAchievements, Streaks, SkillMasteryEvents | /gamification/{badges,achievements,streak,my-summary,leaderboard,check} (root only) |
| health | admin/Dashboard.tsx, admin/CoursesPage.tsx | AdminController | Users, Courses, Enrollments | GET /admin/stats, /admin/courses, moderation mutations |
| notice | components/common/NotificationPanel.tsx, services/notificationService.ts | NotificationsControllers.cs | Notifications | /notifications, /notifications/{unread-count,read-all,clear-read,send}, /notifications/{id} |
| none | None | None | None | None |
