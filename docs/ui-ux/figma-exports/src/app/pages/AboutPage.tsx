import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { GraduationCap, Bot, Target, Users, Award, TrendingUp } from "lucide-react";

export function AboutPage() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <div>
              <h1 className="font-bold text-primary">SKILLabUs</h1>
              <p className="text-xs text-muted-foreground hidden sm:block">Beyond the Syllabus</p>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link to="/register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 to-accent/10 py-20">
        <div className="container mx-auto px-4 text-center space-y-6">
          <h1 className="text-5xl font-bold">About SKILLabUs</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            We're transforming education through AI-powered personalized learning that focuses on
            building real, practical skills.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold text-center mb-12">Our Mission</h2>
            <p className="text-lg text-muted-foreground">
              At SKILLabUs, we believe education should go beyond memorizing facts and passing exams.
              Real learning happens when you build practical skills that matter in the real world.
            </p>
            <p className="text-lg text-muted-foreground">
              That's why we created Gus, your AI learning companion, to provide personalized guidance,
              adaptive learning paths, and intelligent support throughout your educational journey.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">What Makes Us Different</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: Bot,
                title: "AI-Powered Learning",
                description:
                  "Gus adapts to your learning style and provides personalized support 24/7",
              },
              {
                icon: Target,
                title: "Skill-Focused Approach",
                description:
                  "Structured learning paths designed to build real-world applicable skills",
              },
              {
                icon: TrendingUp,
                title: "Continuous Growth",
                description:
                  "Track your progress and see your skills improve with detailed analytics",
              },
            ].map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index}>
                  <CardHeader>
                    <Icon className="h-12 w-12 text-primary mb-4" />
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 md:grid-cols-4">
            {[
              { value: "10K+", label: "Active Learners" },
              { value: "500+", label: "Courses" },
              { value: "50+", label: "Skill Paths" },
              { value: "95%", label: "Success Rate" },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
                <div className="text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-primary to-accent py-20 text-primary-foreground">
        <div className="container mx-auto px-4 text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to Start Learning?</h2>
          <p className="text-xl opacity-90 max-w-2xl mx-auto">
            Join thousands of learners building real skills with AI-powered education
          </p>
          <Link to="/register">
            <Button size="lg" variant="secondary">
              Get Started Free
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
