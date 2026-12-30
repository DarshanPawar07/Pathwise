# Pathwise API

The canonical API is under /api, with a development schema at /openapi/v1.json. Use Bearer access tokens on protected routes. See the [original route audit](PROJECT_AUDIT.md#api-inventory) for retained routes and [implementation progress](IMPLEMENTATION_PROGRESS.md) for verification.

| Method and route | Access and contract |
|---|---|
| POST /auth/register | Valid public input creates a student. Returns accessToken, expiresIn and user, and sets the refresh cookie. |
| POST /auth/login | Returns the same session shape and sets a refresh cookie. |
| POST /auth/refresh | Requires the HttpOnly cookie and X-Pathwise-Refresh: 1 header. Rotates the old token. |
| POST /auth/logout | Bearer token. Clears the stored refresh token and refresh cookie. |
| GET /auth/me | Returns the signed-in account DTO. |
| GET /courses and /courses/{id} | Published catalog and lesson metadata. Authorized viewers receive protected material links. |
| POST and DELETE /courses/{id}/enroll | Student. Duplicate enrollment returns 409. |
| PATCH /instructor/courses/{id}/publish or /unpublish | Instructor and owned course. Sets the requested publication state. |
| GET /lessons/materials/{id} | Owner, administrator or enrolled learner with published access. Returns an attachment. |
| POST /progress/lessons/{id}/complete | Signed-in, enrolled user and published lesson/course. Repeating completion is idempotent. |
| GET /progress/lessons/{id} | Reports recorded completion for the authenticated learner. |
| GET /instructor/analytics/summary, /courses or /enrollments under /instructor/analytics | Instructor. Summary uses owned courses, enrollment totals and completion. Monthly series uses UTC. |
| GET /instructor/courses/{id}/students | Instructor and owned course. Returns up to 100 enrollment rows with measured completion and recorded quiz averages. |
| GET /admin/stats | Admin. Returns database-backed platform counts. |
| GET /health/live and /health/ready | Process and database checks. Readiness returns 503 when the database connection fails. |

Health checks confirm connectivity. Tests that exercise actual tables are needed to confirm that migrations ran. See [testing](TESTING.md).


### Student assessment routes

| Method and route | Contract |
|---|---|
| GET /courses/{courseId}/quizzes | Published assessment list for an enrolled student. |
| POST /quizzes/{quizId}/start | Starts or reopens an active session. Returns its id, deadline, prompts and public options. |
| POST /quizzes/{quizId}/submit | Accepts a sessionId and answers with questionId plus optionId or text. Returns the persisted score and pass status. |
| GET /quizzes/{quizId}/attempts | Up to 50 scored results for the current student. |
| GET /courses/{courseId}/quiz-insights | Latest below-pass results for the current student and published course. |

All routes require the Student role and an active course enrollment. A submitted attempt is idempotent, and an expired attempt or exhausted attempt limit returns 409.

| Method and route | Contract |
|---|---|
| GET /instructor/courses/{courseId}/question-insights | Owning instructor only. Returns counts and accuracy for up to 20 low-accuracy questions across eligible assessment versions. Includes the window, minimum distinct learner count, threshold and report status. |

### Course batch routes

| Method and route | Contract |
|---|---|
| GET /instructor/courses/{courseId}/batches | Lists owned course batches and their comparison metrics. |
| POST /instructor/courses/{courseId}/batches | Creates a unique named batch. JSON body contains name. |
| PUT /instructor/courses/{courseId}/batches/{batchId}/members/{userId} | Adds a current course enrollment to the batch. Safe to repeat. |
| DELETE /instructor/courses/{courseId}/batches/{batchId}/members/{userId} | Removes the member. Safe to repeat. |
| GET /instructor/courses/{courseId}/question-insights?batchId={batchId} | Filters the existing question report to current batch members. |

### Course study routes

| Method and route | Contract |
|---|---|
| GET /courses/{courseId}/study | Returns the learner's saved planning preferences, dated blocks, unscheduled minutes, and quiz revision queue. |
| PUT /courses/{courseId}/study/preferences | Saves minutesPerDay from 15 to 240, targetDate within 90 days, and weekdaysOnly. |
| POST /courses/{courseId}/study/revision/{quizId}/review | Records recalled with the current attemptId and reviewCount. Returns the next due date and interval. Stale submissions return 409. |

All routes require the Student role, a published course, and a current enrollment.

GET /courses/{courseId}/study/revision/{quizId}/prompts returns the missed question prompts from the learner's latest scored session. It omits answer choices and answer keys.
