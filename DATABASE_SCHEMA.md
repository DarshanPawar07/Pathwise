# Pathwise database schema

PostgreSQL and EF Core are the canonical persistence path. Migrations are in Backend/src/SKILLabUs.Persistence/Migrations. The initial graph and differences from handwritten SQL are explained in the [original audit](PROJECT_AUDIT.md#database-lineage-and-integrity).

```mermaid
erDiagram
    USERS ||--o{ COURSES : authors
    USERS ||--o{ ENROLLMENTS : enrolls
    COURSES ||--o{ ENROLLMENTS : has
    COURSES ||--o{ LESSONS : contains
    LESSONS ||--o{ LESSON_MATERIALS : contains
    ENROLLMENTS ||--o{ LESSON_COMPLETIONS : records
    LESSONS ||--o{ LESSON_COMPLETIONS : referenced_by
    COURSES ||--o{ QUIZZES : contains
    QUIZZES ||--o{ QUIZ_QUESTIONS : contains
    QUIZ_QUESTIONS ||--o{ QUIZ_ANSWERS : contains
    QUIZZES ||--o{ QUIZ_ATTEMPTS : attempted_in
    USERS ||--o{ QUIZ_ATTEMPTS : makes
```

The TrackLessonCompletion migration adds LessonCompletions keyed by EnrollmentId and LessonId, with a timestamp and cascading foreign keys. The unique Enrollments index enforces one learner enrollment per course. Older completion percentages remain in Enrollments. Before updating a pre-existing database, review duplicate pairs with:

```sql
SELECT "UserId", "CourseId", COUNT(*)
FROM "Enrollments"
GROUP BY "UserId", "CourseId"
HAVING COUNT(*) > 1;
```

If duplicates exist, reconcile them with an authorized data owner before applying the migration. Fresh databases can follow [local setup](README.md). Legacy refresh tokens in Users no longer match the hashed rotation protocol and require a fresh sign-in.


### Quiz sessions

The StudentQuizSessions migration adds a quiz/user session table with the start time, optional deadline, frozen quiz snapshot, scored item evidence, and a nullable foreign key to QuizAttempts. The learner's start and submit operations serialize through the enrollment row. The existing QuizAttempts table remains the source for progress reports and scored attempt history.

### Named batches

CourseBatches stores the course reference, display name and normalized name key. An index enforces a unique name key per course. CourseBatchMembers references a batch and an enrollment and uses that pair as its composite primary key. Both foreign keys cascade on deletion. The API checks that an enrollment belongs to the batch's course before creating membership.

### Planner and Revision

CourseStudyPlans stores one set of preferences per enrollment. QuizRevisions stores due date, interval, review count and the last examined attempt per enrollment and quiz. Both use cascading enrollment foreign keys. The study calendar is calculated on demand from verified lesson completions, published coursework and current revision dates.

### Uploaded files

StoredUploads contains the storage key, content type, size, and optional link to LessonMaterials. StoredUploadChunks contains the file bytes in ordered 4 MiB chunks. A private upload and its chunks are deleted by cascade when its lesson material is deleted. Thumbnail URLs remain public, while lesson downloads continue to require course authorization. New uploads use binary PostgreSQL COPY inside a single transaction so incomplete writes are rolled back.
