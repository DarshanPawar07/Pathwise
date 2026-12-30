import { useEffect, useState } from 'react';
import { Map, CheckCircle2, Lock, Zap, ChevronDown, ChevronUp, Loader2, Target } from 'lucide-react';
import type { RoadmapResponse, RoadmapPhaseResponse } from '@/types';
import { skillService } from '@/services/skillService';

const phaseStatus = (phase: RoadmapPhaseResponse) => {
  if (phase.isComplete) return 'complete';
  if (phase.completedSkills > 0) return 'active';
  return 'locked';
};

const PHASE_CONFIG = {
  complete: { color: '#10b981', bg: 'rgba(16,185,129,0.10)', Icon: CheckCircle2 },
  active:   { color: '#4f35e8', bg: 'rgba(79,53,232,0.10)',  Icon: Zap },
  locked:   { color: 'hsl(var(--muted-foreground))', bg: 'hsl(var(--muted))', Icon: Lock },
};

const SKILL_STATUS_CONFIG = {
  completed:     { color: '#10b981', icon: <CheckCircle2 size={14} /> },
  'in-progress': { color: '#4f35e8', icon: <Zap size={14} /> },
  locked:        { color: 'hsl(var(--muted-foreground))', icon: <Lock size={14} /> },
};

function RoadmapProgressArc({ pct }: { pct: number }) {
  const size = 120, r = 48;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="hsl(var(--border))" strokeWidth={8} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#4f35e8" strokeWidth={8}
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.8s ease' }} />
        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central"
          style={{ fontSize: 22, fontFamily: 'Syne', fontWeight: 700,
            fill: 'hsl(var(--foreground))', transform: 'rotate(90deg)', transformOrigin: 'center' }}>
          {pct}%
        </text>
      </svg>
      <span style={{ fontSize: '0.78rem', color: 'hsl(var(--muted-foreground))', marginTop: 4 }}>Complete</span>
    </div>
  );
}

