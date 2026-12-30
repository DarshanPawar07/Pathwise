import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Loader2, GraduationCap } from 'lucide-react';
import { useDarkMode } from '@/hooks/useDarkMode';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading, error, clearError } = useAuthStore();
  const { isDark } = useDarkMode();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const from = (location.state as any)?.from?.pathname;

  const getRoleRedirect = (role: string) => {
    switch (role.toLowerCase()) {
      case 'student':    return '/student';
      case 'instructor': return '/instructor';
      case 'admin':      return '/admin';
      default:           return '/student';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    try {
      await login(email, password);
      const { user } = useAuthStore.getState();
      const redirect = from || getRoleRedirect(user?.roleName ?? '');
      navigate(redirect, { replace: true });
    } catch {
      // error is set in store
    }
  };

  const EyeIcon = ({ open }: { open: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      {open
        ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 4.411m0 0L21 21" />
        : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />}
    </svg>
  );

  const p = isDark ? '#6b52f0' : '#4f35e8';
  const ph = isDark ? '#7d66f5' : '#3d25d0';

  const c = {
    pageBg:       isDark ? '#0f0e1a' : '#f8f7ff',
    gridLine:     isDark ? 'rgba(130,100,255,0.04)' : 'rgba(79,53,232,0.04)',
    blob1:        isDark ? 'rgba(107,82,240,0.12)' : 'rgba(79,53,232,0.08)',
    blob2:        isDark ? 'rgba(130,100,255,0.09)' : 'rgba(130,100,255,0.07)',
    card:         isDark ? '#1a1828' : 'white',
    cardBorder:   isDark ? 'rgba(107,82,240,0.15)' : 'rgba(79,53,232,0.08)',
    cardShadow:   isDark ? '0 8px 40px rgba(0,0,0,0.4)' : '0 8px 40px rgba(79,53,232,0.1)',
    text:         isDark ? '#f0eeff' : '#0a0a1a',
    textMuted:    isDark ? '#9990bb' : '#888',
    textLabel:    isDark ? '#c8c0e8' : '#333',
    inputBg:      isDark ? '#13111f' : 'white',
    inputBorder:  isDark ? '#2e2a45' : '#e2e0f0',
    inputFocus:   isDark ? 'rgba(107,82,240,0.2)' : 'rgba(79,53,232,0.1)',
    inputColor:   isDark ? '#f0eeff' : '#0a0a1a',
    inputPH:      isDark ? '#5a5478' : '#bbb',
    eyeColor:     isDark ? '#5a5478' : '#aaa',
    homeBg:       isDark ? '#1a1828' : 'white',
    homeBorder:   isDark ? 'rgba(107,82,240,0.25)' : 'rgba(79,53,232,0.2)',
    linkColor:    isDark ? '#8b75f5' : '#4f35e8',
    errorBg:      isDark ? '#2d1515' : '#fff5f5',
    errorBorder:  isDark ? '#7f2a2a' : '#fed7d7',
    errorText:    isDark ? '#fc8181' : '#c53030',
  };

  return (
    <div style={{
      fontFamily: "'DM Sans', sans-serif",
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 16px',
      position: 'relative',
      overflow: 'hidden',
      background: c.pageBg,
      backgroundImage: `linear-gradient(${c.gridLine} 1px, transparent 1px), linear-gradient(90deg, ${c.gridLine} 1px, transparent 1px)`,
      backgroundSize: '40px 40px',
      transition: 'background 0.3s ease',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');
        .login-input {
          width: 100%;
          border: 1.5px solid ${c.inputBorder};
          border-radius: 10px;
          padding: 10px 14px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          outline: none;
          background: ${c.inputBg};
          color: ${c.inputColor};
          transition: border 0.2s, box-shadow 0.2s;
        }
        .login-input:focus { border-color: ${p}; box-shadow: 0 0 0 3px ${c.inputFocus}; }
        .login-input::placeholder { color: ${c.inputPH}; }
        .login-eye {
          position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer; color: ${c.eyeColor}; padding: 0;
          display: flex; align-items: center; transition: color 0.2s;
        }
        .login-eye:hover { color: ${p}; }
        .login-btn {
          width: 100%; padding: 13px; border-radius: 12px; border: none;
          background: ${p}; color: white; font-size: 15px; font-weight: 700;
          font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.2s;
          box-shadow: 0 4px 16px rgba(79,53,232,0.35);
          display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .login-btn:hover:not(:disabled) { background: ${ph}; transform: translateY(-1px); box-shadow: 0 6px 22px rgba(79,53,232,0.45); }
        .login-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
      `}</style>

      {/* Home button */}
      <a href="/" style={{
        position: 'absolute', top: 24, left: 32, zIndex: 10,
        display: 'inline-flex', alignItems: 'center', gap: 6,
        fontSize: 13, fontWeight: 600, color: c.linkColor, textDecoration: 'none',
        background: c.homeBg, border: `1px solid ${c.homeBorder}`,
        padding: '8px 16px', borderRadius: 100,
        boxShadow: '0 2px 8px rgba(79,53,232,0.1)',
      }}>
        ← Home
      </a>

      {/* Background blobs */}
      <div style={{ position: 'absolute', top: -160, right: -160, width: 500, height: 500, borderRadius: '50%', background: `radial-gradient(circle, ${c.blob1} 0%, transparent 70%)`, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: -120, left: -100, width: 420, height: 420, borderRadius: '50%', background: `radial-gradient(circle, ${c.blob2} 0%, transparent 70%)`, pointerEvents: 'none' }} />

      {/* Card */}
      <div style={{
        width: '100%', maxWidth: 440,
        background: c.card,
        borderRadius: 24, padding: 'clamp(20px, 6vw, 40px)',
        boxShadow: c.cardShadow,
        border: `1px solid ${c.cardBorder}`,
        position: 'relative', zIndex: 1,
        transition: 'background 0.3s ease, border-color 0.3s ease',
      }}>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
          <div style={{ width: 36, height: 36, background: p, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(79,53,232,0.35)' }}>
            <GraduationCap size={18} color="white" />
          </div>
          <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 17, color: c.text }}>
            Path<span style={{ color: p }}>wise</span>
          </span>
        </div>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 26, color: c.text, marginBottom: 6, lineHeight: 1.2 }}>
            Welcome back
          </h1>
          <div style={{ fontSize: 14, color: c.textMuted }}>Sign in to continue your learning journey</div>
        </div>

        {/* Error */}
        {error && (
          <div style={{ background: c.errorBg, border: `1px solid ${c.errorBorder}`, color: c.errorText, borderRadius: 10, padding: '10px 14px', fontSize: 13, marginBottom: 20, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <svg width={16} height={16} fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ flexShrink: 0, marginTop: 1 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: c.textLabel, marginBottom: 6 }}>Email</div>
            <input
              className="login-input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
              autoFocus
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: c.textLabel }}>Password</div>
              <Link to="/forgot-password" style={{ fontSize: 12, color: c.linkColor, textDecoration: 'none', fontWeight: 500 }}>
                Forgot password?
              </Link>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                className="login-input"
                style={{ paddingRight: 40 }}
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button type="button" className="login-eye" onClick={() => setShowPassword(prev => !prev)}>
                <EyeIcon open={showPassword} />
              </button>
            </div>
          </div>

          <button type="submit" className="login-btn" disabled={isLoading || !email || !password}>
            {isLoading ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : null}
            {isLoading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: c.textMuted }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: c.linkColor, fontWeight: 700, textDecoration: 'none' }}>Sign up</Link>
        </div>
      </div>
    </div>
  );
}
