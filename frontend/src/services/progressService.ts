import { api } from './api';
import type {
  CourseProgressResponse,
  StudentProgressSummary,
  QuizAttemptResponse,
} from '@/types';

// ─── Student Progress ─────────────────────────────────────────────────────────
// All routes are now /me-based — no userId in the URL (security fix)

export const progressService = {
  /** GET /api/progress/summary — authenticated user's summary */
  getSummary: async (): Promise<StudentProgressSummary> => {
    const res = await api.get<StudentProgressSummary>('/progress/summary');
    return res.data;
  },

  /** GET /api/progress/courses — course-level progress list */
  getCourseProgress: async (): Promise<CourseProgressResponse[]> => {
    const res = await api.get<CourseProgressResponse[]>('/progress/courses');
    return res.data;
  },

  /** GET /api/progress/lessons/:lessonId */
  getLessonProgress: async (lessonId: number) => {
    try {
      const res = await api.get(`/progress/lessons/${lessonId}`);
      return res.data;
    } catch {
      return null;
    }
  },

  /** POST /api/progress/lessons/:lessonId/complete */
  completeLesson: async (lessonId: number): Promise<void> => {
    await api.post(`/progress/lessons/${lessonId}/complete`);
  },

  /** PATCH /api/progress/lessons/:lessonId */
  updateLessonProgress: async (lessonId: number, percentage: number): Promise<void> => {
    await api.patch(`/progress/lessons/${lessonId}`, { completionPercentage: percentage });
  },

  /** GET /api/progress/quizzes — student quiz attempt history */
  getQuizHistory: async (): Promise<QuizAttemptResponse[]> => {
    const res = await api.get<QuizAttemptResponse[]>('/progress/quizzes');
    return res.data;
  },

  /** GET /api/progress/quizzes/summary */
  getQuizSummary: async (): Promise<{
    totalAttempts: number;
    avgScore: number;
    passRate: number;
    bestScore: number;
  }> => {
    const res = await api.get('/progress/quizzes/summary');
    return res.data;
  },

  // ─── Admin ─────────────────────────────────────────────────────────────────
  getPlatformStats: async () => {
    const res = await api.get('/admin/stats');
    return res.data;
  },
};