function PhaseCard({ phase, index }: { phase: RoadmapPhaseResponse; index: number }) {
  const [open, setOpen] = useState(phase.completedSkills > 0 && !phase.isComplete);
  const status = phaseStatus(phase);
  const cfg = PHASE_CONFIG[status];
  const Icon = cfg.Icon;

  return (
    <div style={{ background: 'hsl(var(--card))', borderRadius: 14,
      border: `1px solid ${phase.isComplete ? 'rgba(16,185,129,0.3)' : 'hsl(var(--border))'}`,
      overflow: 'hidden', transition: 'box-shadow 0.2s' }}
      onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 20px rgba(79,53,232,0.08)')}
      onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}>
      <button onClick={() => setOpen(v => !v)}
        style={{ width: '100%', padding: '16px 20px', background: 'transparent',
          border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left' }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
          background: cfg.bg, color: cfg.color,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: `2px solid ${cfg.color}` }}>
          {phase.isComplete ? <Icon size={18} />
            : <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '0.9rem' }}>{index + 1}</span>}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '0.95rem', margin: 0 }}>{phase.title}</h3>
            {phase.isComplete && (
              <span style={{ padding: '1px 8px', borderRadius: 12,
                background: 'rgba(16,185,129,0.12)', color: '#10b981',
                fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase' }}>Done</span>
            )}
          </div>
          {phase.description && (
            <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>
              {phase.description}
            </p>
          )}
          <div style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))', marginTop: 4 }}>
            {phase.completedSkills}/{phase.totalSkills} skills complete
          </div>
        </div>
        <div style={{ width: 80, flexShrink: 0 }}>
          <div style={{ height: 6, background: 'hsl(var(--border))', borderRadius: 3 }}>
            <div style={{ height: '100%', borderRadius: 3,
              background: phase.isComplete ? '#10b981' : '#4f35e8',
              width: `${phase.totalSkills === 0 ? 0 : (phase.completedSkills / phase.totalSkills) * 100}%`,
              transition: 'width 0.5s ease' }} />
          </div>
        </div>
        {open ? <ChevronUp size={16} color="hsl(var(--muted-foreground))" />
               : <ChevronDown size={16} color="hsl(var(--muted-foreground))" />}
      </button>
      {open && phase.skills.length > 0 && (
        <div style={{ borderTop: '1px solid hsl(var(--border))',
          padding: '12px 20px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {phase.skills.map(skill => {
            const sc = SKILL_STATUS_CONFIG[skill.status] ?? SKILL_STATUS_CONFIG.locked;
            return (
              <div key={skill.id} style={{ display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 12px', borderRadius: 8, background: 'hsl(var(--muted))' }}>
                <span style={{ color: sc.color, flexShrink: 0 }}>{sc.icon}</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 500,
                  color: skill.status === 'locked' ? 'hsl(var(--muted-foreground))' : 'hsl(var(--foreground))' }}>
                  {skill.name}
                </span>
                <span style={{ marginLeft: 'auto', fontSize: '0.7rem', fontWeight: 700,
                  textTransform: 'uppercase', color: sc.color }}>
                  {skill.status === 'in-progress' ? 'In Progress'
                    : skill.status.charAt(0).toUpperCase() + skill.status.slice(1)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function RoadmapCard({ roadmap }: { roadmap: RoadmapResponse }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ background: 'hsl(var(--card))', borderRadius: 16,
        border: '1px solid hsl(var(--border))', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.35rem', margin: '0 0 6px' }}>
              {roadmap.title}
            </h2>
            {roadmap.description && (
              <p style={{ margin: '0 0 8px', fontSize: '0.88rem', color: 'hsl(var(--muted-foreground))' }}>
                {roadmap.description}
              </p>
            )}
            {roadmap.goal && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Target size={14} style={{ color: '#4f35e8' }} />
                <span style={{ fontSize: '0.83rem', color: '#4f35e8', fontWeight: 600 }}>
                  Goal: {roadmap.goal}
                </span>
              </div>
            )}
            <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
              <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>
                <strong style={{ color: '#10b981' }}>{roadmap.completedPhases}</strong>/{roadmap.totalPhases} phases
              </span>
            </div>
          </div>
          <RoadmapProgressArc pct={Math.round(roadmap.overallProgress)} />
        </div>
        {roadmap.milestones.length > 0 && (
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid hsl(var(--border))' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'hsl(var(--muted-foreground))',
              textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
              Milestones
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {roadmap.milestones.map(m => (
                <span key={m.id} style={{ padding: '4px 12px', borderRadius: 20,
                  background: 'rgba(79,53,232,0.08)', color: '#4f35e8',
                  fontSize: '0.78rem', fontWeight: 600 }}>
                  {m.title}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {roadmap.phases.map((phase, i) => <PhaseCard key={phase.id} phase={phase} index={i} />)}
      </div>
    </div>
  );
}

export function RoadmapPage() {
  const [roadmaps, setRoadmaps] = useState<RoadmapResponse[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    skillService.getRoadmaps().then(setRoadmaps).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
      <Loader2 size={32} style={{ color: '#4f35e8', animation: 'spin 1s linear infinite' }} />
    </div>
  );

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 0', fontFamily: 'DM Sans' }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <Map size={22} style={{ color: '#4f35e8' }} />
          <h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.6rem', margin: 0 }}>Learning Roadmaps</h1>
        </div>
        <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem', margin: 0 }}>
          Structured learning journeys that take you from beginner to expert.
        </p>
      </div>
      {roadmaps.length === 0 ? (
        <div style={{ background: 'hsl(var(--card))', borderRadius: 16,
          border: '1px solid hsl(var(--border))', padding: '48px', textAlign: 'center',
          color: 'hsl(var(--muted-foreground))' }}>
          <Map size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
          <p style={{ margin: 0 }}>No roadmaps available yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          {roadmaps.map(r => <RoadmapCard key={r.id} roadmap={r} />)}
        </div>
      )}
    </div>
  );
}

export default RoadmapPage;