import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Loader2, Zap, Lock } from 'lucide-react';
import type { SkillProgressDto } from '@/types';
import { skillService } from '@/services/skillService';

const LEVEL_GRADIENT: Record<string, string> = {
  Beginner:     'linear-gradient(135deg, #10b981, #059669)',
  Intermediate: 'linear-gradient(135deg, #f59e0b, #d97706)',
  Advanced:     'linear-gradient(135deg, #4f35e8, #7c3aed)',
  Expert:       'linear-gradient(135deg, #ef4444, #dc2626)',
};

export function SkillDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [skill, setSkill]       = useState<any>(null);
  const [progress, setProgress] = useState<SkillProgressDto | null>(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    if (!id) return;
    const skillId = parseInt(id, 10);
    Promise.all([
      skillService.getById(skillId),
      skillService.getMyProgress().catch(() => [] as SkillProgressDto[]),
    ]).then(([s, all]) => {
      setSkill(s);
      setProgress(all.find(p => p.skillId === skillId) ?? null);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
      <Loader2 size={32} style={{ color: '#4f35e8', animation: 'spin 1s linear infinite' }} />
    </div>
  );
  if (!skill) return <div style={{ padding: 32 }}>Skill not found.</div>;

  const level    = progress?.skillLevel ?? 'Beginner';
  const xp       = progress?.currentXp ?? 0;
  const maxXp    = skill.maxXp ?? 100;
  const pct      = Math.min(100, Math.round((xp / maxXp) * 100));
  const gradient = LEVEL_GRADIENT[level];

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '24px 0', fontFamily: 'DM Sans' }}>
      <Link to="/student/skill-path" style={{ display: 'inline-flex', alignItems: 'center', gap: 6,
        color: 'hsl(var(--muted-foreground))', textDecoration: 'none', fontSize: '0.85rem', marginBottom: 20 }}>
        <ArrowLeft size={16} /> Back to Skill Paths
      </Link>
      <div style={{ background: gradient, borderRadius: 20, padding: '32px',
        color: '#fff', marginBottom: 20, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: -20, top: -20, width: 160, height: 160,
          borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase',
          letterSpacing: '0.1em', opacity: 0.8, marginBottom: 6 }}>{skill.categoryName}</div>
        <h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '2rem', margin: '0 0 8px' }}>{skill.name}</h1>
        {skill.description && (
          <p style={{ margin: '0 0 20px', opacity: 0.9, fontSize: '0.9rem' }}>{skill.description}</p>
        )}
        <span style={{ display: 'inline-block', padding: '4px 14px', borderRadius: 20,
          background: 'rgba(255,255,255,0.2)', fontSize: '0.8rem', fontWeight: 700 }}>{level}</span>
      </div>
      <div style={{ background: 'hsl(var(--card))', borderRadius: 16,
        border: '1px solid hsl(var(--border))', padding: '24px', marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={18} style={{ color: '#4f35e8' }} />
            <span style={{ fontFamily: 'Syne', fontWeight: 700 }}>Experience Points</span>
          </div>
          <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '1.1rem' }}>{xp} / {maxXp} XP</span>
        </div>
        <div style={{ height: 10, background: 'hsl(var(--border))', borderRadius: 5 }}>
          <div style={{ height: '100%', borderRadius: 5, background: gradient,
            width: `${pct}%`, transition: 'width 0.6s ease' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
          <span style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))' }}>Mastery: {pct}%</span>
          <span style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))' }}>
            {pct < 25 ? 'Next: Intermediate at 25%'
              : pct < 50 ? 'Next: Advanced at 50%'
              : pct < 75 ? 'Next: Expert at 75%'
              : '🎉 Expert!'}
          </span>
        </div>
      </div>
      {skill.prerequisites?.length > 0 && (
        <div style={{ background: 'hsl(var(--card))', borderRadius: 16,
          border: '1px solid hsl(var(--border))', padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Lock size={16} style={{ color: 'hsl(var(--muted-foreground))' }} />
            <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '0.9rem' }}>Prerequisites</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {skill.prerequisites.map((p: any) => (
              <Link key={p.id} to={`/student/skills/${p.id}`} style={{ padding: '4px 14px', borderRadius: 20,
                background: 'rgba(79,53,232,0.08)', color: '#4f35e8',
                fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none' }}>
                {p.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default SkillDetailPage;