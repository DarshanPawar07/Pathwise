import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Users, BookOpen, Activity, TrendingUp } from "lucide-react";

export function AdminDashboard() {
  const stats = [
    { label: "Total Users", value: "45.2K", icon: Users, color: "text-primary" },
    { label: "Total Courses", value: "1,234", icon: BookOpen, color: "text-accent" },
    { label: "Active Sessions", value: "8.5K", icon: Activity, color: "text-green-500" },
    { label: "Platform Growth", value: "+24%", icon: TrendingUp, color: "text-chart-5" },
  ];

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1>Admin Dashboard</h1>
        <p className="text-muted-foreground">Platform overview and system management</p>
      </div>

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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { action: "New user registration", time: "5 min ago" },
                { action: "Course published", time: "1 hour ago" },
                { action: "System update completed", time: "3 hours ago" },
              ].map((activity, index) => (
                <div key={index} className="flex justify-between py-2 border-b last:border-0">
                  <span>{activity.action}</span>
                  <span className="text-sm text-muted-foreground">{activity.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { metric: "Server Status", status: "Operational", color: "text-green-500" },
                { metric: "Database", status: "Healthy", color: "text-green-500" },
                { metric: "AI Services", status: "Active", color: "text-green-500" },
              ].map((item, index) => (
                <div key={index} className="flex justify-between py-2">
                  <span>{item.metric}</span>
                  <span className={`font-semibold ${item.color}`}>{item.status}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
