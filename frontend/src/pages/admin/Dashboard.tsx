import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Activity, BookOpen, CheckCircle, Users } from 'lucide-react';
import { api } from '@/services/api';

interface PlatformStats {
  totalUsers: number;
  totalCourses: number;
  totalEnrollments: number;
  publishedCourses: number;
}

export default function AdminDashboard() {
  const stats = useQuery({
    queryKey: ['admin', 'platform-stats'],
    queryFn: async () => (await api.get<PlatformStats>('/admin/stats')).data,
  });

  const cards = stats.data ? [
    { label: 'Total users', value: stats.data.totalUsers, icon: Users },
    { label: 'Total courses', value: stats.data.totalCourses, icon: BookOpen },
    { label: 'Enrollments', value: stats.data.totalEnrollments, icon: Activity },
    { label: 'Published courses', value: stats.data.publishedCourses, icon: CheckCircle },
  ] : [];

  return (
    <section className="space-y-6" aria-labelledby="platform-overview">
      <div>
        <h1 id="platform-overview" className="text-2xl font-bold">Platform overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage Pathwise users and courses.</p>
      </div>
      {stats.isPending && <p role="status">Loading platform statistics…</p>}
      {stats.isError && (
        <div role="alert" className="rounded-xl border bg-card p-4">
          Platform statistics are unavailable.
          <button className="ml-3 text-primary underline" onClick={() => void stats.refetch()}>Retry</button>
        </div>
      )}
      {stats.isSuccess && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-xl border bg-card p-5">
              <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                {label}
                <Icon size={18} aria-hidden />
              </div>
              <p className="mt-3 text-2xl font-semibold">{value.toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
      <nav className="flex flex-wrap gap-4 text-sm" aria-label="Administration">
        <Link className="text-primary underline" to="/admin/users">Manage users</Link>
        <Link className="text-primary underline" to="/admin/courses">Manage courses</Link>
      </nav>
    </section>
  );
}

