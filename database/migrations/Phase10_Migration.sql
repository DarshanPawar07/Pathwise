-- ============================================================
-- Phase 10: Gamification System — Migration Script
-- SKILLabUs | PostgreSQL | Run AFTER Phase 9
-- ============================================================

CREATE TABLE IF NOT EXISTS "Badges" (
    "Id"          SERIAL PRIMARY KEY,
    "Name"        VARCHAR(100) NOT NULL,
    "Description" TEXT NOT NULL,
    "IconEmoji"   VARCHAR(10)  NOT NULL DEFAULT '🏅',
    "Rarity"      VARCHAR(20)  NOT NULL DEFAULT 'Common',
    "Category"    VARCHAR(50)  NOT NULL DEFAULT 'General',
    "RequiredXp"  INT          NOT NULL DEFAULT 0,
    "IsSecret"    BOOLEAN      NOT NULL DEFAULT FALSE,
    "CreatedAt"   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "Achievements" (
    "Id"            SERIAL PRIMARY KEY,
    "Name"          VARCHAR(100) NOT NULL,
    "Description"   TEXT         NOT NULL,
    "IconEmoji"     VARCHAR(10)  NOT NULL DEFAULT '⭐',
    "Category"      VARCHAR(50)  NOT NULL DEFAULT 'General',
    "TargetValue"   INT          NOT NULL DEFAULT 1,
    "MetricKey"     VARCHAR(50)  NOT NULL,
    "XpReward"      INT          NOT NULL DEFAULT 50,
    "IsSecret"      BOOLEAN      NOT NULL DEFAULT FALSE,
    "CreatedAt"     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "UserBadges" (
    "Id"        SERIAL PRIMARY KEY,
    "UserId"    INT         NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "BadgeId"   INT         NOT NULL REFERENCES "Badges"("Id") ON DELETE CASCADE,
    "EarnedAt"  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT "UQ_UserBadge" UNIQUE ("UserId", "BadgeId")
);

CREATE TABLE IF NOT EXISTS "UserAchievements" (
    "Id"              SERIAL PRIMARY KEY,
    "UserId"          INT         NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "AchievementId"   INT         NOT NULL REFERENCES "Achievements"("Id") ON DELETE CASCADE,
    "CurrentValue"    INT         NOT NULL DEFAULT 0,
    "IsCompleted"     BOOLEAN     NOT NULL DEFAULT FALSE,
    "CompletedAt"     TIMESTAMPTZ,
    "UpdatedAt"       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT "UQ_UserAchievement" UNIQUE ("UserId", "AchievementId")
);

CREATE TABLE IF NOT EXISTS "Streaks" (
    "Id"               SERIAL PRIMARY KEY,
    "UserId"           INT         NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "CurrentStreak"    INT         NOT NULL DEFAULT 0,
    "LongestStreak"    INT         NOT NULL DEFAULT 0,
    "LastActivityDate" DATE        NOT NULL DEFAULT CURRENT_DATE,
    "UpdatedAt"        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT "UQ_UserStreak" UNIQUE ("UserId")
);

CREATE INDEX IF NOT EXISTS "IX_UserBadges_UserId"        ON "UserBadges"("UserId");
CREATE INDEX IF NOT EXISTS "IX_UserAchievements_UserId"  ON "UserAchievements"("UserId");
CREATE INDEX IF NOT EXISTS "IX_Streaks_UserId"           ON "Streaks"("UserId");

INSERT INTO "Badges" ("Name","Description","IconEmoji","Rarity","Category","RequiredXp","IsSecret") VALUES
  ('First Steps',       'Earn your first 10 XP',                  '👣','Common',   'Skills', 10,   FALSE),
  ('Knowledge Seeker',  'Earn 500 XP across all skills',          '📚','Common',   'Skills', 500,  FALSE),
  ('Skilled',           'Earn 1,000 XP across all skills',        '🎯','Rare',     'Skills', 1000, FALSE),
  ('Expert Learner',    'Earn 2,500 XP across all skills',        '🧠','Epic',     'Skills', 2500, FALSE),
  ('Grandmaster',       'Earn 5,000 XP across all skills',        '👑','Legendary','Skills', 5000, FALSE),
  ('On a Roll',         'Maintain a 3-day learning streak',       '🔥','Common',   'Streak', 0,    FALSE),
  ('Week Warrior',      'Maintain a 7-day learning streak',       '⚡','Rare',     'Streak', 0,    FALSE),
  ('Unstoppable',       'Maintain a 30-day learning streak',      '🌊','Epic',     'Streak', 0,    FALSE),
  ('Legendary Streak',  'Maintain a 100-day learning streak',     '💎','Legendary','Streak', 0,    FALSE),
  ('Quiz Rookie',       'Pass your first quiz',                   '✅','Common',   'Quiz',   0,    FALSE),
  ('Perfect Score',     'Get 100% on any quiz',                   '💯','Rare',     'Quiz',   0,    FALSE),
  ('Quiz Master',       'Pass 10 quizzes',                        '🏆','Epic',     'Quiz',   0,    FALSE),
  ('Course Complete',   'Complete your first course',             '🎓','Common',   'Course', 0,    FALSE),
  ('Committed',         'Complete 3 courses',                     '📖','Rare',     'Course', 0,    FALSE),
  ('Dedicated Scholar', 'Complete 10 courses',                    '🌟','Legendary','Course', 0,    FALSE),
  ('Night Owl',         'Complete a lesson after midnight',       '🦉','Rare',     'General',0,    TRUE),
  ('Speed Runner',      'Complete a course in under 24 hours',    '⚡','Epic',     'Course', 0,    TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO "Achievements" ("Name","Description","IconEmoji","Category","TargetValue","MetricKey","XpReward","IsSecret") VALUES
  ('XP Collector',   'Earn a total of 100 XP',        '⭐','Skills', 100,  'total_xp',          25,  FALSE),
  ('XP Hunter',      'Earn a total of 1,000 XP',      '🌟','Skills', 1000, 'total_xp',          100, FALSE),
  ('XP Legend',      'Earn a total of 5,000 XP',      '💫','Skills', 5000, 'total_xp',          500, FALSE),
  ('First Mastery',  'Master your first skill',       '🎯','Skills', 1,    'skills_mastered',   50,  FALSE),
  ('Multi-Talented', 'Master 3 different skills',     '🧩','Skills', 3,    'skills_mastered',   150, FALSE),
  ('Skill Collector','Master 5 different skills',     '🏅','Skills', 5,    'skills_mastered',   300, FALSE),
  ('First Graduate', 'Complete 1 course',             '🎓','Course', 1,    'courses_completed', 50,  FALSE),
  ('Scholar',        'Complete 5 courses',            '📚','Course', 5,    'courses_completed', 200, FALSE),
  ('Quiz Starter',   'Pass 1 quiz',                   '✅','Quiz',   1,    'quizzes_passed',    25,  FALSE),
  ('Quiz Champion',  'Pass 25 quizzes',               '🏆','Quiz',   25,   'quizzes_passed',    250, FALSE),
  ('Perfectionist',  'Get a perfect score 3 times',   '💯','Quiz',   3,    'perfect_scores',    150, FALSE),
  ('Consistent',     'Reach a 7-day streak',          '🔥','Streak', 7,    'streak_days',       75,  FALSE),
  ('Dedicated',      'Reach a 30-day streak',         '⚡','Streak', 30,   'streak_days',       300, FALSE),
  ('Lessons Learned','Complete 50 lessons',           '📖','General',50,   'lessons_completed', 200, FALSE)
ON CONFLICT DO NOTHING;