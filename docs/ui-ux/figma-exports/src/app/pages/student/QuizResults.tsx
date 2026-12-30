import { Link } from "react-router";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Trophy, CheckCircle, X, TrendingUp, ArrowRight } from "lucide-react";

export function QuizResults() {
  const results = {
    score: 85,
    correct: 8,
    incorrect: 2,
    total: 10,
    passed: true,
    timeSpent: "12:45",
    questions: [
      { question: "What is React?", userAnswer: "Correct", isCorrect: true },
      { question: "What are Hooks?", userAnswer: "Correct", isCorrect: true },
      { question: "What is JSX?", userAnswer: "Wrong", isCorrect: false },
    ],
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-muted/30 p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Score Card */}
        <Card className={results.passed ? "border-green-500 bg-green-500/5" : "border-destructive bg-destructive/5"}>
          <CardContent className="p-8 text-center space-y-6">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent">
              <Trophy className="h-10 w-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">{results.score}%</h1>
              <p className="text-lg text-muted-foreground">
                {results.passed ? "Congratulations! You passed!" : "Keep learning and try again!"}
              </p>
            </div>
            <div className="flex justify-center gap-8">
              <div>
                <div className="text-2xl font-bold text-green-500">{results.correct}</div>
                <div className="text-sm text-muted-foreground">Correct</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-destructive">{results.incorrect}</div>
                <div className="text-sm text-muted-foreground">Incorrect</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{results.timeSpent}</div>
                <div className="text-sm text-muted-foreground">Time</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Review Questions */}
        <Card>
          <CardHeader>
            <CardTitle>Review Your Answers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {results.questions.map((q, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-4 rounded-lg border ${
                  q.isCorrect ? "border-green-500/50 bg-green-500/5" : "border-destructive/50 bg-destructive/5"
                }`}
              >
                <div className="flex items-center gap-3">
                  {q.isCorrect ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <X className="h-5 w-5 text-destructive" />
                  )}
                  <span>{q.question}</span>
                </div>
                <Badge variant={q.isCorrect ? "default" : "destructive"}>
                  {q.userAnswer}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4">
          <Link to="/student/courses/1" className="flex-1">
            <Button variant="outline" className="w-full gap-2">
              <TrendingUp className="h-4 w-4" />
              Continue Learning
            </Button>
          </Link>
          <Link to="/student/chat" className="flex-1">
            <Button className="w-full gap-2">
              Review with Gus
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
