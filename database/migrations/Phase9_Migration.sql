-- ============================================================
-- Phase 9: Skill-Based Learning System — Migration Script
-- SKILLabUs | PostgreSQL | Raw SQL (no EF migrations)
-- ============================================================

-- 1. SKILL CATEGORIES
CREATE TABLE IF NOT EXISTS "SkillCategories" (
    "Id"          SERIAL PRIMARY KEY,
    "Name"        VARCHAR(100) NOT NULL,
    "Description" TEXT,
    "IconUrl"     VARCHAR(500),
    "CreatedAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. SKILLS
CREATE TABLE IF NOT EXISTS "Skills" (
    "Id"              SERIAL PRIMARY KEY,
    "Name"            VARCHAR(200) NOT NULL,
    "Description"     TEXT,
    "CategoryId"      INT NOT NULL REFERENCES "SkillCategories"("Id") ON DELETE RESTRICT,
    "IconUrl"         VARCHAR(500),
    "MaxXp"           INT NOT NULL DEFAULT 100,
    "CreatedAt"       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "UpdatedAt"       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. SKILL DEPENDENCIES (DAG: prerequisite → target)
CREATE TABLE IF NOT EXISTS "SkillDependencies" (
    "Id"               SERIAL PRIMARY KEY,
    "SkillId"          INT NOT NULL REFERENCES "Skills"("Id") ON DELETE CASCADE,
    "PrerequisiteId"   INT NOT NULL REFERENCES "Skills"("Id") ON DELETE CASCADE,
    CONSTRAINT "UQ_SkillDep" UNIQUE ("SkillId", "PrerequisiteId"),
    CONSTRAINT "CHK_NoCycleSelf" CHECK ("SkillId" <> "PrerequisiteId")
);

-- 4. COURSE → SKILL MAPPING (many-to-many with XP weight)
CREATE TABLE IF NOT EXISTS "CourseSkills" (
    "Id"        SERIAL PRIMARY KEY,
    "CourseId"  INT NOT NULL REFERENCES "Courses"("Id") ON DELETE CASCADE,
    "SkillId"   INT NOT NULL REFERENCES "Skills"("Id") ON DELETE CASCADE,
    "XpWeight"  INT NOT NULL DEFAULT 1,
    CONSTRAINT "UQ_CourseSkill" UNIQUE ("CourseId", "SkillId")
);

-- 5. LESSON → SKILL MAPPING
CREATE TABLE IF NOT EXISTS "LessonSkills" (
    "Id"        SERIAL PRIMARY KEY,
    "LessonId"  INT NOT NULL REFERENCES "Lessons"("Id") ON DELETE CASCADE,
    "SkillId"   INT NOT NULL REFERENCES "Skills"("Id") ON DELETE CASCADE,
    CONSTRAINT "UQ_LessonSkill" UNIQUE ("LessonId", "SkillId")
);

-- 6. SKILL PROGRESS (per student per skill — XP accumulator)
CREATE TABLE IF NOT EXISTS "SkillProgress" (
    "Id"             SERIAL PRIMARY KEY,
    "UserId"         INT NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "SkillId"        INT NOT NULL REFERENCES "Skills"("Id") ON DELETE CASCADE,
    "CurrentXp"      INT NOT NULL DEFAULT 0,
    "MasteryScore"   NUMERIC(5,2) NOT NULL DEFAULT 0,
    "SkillLevel"     VARCHAR(20) NOT NULL DEFAULT 'Beginner',
    "LastUpdated"    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT "UQ_UserSkill" UNIQUE ("UserId", "SkillId")
);

-- 7. SKILL MASTERY EVENTS (audit log of XP gains)
CREATE TABLE IF NOT EXISTS "SkillMasteryEvents" (
    "Id"          SERIAL PRIMARY KEY,
    "UserId"      INT NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "SkillId"     INT NOT NULL REFERENCES "Skills"("Id") ON DELETE CASCADE,
    "XpEarned"    INT NOT NULL,
    "Source"      VARCHAR(50) NOT NULL,   -- 'LessonComplete','QuizPass','QuizPerfect','CourseComplete'
    "SourceId"    INT,                     -- lessonId / quizAttemptId / enrollmentId
    "EarnedAt"    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. SKILL PATHS
CREATE TABLE IF NOT EXISTS "SkillPaths" (
    "Id"               SERIAL PRIMARY KEY,
    "Title"            VARCHAR(200) NOT NULL,
    "Description"      TEXT,
    "Difficulty"       VARCHAR(20) NOT NULL DEFAULT 'Beginner',
    "EstimatedHours"   INT NOT NULL DEFAULT 0,
    "IconUrl"          VARCHAR(500),
    "IsPublished"      BOOLEAN NOT NULL DEFAULT FALSE,
    "CreatedAt"        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "UpdatedAt"        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. SKILL PATH ITEMS (ordered skills within a path)
CREATE TABLE IF NOT EXISTS "SkillPathItems" (
    "Id"          SERIAL PRIMARY KEY,
    "PathId"      INT NOT NULL REFERENCES "SkillPaths"("Id") ON DELETE CASCADE,
    "SkillId"     INT NOT NULL REFERENCES "Skills"("Id") ON DELETE CASCADE,
    "OrderIndex"  INT NOT NULL DEFAULT 0,
    CONSTRAINT "UQ_PathSkill" UNIQUE ("PathId", "SkillId")
);

-- 10. ROADMAPS
CREATE TABLE IF NOT EXISTS "Roadmaps" (
    "Id"          SERIAL PRIMARY KEY,
    "Title"       VARCHAR(200) NOT NULL,
    "Description" TEXT,
    "Goal"        VARCHAR(300),
    "IsPublished" BOOLEAN NOT NULL DEFAULT FALSE,
    "CreatedAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "UpdatedAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. ROADMAP PHASES (groups skill paths with ordering)
CREATE TABLE IF NOT EXISTS "RoadmapPhases" (
    "Id"          SERIAL PRIMARY KEY,
    "RoadmapId"   INT NOT NULL REFERENCES "Roadmaps"("Id") ON DELETE CASCADE,
    "Title"       VARCHAR(200) NOT NULL,
    "Description" TEXT,
    "PhaseOrder"  INT NOT NULL DEFAULT 0,
    "PathId"      INT REFERENCES "SkillPaths"("Id") ON DELETE SET NULL
);

-- 12. ROADMAP MILESTONES
CREATE TABLE IF NOT EXISTS "RoadmapMilestones" (
    "Id"          SERIAL PRIMARY KEY,
    "RoadmapId"   INT NOT NULL REFERENCES "Roadmaps"("Id") ON DELETE CASCADE,
    "PhaseId"     INT REFERENCES "RoadmapPhases"("Id") ON DELETE SET NULL,
    "Title"       VARCHAR(200) NOT NULL,
    "Description" TEXT,
    "OrderIndex"  INT NOT NULL DEFAULT 0
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS "IX_SkillProgress_UserId"   ON "SkillProgress"("UserId");
CREATE INDEX IF NOT EXISTS "IX_SkillProgress_SkillId"  ON "SkillProgress"("SkillId");
CREATE INDEX IF NOT EXISTS "IX_SkillMasteryEvents_UserId" ON "SkillMasteryEvents"("UserId","SkillId");
CREATE INDEX IF NOT EXISTS "IX_CourseSkills_CourseId"  ON "CourseSkills"("CourseId");
CREATE INDEX IF NOT EXISTS "IX_CourseSkills_SkillId"   ON "CourseSkills"("SkillId");
CREATE INDEX IF NOT EXISTS "IX_SkillPathItems_PathId"  ON "SkillPathItems"("PathId");
CREATE INDEX IF NOT EXISTS "IX_RoadmapPhases_RoadmapId" ON "RoadmapPhases"("RoadmapId");

-- ============================================================
-- SEED DATA — Skill Categories
-- ============================================================
INSERT INTO "SkillCategories" ("Name","Description") VALUES
  ('Web Development',  'Frontend, backend, and full-stack web skills'),
  ('Data & AI',        'Machine learning, data analysis, and AI skills'),
  ('DevOps',           'Deployment, CI/CD, and infrastructure skills'),
  ('Design',           'UI/UX, graphic design, and prototyping skills'),
  ('Soft Skills',      'Communication, leadership, and collaboration')
ON CONFLICT DO NOTHING;

-- ============================================================
-- SEED DATA — Skills (Web Development)
-- ============================================================
INSERT INTO "Skills" ("Name","Description","CategoryId","MaxXp") VALUES
  ('HTML Fundamentals',      'Document structure, semantic HTML5 elements',    1, 200),
  ('CSS Fundamentals',       'Selectors, box model, layout, responsive design', 1, 200),
  ('JavaScript Basics',      'Variables, functions, DOM, events, ES6+',        1, 300),
  ('TypeScript',             'Type system, interfaces, generics',               1, 250),
  ('React',                  'Components, hooks, state management, JSX',        1, 350),
  ('ASP.NET Core',           '.NET web API, middleware, dependency injection',  1, 350),
  ('PostgreSQL',             'SQL, schema design, queries, indexing',           1, 300),
  ('Docker & Deployment',    'Containers, docker-compose, CI/CD pipelines',    3, 300)
ON CONFLICT DO NOTHING;

-- ============================================================
-- SEED DATA — Skill Dependencies
-- (CSS depends on HTML, JS depends on HTML+CSS, TS on JS, React on TS+JS)
-- ============================================================
INSERT INTO "SkillDependencies" ("SkillId","PrerequisiteId")
SELECT s.id, p.id FROM "Skills" s, "Skills" p
WHERE (s."Name"='CSS Fundamentals'    AND p."Name"='HTML Fundamentals')
   OR (s."Name"='JavaScript Basics'   AND p."Name"='HTML Fundamentals')
   OR (s."Name"='JavaScript Basics'   AND p."Name"='CSS Fundamentals')
   OR (s."Name"='TypeScript'          AND p."Name"='JavaScript Basics')
   OR (s."Name"='React'               AND p."Name"='TypeScript')
   OR (s."Name"='React'               AND p."Name"='JavaScript Basics')
   OR (s."Name"='ASP.NET Core'        AND p."Name"='JavaScript Basics')
   OR (s."Name"='Docker & Deployment' AND p."Name"='ASP.NET Core')
   OR (s."Name"='Docker & Deployment' AND p."Name"='PostgreSQL')
ON CONFLICT DO NOTHING;

-- ============================================================
-- SEED DATA — Skill Paths
-- ============================================================
INSERT INTO "SkillPaths" ("Title","Description","Difficulty","EstimatedHours","IsPublished") VALUES
  ('Web Foundations',      'Master HTML and CSS to build structured, styled web pages', 'Beginner',     10, TRUE),
  ('JavaScript Mastery',   'From basics to advanced JS and TypeScript',                 'Intermediate', 20, TRUE),
  ('React Development',    'Build modern reactive UIs with React and TypeScript',        'Intermediate', 25, TRUE),
  ('Backend with .NET',    'Build REST APIs with ASP.NET Core and PostgreSQL',          'Advanced',     30, TRUE),
  ('Full Stack Deployment','Containerize and deploy your full-stack app',               'Advanced',     15, TRUE)
ON CONFLICT DO NOTHING;

-- Populate SkillPathItems for each path
INSERT INTO "SkillPathItems" ("PathId","SkillId","OrderIndex")
SELECT p."Id", s."Id",
  CASE s."Name"
    WHEN 'HTML Fundamentals' THEN 1
    WHEN 'CSS Fundamentals'  THEN 2
  END
FROM "SkillPaths" p, "Skills" s
WHERE p."Title"='Web Foundations'
  AND s."Name" IN ('HTML Fundamentals','CSS Fundamentals')
ON CONFLICT DO NOTHING;

INSERT INTO "SkillPathItems" ("PathId","SkillId","OrderIndex")
SELECT p."Id", s."Id",
  CASE s."Name"
    WHEN 'JavaScript Basics' THEN 1
    WHEN 'TypeScript'        THEN 2
  END
FROM "SkillPaths" p, "Skills" s
WHERE p."Title"='JavaScript Mastery'
  AND s."Name" IN ('JavaScript Basics','TypeScript')
ON CONFLICT DO NOTHING;

INSERT INTO "SkillPathItems" ("PathId","SkillId","OrderIndex")
SELECT p."Id", s."Id", 1
FROM "SkillPaths" p, "Skills" s
WHERE p."Title"='React Development' AND s."Name"='React'
ON CONFLICT DO NOTHING;

INSERT INTO "SkillPathItems" ("PathId","SkillId","OrderIndex")
SELECT p."Id", s."Id",
  CASE s."Name"
    WHEN 'ASP.NET Core' THEN 1
    WHEN 'PostgreSQL'   THEN 2
  END
FROM "SkillPaths" p, "Skills" s
WHERE p."Title"='Backend with .NET'
  AND s."Name" IN ('ASP.NET Core','PostgreSQL')
ON CONFLICT DO NOTHING;

INSERT INTO "SkillPathItems" ("PathId","SkillId","OrderIndex")
SELECT p."Id", s."Id", 1
FROM "SkillPaths" p, "Skills" s
WHERE p."Title"='Full Stack Deployment' AND s."Name"='Docker & Deployment'
ON CONFLICT DO NOTHING;

-- ============================================================
-- SEED DATA — Full Stack Developer Roadmap
-- ============================================================
INSERT INTO "Roadmaps" ("Title","Description","Goal","IsPublished") VALUES
  ('Full Stack Developer','Go from zero to a deployed full-stack application','Ship a production-ready web app',TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO "RoadmapPhases" ("RoadmapId","Title","Description","PhaseOrder","PathId")
SELECT r."Id", ph.title, ph.description, ph.ord, sp."Id"
FROM "Roadmaps" r
CROSS JOIN (VALUES
  ('Phase 1: Web Foundations',    'HTML & CSS', 1, 'Web Foundations'),
  ('Phase 2: JavaScript',         'JavaScript & TypeScript', 2, 'JavaScript Mastery'),
  ('Phase 3: React Frontend',     'Modern UI with React', 3, 'React Development'),
  ('Phase 4: Backend Development','APIs with .NET & PostgreSQL', 4, 'Backend with .NET'),
  ('Phase 5: Deployment',         'Docker & CI/CD', 5, 'Full Stack Deployment')
) AS ph(title, description, ord, pathTitle)
JOIN "SkillPaths" sp ON sp."Title" = ph.pathTitle
WHERE r."Title"='Full Stack Developer'
ON CONFLICT DO NOTHING;
