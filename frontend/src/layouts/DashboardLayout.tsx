import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  GraduationCap, LayoutDashboard, BookOpen, GitBranch, Users, Video, FileQuestion,
  TrendingUp, MessageCircle, Search, ChevronRight,
  LogOut, Settings, Bot, BarChart2, Trophy, Menu, X,
} from "lucide-react";
import { DarkModeToggle } from "@/components/common/DarkModeToggle";
import { NotificationPanel } from "@/components/common/NotificationPanel";
import { useAuthStore } from "@/store/authStore";

const studentNav = [
  { icon: LayoutDashboard, label: "Dashboard",     path: "/student" },
  { icon: BookOpen,        label: "My Courses",    path: "/student/courses" },
  { icon: GitBranch,       label: "Skill Path",    path: "/student/skill-path" },
  { icon: TrendingUp,      label: "Progress",      path: "/student/progress" },
  { icon: MessageCircle,   label: "Pathwise AI", path: "/student/gus" },
  { icon: Trophy, label: "Study Calendar", path: "/student/calendar" },
  { icon: Trophy, label: "Coding Practice", path: "/student/practice" },
  { icon: Trophy, label: "Learning Insights", path: "/student/insights" },
  { icon: Trophy, label: "Pathwise Plus", path: "/student/plus" },
  { icon: Trophy,          label: "Achievements",  path: "/student/achievements" },
];

const instructorNav = [
  { icon: LayoutDashboard, label: "Dashboard",  path: "/instructor" },
  { icon: BookOpen,        label: "My Courses", path: "/instructor/courses" },
  { icon: Video,           label: "Lessons",    path: "/instructor/lessons" },
  { icon: FileQuestion,    label: "Quizzes",    path: "/instructor/quizzes" },
  { icon: BarChart2,       label: "Analytics",  path: "/instructor/analytics" },
];

const adminNav = [
  { icon: LayoutDashboard, label: "Dashboard",     path: "/admin" },
  { icon: Users,           label: "Users",         path: "/admin/users" },
  { icon: BookOpen,        label: "Courses",       path: "/admin/courses" },
  { icon: Bot,             label: "AI Monitoring", path: "/admin/ai-monitoring" },
];

