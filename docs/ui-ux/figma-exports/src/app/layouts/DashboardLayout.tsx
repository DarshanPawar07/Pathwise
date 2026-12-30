import { Outlet, Link, useLocation } from "react-router";
import { Button } from "../components/ui/button";
import { ScrollArea } from "../components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "../components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import {
  Home,
  BookOpen,
  TrendingUp,
  MessageSquare,
  BarChart,
  Settings,
  Menu,
  Bot,
  GraduationCap,
  Users,
  FileText,
  Activity,
  LogOut,
  Moon,
  Sun,
} from "lucide-react";
import { useState } from "react";
import { useTheme } from "next-themes";
import { GusAssistant } from "../components/GusAssistant";
import { Map } from 'lucide-react';

interface DashboardLayoutProps {
  role: "student" | "instructor" | "admin";
}

export function DashboardLayout({ role }: DashboardLayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { theme, setTheme } = useTheme();

  const studentNav = [
    { name: "Dashboard", icon: Home, path: "/student" },
    { name: "My Courses", icon: BookOpen, path: "/student/courses" },
    { name: "Skill Path", icon: TrendingUp, path: "/student/skill-path" },
    { path: '/student/roadmap', label: 'Roadmap', icon: <Map size={18} /> }
    { name: "Progress", icon: BarChart, path: "/student/progress" },
    { name: "Chat with Gus", icon: MessageSquare, path: "/student/chat" },
  ];

  const instructorNav = [
    { name: "Dashboard", icon: Home, path: "/instructor" },
    { name: "Create Course", icon: BookOpen, path: "/instructor/courses/create" },
    { name: "Analytics", icon: BarChart, path: "/instructor/analytics" },
  ];

  const adminNav = [
    { name: "Dashboard", icon: Home, path: "/admin" },
    { name: "Users", icon: Users, path: "/admin/users" },
    { name: "Courses", icon: FileText, path: "/admin/courses" },
    { name: "AI Monitoring", icon: Activity, path: "/admin/ai-monitoring" },
  ];

  const navItems = role === "student" ? studentNav : role === "instructor" ? instructorNav : adminNav;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col border-r border-border bg-card">
        <div className="flex h-16 items-center gap-2 border-b border-border px-6">
          <GraduationCap className="h-8 w-8 text-primary" />
          <div>
            <h1 className="font-bold text-primary">SKILLabUs</h1>
            <p className="text-xs text-muted-foreground">Beyond the Syllabus</p>
          </div>
        </div>
        <ScrollArea className="flex-1 px-3 py-4">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className="w-full justify-start gap-3"
                  >
                    <Icon className="h-5 w-5" />
                    {item.name}
                  </Button>
                </Link>
              );
            })}
          </nav>
        </ScrollArea>
        <div className="border-t border-border p-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-full justify-start gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src="" />
                  <AvatarFallback>JD</AvatarFallback>
                </Avatar>
                <div className="flex flex-col items-start text-left">
                  <span className="text-sm">John Doe</span>
                  <span className="text-xs text-muted-foreground capitalize">{role}</span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                {theme === "dark" ? (
                  <Sun className="mr-2 h-4 w-4" />
                ) : (
                  <Moon className="mr-2 h-4 w-4" />
                )}
                Toggle Theme
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4 md:hidden">
          <div className="flex items-center gap-2">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <div className="flex h-16 items-center gap-2 border-b border-border px-6">
                  <GraduationCap className="h-8 w-8 text-primary" />
                  <div>
                    <h1 className="font-bold text-primary">SKILLabUs</h1>
                    <p className="text-xs text-muted-foreground">Beyond the Syllabus</p>
                  </div>
                </div>
                <ScrollArea className="h-[calc(100vh-4rem)] px-3 py-4">
                  <nav className="space-y-1">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = location.pathname === item.path;
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          <Button
                            variant={isActive ? "secondary" : "ghost"}
                            className="w-full justify-start gap-3"
                          >
                            <Icon className="h-5 w-5" />
                            {item.name}
                          </Button>
                        </Link>
                      );
                    })}
                  </nav>
                </ScrollArea>
              </SheetContent>
            </Sheet>
            <GraduationCap className="h-6 w-6 text-primary" />
            <span className="font-bold text-primary">SKILLabUs</span>
          </div>
          <Avatar className="h-8 w-8">
            <AvatarImage src="" />
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Gus AI Assistant - Floating for all roles */}
      <GusAssistant />
    </div>
  );
}
