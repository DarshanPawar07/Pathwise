import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Plus, Video, FileText } from "lucide-react";

export function LessonBuilder() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1>Lesson Builder</h1>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add Lesson
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Course Lessons</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <Video className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Start building your course curriculum</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
