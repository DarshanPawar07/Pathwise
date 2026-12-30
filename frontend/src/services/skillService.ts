import { api } from './api';
import type {
  SkillDto,
  SkillProgressDto,
  SkillGapDto,
  SkillPathResponse,
  RoadmapResponse,
  LeaderboardEntry,
} from '@/types';

export const skillService = {
  getAll: async (): Promise<SkillDto[]> => {
    const res = await api.get<SkillDto[]>('/skills');
    return res.data;
  },

  getById: async (id: number) => {
    const res = await api.get(`/skills/${id}`);
    return res.data;
  },

  getMyProgress: async (): Promise<SkillProgressDto[]> => {
    const res = await api.get<SkillProgressDto[]>('/skills/my-progress');
    return res.data;
  },

  getGapAnalysis: async (): Promise<SkillGapDto[]> => {
    const res = await api.get<SkillGapDto[]>('/skills/gap-analysis');
    return res.data;
  },

  getSkillPaths: async (): Promise<SkillPathResponse[]> => {
    const res = await api.get<SkillPathResponse[]>('/skill-paths');
    return res.data;
  },

  getRoadmaps: async (): Promise<RoadmapResponse[]> => {
    const res = await api.get<RoadmapResponse[]>('/roadmaps');
    return res.data;
  },

  getRoadmapById: async (id: number): Promise<RoadmapResponse> => {
    const res = await api.get<RoadmapResponse>(`/roadmaps/${id}`);
    return res.data;
  },

  awardLessonXp: async (lessonId: number): Promise<{ xpAwarded: number }> => {
    const res = await api.post<{ xpAwarded: number }>(`/skill-tracking/lesson-complete/${lessonId}`);
    return res.data;
  },

  awardQuizXp: async (attemptId: number): Promise<{ xpAwarded: number }> => {
    const res = await api.post<{ xpAwarded: number }>(`/skill-tracking/quiz-complete/${attemptId}`);
    return res.data;
  },

  awardCourseXp: async (courseId: number): Promise<{ xpAwarded: number }> => {
    const res = await api.post<{ xpAwarded: number }>(`/skill-tracking/course-complete/${courseId}`);
    return res.data;
  },

  getLeaderboard: async (): Promise<LeaderboardEntry[]> => {
    const res = await api.get<LeaderboardEntry[]>('/skill-tracking/leaderboard');
    return res.data;
  },
};