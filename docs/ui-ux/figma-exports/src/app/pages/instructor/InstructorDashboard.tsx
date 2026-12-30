import { Link } from "react-router";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Plus, Users, BookOpen, TrendingUp, DollarSign, Eye, Star } from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export function InstructorDashboard() {
  const stats = [
    { label: "Total Students", value: "12.5K", icon: Users, color: "text-primary" },
    { label: "Active Courses", value: "15", icon: BookOpen, color: "text-accent" },
    { label: "Avg. Rating", value: "4.8", icon: Star, color: "text-yellow-500" },
    { label: "Total Revenue", value: "$45.2K", icon: DollarSign, color: "text-green-500" },
  ];

  const enrollmentData = [
    { month: "Jan", students: 850 },
    { month: "Feb", students: 1200 },
    { month: "Mar", students: 1450 },
    { month: "Apr", students: 1800 },
    { month: "May", students: 2100 },
    { month: "Jun", students: 2400 },
  ];

  const courses = [
    {
      id: "1",
      title: "Complete React Development",
      students: 12500,
      rating: 4.8,
      revenue: "$18.5K",
      thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=200",
    },
    {
      id: "2",
      title: "Advanced JavaScript",
      students: 8300,
      rating: 4.9,
      revenue: "$12.2K",
      thumbnail: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=200",
    },
  ];

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1>Instructor Dashboard</h1>
          <p className="text-muted-foreground">Manage your courses and track performance</p>
        </div>
        <Link to="/instructor/courses/create">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Create New Course
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Student Enrollment Trend</CardTitle>
            <CardDescription>Monthly student growth across all courses</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={enrollmentData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="students" stroke="#4338ca" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Course Performance</CardTitle>
            <CardDescription>Top performing courses this month</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {courses.map((course) => (
              <div key={course.id} className="flex items-center gap-4">
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-16 h-16 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <h4 className="font-semibold">{course.title}</h4>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {course.students.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                      {course.rating}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-green-600">{course.revenue}</div>
                  <Link to={`/instructor/courses/${course.id}/lessons`}>
                    <Button variant="ghost" size="sm">
                      Manage
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { action: "New enrollment", course: "React Development", time: "2 hours ago" },
              { action: "5-star review", course: "JavaScript Patterns", time: "5 hours ago" },
              { action: "Quiz completed", course: "React Development", time: "1 day ago" },
            ].map((activity, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <div className="font-medium">{activity.action}</div>
                  <div className="text-sm text-muted-foreground">{activity.course}</div>
                </div>
                <div className="text-sm text-muted-foreground">{activity.time}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
