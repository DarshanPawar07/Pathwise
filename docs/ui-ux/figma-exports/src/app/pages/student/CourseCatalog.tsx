import { Link } from "react-router";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Badge } from "../../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Search, Filter, Clock, Users, Star, TrendingUp } from "lucide-react";
import { useState } from "react";

export function CourseCatalog() {
  const [searchQuery, setSearchQuery] = useState("");

  const categories = [
    "All Courses",
    "Web Development",
    "Data Science",
    "Design",
    "Business",
    "Marketing",
  ];

  const courses = [
    {
      id: "1",
      title: "Complete React Development",
      description: "Master React from basics to advanced concepts with real-world projects",
      instructor: "Sarah Johnson",
      rating: 4.8,
      students: 12500,
      duration: "24 hours",
      level: "Intermediate",
      price: "Free",
      thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400",
      category: "Web Development",
    },
    {
      id: "2",
      title: "Advanced JavaScript Patterns",
      description: "Deep dive into JavaScript design patterns and best practices",
      instructor: "Mike Chen",
      rating: 4.9,
      students: 8300,
      duration: "18 hours",
      level: "Advanced",
      price: "Free",
      thumbnail: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400",
      category: "Web Development",
    },
    {
      id: "3",
      title: "UI/UX Design Fundamentals",
      description: "Learn the principles of great design and create stunning interfaces",
      instructor: "Emma Davis",
      rating: 4.7,
      students: 15200,
      duration: "20 hours",
      level: "Beginner",
      price: "Free",
      thumbnail: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400",
      category: "Design",
    },
    {
      id: "4",
      title: "Python for Data Science",
      description: "Analyze data and build machine learning models with Python",
      instructor: "Alex Rivera",
      rating: 4.9,
      students: 20100,
      duration: "32 hours",
      level: "Intermediate",
      price: "Free",
      thumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400",
      category: "Data Science",
    },
    {
      id: "5",
      title: "Digital Marketing Mastery",
      description: "Master SEO, social media, and content marketing strategies",
      instructor: "Lisa Wang",
      rating: 4.6,
      students: 9800,
      duration: "16 hours",
      level: "Beginner",
      price: "Free",
      thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400",
      category: "Marketing",
    },
    {
      id: "6",
      title: "Full-Stack Web Development",
      description: "Build complete web applications from front-end to back-end",
      instructor: "David Kim",
      rating: 4.8,
      students: 18500,
      duration: "40 hours",
      level: "Intermediate",
      price: "Free",
      thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400",
      category: "Web Development",
    },
  ];

  const filteredCourses = courses.filter((course) =>
    course.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1>Course Catalog</h1>
          <p className="text-muted-foreground">Explore courses and start building new skills</p>
        </div>
        <Link to="/student/skill-path">
          <Button variant="outline" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            View Skill Paths
          </Button>
        </Link>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search courses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" className="gap-2">
          <Filter className="h-4 w-4" />
          Filters
        </Button>
      </div>

      {/* Categories Tabs */}
      <Tabs defaultValue="All Courses" className="space-y-6">
        <TabsList className="w-full justify-start overflow-x-auto">
          {categories.map((category) => (
            <TabsTrigger key={category} value={category}>
              {category}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((category) => (
          <TabsContent key={category} value={category} className="space-y-4">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {(category === "All Courses"
                ? filteredCourses
                : filteredCourses.filter((c) => c.category === category)
              ).map((course) => (
                <Card
                  key={course.id}
                  className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group"
                >
                  <Link to={`/student/courses/${course.id}`}>
                    <div className="relative overflow-hidden">
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <Badge className="absolute top-3 left-3">{course.level}</Badge>
                    </div>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="line-clamp-2">{course.title}</CardTitle>
                        <Badge variant="secondary">{course.price}</Badge>
                      </div>
                      <CardDescription className="line-clamp-2">
                        {course.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground">by {course.instructor}</p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          {course.rating}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {(course.students / 1000).toFixed(1)}k
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {course.duration}
                        </div>
                      </div>
                      <Button className="w-full">View Course</Button>
                    </CardContent>
                  </Link>
                </Card>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
