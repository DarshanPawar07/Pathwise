import { api } from './api';
import type {
  InstructorAnalyticsSummary,
  CourseAnalytics,
  StudentProgressItem,
  MonthlyEnrollment,
} from '@/types';

export interface QuestionInsights {
  status: 'ready' | 'insufficient' | 'capacity';
  windowDays: number;
  minimumLearners: number;
  accuracyThreshold: number;
  questions: {
    quizId: number;
    quizTitle: string;
    questionId: number;
    question: string;
    learners: number;
    correct: number;
    accuracy: number;
  }[];
}

export const analyticsService = {
  getQuestionInsights: async (courseId: number, signal: AbortSignal, batchId?: number): Promise<QuestionInsights> => {
    const response = await api.get<QuestionInsights>('/instructor/courses/' + courseId + '/question-insights', { signal, params: { batchId } });
    return response.data;
  },

  getSummary: async (): Promise<InstructorAnalyticsSummary> => {
    const res = await api.get<InstructorAnalyticsSummary>('/instructor/analytics/summary');
    return res.data;
  },

  getCourseAnalytics: async (): Promise<CourseAnalytics[]> => {
    const res = await api.get<CourseAnalytics[]>('/instructor/analytics/courses');
    return res.data;
  },

  getEnrolledStudents: async (courseId: number): Promise<StudentProgressItem[]> => {
    const res = await api.get<StudentProgressItem[]>(`/instructor/courses/${courseId}/students`);
    return res.data;
  },

  getMonthlyEnrollments: async (): Promise<MonthlyEnrollment[]> => {
    const res = await api.get<MonthlyEnrollment[]>('/instructor/analytics/enrollments');
    return res.data;
  },
};
