-- Seed default roles
INSERT INTO "Roles" ("RoleName", "Description") VALUES
  ('Student',       'Platform learner who enrolls in courses and tracks progress.'),
  ('Instructor',    'Content creator who builds courses and manages lessons.'),
  ('Administrator', 'System administrator with full platform access.'),
  ('AI Assistant',  'AI tutor agent account used for automated interactions.')
ON CONFLICT DO NOTHING;
