import { createBrowserRouter } from "react-router";
import { RootLayout } from "./layouts/RootLayout";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { AboutPage } from "./pages/AboutPage";
import { StudentDashboard } from "./pages/student/StudentDashboard";
import { CourseCatalog } from "./pages/student/CourseCatalog";
import { CourseDetails } from "./pages/student/CourseDetails";
import { LessonViewer } from "./pages/student/LessonViewer";
import { QuizInterface } from "./pages/student/QuizInterface";
import { QuizResults } from "./pages/student/QuizResults";
import { SkillPath } from "./pages/student/SkillPath";
import { MyProgress } from "./pages/student/MyProgress";
import { AIChatPage } from "./pages/student/AIChatPage";
import { InstructorDashboard } from "./pages/instructor/InstructorDashboard";
import { CourseCreation } from "./pages/instructor/CourseCreation";
import { LessonBuilder } from "./pages/instructor/LessonBuilder";
import { QuizBuilder } from "./pages/instructor/QuizBuilder";
import { StudentAnalytics } from "./pages/instructor/StudentAnalytics";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { UserManagement } from "./pages/admin/UserManagement";
import { CourseModeration } from "./pages/admin/CourseModeration";
import { AIUsageMonitoring } from "./pages/admin/AIUsageMonitoring";
import { NotFound } from "./pages/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: "login", element: <LoginPage /> },
      { path: "register", element: <RegisterPage /> },
      { path: "about", element: <AboutPage /> },
    ],
  },
  {
    path: "/student",
    element: <DashboardLayout role="student" />,
    children: [
      { index: true, element: <StudentDashboard /> },
      { path: "courses", element: <CourseCatalog /> },
      { path: "courses/:courseId", element: <CourseDetails /> },
      { path: "courses/:courseId/lessons/:lessonId", element: <LessonViewer /> },
      { path: "quiz/:quizId", element: <QuizInterface /> },
      { path: "quiz/:quizId/results", element: <QuizResults /> },
      { path: "skill-path", element: <SkillPath /> },
      { path: "progress", element: <MyProgress /> },
      { path: "chat", element: <AIChatPage /> },
    ],
  },
  {
    path: "/instructor",
    element: <DashboardLayout role="instructor" />,
    children: [
      { index: true, element: <InstructorDashboard /> },
      { path: "courses/create", element: <CourseCreation /> },
      { path: "courses/:courseId/lessons", element: <LessonBuilder /> },
      { path: "courses/:courseId/quizzes", element: <QuizBuilder /> },
      { path: "analytics", element: <StudentAnalytics /> },
    ],
  },
  {
    path: "/admin",
    element: <DashboardLayout role="admin" />,
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: "users", element: <UserManagement /> },
      { path: "courses", element: <CourseModeration /> },
      { path: "ai-monitoring", element: <AIUsageMonitoring /> },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);
