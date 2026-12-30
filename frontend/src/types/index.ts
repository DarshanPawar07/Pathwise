// â”€â”€â”€ Auth â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  accessToken: string;
  expiresIn: number;
  user: UserResponse;
}

// â”€â”€â”€ Users â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface UserResponse {
  id: number;
  fullName: string;
  email: string;
  roleName: 'Student' | 'Instructor' | 'Admin';
  status: string;
  profilePictureUrl?: string;
  createdAt: string;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  profilePictureUrl?: string;
}

// â”€â”€â”€ Courses â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface CourseResponse {
  id: number;
  courseTitle: string;
  description?: string;
  category: string;
  difficultyLevel: DifficultyLevel;
  isPublished: boolean;
  instructorName: string;
  instructorId: number;
  totalLessons: number;
  thumbnailUrl?: string;
  rating?: number;
  totalStudents?: number;
  estimatedDuration?: string;
  price?: number;
  createdAt: string;
}

export interface CreateCourseRequest {
  courseTitle: string;
  description?: string;
  category: string;
  difficultyLevel: DifficultyLevel;
  thumbnailUrl?: string;
}

export interface UpdateCourseRequest {
  courseTitle?: string;
  description?: string;
  category?: string;
  difficultyLevel?: DifficultyLevel;
  isPublished?: boolean;
  thumbnailUrl?: string;
}

export interface CourseFilter {
  search?: string;
  category?: string;
  difficultyLevel?: DifficultyLevel;
  isPublished?: boolean;
  page?: number;
  pageSize?: number;
}

// â”€â”€â”€ Lessons â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export type MaterialType = 'Video' | 'PDF' | 'Link' | 'Document' | 'Audio';

export interface LessonResponse {
  id: number;
  courseId: number;
  title: string;
  description?: string;
  lessonOrder: number;
  isPublished: boolean;
  materials: LessonMaterialResponse[];
  duration?: number;
  createdAt: string;
}

export interface LessonMaterialResponse {
  id: number;
  lessonId: number;
  materialType: MaterialType;
  materialUrl: string;
  originalFileName: string;
  fileSizeBytes?: number;
}

export interface CreateLessonRequest {
  courseId: number;
  title: string;
  description?: string;
  lessonOrder: number;
}

// â”€â”€â”€ Quizzes â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export type QuestionType = 'MultipleChoice' | 'TrueFalse' | 'MultipleAnswer';

export interface QuizResponse {
  id: number;
  lessonId: number;
  title: string;
  passingScore: number;
  timeLimitMinutes?: number;
  questions: QuestionResponse[];
}

export interface QuestionResponse {
  id: number;
  questionText: string;
  questionType: QuestionType;
  orderIndex: number;
  answers: AnswerResponse[];
}

export interface AnswerResponse {
  id: number;
  answerText: string;
  // isCorrect is hidden from students by the API mapping
}

export interface SubmitQuizRequest {
  quizId: number;
  answers: AnswerSubmissionItem[];
  timeSpentSeconds: number;
}

export interface AnswerSubmissionItem {
  questionId: number;
  selectedAnswerIds: number[];
}

export interface QuizAttemptResponse {
  id: number;
  quizId: number;
  score: number;
  isPassed: boolean;
  attemptDate: string;
  timeSpentSeconds: number;
  correctAnswers?: number;
  totalQuestions?: number;
}

// â”€â”€â”€ Progress â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface ProgressResponse {
  userId: number;
  lessonId: number;
  completionPercentage: number;
  lastAccessed: string;
}

export interface CourseProgressResponse {
  courseId: number;
  courseTitle: string;
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
  lastAccessedAt?: string;
}

export interface StudentProgressSummary {
  totalStudyHours: number;
  coursesEnrolled: number;
  coursesCompleted: number;
  currentStreak: number;
  skillsMastered: number;
  weeklyActivity: DayActivity[];
  courseProgress: CourseProgressResponse[];
}

export interface DayActivity {
  day: string;
  hours: number;
}

