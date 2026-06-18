'use client';

import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import {
  LayoutDashboard, BookOpen, CalendarCheck, Calendar, Award, 
  CreditCard, Bus, MessageSquare, Megaphone, Users, GraduationCap,
  ClipboardList, BarChart3, Settings, Route, UserCheck, PanelLeftClose, PanelLeft, ChevronRight,
  BrainCircuit, FileCheck, Microscope
} from 'lucide-react';
import { useState } from 'react';

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: number;
};

type NavGroup = {
  title?: string;
  items: NavItem[];
};

interface SidebarProps {
  role: string;
  userName: string;
  userRole: string;
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ role, userName, userRole, collapsed, onToggle }: SidebarProps) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const getNavGroups = (): NavGroup[] => {
    switch (role) {
      case 'student':
      case 'parent':
        return [
          {
            items: [
              { label: t('dashboard'), href: '/student/dashboard', icon: <LayoutDashboard size={20} /> },
              { label: t('homework'), href: '/student/homework', icon: <BookOpen size={20} /> },
              { label: t('attendance'), href: '/student/attendance', icon: <CalendarCheck size={20} /> },
              { label: t('timetable'), href: '/student/timetable', icon: <Calendar size={20} /> },
              { label: t('results'), href: '/student/results', icon: <Award size={20} /> },
              { label: t('calendar'), href: '/student/calendar', icon: <Calendar size={20} /> },
              { label: t('announcements'), href: '/student/announcements', icon: <Megaphone size={20} /> },
              { label: t('fees'), href: '/student/fees', icon: <CreditCard size={20} /> },
              { label: t('busTracking'), href: '/student/bus-tracking', icon: <Bus size={20} /> },
              { label: t('chat'), href: '/student/chat', icon: <MessageSquare size={20} />, badge: 2 },
            ],
          },
          {
            title: 'AI TOOLS',
            items: [
              { label: 'MCQ Quizzes', href: '/student/mcq-quizzes', icon: <BrainCircuit size={20} /> },
              { label: 'Assignment Bot', href: '/student/assignment-bot', icon: <FileCheck size={20} /> },
            ],
          },
        ];
      case 'teacher':
        return [
          {
            items: [
              { label: t('dashboard'), href: '/teacher/dashboard', icon: <LayoutDashboard size={20} /> },
              { label: t('classes'), href: '/teacher/classes', icon: <Users size={20} /> },
              { label: t('attendance'), href: '/teacher/attendance', icon: <CalendarCheck size={20} /> },
              { label: t('timetable'), href: '/teacher/timetable', icon: <Calendar size={20} /> },
              { label: t('homework'), href: '/teacher/homework', icon: <BookOpen size={20} /> },
              { label: t('marks'), href: '/teacher/marks', icon: <ClipboardList size={20} /> },
              { label: t('announcements'), href: '/teacher/announcements', icon: <Megaphone size={20} /> },
              { label: t('chat'), href: '/teacher/messages', icon: <MessageSquare size={20} />, badge: 1 },
              { label: t('calendar'), href: '/teacher/calendar', icon: <Calendar size={20} /> },
            ],
          },
          {
            title: 'AI TOOLS',
            items: [
              { label: 'MCQ Bot', href: '/teacher/mcq-bot', icon: <BrainCircuit size={20} /> },
              { label: 'Assignment Bot', href: '/teacher/assignment-bot', icon: <FileCheck size={20} /> },
              { label: 'Exam Bot', href: '/teacher/exam-bot', icon: <Microscope size={20} /> },
            ],
          },
        ];
      case 'admin':
        return [
          {
            items: [
              { label: t('dashboard'), href: '/admin/dashboard', icon: <LayoutDashboard size={20} /> },
            ],
          },
          {
            title: 'MANAGEMENT',
            items: [
              { label: t('students'), href: '/admin/students', icon: <GraduationCap size={20} /> },
              { label: t('teachers'), href: '/admin/teachers', icon: <UserCheck size={20} /> },
              { label: t('attendance'), href: '/admin/attendance', icon: <CalendarCheck size={20} /> },
              { label: t('timetable'), href: '/admin/timetable', icon: <Calendar size={20} /> },
              { label: t('homework'), href: '/admin/homework', icon: <BookOpen size={20} /> },
            ],
          },
          {
            title: 'COMMUNICATION',
            items: [
              { label: t('announcements'), href: '/admin/announcements', icon: <Megaphone size={20} /> },
            ],
          },
          {
            title: 'OPERATIONS',
            items: [
              { label: t('fees'), href: '/admin/fees', icon: <CreditCard size={20} /> },
              { label: t('transport'), href: '/admin/transport', icon: <Bus size={20} /> },
              { label: t('reports'), href: '/admin/reports', icon: <BarChart3 size={20} /> },
              { label: t('systemSettings'), href: '/admin/settings', icon: <Settings size={20} /> },
            ],
          },
        ];
      case 'transport':
        return [
          {
            items: [
              { label: t('dashboard'), href: '/transport/dashboard', icon: <LayoutDashboard size={20} /> },
              { label: t('routes'), href: '/transport/routes', icon: <Route size={20} /> },
              { label: t('drivers'), href: '/transport/drivers', icon: <Users size={20} /> },
            ],
          },
        ];
      default:
        return [];
    }
  };

  const navGroups = getNavGroups();
  const initials = userName.split(' ').map(n => n[0]).join('').slice(0, 2);

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div 
          className="sidebar-overlay"
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', 
            zIndex: 199, display: 'none',
          }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">E</div>
          <div className="sidebar-brand">
            <span className="sidebar-brand-name">EduNexus</span>
            <span className="sidebar-brand-sub">School Platform v1.1</span>
          </div>
          <button 
            onClick={onToggle}
            style={{ 
              marginLeft: 'auto', background: 'none', border: 'none', 
              color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' 
            }}
          >
            {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {navGroups.map((group, gi) => (
            <div className="nav-group" key={gi}>
              {group.title && !collapsed && (
                <div className="nav-group-title">{group.title}</div>
              )}
              {group.items.map((item) => {
                const isActive = pathname.includes(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    title={collapsed ? item.label : undefined}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    <span className="nav-label">{item.label}</span>
                    {item.badge && !collapsed && (
                      <span className="nav-badge">{item.badge}</span>
                    )}
                    {isActive && !collapsed && <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-avatar">{initials}</div>
          <div className="sidebar-footer-info">
            <div className="sidebar-footer-name">{userName}</div>
            <div className="sidebar-footer-role">{userRole}</div>
          </div>
        </div>
      </aside>
    </>
  );
}
