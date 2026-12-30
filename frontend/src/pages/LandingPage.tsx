import { Link } from 'react-router-dom';
import { GraduationCap, BookOpen, BarChart2, Zap, Users, Award, ArrowRight, Star, CheckCircle, Sun, Moon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useDarkMode } from '@/hooks/useDarkMode';

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const { isDark, toggle } = useDarkMode();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const c = {
    pageBg:          isDark ? '#0f0e1a' : '#f8f7ff',
    pageText:        isDark ? '#f0eeff' : '#0a0a1a',
    primary:         isDark ? '#6b52f0' : '#4f35e8',
    primaryHover:    isDark ? '#7d66f5' : '#3d25d0',
    gridLine:        isDark ? 'rgba(130,100,255,0.04)' : 'rgba(79,53,232,0.04)',
    blob1:           isDark ? 'rgba(107,82,240,0.18)' : 'rgba(79,53,232,0.15)',
    blob2:           isDark ? 'rgba(130,100,255,0.12)' : 'rgba(130,100,255,0.1)',
    navScrollBg:     isDark ? 'rgba(15,14,26,0.92)' : 'rgba(248,247,255,0.92)',
    navScrollBorder: isDark ? 'rgba(107,82,240,0.15)' : 'rgba(90,60,220,0.1)',
    navLinkColor:    isDark ? '#9990bb' : '#444',
    navTextColor:    isDark ? '#f0eeff' : '#0a0a1a',
    navGhostHover:   isDark ? 'rgba(107,82,240,0.12)' : 'rgba(79,53,232,0.08)',
    toggleBg:        isDark ? 'rgba(107,82,240,0.15)' : 'rgba(79,53,232,0.07)',
    toggleBorder:    isDark ? 'rgba(107,82,240,0.3)' : 'rgba(79,53,232,0.15)',
    toggleColor:     isDark ? '#f5c542' : '#4f35e8',
    heroTitleColor:  isDark ? '#f0eeff' : '#0a0a1a',
    heroSubColor:    isDark ? '#9990bb' : '#555',
    heroStatValue:   isDark ? '#f0eeff' : '#0a0a1a',
    heroStatLabel:   isDark ? '#9990bb' : '#888',
    heroBtnGhostColor:  isDark ? '#f0eeff' : '#0a0a1a',
    heroBtnGhostBorder: isDark ? 'rgba(240,238,255,0.15)' : 'rgba(10,10,26,0.12)',
    heroCard:        isDark ? '#1a1828' : 'white',
    heroCardBorder:  isDark ? 'rgba(107,82,240,0.12)' : 'rgba(79,53,232,0.08)',
    heroCardShadow:  isDark ? '0 20px 60px rgba(0,0,0,0.4)' : '0 20px 60px rgba(0,0,0,0.1)',
    heroCardTitle:   isDark ? '#f0eeff' : '#000',
    heroCardSub:     isDark ? '#9990bb' : '#888',
    heroCardBubble:  isDark ? '#251f3d' : '#f4f2ff',
    heroCardBubbleText: isDark ? '#d0c8f0' : '#333',
    heroBadgeBg:     isDark ? '#1a1828' : 'white',
    heroBadgeBorder: isDark ? 'rgba(107,82,240,0.15)' : 'rgba(79,53,232,0.08)',
    heroBadgeShadow: isDark ? '0 8px 32px rgba(0,0,0,0.4)' : '0 8px 32px rgba(0,0,0,0.12)',
    heroBadgeText:   isDark ? '#f0eeff' : 'inherit',
    reviewMuted:     isDark ? '#9990bb' : '#888',
    certMuted:       isDark ? '#9990bb' : '#888',
    sectionTagBg:    isDark ? 'rgba(107,82,240,0.12)' : 'rgba(79,53,232,0.08)',
    sectionTitle:    isDark ? '#f0eeff' : '#0a0a1a',
    sectionSub:      isDark ? '#9990bb' : '#666',
    featuresBg:      isDark ? '#13111f' : 'white',
    featureCardBg:   isDark ? '#1a1828' : '#f8f7ff',
    featureCardHoverBg:     isDark ? '#201c35' : 'white',
    featureCardHoverBorder: isDark ? 'rgba(107,82,240,0.3)' : 'rgba(79,53,232,0.2)',
    featureCardHoverShadow: isDark ? '0 12px 40px rgba(107,82,240,0.15)' : '0 12px 40px rgba(79,53,232,0.1)',
    featureTitle:    isDark ? '#f0eeff' : '#0a0a1a',
    featureDesc:     isDark ? '#9990bb' : '#666',
    howBg:           isDark ? '#0f0e1a' : '#f8f7ff',
    stepTitle:       isDark ? '#f0eeff' : '#0a0a1a',
    stepDesc:        isDark ? '#9990bb' : '#666',
    rolesBg:         isDark ? '#13111f' : 'white',
    roleInstructorBg:     isDark ? '#1a1828' : '#f8f7ff',
    roleInstructorBorder: isDark ? 'rgba(107,82,240,0.2)' : 'rgba(79,53,232,0.15)',
    roleInstructorTitle:  isDark ? '#f0eeff' : '#0a0a1a',
    roleInstructorDesc:   isDark ? '#9990bb' : '#555',
    roleInstructorPerk:   isDark ? '#c8c0e8' : '#333',
    footerBg:        isDark ? '#0a0a14' : '#0a0a1a',
  };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", background: c.pageBg, minHeight: '100vh', color: c.pageText, transition: 'background 0.3s ease, color 0.3s ease' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .nav { position: fixed; top: 0; left: 0; right: 0; z-index: 100; padding: 20px 40px; display: flex; align-items: center; justify-content: space-between; transition: all 0.3s ease; }
        .nav.scrolled { background: ${c.navScrollBg}; backdrop-filter: blur(12px); border-bottom: 1px solid ${c.navScrollBorder}; padding: 14px 40px; }

        .nav-logo { display: flex; align-items: center; gap: 10px; text-decoration: none; }
        .nav-logo-icon { width: 36px; height: 36px; background: ${c.primary}; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
        .nav-logo-text { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 18px; color: ${c.navTextColor}; }
        .nav-logo-text span { color: ${c.primary}; }

        .nav-links { display: flex; align-items: center; gap: 32px; }
        .nav-link { text-decoration: none; color: ${c.navLinkColor}; font-size: 14px; font-weight: 500; transition: color 0.2s; }
        .nav-link:hover { color: ${c.primary}; }

        .nav-cta { display: flex; align-items: center; gap: 12px; }
        .btn-ghost { text-decoration: none; color: ${c.navTextColor}; font-size: 14px; font-weight: 600; padding: 8px 20px; border-radius: 8px; transition: background 0.2s; }
        .btn-ghost:hover { background: ${c.navGhostHover}; }
        .btn-primary { text-decoration: none; background: ${c.primary}; color: white; font-size: 14px; font-weight: 600; padding: 10px 22px; border-radius: 10px; transition: all 0.2s; box-shadow: 0 4px 14px rgba(79,53,232,0.35); }
        .btn-primary:hover { background: ${c.primaryHover}; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(79,53,232,0.45); }

        .theme-toggle {
          width: 36px; height: 36px; border-radius: 9px; border: 1px solid ${c.toggleBorder};
          background: ${c.toggleBg}; color: ${c.toggleColor};
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: all 0.2s; flex-shrink: 0;
        }
        .theme-toggle:hover { transform: scale(1.08); }

        .hero { min-height: 100vh; display: flex; align-items: center; padding: 120px 40px 80px; position: relative; overflow: hidden; }
        .hero-bg { position: absolute; inset: 0; z-index: 0; }
        .hero-blob-1 { position: absolute; top: -100px; right: -100px; width: 600px; height: 600px; background: radial-gradient(circle, ${c.blob1} 0%, transparent 70%); border-radius: 50%; }
        .hero-blob-2 { position: absolute; bottom: -150px; left: -50px; width: 500px; height: 500px; background: radial-gradient(circle, ${c.blob2} 0%, transparent 70%); border-radius: 50%; }
        .hero-grid { position: absolute; inset: 0; background-image: linear-gradient(${c.gridLine} 1px, transparent 1px), linear-gradient(90deg, ${c.gridLine} 1px, transparent 1px); background-size: 40px 40px; }

        .hero-content { max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center; position: relative; z-index: 1; width: 100%; }

        .hero-badge { display: inline-flex; align-items: center; gap: 8px; background: rgba(79,53,232,0.08); border: 1px solid rgba(79,53,232,0.2); color: ${c.primary}; padding: 6px 14px; border-radius: 100px; font-size: 13px; font-weight: 600; margin-bottom: 24px; }
        .hero-badge-dot { width: 6px; height: 6px; background: ${c.primary}; border-radius: 50%; animation: pulse 2s infinite; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }

        .hero-title { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 64px; line-height: 1.05; color: ${c.heroTitleColor}; margin-bottom: 24px; }
        .hero-title .accent { color: ${c.primary}; }
        .hero-title .underline-accent { position: relative; display: inline-block; }
        .hero-title .underline-accent::after { content: ''; position: absolute; bottom: 4px; left: 0; right: 0; height: 6px; background: rgba(79,53,232,0.2); border-radius: 3px; z-index: -1; }

        .hero-sub { font-size: 17px; color: ${c.heroSubColor}; line-height: 1.7; margin-bottom: 40px; max-width: 480px; }

        .hero-actions { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
        .btn-hero-primary { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; background: ${c.primary}; color: white; font-size: 15px; font-weight: 700; padding: 14px 28px; border-radius: 12px; transition: all 0.2s; box-shadow: 0 6px 24px rgba(79,53,232,0.4); }
        .btn-hero-primary:hover { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(79,53,232,0.5); }
        .btn-hero-ghost { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; color: ${c.heroBtnGhostColor}; font-size: 15px; font-weight: 600; padding: 14px 24px; border-radius: 12px; border: 2px solid ${c.heroBtnGhostBorder}; transition: all 0.2s; }
        .btn-hero-ghost:hover { border-color: ${c.primary}; color: ${c.primary}; background: rgba(79,53,232,0.04); }

        .hero-stats { display: flex; gap: 32px; margin-top: 48px; }
        .hero-stat-value { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 28px; color: ${c.heroStatValue}; }
        .hero-stat-label { font-size: 13px; color: ${c.heroStatLabel}; margin-top: 2px; }

        .hero-visual { position: relative; }
        .hero-card { background: ${c.heroCard}; border-radius: 20px; padding: 28px; box-shadow: ${c.heroCardShadow}; border: 1px solid ${c.heroCardBorder}; transition: background 0.3s ease; }
        .hero-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
        .hero-card-avatar { width: 44px; height: 44px; background: linear-gradient(135deg, ${c.primary}, #8264ff); border-radius: 12px; display: flex; align-items: center; justify-content: center; }
        .hero-card-title { font-weight: 700; font-size: 15px; color: ${c.heroCardTitle}; }
        .hero-card-sub { font-size: 12px; color: ${c.heroCardSub}; margin-top: 2px; }
        .hero-card-bubble { background: ${c.heroCardBubble}; border-radius: 12px; padding: 14px 16px; font-size: 14px; color: ${c.heroCardBubbleText}; line-height: 1.6; margin-bottom: 12px; }
        .hero-card-tags { display: flex; gap: 8px; flex-wrap: wrap; }
        .hero-card-tag { background: rgba(79,53,232,0.08); color: ${c.primary}; font-size: 12px; font-weight: 600; padding: 5px 12px; border-radius: 100px; }

        .floating-badge { position: absolute; background: ${c.heroBadgeBg}; border-radius: 14px; padding: 12px 16px; box-shadow: ${c.heroBadgeShadow}; display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 600; border: 1px solid ${c.heroBadgeBorder}; color: ${c.heroBadgeText}; transition: background 0.3s ease; }
        .floating-badge-1 { top: -20px; right: -20px; animation: float 3s ease-in-out infinite; }
        .floating-badge-2 { bottom: 20px; left: -30px; animation: float 3s ease-in-out infinite 1.5s; }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        .badge-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; }

        .section { padding: 100px 40px; }
        .section-inner { max-width: 1200px; margin: 0 auto; }
        .section-tag { display: inline-block; background: ${c.sectionTagBg}; color: ${c.primary}; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; padding: 6px 14px; border-radius: 6px; margin-bottom: 16px; }
        .section-title { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 42px; color: ${c.sectionTitle}; margin-bottom: 16px; line-height: 1.1; }
        .section-sub { font-size: 16px; color: ${c.sectionSub}; line-height: 1.7; max-width: 540px; }

        .features { background: ${c.featuresBg}; transition: background 0.3s ease; }
        .features-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 60px; }
        .feature-card { background: ${c.featureCardBg}; border-radius: 20px; padding: 32px; border: 1px solid transparent; transition: all 0.3s; }
        .feature-card:hover { border-color: ${c.featureCardHoverBorder}; background: ${c.featureCardHoverBg}; box-shadow: ${c.featureCardHoverShadow}; transform: translateY(-4px); }
        .feature-icon { width: 52px; height: 52px; background: linear-gradient(135deg, ${c.primary}, #8264ff); border-radius: 14px; display: flex; align-items: center; justify-content: center; margin-bottom: 20px; }
        .feature-title { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 18px; margin-bottom: 10px; color: ${c.featureTitle}; }
        .feature-desc { font-size: 14px; color: ${c.featureDesc}; line-height: 1.7; }

        .how-it-works { background: ${c.howBg}; transition: background 0.3s ease; }
        .steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px; margin-top: 60px; position: relative; }
        .steps::before { content: ''; position: absolute; top: 28px; left: 16.6%; right: 16.6%; height: 2px; background: linear-gradient(90deg, ${c.primary}, #8264ff); z-index: 0; }
        .step { text-align: center; position: relative; z-index: 1; }
        .step-num { width: 56px; height: 56px; background: ${c.primary}; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; font-family: 'Syne', sans-serif; font-weight: 800; font-size: 20px; color: white; box-shadow: 0 4px 20px rgba(79,53,232,0.4); }
        .step-title { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 17px; margin-bottom: 10px; color: ${c.stepTitle}; }
        .step-desc { font-size: 14px; color: ${c.stepDesc}; line-height: 1.6; }

        .roles { background: ${c.rolesBg}; transition: background 0.3s ease; }
        .roles-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 60px; }
        .role-card { border-radius: 24px; padding: 40px; position: relative; overflow: hidden; }
        .role-card-student { background: linear-gradient(135deg, ${c.primary} 0%, #6b52f0 100%); color: white; }
        .role-card-instructor { background: ${c.roleInstructorBg}; border: 2px solid ${c.roleInstructorBorder}; }
        .role-icon { width: 60px; height: 60px; border-radius: 16px; display: flex; align-items: center; justify-content: center; margin-bottom: 24px; }
        .role-card-student .role-icon { background: rgba(255,255,255,0.2); }
        .role-card-instructor .role-icon { background: rgba(79,53,232,0.1); }
        .role-title { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 26px; margin-bottom: 12px; }
        .role-card-instructor .role-title { color: ${c.roleInstructorTitle}; }
        .role-desc { font-size: 15px; line-height: 1.7; margin-bottom: 28px; }
        .role-card-student .role-desc { color: rgba(255,255,255,0.8); }
        .role-card-instructor .role-desc { color: ${c.roleInstructorDesc}; }
        .role-perks { list-style: none; display: flex; flex-direction: column; gap: 10px; margin-bottom: 32px; }
        .role-perk { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 500; }
        .role-card-student .role-perk { color: rgba(255,255,255,0.9); }
        .role-card-instructor .role-perk { color: ${c.roleInstructorPerk}; }
        .perk-check { width: 20px; height: 20px; flex-shrink: 0; }
        .role-card-student .perk-check { color: rgba(255,255,255,0.9); }
        .role-card-instructor .perk-check { color: ${c.primary}; }
        .btn-role-student { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; background: white; color: ${c.primary}; font-weight: 700; font-size: 14px; padding: 12px 24px; border-radius: 10px; transition: all 0.2s; }
        .btn-role-student:hover { transform: translateY(-1px); box-shadow: 0 4px 16px rgba(0,0,0,0.15); }
        .btn-role-instructor { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; background: ${c.primary}; color: white; font-weight: 700; font-size: 14px; padding: 12px 24px; border-radius: 10px; transition: all 0.2s; box-shadow: 0 4px 14px rgba(79,53,232,0.35); }
        .btn-role-instructor:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(79,53,232,0.45); }

        .cta { background: linear-gradient(135deg, #0a0a1a 0%, #1a1040 100%); padding: 100px 40px; text-align: center; position: relative; overflow: hidden; }
        .cta::before { content: ''; position: absolute; top: -200px; left: 50%; transform: translateX(-50%); width: 800px; height: 800px; background: radial-gradient(circle, rgba(79,53,232,0.3) 0%, transparent 60%); border-radius: 50%; }
        .cta-inner { max-width: 700px; margin: 0 auto; position: relative; z-index: 1; }
        .cta-title { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 52px; color: white; margin-bottom: 20px; line-height: 1.1; }
        .cta-title .accent { color: #8264ff; }
        .cta-sub { font-size: 17px; color: rgba(255,255,255,0.6); line-height: 1.7; margin-bottom: 40px; }
        .cta-actions { display: flex; align-items: center; justify-content: center; gap: 16px; }

        .footer { background: ${c.footerBg}; padding: 40px; border-top: 1px solid rgba(255,255,255,0.06); }
        .footer-inner { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; }
        .footer-logo { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 16px; color: white; }
        .footer-logo span { color: #8264ff; }
        .footer-copy { font-size: 13px; color: rgba(255,255,255,0.3); }
        .footer-links { display: flex; gap: 24px; }
        .footer-link { text-decoration: none; font-size: 13px; color: rgba(255,255,255,0.4); transition: color 0.2s; }
        .footer-link:hover { color: white; }

        @media (max-width: 900px) {
          .nav, .nav.scrolled { padding-inline: 16px; }
          .nav-links { display: none; }
        }

        @media (max-width: 768px) {
          .hero, .section, .cta, .footer { padding-inline: clamp(16px, 5vw, 40px); }
          .section { padding-block: 64px; }
          .hero-stats { flex-wrap: wrap; gap: 16px 24px; }
          .footer-inner { align-items: flex-start; flex-direction: column; gap: 16px; }
          .footer-links { flex-wrap: wrap; }
          .hero-content { grid-template-columns: 1fr; gap: 40px; }
          .hero-title { font-size: clamp(32px, 8vw, 48px); }
          .features-grid { grid-template-columns: 1fr; }
          .steps { grid-template-columns: 1fr; }
          .steps::before { display: none; }
          .roles-grid { grid-template-columns: 1fr; }
          .nav-links { display: none; }
          .cta-title { font-size: clamp(26px, 7vw, 36px); }
        }

        @media (max-width: 480px) {
          .nav { flex-wrap: wrap; gap: 8px; }
          .nav-cta { gap: 6px; }
          .nav-cta a { padding-inline: 8px; }
          .floating-badge { display: none; }
        }
      `}</style>

      {/* Nav */}
      <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <a href="/" className="nav-logo">
          <div className="nav-logo-icon">
            <img src="/favicon.svg" width={28} height={28} alt="" />
          </div>
          <span className="nav-logo-text">Path<span>wise</span></span>
        </a>
        <div className="nav-links">
          <a href="#features" className="nav-link">Features</a>
          <a href="#how" className="nav-link">How it works</a>
          <a href="#roles" className="nav-link">For you</a>
        </div>
        <div className="nav-cta">
          {/* Dark mode toggle */}
          <button
            className="theme-toggle"
            onClick={toggle}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark
              ? <Sun size={16} />
              : <Moon size={16} />
            }
          </button>
          <Link to="/login" className="btn-ghost">Sign in</Link>
          <Link to="/register" className="btn-primary">Get started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-grid" />
          <div className="hero-blob-1" />
          <div className="hero-blob-2" />
        </div>
        <div className="hero-content">
          <div>
            <div className="hero-badge">
              <div className="hero-badge-dot" />
              AI-Powered Learning Platform
            </div>
            <h1 className="hero-title">
              Your Goals. Your Pace.<br />
              <span className="underline-accent accent">Your Path.</span>
            </h1>
            <p className="hero-sub">
              Explore courses, learn at your own pace, and track your progress with Pathwise.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="btn-hero-primary">
                Start learning free <ArrowRight size={16} />
              </Link>
              <Link to="/login" className="btn-hero-ghost">
                Sign in
              </Link>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-card">
              <div className="hero-card-header">
                <div className="hero-card-avatar">
                  <Zap size={22} color="white" />
                </div>
                <div>
                  <div className="hero-card-title">Pathwise AI preview</div>
                  <div className="hero-card-sub">Your AI Learning Companion</div>
                </div>
              </div>
              <div className="hero-card-bubble">
                Pathwise AI is in development. The companion will offer explanations and study guidance as those tools become available.
              </div>
              <div className="hero-card-tags">
                {['Explain this', 'Quiz me', 'Study plan', 'Summarize'].map(t => (
                  <span key={t} className="hero-card-tag">{t}</span>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section features" id="features">
        <div className="section-inner">
          <div className="section-tag">Features</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 20 }}>
            <div>
              <h2 className="section-title">Everything you need<br />to learn smarter</h2>
            </div>
            <p className="section-sub">Tools designed for students and instructors who want results, not just content.</p>
          </div>
          <div className="features-grid">
            {[
              { icon: <BarChart2 size={24} color="white" />, title: 'Progress Tracking', desc: "Visual dashboards show exactly where you are, what to review, and how far you've come." },
              { icon: <BookOpen size={24} color="white" />, title: 'Rich Course Library', desc: 'Browse courses published by Pathwise instructors.' },
              { icon: <Users size={24} color="white" />, title: 'Instructor Tools', desc: 'Build and publish courses, organize lessons, and write quizzes.' },
            ].map(f => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section how-it-works" id="how">
        <div className="section-inner">
          <div style={{ textAlign: 'center', marginBottom: 0 }}>
            <div className="section-tag">How it works</div>
            <h2 className="section-title">Three steps to mastery</h2>
            <p className="section-sub" style={{ margin: '0 auto' }}>Getting started takes less than 2 minutes.</p>
          </div>
          <div className="steps">
            {[
              { n: '1', title: 'Create your account', desc: 'Create your student account with your name and email.' },
              { n: '2', title: 'Pick your path', desc: 'Browse published courses and enroll in the subjects you want to study.' },
              { n: '3', title: 'Learn and grow', desc: 'Work through published lessons and track your course progress.' },
            ].map(s => (
              <div key={s.n} className="step">
                <div className="step-num">{s.n}</div>
                <div className="step-title">{s.title}</div>
                <div className="step-desc">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="section roles" id="roles">
        <div className="section-inner">
          <div className="section-tag">Who it is for</div>
          <h2 className="section-title">Built for every learner</h2>
          <div className="roles-grid">
            <div className="role-card role-card-student">
              <div className="role-icon"><GraduationCap size={28} color="white" /></div>
              <div className="role-title">For Students</div>
              <div className="role-desc">Learn at your own pace with AI-powered guidance tailored to your goals.</div>
              <ul className="role-perks">
                {['Browse published courses', 'Enroll in courses', 'Track course progress'].map(p => (
                  <li key={p} className="role-perk">
                    <CheckCircle size={18} className="perk-check" />
                    {p}
                  </li>
                ))}
              </ul>
              <Link to="/register" className="btn-role-student">
                Start learning free <ArrowRight size={14} />
              </Link>
            </div>

            <div className="role-card role-card-instructor">
              <div className="role-icon"><BookOpen size={28} color="#4f35e8" /></div>
              <div className="role-title">For Instructors</div>
              <div className="role-desc">Create courses, organize lesson materials, and author quizzes.</div>
              <ul className="role-perks">
                {['Create and publish courses', 'Organize lessons', 'Author quizzes'].map(p => (
                  <li key={p} className="role-perk">
                    <CheckCircle size={18} className="perk-check" />
                    {p}
                  </li>
                ))}
              </ul>
              <Link to="/login" className="btn-role-instructor">
                Instructor sign in <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <div className="cta-inner">
          <h2 className="cta-title">Ready to start your <span className="accent">learning path?</span></h2>
          <p className="cta-sub">Create a student account to explore the course catalog.</p>
          <div className="cta-actions">
            <Link to="/register" className="btn-hero-primary">
              Get started free <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn-hero-ghost" style={{ color: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.2)' }}>
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-logo">Path<span>wise</span></div>
          <div className="footer-copy">Pathwise · Built on the open-source SKILLabUs project</div>
          <div className="footer-links">
            <a href="#" className="footer-link">Terms</a>
            <a href="#" className="footer-link">Privacy</a>
            <a href="#" className="footer-link">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
