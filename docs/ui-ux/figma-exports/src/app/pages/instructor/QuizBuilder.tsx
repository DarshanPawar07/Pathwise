import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Sparkles, Plus } from "lucide-react";

export function QuizBuilder() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1>Quiz Builder</h1>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Sparkles className="h-4 w-4" />
            AI Generate Quiz
          </Button>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Create Manual Quiz
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Course Quizzes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Create quizzes to test student knowledge</p>
            <p className="text-sm mt-2">Use AI to generate quizzes automatically</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
