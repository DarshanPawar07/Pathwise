import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Progress } from "../../components/ui/progress";
import { CheckCircle2, Circle, Lock, Award, TrendingUp, Clock } from "lucide-react";
import { motion } from "motion/react";

export function SkillPath() {
  const skillPaths = [
    {
      id: "1",
      title: "Frontend Developer",
      description: "Master modern web development from basics to advanced",
      progress: 65,
      totalSkills: 6,
      completedSkills: 4,
      estimatedTime: "6 months",
      skills: [
        { id: "1", name: "HTML & CSS", status: "completed", duration: "2 weeks" },
        { id: "2", name: "JavaScript Fundamentals", status: "completed", duration: "4 weeks" },
        { id: "3", name: "React Basics", status: "completed", duration: "4 weeks" },
        { id: "4", name: "Advanced React", status: "in-progress", duration: "6 weeks" },
        { id: "5", name: "TypeScript", status: "locked", duration: "4 weeks" },
        { id: "6", name: "Full-Stack Project", status: "locked", duration: "8 weeks" },
      ],
    },
    {
      id: "2",
      title: "Data Science Specialist",
      description: "From data analysis to machine learning mastery",
      progress: 30,
      totalSkills: 5,
      completedSkills: 1,
      estimatedTime: "8 months",
      skills: [
        { id: "1", name: "Python Basics", status: "completed", duration: "3 weeks" },
        { id: "2", name: "Data Analysis with Pandas", status: "in-progress", duration: "5 weeks" },
        { id: "3", name: "Data Visualization", status: "locked", duration: "4 weeks" },
        { id: "4", name: "Machine Learning", status: "locked", duration: "8 weeks" },
        { id: "5", name: "Deep Learning", status: "locked", duration: "10 weeks" },
      ],
    },
    {
      id: "3",
      title: "UI/UX Designer",
      description: "Design beautiful and intuitive user experiences",
      progress: 0,
      totalSkills: 4,
      completedSkills: 0,
      estimatedTime: "4 months",
      skills: [
        { id: "1", name: "Design Fundamentals", status: "available", duration: "3 weeks" },
        { id: "2", name: "Figma Mastery", status: "locked", duration: "4 weeks" },
        { id: "3", name: "User Research", status: "locked", duration: "3 weeks" },
        { id: "4", name: "Portfolio Project", status: "locked", duration: "6 weeks" },
      ],
    },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-8 w-8 text-green-500" />;
      case "in-progress":
        return <Circle className="h-8 w-8 text-primary fill-primary" />;
      case "locked":
        return <Lock className="h-8 w-8 text-muted-foreground" />;
      case "available":
        return <Circle className="h-8 w-8 text-accent" />;
      default:
        return <Circle className="h-8 w-8 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500";
      case "in-progress":
        return "bg-primary";
      case "available":
        return "bg-accent";
      default:
        return "bg-muted";
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="flex items-center gap-2">
          <TrendingUp className="h-8 w-8 text-primary" />
          Skill Paths
        </h1>
        <p className="text-muted-foreground">
          Follow structured learning paths to master complete skill sets
        </p>
      </div>

      {/* Skill Paths */}
      <div className="space-y-8">
        {skillPaths.map((path, pathIndex) => (
          <Card key={path.id} className="overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2">
                    {path.title}
                    {path.progress === 100 && <Award className="h-5 w-5 text-yellow-500" />}
                  </CardTitle>
                  <CardDescription>{path.description}</CardDescription>
                </div>
                <Badge variant="secondary" className="gap-1">
                  <Clock className="h-3 w-3" />
                  {path.estimatedTime}
                </Badge>
              </div>
              <div className="space-y-2 pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {path.completedSkills} of {path.totalSkills} skills completed
                  </span>
                  <span className="font-semibold">{path.progress}%</span>
                </div>
                <Progress value={path.progress} className="h-2" />
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {/* Skill Path Visualization */}
              <div className="relative">
                {/* Connection Line */}
                <div className="absolute left-8 top-12 bottom-0 w-0.5 bg-muted" />

                {/* Skills */}
                <div className="space-y-6">
                  {path.skills.map((skill, index) => {
                    const isLast = index === path.skills.length - 1;
                    return (
                      <motion.div
                        key={skill.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: pathIndex * 0.1 + index * 0.1 }}
                        className="relative flex gap-6 items-start"
                      >
                        {/* Status Icon */}
                        <div className="relative z-10 bg-background rounded-full">
                          {getStatusIcon(skill.status)}
                        </div>

                        {/* Skill Card */}
                        <div
                          className={`flex-1 p-4 rounded-lg border transition-colors ${
                            skill.status === "in-progress"
                              ? "border-primary bg-primary/5"
                              : skill.status === "completed"
                              ? "border-green-500/50 bg-green-500/5"
                              : skill.status === "available"
                              ? "border-accent/50 bg-accent/5 cursor-pointer hover:border-accent"
                              : "border-border bg-muted/30"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <h4 className="font-semibold">{skill.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                Duration: {skill.duration}
                              </p>
                            </div>
                            <Badge
                              variant={
                                skill.status === "completed"
                                  ? "default"
                                  : skill.status === "in-progress"
                                  ? "default"
                                  : "secondary"
                              }
                              className={
                                skill.status === "completed"
                                  ? "bg-green-500"
                                  : skill.status === "in-progress"
                                  ? "bg-primary"
                                  : ""
                              }
                            >
                              {skill.status === "completed"
                                ? "Completed"
                                : skill.status === "in-progress"
                                ? "In Progress"
                                : skill.status === "available"
                                ? "Available"
                                : "Locked"}
                            </Badge>
                          </div>
                          {skill.status === "in-progress" && (
                            <div className="mt-3">
                              <Progress value={60} className="h-1.5" />
                            </div>
                          )}
                          {(skill.status === "in-progress" || skill.status === "available") && (
                            <Button
                              variant={skill.status === "in-progress" ? "default" : "outline"}
                              size="sm"
                              className="mt-3 w-full sm:w-auto"
                            >
                              {skill.status === "in-progress" ? "Continue" : "Start Learning"}
                            </Button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* CTA */}
      <Card className="bg-gradient-to-br from-primary to-accent text-primary-foreground">
        <CardContent className="flex flex-col md:flex-row items-center justify-between gap-6 p-6">
          <div>
            <h3 className="font-bold mb-2">Can't find the right path?</h3>
            <p className="text-sm opacity-90">
              Chat with Gus to create a personalized learning path tailored to your goals
            </p>
          </div>
          <Button variant="secondary" size="lg">
            Ask Gus for Help
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
