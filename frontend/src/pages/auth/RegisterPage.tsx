import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authService } from '@/services/authService';
import { Loader2, GraduationCap, ArrowRight } from 'lucide-react';
import { useDarkMode } from '@/hooks/useDarkMode';

const schema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type FormData = z.infer<typeof schema>;

const EyeIcon = ({ open }: { open: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    {open
      ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 4.411m0 0L21 21" />
      : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />}
  </svg>
);

export default function RegisterPage() {
  const navigate = useNavigate();
  const { isDark } = useDarkMode();
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<FormData>({
      resolver: zodResolver(schema),
    });


  const onSubmit = async (data: FormData) => {
    setServerError('');
    try {
      await authService.register({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword,
      });
      navigate('/login', { state: { registered: true } });
    } catch (err: any) {
      setServerError(err?.response?.data?.message ?? 'Registration failed. Please try again.');
    }
  };

  // ─── Palette ───────────────────────────────────────────────
  const c = {
    pageBg:       isDark ? '#0f0e1a' : '#f8f7ff',
    gridLine:     isDark ? 'rgba(130,100,255,0.04)' : 'rgba(79,53,232,0.04)',
    blob1:        isDark ? 'rgba(107,82,240,0.12)' : 'rgba(79,53,232,0.08)',
    blob2:        isDark ? 'rgba(130,100,255,0.09)' : 'rgba(130,100,255,0.07)',
    card:         isDark ? '#1a1828' : 'white',
    cardBorder:   isDark ? 'rgba(107,82,240,0.15)' : 'rgba(79,53,232,0.08)',
    cardShadow:   isDark ? '0 8px 40px rgba(0,0,0,0.4)' : '0 8px 40px rgba(79,53,232,0.1)',
    primary:      isDark ? '#6b52f0' : '#4f35e8',
    primaryHover: isDark ? '#7d66f5' : '#3d25d0',
    text:         isDark ? '#f0eeff' : '#0a0a1a',
    textMuted:    isDark ? '#9990bb' : '#888',
    textLabel:    isDark ? '#c8c0e8' : '#333',
    inputBg:      isDark ? '#13111f' : 'white',
    inputBorder:  isDark ? '#2e2a45' : '#e2e0f0',
    inputFocus:   isDark ? 'rgba(107,82,240,0.2)' : 'rgba(79,53,232,0.1)',
    inputColor:   isDark ? '#f0eeff' : '#0a0a1a',
    inputPlaceholder: isDark ? '#5a5478' : '#bbb',
    roleBtnBg:    isDark ? '#13111f' : 'white',
    roleBtnBorder:isDark ? '#2e2a45' : '#e2e0f0',
    roleBtnActive:isDark ? 'rgba(107,82,240,0.12)' : 'rgba(79,53,232,0.04)',
    roleBtnHoverBorder: isDark ? '#7d66f5' : '#b8adff',
    roleBtnColor: isDark ? '#9990bb' : '#888',
    roleBtnActiveColor: isDark ? '#8b75f5' : '#4f35e8',
    roleBtnActiveBorder: isDark ? '#6b52f0' : '#4f35e8',
    roleBtnActiveShadow: isDark ? 'rgba(107,82,240,0.25)' : 'rgba(79,53,232,0.1)',
    eyeColor:     isDark ? '#5a5478' : '#aaa',
    homeBg:       isDark ? '#1a1828' : 'white',
    homeBorder:   isDark ? 'rgba(107,82,240,0.25)' : 'rgba(79,53,232,0.2)',
    homeColor:    isDark ? '#6b52f0' : '#4f35e8',
    linkColor:    isDark ? '#8b75f5' : '#4f35e8',
    errorBg:      isDark ? '#2d1515' : '#fff5f5',
    errorBorder:  isDark ? '#7f2a2a' : '#fed7d7',
    errorText:    isDark ? '#fc8181' : '#c53030',
    fieldError:   isDark ? '#fc8181' : '#e53e3e',
    termsColor:   isDark ? '#5a5478' : '#bbb',
  };

  return (
    <div style={{
      fontFamily: "'DM Sans', sans-serif",
      minHeight: '100vh',
      background: c.pageBg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 16px',
      position: 'relative',
      overflow: 'hidden',
      backgroundImage: `linear-gradient(${c.gridLine} 1px, transparent 1px), linear-gradient(90deg, ${c.gridLine} 1px, transparent 1px)`,
      backgroundSize: '40px 40px',
      transition: 'background 0.3s ease',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');
        .reg-input {
          width: 100%; border: 1.5px solid ${c.inputBorder}; border-radius: 10px;
          padding: 10px 14px; font-size: 14px; font-family: 'DM Sans', sans-serif;
          outline: none; background: ${c.inputBg}; color: ${c.inputColor};
          transition: border 0.2s, box-shadow 0.2s;
        }
        .reg-input:focus { border-color: ${c.primary}; box-shadow: 0 0 0 3px ${c.inputFocus}; }
        .reg-input::placeholder { color: ${c.inputPlaceholder}; }
        .reg-eye {
          position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer; color: ${c.eyeColor}; padding: 0;
          display: flex; align-items: center; transition: color 0.2s;
        }
        .reg-eye:hover { color: ${c.primary}; }
        .role-btn {
          flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px;
          border: 2px solid ${c.roleBtnBorder}; border-radius: 14px; padding: 16px 12px;
          background: ${c.roleBtnBg}; cursor: pointer; transition: all 0.2s;
          font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 600; color: ${c.roleBtnColor};
        }
        .role-btn:hover { border-color: ${c.roleBtnHoverBorder}; color: ${c.primary}; }
        .role-btn.active {
          border-color: ${c.roleBtnActiveBorder};
          background: ${c.roleBtnActive};
          color: ${c.roleBtnActiveColor};
          box-shadow: 0 0 0 3px ${c.roleBtnActiveShadow};
        }
        .submit-btn {
          width: 100%; padding: 13px; border-radius: 12px; border: none;
          background: ${c.primary}; color: white; font-size: 15px; font-weight: 700;
          font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.2s;
          box-shadow: 0 4px 16px rgba(79,53,232,0.35);
          display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .submit-btn:hover:not(:disabled) { background: ${c.primaryHover}; transform: translateY(-1px); box-shadow: 0 6px 22px rgba(79,53,232,0.45); }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
      `}</style>

      {/* Home button */}
      <a href="/" style={{
        position: 'absolute', top: 24, left: 32, zIndex: 10,
        display: 'inline-flex', alignItems: 'center', gap: 6,
        fontSize: 13, fontWeight: 600, color: c.homeColor, textDecoration: 'none',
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
        width: '100%', maxWidth: 480,
        background: c.card,
        borderRadius: 24, padding: 'clamp(20px, 6vw, 40px)',
        boxShadow: c.cardShadow,
        border: `1px solid ${c.cardBorder}`,
        position: 'relative', zIndex: 1,
        transition: 'background 0.3s ease, border-color 0.3s ease',
      }}>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
          <div style={{ width: 36, height: 36, background: c.primary, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(79,53,232,0.35)' }}>
            <GraduationCap size={18} color="white" />
          </div>
          <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 17, color: c.text }}>
            Path<span style={{ color: c.primary }}>wise</span>
          </span>
        </div>

        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 26, color: c.text, marginBottom: 6, lineHeight: 1.2 }}>
            Create your account
          </h1>
          <div style={{ fontSize: 14, color: c.textMuted }}>Your Goals. Your Pace. Your Path.</div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>

          {/* Name */}
          <div className="ui-grid-two" style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: c.textLabel, marginBottom: 6 }}>First name</div>
              <input className="reg-input" {...register('firstName')} placeholder="Jay" />
              {errors.firstName && <div style={{ fontSize: 12, color: c.fieldError, marginTop: 4 }}>{errors.firstName.message}</div>}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: c.textLabel, marginBottom: 6 }}>Last name</div>
              <input className="reg-input" {...register('lastName')} placeholder="Cruz" />
              {errors.lastName && <div style={{ fontSize: 12, color: c.fieldError, marginTop: 4 }}>{errors.lastName.message}</div>}
            </div>
          </div>

          {/* Email */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: c.textLabel, marginBottom: 6 }}>Email</div>
            <input className="reg-input" {...register('email')} type="email" placeholder="you@example.com" />
            {errors.email && <div style={{ fontSize: 12, color: c.fieldError, marginTop: 4 }}>{errors.email.message}</div>}
          </div>

          {/* Password */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: c.textLabel, marginBottom: 6 }}>Password</div>
            <div style={{ position: 'relative' }}>
              <input className="reg-input" style={{ paddingRight: 40 }} {...register('password')} type={showPassword ? 'text' : 'password'} placeholder="Min. 8 characters" />
              <button type="button" className="reg-eye" onClick={() => setShowPassword(p => !p)}><EyeIcon open={showPassword} /></button>
            </div>
            {errors.password && <div style={{ fontSize: 12, color: c.fieldError, marginTop: 4 }}>{errors.password.message}</div>}
          </div>

          {/* Confirm password */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: c.textLabel, marginBottom: 6 }}>Confirm password</div>
            <div style={{ position: 'relative' }}>
              <input className="reg-input" style={{ paddingRight: 40 }} {...register('confirmPassword')} type={showConfirm ? 'text' : 'password'} placeholder="Re-enter your password" />
              <button type="button" className="reg-eye" onClick={() => setShowConfirm(p => !p)}><EyeIcon open={showConfirm} /></button>
            </div>
            {errors.confirmPassword && <div style={{ fontSize: 12, color: c.fieldError, marginTop: 4 }}>{errors.confirmPassword.message}</div>}
          </div>

          {serverError && (
            <div style={{ background: c.errorBg, border: `1px solid ${c.errorBorder}`, color: c.errorText, borderRadius: 10, padding: '10px 14px', fontSize: 13, marginBottom: 16 }}>
              {serverError}
            </div>
          )}

          <button type="submit" className="submit-btn" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : null}
            Create account
            {!isSubmitting && <ArrowRight size={16} />}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 18, fontSize: 14, color: c.textMuted }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: c.linkColor, fontWeight: 700, textDecoration: 'none' }}>Sign in</Link>
        </div>
        <div style={{ textAlign: 'center', marginTop: 8, fontSize: 12, color: c.termsColor }}>
          By signing up, you agree to our{' '}
          <a href="#" style={{ color: c.linkColor, textDecoration: 'underline' }}>Terms</a> and{' '}
          <a href="#" style={{ color: c.linkColor, textDecoration: 'underline' }}>Privacy Policy</a>.
        </div>
      </div>
    </div>
  );
}
