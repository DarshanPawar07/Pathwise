import { api } from './api';
import type {
  BadgeDto, AchievementDto, StreakDto,
  GamificationSummary, LeaderboardEntryDto, NewlyEarned,
} from '@/types';

export const gamificationService = {
  getBadges:      async (): Promise<BadgeDto[]>          => (await api.get<BadgeDto[]>('/gamification/badges')).data,
  getAchievements:async (): Promise<AchievementDto[]>    => (await api.get<AchievementDto[]>('/gamification/achievements')).data,
  getStreak:      async (): Promise<StreakDto>            => (await api.get<StreakDto>('/gamification/streak')).data,
  getMySummary:   async (): Promise<GamificationSummary> => (await api.get<GamificationSummary>('/gamification/my-summary')).data,
  getLeaderboard: async (): Promise<LeaderboardEntryDto[]> => (await api.get<LeaderboardEntryDto[]>('/gamification/leaderboard')).data,
  checkAndAward:  async (metricKey: string, newValue: number): Promise<{ newlyEarned: NewlyEarned[] }> =>
    (await api.post<{ newlyEarned: NewlyEarned[] }>('/gamification/check', { metricKey, newValue })).data,
};