// â”€â”€â”€ Enrollments â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export type EnrollmentStatus = 'Active' | 'Completed' | 'Dropped';

export interface EnrollmentResponse {
  id: number;
  userId: number;
  courseId: number;
  courseTitle: string;
  enrollmentDate: string;
  status: EnrollmentStatus;
  completionDate?: string;
  progressPercentage: number;
}

// â”€â”€â”€ Certificates â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface CertificateResponse {
  id: number;
  userId: number;
  courseId: number;
  courseTitle: string;
  issueDate: string;
  certificateCode: string;
}

// â”€â”€â”€ Skill Paths â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export type SkillNodeStatus = 'completed' | 'in-progress' | 'locked';

export interface SkillPathResponse {
  id: number;
  title: string;
  description: string;
  difficulty: DifficultyLevel;
  progress: number;
  totalSkills: number;
  completedSkills: number;
  estimatedTime: string;
  skills: SkillNodeItem[];
}

export interface SkillNodeItem {
  id: string;
  name: string;
  status: SkillNodeStatus;
  duration: string;
}

// â”€â”€â”€ Recommendations â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface RecommendationResponse {
  id: number;
  courseId: number;
  courseTitle: string;
  reason: string;
  thumbnailUrl?: string;
  generatedDate: string;
}

// â”€â”€â”€ Notifications â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface NotificationResponse {
  id: number;
  notificationText: string;
  isRead: boolean;
  createdAt: string;
}

// â”€â”€â”€ Gus AI â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface GusMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface GusConversation {
  id: string;
  title: string;
  messages: GusMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface GusRequest {
  message: string;
  conversationHistory?: { role: string; content: string }[];
  context?: string;
}

export interface GusResponse {
  reply: string;
  conversationId?: string;
}

// â”€â”€â”€ Pagination â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// â”€â”€â”€ Admin â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface AdminStats {
  totalUsers: number;
  totalCourses: number;
  activeSessions: number;
  platformGrowthPercent: number;
}

export interface AIUsageStats {
  totalQueries: number;
  uniqueUsers: number;
  topTopics: { topic: string; count: number }[];
  errorRate: number;
  dailyUsage: { date: string; queries: number }[];
}

export interface SystemHealth {
  serverStatus: 'Operational' | 'Degraded' | 'Down';
  databaseStatus: 'Healthy' | 'Degraded' | 'Down';
  aiServicesStatus: 'Active' | 'Inactive' | 'Error';
}

// ─── Instructor Quiz Management ────────────────────────────────────────────────
export interface InstructorAnswerResponse {
  id: number;
  answerText: string;
  isCorrect: boolean;
}

export interface InstructorQuestionResponse {
  id: number;
  questionText: string;
  questionType: 'MultipleChoice' | 'TrueFalse' | 'Identification';
  orderIndex: number;
  points: number;
  answers: InstructorAnswerResponse[];
}

export interface InstructorQuizResponse {
  topic?: string | null;
  id: number;
  courseId: number;
  title: string;
  description?: string;
  passingScore: number;
  timeLimitMinutes?: number;
  attemptLimit?: number;
  isPublished: boolean;
  totalAttempts: number;
  avgScore?: number;
  questions: InstructorQuestionResponse[];
  createdAt: string;
}

export interface CreateQuizRequest {
  topic?: string | null;
  courseId: number;
  title: string;
  description?: string;
  passingScore: number;
  timeLimitMinutes?: number;
  attemptLimit?: number;
}

export interface UpdateQuizRequest {
  topic?: string | null;
  title?: string;
  description?: string;
  passingScore?: number;
  timeLimitMinutes?: number;
  attemptLimit?: number;
}

export interface CreateQuestionRequest {
  questionText: string;
  questionType: 'MultipleChoice' | 'TrueFalse' | 'Identification';
  orderIndex: number;
  points?: number;
  answers: { answerText: string; isCorrect: boolean }[];
}

// ─── Instructor Analytics ──────────────────────────────────────────────────────
export interface InstructorAnalyticsSummary {
  totalStudents: number;
  totalCourses: number;
  publishedCourses: number;

