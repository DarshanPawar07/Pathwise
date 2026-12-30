import { createBrowserRouter } from "react-router-dom";
import React from "react";
import { RootLayout } from "@/layouts/RootLayout";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { RequireAuth } from "@/components/common/RequireAuth";
import { lazy, Suspense } from "react";

const StudyCalendarPage = lazy(() => import('./pages/student/StudyCalendarPage'));
const PracticePage = lazy(() => import('./pages/student/PracticePage'));
const InsightsPage = lazy(() => import('./pages/student/InsightsPage'));
const PlusPage = lazy(() => import('./pages/student/PlusPage'));
const CourseStudyPage = lazy(() => import('./pages/student/CourseStudyPage'));
const AssessmentsPage = lazy(() => import('./pages/student/AssessmentsPage'));
const LandingPage          = lazy(() => import("@/pages/LandingPage"));
const LoginPage            = lazy(() => import("@/pages/auth/LoginPage"));
const RegisterPage         = lazy(() => import("@/pages/auth/RegisterPage"));
const StudentDashboard     = lazy(() => import("@/pages/student/Dashboard"));
const CoursesPage          = lazy(() => import("@/pages/student/CoursesPage"));
const CourseDetailPage     = lazy(() => import("@/pages/student/CourseDetailPage"));
const SkillPathPage        = lazy(() => import("@/pages/student/SkillPathPage"));
const ProgressPage         = lazy(() => import("@/pages/student/ProgressPage"));
const GusPage              = lazy(() => import("@/pages/student/GusPage"));
const InstructorDashboard  = lazy(() => import("@/pages/instructor/Dashboard"));
const AdminDashboard       = lazy(() => import("@/pages/admin/Dashboard"));
const AdminUsersPage       = lazy(() => import("@/pages/admin/UsersPage"));
const AdminCoursesPage     = lazy(() => import("@/pages/admin/CoursesPage"));
const AIMonitoringPage     = lazy(() => import("@/pages/admin/AIMonitoringPage"));
const NotFoundPage         = lazy(() => import("@/pages/NotFoundPage"));
const AdminSettingsPage    = lazy(() => import("@/pages/admin/SettingsPage"));
const InstructorCourseList = lazy(() => import("@/pages/instructor/InstructorCourseList"));
const InstructorCourseForm = lazy(() => import("@/pages/instructor/InstructorCourseForm"));
const LessonManagementPage = lazy(() => import("@/pages/instructor/LessonManagementPage"));
const QuizManagementPage   = lazy(() => import("@/pages/instructor/QuizManagementPage"));
const InstructorAnalyticsPage = lazy(() => import("@/pages/instructor/InstructorAnalyticsPage"));
// Phase 9
const RoadmapPage          = lazy(() => import("@/pages/student/RoadmapPage"));
const SkillDetailPage      = lazy(() => import("@/pages/student/SkillDetailPage"));
// Phase 10
const GamificationPage     = lazy(() => import("@/pages/student/GamificationPage"));

const Loader = () => (
  <div className="flex h-screen items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
  </div>
);
const S = (C: React.ComponentType) => <Suspense fallback={<Loader />}>{React.createElement(C)}</Suspense>;

export const router = createBrowserRouter([{
  path: "/", element: <RootLayout />,
  children: [
    { index: true, element: S(LandingPage) },
    { path: "login",    element: S(LoginPage) },
    { path: "register", element: S(RegisterPage) },
    {
      path: "student",
      element: <RequireAuth requiredRole="student"><DashboardLayout /></RequireAuth>,
      children: [
        { index: true,          element: S(StudentDashboard) },
        { path: "courses",      element: S(CoursesPage) },
        { path: "courses/:id",  element: S(CourseDetailPage) },
        { path: "courses/:id/assessments", element: S(AssessmentsPage) },
        { path: "courses/:id/study", element: S(CourseStudyPage) },
        { path: "skill-path",   element: S(SkillPathPage) },
        { path: "roadmap",      element: S(RoadmapPage) },
        { path: "skills/:id",   element: S(SkillDetailPage) },
        { path: "progress",     element: S(ProgressPage) },
        { path: "calendar", element: S(StudyCalendarPage) },
        { path: "practice", element: S(PracticePage) },
        { path: "insights", element: S(InsightsPage) },
        { path: "plus", element: S(PlusPage) },
        { path: "gus",          element: S(GusPage) },
        { path: "achievements", element: S(GamificationPage) },
        { path: "settings",     element: S(AdminSettingsPage) },
      ],
    },
    {
      path: "instructor",
      element: <RequireAuth requiredRole="instructor"><DashboardLayout /></RequireAuth>,
      children: [
        { index: true,          element: S(InstructorDashboard) },
        { path: "courses",      element: S(InstructorCourseList) },
        { path: "courses/new",  element: S(InstructorCourseForm) },
        { path: "courses/:id",  element: S(InstructorCourseForm) },
        { path: "lessons",      element: S(LessonManagementPage) },
        { path: "quizzes",      element: S(QuizManagementPage) },
        { path: "analytics",    element: S(InstructorAnalyticsPage) },
        { path: "settings",     element: S(AdminSettingsPage) },
      ],
    },
    {
      path: "admin",
      element: <RequireAuth requiredRole="admin"><DashboardLayout /></RequireAuth>,
      children: [
        { index: true,           element: S(AdminDashboard) },
        { path: "users",         element: S(AdminUsersPage) },
        { path: "courses",       element: S(AdminCoursesPage) },
        { path: "ai-monitoring", element: S(AIMonitoringPage) },
        { path: "settings",      element: S(AdminSettingsPage) },
      ],
    },
    { path: "*", element: S(NotFoundPage) },
  ],
}]);