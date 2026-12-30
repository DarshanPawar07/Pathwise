import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp, ArrowRight, Loader2, BookOpen,
  CheckCircle2, Lock, Star, Zap, Target
} from 'lucide-react';
import type { SkillPathResponse, SkillProgressDto } from '@/types';
import { skillService } from '@/services/skillService';

const DIFFICULTY_BADGE: Record<string, { bg: string; color: string }> = {
  Beginner:     { bg: 'rgba(16,185,129,0.12)', color: '#10b981' },
  Intermediate: { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b' },
  Advanced:     { bg: 'rgba(79,53,232,0.12)',  color: '#4f35e8' },
};

function RingProgress({ pct, size = 64 }: { pct: number; size?: number }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="hsl(var(--border))" strokeWidth={6} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#4f35e8" strokeWidth={6}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.6s ease' }} />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central"
        style={{ fontSize: size * 0.22, fontFamily: 'DM Sans', fill: 'hsl(var(--foreground))',
          transform: 'rotate(90deg)', transformOrigin: 'center' }}>
        {pct}%
      </text>
    </svg>
  );
}

function SkillNode({ skill, isLast }: { skill: SkillPathResponse['skills'][0]; isLast: boolean }) {
  const statusConfig = {
    completed:     { icon: <CheckCircle2 size={18} />, color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
    'in-progress': { icon: <Zap size={18} />,          color: '#4f35e8', bg: 'rgba(79,53,232,0.12)'  },
    locked:        { icon: <Lock size={18} />,          color: 'hsl(var(--muted-foreground))', bg: 'hsl(var(--muted))' },
  };
  const cfg = statusConfig[skill.status] ?? statusConfig.locked;
  return (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', position: 'relative' }}>
      {!isLast && (
        <div style={{ position: 'absolute', left: '16px', top: '36px', width: '2px',
          height: 'calc(100% + 8px)',
          background: skill.status === 'completed' ? '#10b981' : 'hsl(var(--border))',
          transition: 'background 0.3s' }} />
      )}
      <div style={{ width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: cfg.bg, color: cfg.color, zIndex: 1, border: `2px solid ${cfg.color}` }}>
        {cfg.icon}
      </div>
      <div style={{ flex: 1, paddingBottom: isLast ? 0 : 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: 'Syne', fontWeight: 600, fontSize: '0.9rem',
            color: skill.status === 'locked' ? 'hsl(var(--muted-foreground))' : 'hsl(var(--foreground))' }}>
            {skill.name}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))' }}>{skill.duration}</span>
        </div>
        <span style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase',
          letterSpacing: '0.05em', color: cfg.color }}>
          {skill.status === 'in-progress' ? 'In Progress'
            : skill.status.charAt(0).toUpperCase() + skill.status.slice(1)}
        </span>
      </div>
    </div>
  );
}

