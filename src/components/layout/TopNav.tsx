'use client';

import { useRouter, usePathname } from '@/i18n/routing';
import { useLocale, useTranslations } from 'next-intl';
import { Bell, Search, Sun, Moon, Menu, LogOut } from 'lucide-react';
import { useState } from 'react';

interface TopNavProps {
  collapsed: boolean;
  onToggleSidebar: () => void;
  userName: string;
  onLogout: () => void;
}

export default function TopNav({ collapsed, onToggleSidebar, userName, onLogout }: TopNavProps) {
  const t = useTranslations('common');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('edunexus-theme') as 'dark' | 'light') || 'dark';
    }
    return 'dark';
  });

  const switchLocale = (newLocale: 'en' | 'ta') => {
    router.replace(pathname, { locale: newLocale });
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('edunexus-theme', newTheme);
  };

  const initials = userName.split(' ').map(n => n[0]).join('').slice(0, 2);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <header className={`topnav ${collapsed ? 'collapsed' : ''}`}>
      <div className="topnav-left">
        <button className="topnav-toggle" onClick={onToggleSidebar} aria-label="Toggle sidebar">
          <Menu size={20} />
        </button>
        <div className="topnav-search">
          <Search className="topnav-search-icon" size={16} />
          <input type="text" placeholder={t('search')} />
        </div>
      </div>

      <div className="topnav-right">
        {/* Language Toggle */}
        <div className="language-toggle">
          <button 
            className={locale === 'en' ? 'active' : ''} 
            onClick={() => switchLocale('en')}
          >
            EN
          </button>
          <button 
            className={locale === 'ta' ? 'active' : ''} 
            onClick={() => switchLocale('ta')}
          >
            தமிழ்
          </button>
        </div>

        {/* Theme Toggle */}
        <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications */}
        <button className="topnav-btn" aria-label="Notifications">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        {/* Profile */}
        <div style={{ position: 'relative' }}>
          <div 
            className="topnav-avatar" 
            onClick={() => setShowProfile(!showProfile)}
            title={userName}
          >
            {initials}
          </div>
          {showProfile && (
            <div style={{
              position: 'absolute', right: 0, top: '100%', marginTop: '8px',
              background: 'var(--bg-card)', border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)', padding: '8px', minWidth: '180px',
              boxShadow: 'var(--shadow-lg)', zIndex: 100,
            }}>
              <div style={{ padding: '8px 12px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {userName}
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '4px 0' }} />
              <button 
                onClick={onLogout}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px', width: '100%',
                  padding: '8px 12px', border: 'none', background: 'none', cursor: 'pointer',
                  color: 'var(--danger)', fontSize: '0.875rem', borderRadius: 'var(--radius-sm)',
                  fontFamily: 'var(--font-primary)',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--danger-bg)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
              >
                <LogOut size={16} />
                {t('logout')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
