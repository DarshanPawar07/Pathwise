import { useParams, Link } from "react-router";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Progress } from "../../components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../components/ui/accordion";
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
import { Star, Users, Clock, Award, PlayCircle, FileText, CheckCircle } from "lucide-react";

export function CourseDetails() {
  const { courseId } = useParams();

  const course = {
    id: courseId,
    title: "Complete React Development",
    description:
      "Master React from basics to advanced concepts with real-world projects. Learn hooks, context, Redux, testing, and more.",
    instructor: {
      name: "Sarah Johnson",
      title: "Senior Frontend Developer",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
      bio: "10+ years of experience in web development. Taught over 100,000 students worldwide.",
    },
    rating: 4.8,
    students: 12500,
    duration: "24 hours",
    level: "Intermediate",
    lastUpdated: "May 2026",
    thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800",
    enrolled: true,
    progress: 65,
    modules: [
      {
        title: "Getting Started with React",
        lessons: [
          { id: "1", title: "Introduction to React", duration: "8:30", completed: true },
          { id: "2", title: "Setting Up Your Environment", duration: "12:45", completed: true },
          { id: "3", title: "Your First Component", duration: "15:20", completed: true },
        ],
      },
      {
        title: "React Fundamentals",
        lessons: [
          { id: "4", title: "JSX and Props", duration: "18:30", completed: true },
          { id: "5", title: "State Management", duration: "22:15", completed: true },
          { id: "6", title: "Event Handling", duration: "16:40", completed: false },
          { id: "7", title: "Lists and Keys", duration: "14:25", completed: false },
        ],
      },
      {
        title: "Advanced Concepts",
        lessons: [
          { id: "8", title: "React Hooks", duration: "28:50", completed: false },
          { id: "9", title: "Context API", duration: "25:30", completed: false },
          { id: "10", title: "Custom Hooks", duration: "20:15", completed: false },
        ],
      },
    ],
    learningOutcomes: [
      "Build modern React applications from scratch",
      "Master React Hooks and state management",
      "Implement routing and navigation",
      "Work with APIs and async data",
      "Deploy React applications to production",
    ],
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary/10 to-accent/10 border-b border-border">
        <div className="container mx-auto px-6 py-12">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <Badge>{course.level}</Badge>
              <h1 className="text-4xl font-bold">{course.title}</h1>
              <p className="text-lg text-muted-foreground">{course.description}</p>
              <div className="flex flex-wrap gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                  <span className="font-semibold">{course.rating}</span>
                  <span className="text-muted-foreground">(2,340 reviews)</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users className="h-5 w-5" />
                  {course.students.toLocaleString()} students
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-5 w-5" />
                  {course.duration} content
                </div>
              </div>
              {course.enrolled && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold">Your Progress</span>
                    <span className="text-muted-foreground">{course.progress}% Complete</span>
                  </div>
                  <Progress value={course.progress} className="h-2" />
                </div>
              )}
            </div>
            <div className="lg:col-span-1">
              <Card className="sticky top-6">
                <div className="relative">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-48 object-cover rounded-t-lg"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <PlayCircle className="h-16 w-16 text-white drop-shadow-lg" />
                  </div>
                </div>
                <CardContent className="space-y-4 p-6">
                  {course.enrolled ? (
                    <Link to={`/student/courses/${courseId}/lessons/6`}>
                      <Button className="w-full" size="lg">
                        Continue Learning
                      </Button>
                    </Link>
                  ) : (
                    <Button className="w-full" size="lg">
                      Enroll Now - Free
                    </Button>
                  )}
                  <div className="text-center text-sm text-muted-foreground">
                    Last updated {course.lastUpdated}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="container mx-auto px-6 py-12">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-8">
            <Tabs defaultValue="curriculum" className="space-y-6">
              <TabsList>
                <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="instructor">Instructor</TabsTrigger>
              </TabsList>

              <TabsContent value="curriculum">
                <Card>
                  <CardHeader>
                    <CardTitle>Course Curriculum</CardTitle>
                    <CardDescription>
                      {course.modules.reduce((acc, m) => acc + m.lessons.length, 0)} lessons •{" "}
                      {course.duration} total
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                      {course.modules.map((module, index) => (
                        <AccordionItem key={index} value={`module-${index}`}>
                          <AccordionTrigger className="hover:no-underline">
                            <div className="flex items-center justify-between w-full pr-4">
                              <span className="font-semibold">{module.title}</span>
                              <span className="text-sm text-muted-foreground">
                                {module.lessons.length} lessons
                              </span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="space-y-2 pt-2">
                              {module.lessons.map((lesson) => (
                                <Link
                                  key={lesson.id}
                                  to={`/student/courses/${courseId}/lessons/${lesson.id}`}
                                  className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                                >
                                  <div className="flex items-center gap-3">
                                    {lesson.completed ? (
                                      <CheckCircle className="h-5 w-5 text-green-500" />
                                    ) : (
                                      <PlayCircle className="h-5 w-5 text-muted-foreground" />
                                    )}
                                    <span className="text-sm">{lesson.title}</span>
                                  </div>
                                  <span className="text-sm text-muted-foreground">
                                    {lesson.duration}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="overview">
                <Card>
                  <CardHeader>
                    <CardTitle>What You'll Learn</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {course.learningOutcomes.map((outcome, index) => (
                        <div key={index} className="flex gap-3">
                          <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span className="text-sm">{outcome}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="instructor">
                <Card>
                  <CardHeader>
                    <CardTitle>Your Instructor</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-4">
                      <Avatar className="h-20 w-20">
                        <AvatarImage src={course.instructor.avatar} />
                        <AvatarFallback>SJ</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold">{course.instructor.name}</h3>
                        <p className="text-sm text-muted-foreground">{course.instructor.title}</p>
                      </div>
                    </div>
                    <p className="text-muted-foreground">{course.instructor.bio}</p>
                    <div className="flex gap-6 text-sm">
                      <div>
                        <div className="font-semibold">12.5k</div>
                        <div className="text-muted-foreground">Students</div>
                      </div>
                      <div>
                        <div className="font-semibold">15</div>
                        <div className="text-muted-foreground">Courses</div>
                      </div>
                      <div>
                        <div className="font-semibold">4.8</div>
                        <div className="text-muted-foreground">Rating</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Certificate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Earn a certificate upon completion to showcase your skills
                </p>
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <Award className="h-12 w-12 text-primary mx-auto mb-2" />
                  <p className="text-sm font-semibold">Certificate of Completion</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