function PathCard({ path }: { path: SkillPathResponse }) {
  const [expanded, setExpanded] = useState(false);
  const diff = DIFFICULTY_BADGE[path.difficulty] ?? DIFFICULTY_BADGE.Beginner;
  return (
    <div style={{ background: 'hsl(var(--card))', borderRadius: '16px',
      border: '1px solid hsl(var(--border))', overflow: 'hidden', transition: 'box-shadow 0.2s' }}
      onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 24px rgba(79,53,232,0.10)')}
      onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}>
      <div style={{ padding: '20px 20px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ padding: '2px 10px', borderRadius: 20, background: diff.bg, color: diff.color,
                fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {path.difficulty}
              </span>
              <span style={{ fontSize: '0.78rem', color: 'hsl(var(--muted-foreground))' }}>{path.estimatedTime}</span>
            </div>
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '1.1rem', margin: 0 }}>{path.title}</h3>
            <p style={{ fontSize: '0.83rem', color: 'hsl(var(--muted-foreground))', marginTop: 4, marginBottom: 12 }}>
              {path.description}
            </p>
          </div>
          <RingProgress pct={Math.round(path.progress)} />
        </div>
        <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
          <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>
            <strong style={{ color: '#10b981' }}>{path.completedSkills}</strong>/{path.totalSkills} skills
          </span>
          <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>
            <BookOpen size={12} style={{ display: 'inline', marginRight: 3 }} />{path.totalSkills} total
          </span>
        </div>
        <div style={{ height: 6, background: 'hsl(var(--border))', borderRadius: 3, marginBottom: 16 }}>
          <div style={{ height: '100%', borderRadius: 3, background: '#4f35e8',
            width: `${path.progress}%`, transition: 'width 0.6s ease' }} />
        </div>
      </div>
      <button onClick={() => setExpanded(v => !v)}
        style={{ width: '100%', padding: '12px 20px',
          background: expanded ? 'rgba(79,53,232,0.05)' : 'transparent',
          border: 'none', borderTop: '1px solid hsl(var(--border))', cursor: 'pointer',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          color: '#4f35e8', fontFamily: 'DM Sans', fontWeight: 600, fontSize: '0.85rem',
          transition: 'background 0.2s' }}>
        <span>{expanded ? 'Hide skills' : 'View skill roadmap'}</span>
        <ArrowRight size={16} style={{ transform: expanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
      </button>
      {expanded && (
        <div style={{ padding: '16px 20px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {path.skills.map((skill, i) => (
            <SkillNode key={skill.id} skill={skill} isLast={i === path.skills.length - 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProgressSummary({ progress }: { progress: SkillProgressDto[] }) {
  const mastered  = progress.filter(p => p.skillLevel === 'Expert').length;
  const totalXp   = progress.reduce((s, p) => s + p.currentXp, 0);
  const inProgress = progress.filter(p => p.currentXp > 0 && p.skillLevel !== 'Expert').length;
  return (
    <div className="ui-grid-three" style={{ display: 'grid', gap: 12, marginBottom: 24 }}>
      {[
        { label: 'Total XP',    value: totalXp.toLocaleString(), icon: <Zap size={16} />,    color: '#4f35e8' },
        { label: 'Mastered',    value: mastered,                  icon: <Star size={16} />,   color: '#10b981' },
        { label: 'In Progress', value: inProgress,                icon: <Target size={16} />, color: '#f59e0b' },
      ].map(stat => (
        <div key={stat.label} style={{ background: 'hsl(var(--card))', borderRadius: 12,
          border: '1px solid hsl(var(--border))', padding: '14px 16px',
          display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ color: stat.color }}>{stat.icon}</span>
          <div>
            <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '1.2rem' }}>{stat.value}</div>
            <div style={{ fontSize: '0.73rem', color: 'hsl(var(--muted-foreground))' }}>{stat.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkillPathPage() {
  const [paths, setPaths]       = useState<SkillPathResponse[]>([]);
  const [progress, setProgress] = useState<SkillProgressDto[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      skillService.getSkillPaths(),
      skillService.getMyProgress().catch(() => [] as SkillProgressDto[]),
    ]).then(([p, pr]) => { setPaths(p); setProgress(pr); })
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
      <Loader2 size={32} style={{ color: '#4f35e8', animation: 'spin 1s linear infinite' }} />
    </div>
  );

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 0', fontFamily: 'DM Sans' }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <TrendingUp size={22} style={{ color: '#4f35e8' }} />
          <h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.6rem', margin: 0 }}>Skill Paths</h1>
        </div>
        <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem', margin: 0 }}>
          Follow structured learning paths to master skills step by step.{' '}
          <Link to="/student/roadmap" style={{ color: '#4f35e8', textDecoration: 'none', fontWeight: 600 }}>
            View full roadmap →
          </Link>
        </p>
      </div>
      {progress.length > 0 && <ProgressSummary progress={progress} />}
      {paths.length === 0 ? (
        <div style={{ background: 'hsl(var(--card))', borderRadius: 16, border: '1px solid hsl(var(--border))',
          padding: '48px', textAlign: 'center', color: 'hsl(var(--muted-foreground))' }}>
          <BookOpen size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
          <p style={{ margin: 0 }}>No skill paths available yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {paths.map(path => <PathCard key={path.id} path={path} />)}
        </div>
      )}
    </div>
  );
}

export default SkillPathPage;