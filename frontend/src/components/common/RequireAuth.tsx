import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

interface RequireAuthProps {
  children: React.ReactNode;
  requiredRole?: 'student' | 'instructor' | 'admin';
}

export function RequireAuth({ children, requiredRole }: RequireAuthProps) {
  const { user, isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && user?.roleName.toLowerCase() !== requiredRole) {
    // Redirect to the correct dashboard
    const role = user?.roleName.toLowerCase();
    const redirect = role === 'student' ? '/student' : role === 'instructor' ? '/instructor' : '/admin';
    return <Navigate to={redirect} replace />;
  }

  return children as React.ReactElement;
}


