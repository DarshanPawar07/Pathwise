// ── File: frontend/src/pages/admin/AIMonitoringPage.tsx ──────────────────────
import { useEffect, useState } from 'react';
import { Activity, TrendingUp, Clock, Bot, Loader2, RefreshCw, AlertCircle, Users, MessageCircle } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { api } from '@/services/api';

interface AIStats {
  totalQueries: number;
  activeUsers: number;
  avgResponseMs: number;
  lastWeekQueries: number;
  lastWeekAvgMs: number;
  dailyData: { day: string; queries: number }[];
  featureData: { feature: string; usage: number }[];
  totalAllTime: number;
  totalActiveUsers: number;
}

const card: React.CSSProperties = {
  background: 'hsl(var(--card))',
  borderRadius: '20px',
  border: '1px solid hsl(var(--border))',
  padding: '24px',
  boxShadow: '0 4px 20px rgba(79,53,232,0.06)',
};

const FEATURE_COLORS: Record<string, string> = {
  Chat: '#4f35e8',
  Quiz: '#06b6d4',
  Flashcards: '#7c5cff',
  StudyPlan: '#f59e0b',
  SkillGap: '#10b981',
  Recommend: '#f97316',
};

export default function AIMonitoringPage() {
  const [stats, setStats] = useState<AIStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    setError(null);
    try {
      const { data } = await api.get<AIStats>('/admin/ai/stats');
      setStats(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load AI stats.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const queryChange = stats
    ? stats.lastWeekQueries > 0
      ? Math.round(((stats.totalQueries - stats.lastWeekQueries) / stats.lastWeekQueries) * 100)
      : 0
    : 0;

  const responseChange = stats
    ? Math.round((stats.lastWeekAvgMs - stats.avgResponseMs) * 10) / 10
    : 0;

  if (loading)
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '12px' }}>
        <Loader2 size={32} color="#4f35e8" style={{ animation: 'spin 1s linear infinite' }} />
        <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '14px' }}>Loading AI stats...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );

  const noData = !stats || stats.totalAllTime === 0;

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: 'hsl(var(--foreground))' }}>
      {/* Header */}
      <div className="ui-page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: 'linear-gradient(135deg, #4f35e8, #7c5cff)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(79,53,232,0.30)' }}>
            <Bot size={22} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: '28px', fontWeight: 700, margin: 0, letterSpacing: '-0.5px' }}>AI Usage Monitoring</h1>
            <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '14px', margin: '4px 0 0' }}>Track Pathwise AI usage across the platform</p>
          </div>
        </div>
        <button
          onClick={() => load(true)}
          disabled={refreshing}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px', borderRadius: '12px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', fontSize: '13px', fontWeight: 600, cursor: refreshing ? 'not-allowed' : 'pointer', opacity: refreshing ? 0.6 : 1, fontFamily: "'DM Sans', sans-serif" }}
        >
          <RefreshCw size={14} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.20)', borderRadius: '12px', padding: '12px 16px', marginBottom: '20px', color: '#b91c1c', fontSize: '13px' }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {noData && (
        <div style={{ ...card, marginBottom: '24px', textAlign: 'center', padding: '40px' }}>
          <Bot size={40} color="rgba(79,53,232,0.2)" style={{ margin: '0 auto 12px' }} />
          <p style={{ fontWeight: 600, fontSize: '16px', margin: '0 0 6px' }}>No AI usage data yet</p>
          <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '13px', margin: 0 }}>Usage data will appear here once students start using Pathwise AI.</p>
        </div>
      )}

      {/* Stat Cards */}
      <div className="ui-grid-four" style={{ display: 'grid', gap: '16px', marginBottom: '24px' }}>
        {[
          {
            label: 'Queries This Week', value: stats?.totalQueries ?? 0,
            sub: queryChange >= 0 ? `+${queryChange}% vs last week` : `${queryChange}% vs last week`,
            subColor: queryChange >= 0 ? '#10b981' : '#ef4444',
            icon: Activity, color: '#4f35e8',
          },
          {
            label: 'Active Users (Week)', value: stats?.activeUsers ?? 0,
            sub: `${stats?.totalActiveUsers ?? 0} total all time`,
            subColor: 'hsl(var(--muted-foreground))',
            icon: Users, color: '#06b6d4',
          },
          {
            label: 'Avg. Response Time', value: `${stats?.avgResponseMs ?? 0}s`,
            sub: responseChange > 0 ? `+${responseChange}s slower than last week` : responseChange < 0 ? `${Math.abs(responseChange)}s faster than last week` : 'Same as last week',
            subColor: responseChange > 0 ? '#ef4444' : '#10b981',
            icon: Clock, color: '#10b981',
          },
          {
            label: 'All-Time Queries', value: stats?.totalAllTime ?? 0,
            sub: `Across all features`,
            subColor: 'hsl(var(--muted-foreground))',
            icon: MessageCircle, color: '#7c5cff',
          },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} style={card}>
              <div className="ui-page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '14px' }}>
                <p style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))', fontWeight: 500, margin: 0 }}>{s.label}</p>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${s.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={16} color={s.color} />
                </div>
              </div>
              <p style={{ fontFamily: "'Syne', sans-serif", fontSize: '26px', fontWeight: 700, margin: '0 0 4px', letterSpacing: '-0.5px' }}>{typeof s.value === 'number' ? s.value.toLocaleString() : s.value}</p>
              <p style={{ fontSize: '11px', color: s.subColor, margin: 0, fontWeight: 500 }}>{s.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="ui-grid-two" style={{ display: 'grid', gap: '20px', marginBottom: '24px' }}>
        {/* Daily Queries Chart */}
        <div style={card}>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '16px', fontWeight: 700, margin: '0 0 6px' }}>Daily AI Queries</h2>
          <p style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))', margin: '0 0 20px' }}>This week (Mon–Sun)</p>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={stats?.dailyData ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(79,53,232,0.06)" vertical={false} />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', fontSize: '13px' }} />
              <Line type="monotone" dataKey="queries" stroke="#4f35e8" strokeWidth={2.5} dot={{ fill: '#4f35e8', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: '#4f35e8', stroke: '#fff', strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Feature Usage Chart */}
        <div style={card}>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '16px', fontWeight: 700, margin: '0 0 6px' }}>Feature Usage</h2>
          <p style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))', margin: '0 0 20px' }}>All time by feature type</p>
          {stats?.featureData && stats.featureData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={stats.featureData} layout="vertical" barSize={20}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(79,53,232,0.06)" horizontal={false} />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <YAxis dataKey="feature" type="category" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} width={90} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', fontSize: '13px' }} />
                <Bar dataKey="usage" fill="#4f35e8" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'hsl(var(--muted-foreground))', fontSize: '13px' }}>
              No feature data yet
            </div>
          )}
        </div>
      </div>

      {/* Feature breakdown cards */}
      {stats?.featureData && stats.featureData.length > 0 && (
        <div style={card}>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '16px', fontWeight: 700, margin: '0 0 18px' }}>Feature Breakdown</h2>
          <div className="ui-grid-three" style={{ display: 'grid', gap: '12px' }}>
            {stats.featureData.map((f) => {
              const total = stats.totalAllTime || 1;
              const pct = Math.round((f.usage / total) * 100);
              const color = FEATURE_COLORS[f.feature] ?? '#64748b';
              return (
                <div key={f.feature} style={{ background: 'hsl(var(--muted))', borderRadius: '14px', padding: '16px', border: '1px solid hsl(var(--border))' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <p style={{ fontSize: '13px', fontWeight: 600, margin: 0 }}>{f.feature}</p>
                    <span style={{ fontSize: '11px', fontWeight: 700, color, background: `${color}18`, padding: '2px 8px', borderRadius: '999px' }}>{pct}%</span>
                  </div>
                  <p style={{ fontFamily: "'Syne', sans-serif", fontSize: '22px', fontWeight: 700, margin: '0 0 8px', color }}>{f.usage.toLocaleString()}</p>
                  <div style={{ height: '5px', borderRadius: '999px', background: 'rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: '999px' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}