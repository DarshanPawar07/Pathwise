# Pathwise test backlog

Run these checks together after the remaining feature work is finished. Use a disposable database, separate provider test accounts, and fresh learner, instructor and admin accounts.

- [x] Apply migrations on empty and populated disposable PostgreSQL. Existing fixture courses, attempts, uploads and legacy Plus orders survived the upgrade.
- [x] Run frontend and backend builds, the foundation suite, and `scripts/test-billing-ai.ps1`.
- [ ] Check mobile, tablet and desktop navigation, dialogs, keyboard access, dark mode, loading and error states.
- [ ] Verify role, course ownership, enrollment, and cross-account isolation on every new endpoint.
- [ ] Topic mastery: tagged and legacy quizzes, repeats, unanswered questions, unpublished courses, no history, and recommendations after new attempts.
- [ ] Coding practice: starter code, public examples, hidden test inputs, supported languages, correct/wrong answers, compilation errors, timeouts, provider failure, and private submission history. Check execution CPU, memory, network and filesystem isolation in the judge environment.
- [ ] Razorpay: browser test payment, cancellation, capture, duplicate callbacks, webhook retries and full refund. Confirm entitlement expiry and revocation.
- [ ] Recurring Plus: sandbox authorization, scheduled renewal, payment failure, cancellation, and retries. Confirm existing passes remain usable.
- [ ] Course purchases: verify free courses, price changes, captured payments, enrollment, refunds and access after refund.
- [ ] Planner: multiple courses, overlapping days, date boundaries, UTC, weekdays-only preferences, and unscheduled work.
- [ ] Revision: due reminders, flashcards, missing assessments, and AI explanations without revealing an active quiz answer key.
- [ ] AI: free tutor, Plus gate, provider outages and rate limits, pasted code, opt-in learner context, and privacy defaults.
- [ ] Deployment: staging HTTPS, Razorpay webhook routing, migration procedure, service isolation, and demo seed.

## Existing feature regression checks

- [ ] Authentication and accounts: registration, sign-in, invalid credentials, token expiry, password reset, and student, instructor and admin permissions.
- [ ] Admin: user management, role changes, disabled accounts, course visibility and review of usage analytics.
- [ ] Catalog and course management: discovery, draft and publish, instructor ownership, lesson ordering, attachments, and free enrollment.
- [ ] Uploads: verify thumbnails, videos and attachments persist across an API restart, confirm the intended size ceiling, check playback ranges and reject unauthorized downloads.
- [ ] Learning: complete lessons, confirm durable progress, start and submit quizzes, enforce attempt limits and verify scoring and feedback.
- [ ] Instructor analytics: compare named batches, change membership, verify assessment and completion aggregates, enforce the reporting minimum, and check results after a learner unenrolls.
- [ ] Check notifications, XP, badges and streaks where enabled, including repeated events and refresh.
- [ ] Record the environment, expected and actual result, and any defects for each run before signing off.

## Latest local results

- Passed both production builds and all three foundation tests on disposable PostgreSQL. The suite caught and verified a fix for quiz creation with ASP.NET record validation metadata. Added checks for tagged and untagged mastery, private flashcards, and concurrent flashcard reviews.
- Simulated providers passed one-time Plus activation and refund, paid-course enrollment and revocation, subscription capture and renewal, and judge verdicts and outages. A real Razorpay sandbox order was created and read back in the unpaid state. No money moved. OpenAI completed a synthetic Responses API request with the configured model.
- The configured Neon database was outside the disposable test runs. Apply the migration first on a development or staging database when preparing a deployment.
- Remaining live checks require a Razorpay test-mode monthly plan, HTTPS webhook endpoints and a hosted checkout session. Judge execution and isolation need a configured test Judge0 instance. The standalone API probes and fixture HTTP tests cover different parts of the integration.
- Keep the unchecked backlog items open for coverage beyond these tests, including a staging smoke run, maximum-sized uploads, and regression cases that have no automated assertions.

### Still open after local integration

- Razorpay hosted checkout in a browser, abandon and resume, real test webhook delivery and provider-side retry, and full test-mode renewal/cancellation lifecycle.
- Judge0 execution against actual Python and JavaScript runtimes, plus operational verification of execution limits and isolation.
- Staging HTTPS and seed verification, full-size upload and persistence across restart, expired-token and disabled-account edge cases, and complete notification and gamification regressions.
- Additional learning edge cases such as multi-course date overlap and advanced calendar boundaries, price changes during checkout, and broader page-by-page responsiveness and keyboard coverage.

- Browser smoke passed in Chromium at 390, 820 and 1440 pixels. It covers student navigation, the theme toggle, layout overflow and the Coding Practice service error. The admin Manage menu stayed in the phone viewport and passed keyboard open and dismiss checks.
- The final combined integration run exited successfully. Provider-dependent and broader regression checks remain open above.
