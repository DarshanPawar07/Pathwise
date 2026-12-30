import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Eye, CheckCircle, XCircle } from "lucide-react";

export function CourseModeration() {
  const courses = [
    { title: "Complete React Development", instructor: "Sarah Johnson", status: "Published", students: 12500 },
    { title: "Python for Beginners", instructor: "John Smith", status: "Pending", students: 0 },
    { title: "UI/UX Design", instructor: "Emma Davis", status: "Published", students: 15200 },
    { title: "Data Science Basics", instructor: "Mike Chen", status: "Under Review", students: 0 },
  ];

  return (
    <div className="space-y-6 p-6">
      <h1>Course Moderation</h1>
      <Card>
        <CardHeader>
          <CardTitle>All Courses</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {courses.map((course, index) => (
              <div key={index} className="flex items-center justify-between p-4 rounded-lg border border-border">
                <div className="flex-1">
                  <div className="font-semibold">{course.title}</div>
                  <div className="text-sm text-muted-foreground">by {course.instructor}</div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-muted-foreground">
                    {course.students.toLocaleString()} students
                  </div>
                  <Badge
                    variant={
                      course.status === "Published"
                        ? "default"
                        : course.status === "Pending"
                        ? "secondary"
                        : "outline"
                    }
                  >
                    {course.status}
                  </Badge>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                    {course.status !== "Published" && (
                      <>
                        <Button variant="ghost" size="sm" className="text-green-600">
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-destructive">
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