export function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location  = useLocation();
  const navigate  = useNavigate();
  const { user, logout } = useAuthStore();

  const isInstructor = location.pathname.startsWith("/instructor");
  const isAdmin = location.pathname.startsWith("/admin");
  const navItems = isInstructor ? instructorNav : isAdmin ? adminNav : studentNav;
  const basePath = isInstructor ? "/instructor" : isAdmin ? "/admin" : "/student";

  useEffect(() => { setMenuOpen(false); }, [location.key]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => { if (desktop.matches) setMenuOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  const isActive = (path: string) =>
    path === basePath ? location.pathname === basePath : location.pathname.startsWith(path);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const initials = user
    ? `${user.fullName?.[0] ?? ""}${user.fullName?.split(" ")?.[1]?.[0] ?? ""}`.toUpperCase()
    : "?";
  const fullName = user ? user.fullName : "Student";

  const sidebar = (
    <>
        {/* Logo */}
        <div style={{ padding: "28px 24px 24px", borderBottom: "1px solid hsl(var(--border))" }}>
          <Link to={basePath} onClick={() => setMenuOpen(false)} style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{
              width: "40px", height: "40px", background: "#4f35e8", borderRadius: "12px",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 14px rgba(79,53,232,0.35)", flexShrink: 0,
            }}>
              <GraduationCap size={22} color="#ffffff" />
            </div>
            <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "18px", letterSpacing: "-0.3px" }}>
              <span style={{ color: "hsl(var(--foreground))" }}>Path</span>
              <span style={{ color: "#4f35e8" }}>wise</span>
            </span>
          </Link>
        </div>

        {/* Nav */}
        <nav aria-label="Dashboard" style={{ flex: 1, padding: "16px 12px" }}>
          <p style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.08em", color: "hsl(var(--muted-foreground))", textTransform: "uppercase", padding: "4px 12px 12px" }}>
            Main Menu
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <Link key={item.path} to={item.path} aria-current={active ? "page" : undefined} onClick={() => setMenuOpen(false)} style={{
                  display: "flex", alignItems: "center", gap: "12px",
                  padding: "10px 12px", borderRadius: "12px", textDecoration: "none",
                  background: active ? "rgba(79,53,232,0.10)" : "transparent",
                  color: active ? "#4f35e8" : "hsl(var(--muted-foreground))",
                  fontWeight: active ? 600 : 500, fontSize: "14px",
                  transition: "all 0.15s ease",
                }}
                  onMouseEnter={(e) => { if (!active) { (e.currentTarget as HTMLElement).style.background = "rgba(79,53,232,0.06)"; (e.currentTarget as HTMLElement).style.color = "#4f35e8"; } }}
                  onMouseLeave={(e) => { if (!active) { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "hsl(var(--muted-foreground))"; } }}
                >
                  <div style={{
                    width: "32px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center",
                    borderRadius: "8px", background: active ? "rgba(79,53,232,0.12)" : "transparent", flexShrink: 0,
                  }}>
                    <item.icon size={17} />
                  </div>
                  {item.label}
                  {active && <ChevronRight size={14} style={{ marginLeft: "auto", opacity: 0.6 }} />}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Bottom user */}
        <div style={{ padding: "16px 12px", borderTop: "1px solid hsl(var(--border))" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "12px" }}>
            <div style={{
              width: "36px", height: "36px", borderRadius: "50%",
              background: "linear-gradient(135deg, #4f35e8 0%, #7c5cff 100%)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 700, fontSize: "13px", flexShrink: 0,
              fontFamily: "'Syne', sans-serif",
            }}>
              {initials}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: "13px", fontWeight: 600, color: "hsl(var(--foreground))", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {fullName}
              </p>
              <p style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", margin: 0 }}>
                {user?.roleName ?? "Student"}
              </p>
            </div>
            <Link aria-label="Settings" to={`${basePath}/settings`} onClick={() => setMenuOpen(false)} style={{ display: "flex", alignItems: "center", color: "hsl(var(--muted-foreground))", flexShrink: 0 }}><Settings size={15} /></Link>
          </div>

          <button onClick={handleLogout} style={{
            display: "flex", alignItems: "center", gap: "8px",
            width: "100%", padding: "8px 12px", borderRadius: "10px",
            border: "none", background: "transparent", color: "#ef4444",
            fontSize: "13px", fontWeight: 500, cursor: "pointer", marginTop: "4px",
            fontFamily: "'DM Sans', sans-serif",
          }}>
            <LogOut size={14} /> Log out
          </button>
        </div>
    </>
  );

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar dashboard-sidebar-desktop">{sidebar}</aside>
      <div className="dashboard-body">
        <header className="dashboard-topbar">
          <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
            <Dialog.Trigger className="dashboard-menu-toggle" aria-label="Open navigation">
              <Menu size={21} />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="dashboard-menu-overlay" />
              <Dialog.Content className="dashboard-sidebar dashboard-sidebar-mobile" aria-describedby={undefined}>
                <Dialog.Title className="sr-only">Dashboard navigation</Dialog.Title>
                <Dialog.Close className="dashboard-menu-close" aria-label="Close navigation">
                  <X size={20} />
                </Dialog.Close>
                {sidebar}
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
          <div className="dashboard-search" style={{
            display: "flex", alignItems: "center", gap: "10px",
            background: "hsl(var(--muted))", border: "1px solid hsl(var(--border))",
            borderRadius: "12px", padding: "8px 16px", flex: 1, maxWidth: "380px",
          }}>
            <Search size={15} color="hsl(var(--muted-foreground))" />
            <input aria-label="Search courses and skills" placeholder="Search courses, skills..." style={{
              border: "none", background: "transparent", outline: "none",
              fontSize: "14px", color: "hsl(var(--foreground))", flex: 1, minWidth: 0,
              fontFamily: "'DM Sans', sans-serif",
            }} />
          </div>

          <div className="dashboard-topbar-spacer" />

          <DarkModeToggle />

          {/* ── NotificationPanel replaces the static bell ── */}
          <NotificationPanel />

          <Link to={`${basePath}/settings`} aria-label="Account settings" style={{
            flexShrink: 0, width: "38px", height: "38px", borderRadius: "50%",
            background: "linear-gradient(135deg, #4f35e8 0%, #7c5cff 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontWeight: 700, fontSize: "13px", cursor: "pointer",
            fontFamily: "'Syne', sans-serif", boxShadow: "0 2px 8px rgba(79,53,232,0.25)",
          }}>
            {initials}
          </Link>
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;