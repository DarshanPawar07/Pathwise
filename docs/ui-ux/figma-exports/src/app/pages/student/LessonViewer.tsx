import { useParams, Link } from "react-router";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Progress } from "../../components/ui/progress";
import { ChevronLeft, ChevronRight, BookOpen, CheckCircle } from "lucide-react";

export function LessonViewer() {
  const { courseId, lessonId } = useParams();

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Video/Content Area */}
      <div className="flex-1 bg-black flex items-center justify-center">
        <div className="text-white text-center space-y-4">
          <BookOpen className="h-16 w-16 mx-auto opacity-50" />
          <p className="text-xl">Lesson {lessonId}: Event Handling in React</p>
          <p className="text-sm opacity-75">Video player would be embedded here</p>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="border-t border-border bg-card p-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <Button variant="outline" className="gap-2">
            <ChevronLeft className="h-4 w-4" />
            Previous Lesson
          </Button>
          <div className="flex-1 text-center">
            <Progress value={65} className="h-2 mb-2" />
            <p className="text-sm text-muted-foreground">65% Complete</p>
          </div>
          <Button className="gap-2">
            Next Lesson
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
