import { Link } from "react-router";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Progress } from "../../components/ui/progress";
import { Badge } from "../../components/ui/badge";
import {
  BookOpen,
  TrendingUp,
  Target,
  Clock,
  Award,
  ArrowRight,
  Flame,
  Calendar,
  Star,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export function StudentDashboard() {
  const weeklyActivity = [
    { day: "Mon", hours: 2 },
    { day: "Tue", hours: 3 },
    { day: "Wed", hours: 1.5 },
    { day: "Thu", hours: 4 },
    { day: "Fri", hours: 2.5 },
    { day: "Sat", hours: 3.5 },
    { day: "Sun", hours: 2 },
  ];

  const skillProgress = [
    { name: "JavaScript", value: 75, color: "#4338ca" },
    { name: "React", value: 60, color: "#06b6d4" },
    { name: "CSS", value: 85, color: "#8b5cf6" },
    { name: "Node.js", value: 45, color: "#10b981" },
  ];

  const enrolledCourses = [
    {
      id: "1",
      title: "Complete React Development",
      progress: 65,
      lessons: 45,
      completed: 29,
      instructor: "Sarah Johnson",
      thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400",
    },
    {
      id: "2",
      title: "Advanced JavaScript Patterns",
      progress: 40,
      lessons: 30,
      completed: 12,
      instructor: "Mike Chen",
      thumbnail: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400",
    },
    {
      id: "3",
      title: "UI/UX Design Fundamentals",
      progress: 85,
      lessons: 25,
      completed: 21,
      instructor: "Emma Davis",
      thumbnail: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400",
    },
  ];

  const recommendations = [
    {
      title: "TypeScript Essentials",
      reason: "Based on your JavaScript progress",
      thumbnail: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=400",
    },
    {
      title: "Backend with Node.js",
      reason: "Complete your full-stack journey",
      thumbnail: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400",
    },
  ];

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1>Welcome back, John! 👋</h1>
        <p className="text-muted-foreground">Let's continue building your skills today</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Learning Streak</CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">7 Days</div>
            <p className="text-xs text-muted-foreground">Keep it up! 🔥</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Courses Enrolled</CardTitle>
            <BookOpen className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">3 in progress</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Skills Mastered</CardTitle>
            <Award className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">+3 this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Time</CardTitle>
            <Clock className="h-4 w-4 text-chart-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">18.5h</div>
            <p className="text-xs text-muted-foreground">This week</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - 2/3 width */}
        <div className="space-y-6 lg:col-span-2">
          {/* Continue Learning */}
          <Card>
            <CardHeader>
              <CardTitle>Continue Learning</CardTitle>
              <CardDescription>Pick up where you left off</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {enrolledCourses.map((course) => (
                <div
                  key={course.id}
                  className="flex gap-4 p-4 rounded-lg border border-border hover:border-primary/50 transition-colors"
                >
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-24 h-24 rounded-lg object-cover"
                  />
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold">{course.title}</h4>
                        <p className="text-sm text-muted-foreground">by {course.instructor}</p>
                      </div>
                      <Badge variant="secondary">{course.progress}%</Badge>
                    </div>
                    <Progress value={course.progress} className="h-2" />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {course.completed} of {course.lessons} lessons
                      </span>
                      <Link to={`/student/courses/${course.id}`}>
                        <Button variant="ghost" size="sm" className="gap-1">
                          Continue
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Weekly Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Activity</CardTitle>
              <CardDescription>Your study time this week</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={weeklyActivity}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="day" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="hours" fill="#4338ca" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - 1/3 width */}
        <div className="space-y-6">
          {/* Skill Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Skill Progress</CardTitle>
              <CardDescription>Your current focus areas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {skillProgress.map((skill) => (
                <div key={skill.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{skill.name}</span>
                    <span className="text-sm text-muted-foreground">{skill.value}%</span>
                  </div>
                  <Progress value={skill.value} className="h-2" style={{ "--progress-background": skill.color } as any} />
                </div>
              ))}
              <Link to="/student/skill-path">
                <Button variant="outline" className="w-full gap-2">
                  <TrendingUp className="h-4 w-4" />
                  View Skill Path
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Upcoming */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Upcoming
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-3 p-3 rounded-lg bg-muted/50">
                <div className="text-center min-w-[3rem]">
                  <div className="text-sm font-semibold">JUN</div>
                  <div className="text-2xl font-bold">5</div>
                </div>
                <div className="flex-1">
                  <p className="font-medium">React Quiz</p>
                  <p className="text-sm text-muted-foreground">Complete Module 3 assessment</p>
                </div>
              </div>
              <div className="flex gap-3 p-3 rounded-lg bg-muted/50">
                <div className="text-center min-w-[3rem]">
                  <div className="text-sm font-semibold">JUN</div>
                  <div className="text-2xl font-bold">8</div>
                </div>
                <div className="flex-1">
                  <p className="font-medium">Live Session</p>
                  <p className="text-sm text-muted-foreground">Advanced JS with Mike Chen</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Recommended for You
              </CardTitle>
              <CardDescription>AI-powered suggestions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {recommendations.map((rec, index) => (
                <div
                  key={index}
                  className="p-3 rounded-lg border border-border hover:border-primary/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    <p className="font-medium text-sm">{rec.title}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{rec.reason}</p>
                </div>
              ))}
              <Link to="/student/courses">
                <Button variant="outline" size="sm" className="w-full">
                  Explore More Courses
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
