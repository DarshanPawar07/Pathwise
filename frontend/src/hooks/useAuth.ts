import { useAuthStore } from '@/store/authStore';

export function useAuth() {
  const { user, isAuthenticated, isLoading, error, login, register, logout } = useAuthStore();

  const role = user?.roleName?.toLowerCase() as 'student' | 'instructor' | 'admin' | undefined;
  const isStudent = role === 'student';
  const isInstructor = role === 'instructor';
  const isAdmin = role === 'admin';

  return { user, isAuthenticated, isLoading, error, role, isStudent, isInstructor, isAdmin, login, register, logout };
}
