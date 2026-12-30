import { api } from './api';
import type {
  QuizResponse, SubmitQuizRequest, QuizAttemptResponse,
  InstructorQuizResponse, CreateQuizRequest, UpdateQuizRequest,
  CreateQuestionRequest, InstructorQuestionResponse,
} from '@/types';

export const quizService = {
  // ─── Student-facing ─────────────────────────────────────────────────────────
  getByLesson: async (lessonId: number): Promise<QuizResponse> => {
    const res = await api.get<QuizResponse>(`/lessons/${lessonId}/quiz`);
    return res.data;
  },

  getById: async (quizId: number): Promise<QuizResponse> => {
    const res = await api.get<QuizResponse>(`/quizzes/${quizId}`);
    return res.data;
  },

  submit: async (data: SubmitQuizRequest): Promise<QuizAttemptResponse> => {
    const res = await api.post<QuizAttemptResponse>(`/quizzes/${data.quizId}/submit`, data);
    return res.data;
  },

  getAttempts: async (quizId: number): Promise<QuizAttemptResponse[]> => {
    const res = await api.get<QuizAttemptResponse[]>(`/quizzes/${quizId}/attempts`);
    return res.data;
  },

  getLastAttempt: async (quizId: number): Promise<QuizAttemptResponse | null> => {
    try {
      const res = await api.get<QuizAttemptResponse>(`/quizzes/${quizId}/attempts/last`);
      return res.data;
    } catch {
      return null;
    }
  },

  getInstructorResults: async (quizId: number) => {
    const res = await api.get(`/quizzes/${quizId}/results`);
    return res.data;
  },

  // ─── Instructor-facing ──────────────────────────────────────────────────────
  getQuizzes: async (courseId: number): Promise<InstructorQuizResponse[]> => {
    const res = await api.get<InstructorQuizResponse[]>(`/instructor/courses/${courseId}/quizzes`);
    return res.data;
  },

  getInstructorQuizById: async (quizId: number): Promise<InstructorQuizResponse> => {
    const res = await api.get<InstructorQuizResponse>(`/instructor/quizzes/${quizId}`);
    return res.data;
  },

  createQuiz: async (data: CreateQuizRequest): Promise<InstructorQuizResponse> => {
    const res = await api.post<InstructorQuizResponse>(
      `/instructor/courses/${data.courseId}/quizzes`,
      data,
    );
    return res.data;
  },

  updateQuiz: async (quizId: number, data: UpdateQuizRequest): Promise<InstructorQuizResponse> => {
    const res = await api.put<InstructorQuizResponse>(`/instructor/quizzes/${quizId}`, data);
    return res.data;
  },

  deleteQuiz: async (quizId: number): Promise<void> => {
    await api.delete(`/instructor/quizzes/${quizId}`);
  },

  publishQuiz: async (quizId: number): Promise<void> => {
    await api.patch(`/instructor/quizzes/${quizId}/publish`);
  },

  unpublishQuiz: async (quizId: number): Promise<void> => {
    await api.patch(`/instructor/quizzes/${quizId}/unpublish`);
  },

  addQuestion: async (quizId: number, data: CreateQuestionRequest): Promise<InstructorQuestionResponse> => {
    const res = await api.post<InstructorQuestionResponse>(
      `/instructor/quizzes/${quizId}/questions`,
      data,
    );
    return res.data;
  },

  updateQuestion: async (
    quizId: number,
    questionId: number,
    data: Partial<CreateQuestionRequest>,
  ): Promise<InstructorQuestionResponse> => {
    const res = await api.put<InstructorQuestionResponse>(
      `/instructor/quizzes/${quizId}/questions/${questionId}`,
      data,
    );
    return res.data;
  },

  deleteQuestion: async (quizId: number, questionId: number): Promise<void> => {
    await api.delete(`/instructor/quizzes/${quizId}/questions/${questionId}`);
  },
};