  completionRate: number;

  enrollmentsThisMonth: number;
}

export interface CourseAnalytics {
  courseId: number;
  courseTitle: string;
  totalStudents: number;
  completedStudents: number;
  completionRate: number;
  avgScore: number | null;
  totalLessons: number;
  enrollmentsThisMonth: number;
}

export interface StudentProgressItem {
  userId: number;
  fullName: string;
  email: string;
  enrollmentDate: string;
  progressPercentage: number;
  completedLessons: number;
  lastAccessedAt?: string;
  avgQuizScore?: number;
}

export interface MonthlyEnrollment {
  month: string;
  count: number;
}

// ============================================================
// Phase 9 Additions — Skill System Types
// ============================================================

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface SkillDto {
  id: number;
  name: string;
  description?: string;
  categoryId: number;
  categoryName: string;
  maxXp: number;
  iconUrl?: string;
}

export interface SkillProgressDto {
  skillId: number;
  skillName: string;
  categoryName: string;
  currentXp: number;
  maxXp: number;
  masteryScore: number;
  skillLevel: SkillLevel;
  progressPct: number;
}

export interface SkillGapDto {
  skillId: number;
  skillName: string;
  categoryName: string;
  status: 'not-started' | 'in-progress' | 'mastered';
  prerequisiteSkillId?: number;
  prerequisiteSkillName?: string;
}

export interface RoadmapSkillItem {
  id: number;
  name: string;
  status: SkillNodeStatus;
}

export interface RoadmapPhaseResponse {
  id: number;
  title: string;
  description?: string;
  phaseOrder: number;
  pathId?: number;
  pathTitle?: string;
  skills: RoadmapSkillItem[];
  completedSkills: number;
  totalSkills: number;
  isComplete: boolean;
}

export interface RoadmapMilestoneResponse {
  id: number;
  title: string;
  description?: string;
  phaseId?: number;
  orderIndex: number;
}

export interface RoadmapResponse {
  id: number;
  title: string;
  description?: string;
  goal?: string;
  phases: RoadmapPhaseResponse[];
  milestones: RoadmapMilestoneResponse[];
  totalPhases: number;
  completedPhases: number;
  overallProgress: number;
}

export interface LeaderboardEntry {
  rank: number;
  userId: number;
  fullName: string;
  totalXp: number;
  masteredSkills: number;
}
// ============================================================
// Phase 10 Additions — Gamification Types
// ============================================================

export type BadgeRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';
export type BadgeCategory = 'Skills' | 'Streak' | 'Quiz' | 'Course' | 'General';

export interface BadgeDto {
  id: number;
  name: string;
  description: string;
  iconEmoji: string;
  rarity: BadgeRarity;
  category: BadgeCategory;
  requiredXp: number;
  isSecret: boolean;
  isEarned: boolean;
  earnedAt?: string;
}

export interface AchievementDto {
  id: number;
  name: string;
  description: string;
  iconEmoji: string;
  category: string;
  targetValue: number;
  currentValue: number;
  metricKey: string;
  xpReward: number;
  isCompleted: boolean;
  completedAt?: string;
  progressPct: number;
}

export interface StreakDto {
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string;
  isActiveToday: boolean;
  weekActivity: number[];
}

export interface GamificationSummary {
  totalXp: number;
  totalBadges: number;
  totalAchievements: number;
  currentStreak: number;
  longestStreak: number;
  masteredSkills: number;
  recentBadges: BadgeDto[];
  inProgressAchievements: AchievementDto[];
  xpHistory: number[];
}

export interface LeaderboardEntryDto {
  rank: number;
  userId: number;
  fullName: string;
  totalXp: number;
  masteredSkills: number;
  badgeCount: number;
  currentStreak: number;
  topBadgeEmoji: string;
}

export interface NewlyEarned {
  type: 'badge' | 'achievement';
  name: string;
  iconEmoji: string;
  rarity: string;
}