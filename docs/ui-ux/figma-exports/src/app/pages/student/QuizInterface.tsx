import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { RadioGroup, RadioGroupItem } from "../../components/ui/radio-group";
import { Label } from "../../components/ui/label";
import { Progress } from "../../components/ui/progress";
import { Clock, CheckCircle } from "lucide-react";

export function QuizInterface() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const quiz = {
    title: "React Fundamentals Quiz",
    timeLimit: 30,
    questions: [
      {
        id: 1,
        question: "What is React?",
        options: [
          "A JavaScript library for building UIs",
          "A CSS framework",
          "A database",
          "A backend framework",
        ],
        correctAnswer: 0,
      },
      {
        id: 2,
        question: "What are React Hooks?",
        options: [
          "CSS animations",
          "Functions that let you use state in functional components",
          "Backend APIs",
          "Database queries",
        ],
        correctAnswer: 1,
      },
      {
        id: 3,
        question: "What is JSX?",
        options: [
          "A JavaScript file",
          "A CSS preprocessor",
          "Syntax extension for JavaScript",
          "A testing library",
        ],
        correctAnswer: 2,
      },
    ],
  };

  const handleSubmit = () => {
    navigate(`/student/quiz/${quizId}/results`);
  };

  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-muted/30 p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{quiz.title}</CardTitle>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span className="text-sm">25:30</span>
              </div>
            </div>
            <div className="space-y-2 pt-4">
              <div className="flex items-center justify-between text-sm">
                <span>
                  Question {currentQuestion + 1} of {quiz.questions.length}
                </span>
                <span>{Math.round(progress)}% Complete</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </CardHeader>
        </Card>

        {/* Question */}
        <Card>
          <CardContent className="p-8 space-y-6">
            <h3 className="text-xl font-semibold">
              {quiz.questions[currentQuestion].question}
            </h3>
            <RadioGroup
              value={answers[currentQuestion]?.toString()}
              onValueChange={(value) =>
                setAnswers((prev) => ({ ...prev, [currentQuestion]: value }))
              }
            >
              {quiz.questions[currentQuestion].options.map((option, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-3 p-4 rounded-lg border border-border hover:border-primary/50 transition-colors cursor-pointer"
                >
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestion((prev) => Math.max(0, prev - 1))}
            disabled={currentQuestion === 0}
          >
            Previous
          </Button>
          {currentQuestion < quiz.questions.length - 1 ? (
            <Button
              onClick={() =>
                setCurrentQuestion((prev) => Math.min(quiz.questions.length - 1, prev + 1))
              }
            >
              Next Question
            </Button>
          ) : (
            <Button onClick={handleSubmit} className="gap-2">
              <CheckCircle className="h-4 w-4" />
              Submit Quiz
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
