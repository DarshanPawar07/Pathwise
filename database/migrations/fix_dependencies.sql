INSERT INTO "SkillDependencies" ("SkillId","PrerequisiteId")
SELECT s."Id", p."Id" FROM "Skills" s, "Skills" p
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
