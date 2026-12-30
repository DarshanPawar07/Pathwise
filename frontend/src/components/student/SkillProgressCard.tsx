import type { SkillProgressDto } from '@/types';
import { Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

interface SkillProgressCardProps {
  progress: SkillProgressDto;
  compact?: boolean;
}

const LEVEL_COLORS: Record<string, string> = {
  Beginner:     '#10b981',
  Intermediate: '#f59e0b',
  Advanced:     '#4f35e8',
  Expert:       '#ef4444',
};

export function SkillProgressCard({ progress, compact = false }: SkillProgressCardProps) {
  const lvlColor = LEVEL_COLORS[progress.skillLevel] ?? '#10b981';
  const pct = progress.progressPct;

  if (compact) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
        background: 'hsl(var(--card))', borderRadius: 10, border: '1px solid hsl(var(--border))' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 600, fontSize: '0.85rem',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {progress.skillName}
            </span>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, color: lvlColor, marginLeft: 8, flexShrink: 0 }}>
              {progress.skillLevel}
            </span>
          </div>
          <div style={{ height: 4, background: 'hsl(var(--border))', borderRadius: 2, marginTop: 6 }}>
            <div style={{ height: '100%', borderRadius: 2, background: lvlColor,
              width: `${pct}%`, transition: 'width 0.5s ease' }} />
          </div>
        </div>
        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: lvlColor, flexShrink: 0 }}>
          {progress.currentXp} XP
        </span>
      </div>
    );
  }

  return (
    <Link to={`/student/skills/${progress.skillId}`} style={{ textDecoration: 'none' }}>
      <div style={{ background: 'hsl(var(--card))', borderRadius: 14,
        border: '1px solid hsl(var(--border))', padding: '16px',
        transition: 'box-shadow 0.2s', cursor: 'pointer' }}
        onMouseEnter={e => (e.currentTarget.style.boxShadow = `0 4px 16px ${lvlColor}26`)}
        onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
          <div>
            <h4 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '0.95rem', margin: 0 }}>
              {progress.skillName}
            </h4>
            <span style={{ fontSize: '0.73rem', color: 'hsl(var(--muted-foreground))' }}>
              {progress.categoryName}
            </span>
          </div>
          <span style={{ padding: '2px 10px', borderRadius: 20,
            background: `${lvlColor}18`, color: lvlColor,
            fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase' }}>
            {progress.skillLevel}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Zap size={13} style={{ color: lvlColor }} />
          <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>
            {progress.currentXp} / {progress.maxXp} XP
          </span>
          <span style={{ marginLeft: 'auto', fontSize: '0.8rem', fontWeight: 700, color: lvlColor }}>{pct}%</span>
        </div>
        <div style={{ height: 6, background: 'hsl(var(--border))', borderRadius: 3 }}>
          <div style={{ height: '100%', borderRadius: 3, background: lvlColor,
            width: `${pct}%`, transition: 'width 0.5s ease' }} />
        </div>
      </div>
    </Link>
  );
}