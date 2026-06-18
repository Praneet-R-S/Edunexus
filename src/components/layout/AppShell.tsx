'use client';

import { useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from './Sidebar';
import TopNav from './TopNav';

interface AppShellProps {
  children: ReactNode;
  role: string;
}

export default function AppShell({ children, role }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Initialize theme
    const savedTheme = localStorage.getItem('edunexus-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);

    // Get user from localStorage
    const userData = localStorage.getItem('edunexus-user');
    if (userData) {
      setUser(JSON.parse(userData));
    } else {
      router.push('/login');
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('edunexus-token');
    localStorage.removeItem('edunexus-user');
    localStorage.removeItem('edunexus-extra');
    router.push('/login');
  };

  if (!user) {
    return (
      <div className="flex-center" style={{ minHeight: '100vh' }}>
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar
        role={role}
        userName={user.name}
        userRole={user.role}
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
      />
      <TopNav
        collapsed={collapsed}
        onToggleSidebar={() => setCollapsed(!collapsed)}
        userName={user.name}
        onLogout={handleLogout}
      />
      <main className={`main-content ${collapsed ? 'collapsed' : ''}`}>
        {children}
      </main>
    </div>
  );
}
