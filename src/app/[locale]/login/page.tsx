'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter as useIntlRouter } from '@/i18n/routing';
import {
  GraduationCap, Users, BookOpen, Shield, Bus, Sun, Moon,
  Eye, EyeOff, LogIn, CheckCircle2, CalendarCheck, CreditCard, Globe
} from 'lucide-react';

const DEMO_ACCOUNTS = [
  { role: 'admin', email: 'admin@edunexus.in', label: 'Admin' },
  { role: 'teacher', email: 'rajan@edunexus.in', label: 'Teacher' },
  { role: 'parent', email: 'meenakshi@gmail.com', label: 'Parent' },
  { role: 'student', email: 'priya.m@student.edunexus.in', label: 'Student' },
  { role: 'transport', email: 'transport@edunexus.in', label: 'Transport' },
];

const ROLE_OPTIONS = [
  { role: 'student', icon: <GraduationCap size={20} />, label: 'Student' },
  { role: 'parent', icon: <Users size={20} />, label: 'Parent' },
  { role: 'teacher', icon: <BookOpen size={20} />, label: 'Teacher' },
  { role: 'admin', icon: <Shield size={20} />, label: 'Admin' },
  { role: 'transport', icon: <Bus size={20} />, label: 'Transport' },
];

export default function LoginPage() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const intlRouter = useIntlRouter();

  const [selectedRole, setSelectedRole] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('edunexus-theme') as 'dark' | 'light') || 'dark';
    }
    return 'dark';
  });

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('edunexus-theme', newTheme);
  };

  const switchLocale = (newLocale: 'en' | 'ta') => {
    intlRouter.replace('/login', { locale: newLocale });
  };

  const handleDemoLogin = (account: typeof DEMO_ACCOUNTS[0]) => {
    setSelectedRole(account.role);
    setEmail(account.email);
    setPassword('password123');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedRole) {
      setError(t('login.selectRoleFirst'));
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role: selectedRole }),
      });

      const data = await res.json();

      if (!data.success) {
        setError(data.error || t('login.invalidCredentials'));
        setLoading(false);
        return;
      }

      // Save auth data
      localStorage.setItem('edunexus-token', data.data.token);
      localStorage.setItem('edunexus-user', JSON.stringify(data.data.user));

      if (data.data.teacher) localStorage.setItem('edunexus-extra', JSON.stringify(data.data.teacher));
      if (data.data.student) localStorage.setItem('edunexus-extra', JSON.stringify(data.data.student));
      if (data.data.children) localStorage.setItem('edunexus-extra', JSON.stringify(data.data.children));

      // Redirect based on role
      const roleRoute: Record<string, string> = {
        student: 'student', parent: 'student',
        teacher: 'teacher', admin: 'admin',
        transport: 'transport', driver: 'transport',
      };

      router.push(`/${locale}/${roleRoute[selectedRole]}/dashboard`);
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Left Hero Panel */}
      <div className="login-hero">
        <div className="login-hero-content">
          <div className="login-hero-logo">E</div>
          <h1>EduNexus</h1>
          <p>{t('common.tagline')}</p>

          <div className="login-features">
            <div className="login-feature">
              <div className="login-feature-icon">
                <CalendarCheck size={16} color="#5C6BC0" />
              </div>
              <span>Real-time Attendance</span>
            </div>
            <div className="login-feature">
              <div className="login-feature-icon">
                <BookOpen size={16} color="#5C6BC0" />
              </div>
              <span>Digital Homework</span>
            </div>
            <div className="login-feature">
              <div className="login-feature-icon">
                <Bus size={16} color="#5C6BC0" />
              </div>
              <span>Live Bus Tracking</span>
            </div>
            <div className="login-feature">
              <div className="login-feature-icon">
                <CreditCard size={16} color="#5C6BC0" />
              </div>
              <span>Online Fee Payment</span>
            </div>
            <div className="login-feature">
              <div className="login-feature-icon">
                <Globe size={16} color="#5C6BC0" />
              </div>
              <span>English + Tamil</span>
            </div>
            <div className="login-feature">
              <div className="login-feature-icon">
                <CheckCircle2 size={16} color="#5C6BC0" />
              </div>
              <span>100% Web-Based</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="login-form-panel">
        <div className="login-form">
          {/* Top controls */}
          <div className="flex-between mb-lg">
            <div className="language-toggle">
              <button className={locale === 'en' ? 'active' : ''} onClick={() => switchLocale('en')}>EN</button>
              <button className={locale === 'ta' ? 'active' : ''} onClick={() => switchLocale('ta')}>தமிழ்</button>
            </div>
            <button className="theme-toggle" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>

          <h2>{t('login.title')}</h2>
          <p className="text-muted">{t('login.subtitle')}</p>

          {/* Role Selector */}
          <div style={{ marginBottom: 'var(--space-xs)' }}>
            <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-sm)' }}>
              {t('common.selectRole')}
            </label>
          </div>
          <div className="role-selector">
            {ROLE_OPTIONS.map((opt) => (
              <button
                key={opt.role}
                className={`role-option ${selectedRole === opt.role ? 'selected' : ''}`}
                onClick={() => setSelectedRole(opt.role)}
                type="button"
              >
                <span className="role-option-icon">{opt.icon}</span>
                <span>{t(`roles.${opt.role}`)}</span>
              </button>
            ))}
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin}>
            <div className="input-group mb-md">
              <label>{t('common.email')}</label>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@school.edu"
                required
              />
            </div>

            <div className="input-group mb-md">
              <label>{t('common.password')}</label>
              <div style={{ position: 'relative' }}>
                <input
                  className="input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={{ paddingRight: '44px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer',
                    padding: '4px',
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="error-message mb-md">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary w-full btn-lg"
              disabled={loading}
            >
              {loading ? (
                <><div className="loader" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div> {t('login.signingIn')}</>
              ) : (
                <><LogIn size={18} /> {t('common.login')}</>
              )}
            </button>
          </form>

          {/* Demo Credentials */}
          <div className="demo-credentials">
            <h4>🔑 {t('login.demoCredentials')}</h4>
            <p style={{ marginBottom: '8px', fontSize: '0.6875rem', color: 'var(--text-tertiary)' }}>
              {t('login.allPasswords')}
            </p>
            {DEMO_ACCOUNTS.map((acc) => (
              <div
                key={acc.role}
                className="demo-item"
                style={{ cursor: 'pointer', padding: '4px 0', borderRadius: 'var(--radius-sm)' }}
                onClick={() => handleDemoLogin(acc)}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-card-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <span style={{ fontWeight: 500 }}>{acc.label}</span>
                <span style={{ color: 'var(--text-tertiary)', fontFamily: 'monospace', fontSize: '0.6875rem' }}>{acc.email}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
