'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import {
  CalendarCheck, BookOpen, Award, CreditCard, Bus, Megaphone,
  Calendar, MessageSquare, CheckCircle, Clock, AlertTriangle, TrendingUp
} from 'lucide-react';
import ChartComponent from '@/components/ui/Chart';

interface StudentData {
  name: string;
  class_name: string;
  section: string;
  roll_number: string;
}

export default function StudentDashboard() {
  const t = useTranslations();
  const [student, setStudent] = useState<StudentData | null>(null);
  const [homework, setHomework] = useState<Array<Record<string, unknown>>>([]);
  const [attendance, setAttendance] = useState<Record<string, unknown> | null>(null);
  const [announcements, setAnnouncements] = useState<Array<Record<string, unknown>>>([]);
  const [results, setResults] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const extra = localStorage.getItem('edunexus-extra');
        const user = localStorage.getItem('edunexus-user');
        let studentData: StudentData | null = null;
        let studentId = '';

        if (extra) {
          const parsed = JSON.parse(extra);
          if (Array.isArray(parsed) && parsed.length > 0) {
            // Parent with children
            studentData = parsed[0];
            studentId = parsed[0].id;
          } else if (parsed.id) {
            studentData = parsed;
            studentId = parsed.id;
          }
        }

        if (!studentData && user) {
          const u = JSON.parse(user);
          studentData = { name: u.name, class_name: '8', section: 'B', roll_number: '8B-001' };
          studentId = 'std_01';
        }

        setStudent(studentData);

        // Fetch data in parallel
        const now = new Date();
        const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

        const [hwRes, attRes, annRes, resRes] = await Promise.all([
          fetch(`/api/homework?class=${studentData?.class_name || '8'}&section=${studentData?.section || 'B'}&student_id=${studentId}`),
          fetch(`/api/attendance?student_id=${studentId}&month=${month}`),
          fetch('/api/announcements?limit=3'),
          fetch(`/api/results?student_id=${studentId}`),
        ]);

        const [hwData, attData, annData, resData] = await Promise.all([
          hwRes.json(), attRes.json(), annRes.json(), resRes.json(),
        ]);

        if (hwData.success) setHomework(hwData.data.slice(0, 4));
        if (attData.success) setAttendance(attData.data);
        if (annData.success) setAnnouncements(annData.data);
        if (resData.success) setResults(resData.data.slice(0, 5));
      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('dashboard.greeting', { timeOfDay: 'morning', name: student?.name || '' });
    if (hour < 17) return t('dashboard.greeting', { timeOfDay: 'afternoon', name: student?.name || '' });
    return t('dashboard.greeting', { timeOfDay: 'evening', name: student?.name || '' });
  };

  const attSummary = (attendance as Record<string, unknown>)?.summary as { percentage: number; present: number; absent: number; late: number; total_days: number } | undefined;
  const homeworkPending = homework.filter(h => h.submission_status !== 'completed').length;

  const subjectColors: Record<string, string> = {
    English: '#5C6BC0', Mathematics: '#E53935', Science: '#43A047',
    Tamil: '#F9A825', 'Social Science': '#00897B',
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="grid grid-4">
          {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: '120px' }} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">{getGreeting()}</h1>
          <p className="text-muted">
            Class {student?.class_name}-{student?.section} • Roll No. {student?.roll_number}
          </p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-4 mb-lg">
        <div className="stats-card indigo">
          <div className="stats-icon indigo"><CalendarCheck size={22} /></div>
          <div className="card-value">{attSummary?.percentage || 0}%</div>
          <div className="card-subtitle">{t('dashboard.attendanceRate')}</div>
        </div>

        <div className="stats-card teal">
          <div className="stats-icon teal"><BookOpen size={22} /></div>
          <div className="card-value">{homeworkPending}</div>
          <div className="card-subtitle">{t('dashboard.homeworkDue')}</div>
        </div>

        <div className="stats-card gold">
          <div className="stats-icon gold"><Award size={22} /></div>
          <div className="card-value">{results.length > 0 ? (results[0].grade as string) : '-'}</div>
          <div className="card-subtitle">Latest Grade</div>
        </div>

        <div className="stats-card danger">
          <div className="stats-icon danger"><Megaphone size={22} /></div>
          <div className="card-value">{announcements.length}</div>
          <div className="card-subtitle">{t('dashboard.latestAnnouncements')}</div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-lg)' }}>
        {/* Left Column */}
        <div className="flex-col gap-lg">
          {/* Homework Due */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">{t('dashboard.homeworkDue')}</h3>
              <Link href="/student/homework" className="btn btn-ghost btn-sm">{t('dashboard.viewAll')}</Link>
            </div>
            <div className="flex-col gap-sm">
              {homework.length > 0 ? homework.map((hw) => {
                const isOverdue = new Date(hw.due_date as string) < new Date();
                const isDone = hw.submission_status === 'completed';
                return (
                  <div key={hw.id as string} className="flex-between" style={{ 
                    padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', 
                    background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' 
                  }}>
                    <div className="flex gap-md" style={{ alignItems: 'center' }}>
                      <div className="subject-dot" style={{ background: subjectColors[hw.subject as string] || '#5C6BC0' }}></div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{hw.title as string}</div>
                        <div className="text-sm text-muted">{hw.subject as string} • Due: {new Date(hw.due_date as string).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <span className={`badge ${isDone ? 'badge-completed' : isOverdue ? 'badge-overdue' : 'badge-pending'}`}>
                      {isDone ? <><CheckCircle size={12} /> {t('homework.completed')}</> : 
                       isOverdue ? <><AlertTriangle size={12} /> {t('homework.overdue')}</> : 
                       <><Clock size={12} /> {t('homework.upcoming')}</>}
                    </span>
                  </div>
                );
              }) : (
                <p className="text-muted text-center p-md">{t('common.noData')}</p>
              )}
            </div>
          </div>

          {/* Announcements */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">{t('dashboard.latestAnnouncements')}</h3>
              <Link href="/student/announcements" className="btn btn-ghost btn-sm">{t('dashboard.viewAll')}</Link>
            </div>
            <div className="flex-col gap-sm">
              {announcements.map((ann) => {
                const catColors: Record<string, string> = {
                  circular: '#5C6BC0', notice: '#F9A825', holiday: '#1E88E5',
                  event: '#00897B', emergency: '#E53935',
                };
                return (
                  <div key={ann.id as string} className="announcement-item">
                    <div className="announcement-icon" style={{ background: `${catColors[ann.category as string]}15` }}>
                      <Megaphone size={18} style={{ color: catColors[ann.category as string] }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '2px' }}>{ann.title as string}</div>
                      <div className="text-sm text-muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {(ann.content as string).slice(0, 80)}...
                      </div>
                      <div className="text-xs text-tertiary mt-sm">
                        {ann.author_name as string} • {new Date(ann.published_at as string).toLocaleDateString()}
                      </div>
                    </div>
                    <span className={`badge badge-${ann.category}`}>{t(`announcements.${ann.category}`)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex-col gap-lg">
          {/* Attendance Ring */}
          <div className="card text-center">
            <h3 className="card-title mb-md">{t('dashboard.todayAttendance')}</h3>
            <div className="progress-ring" style={{ width: '140px', height: '140px', margin: '0 auto' }}>
              <svg width="140" height="140" viewBox="0 0 140 140">
                <circle cx="70" cy="70" r="60" fill="none" stroke="var(--border-color)" strokeWidth="10" />
                <circle cx="70" cy="70" r="60" fill="none" stroke="url(#grad)" strokeWidth="10" strokeLinecap="round"
                  strokeDasharray={`${((attSummary?.percentage || 0) / 100) * 377} 377`}
                  transform="rotate(-90 70 70)" style={{ transition: 'stroke-dasharray 1s ease' }}
                />
                <defs>
                  <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#5C6BC0" />
                    <stop offset="100%" stopColor="#00897B" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="progress-ring-value">{attSummary?.percentage || 0}%</span>
            </div>
            <div className="flex-between mt-md" style={{ fontSize: '0.8125rem' }}>
              <span><span style={{ color: 'var(--success)' }}>●</span> {t('attendance.present')}: {attSummary?.present || 0}</span>
              <span><span style={{ color: 'var(--danger)' }}>●</span> {t('attendance.absent')}: {attSummary?.absent || 0}</span>
              <span><span style={{ color: 'var(--warning)' }}>●</span> {t('attendance.late')}: {attSummary?.late || 0}</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 className="card-title mb-md">{t('dashboard.quickActions')}</h3>
            <div className="quick-actions" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              <Link href="/student/homework" className="quick-action">
                <div className="quick-action-icon" style={{ background: 'rgba(92, 107, 192, 0.15)', color: '#5C6BC0' }}>
                  <BookOpen size={20} />
                </div>
                <span className="quick-action-label">{t('nav.homework')}</span>
              </Link>
              <Link href="/student/attendance" className="quick-action">
                <div className="quick-action-icon" style={{ background: 'rgba(0, 137, 123, 0.15)', color: '#00897B' }}>
                  <CalendarCheck size={20} />
                </div>
                <span className="quick-action-label">{t('nav.attendance')}</span>
              </Link>
              <Link href="/student/results" className="quick-action">
                <div className="quick-action-icon" style={{ background: 'rgba(249, 168, 37, 0.15)', color: '#F9A825' }}>
                  <Award size={20} />
                </div>
                <span className="quick-action-label">{t('nav.results')}</span>
              </Link>
              <Link href="/student/fees" className="quick-action">
                <div className="quick-action-icon" style={{ background: 'rgba(229, 57, 53, 0.15)', color: '#E53935' }}>
                  <CreditCard size={20} />
                </div>
                <span className="quick-action-label">{t('nav.fees')}</span>
              </Link>
              <Link href="/student/bus-tracking" className="quick-action">
                <div className="quick-action-icon" style={{ background: 'rgba(30, 136, 229, 0.15)', color: '#1E88E5' }}>
                  <Bus size={20} />
                </div>
                <span className="quick-action-label">{t('nav.busTracking')}</span>
              </Link>
              <Link href="/student/calendar" className="quick-action">
                <div className="quick-action-icon" style={{ background: 'rgba(251, 140, 0, 0.15)', color: '#FB8C00' }}>
                  <Calendar size={20} />
                </div>
                <span className="quick-action-label">{t('nav.calendar')}</span>
              </Link>
            </div>
          </div>

          {/* Performance Chart */}
          {results.length > 0 && (
            <div className="card">
              <h3 className="card-title mb-md"><TrendingUp size={16} style={{ marginRight: '6px' }} />{t('results.performanceTrend')}</h3>
              <ChartComponent
                type="bar"
                height={200}
                data={{
                  labels: results.slice(0, 5).map(r => (r.subject as string).slice(0, 4)),
                  datasets: [{
                    label: t('results.marksObtained'),
                    data: results.slice(0, 5).map(r => r.marks_obtained as number),
                    backgroundColor: ['#5C6BC0', '#E53935', '#43A047', '#F9A825', '#00897B'],
                    borderRadius: 8,
                    borderSkipped: false,
                  }]
                }}
                options={{
                  scales: {
                    y: { beginAtZero: true, max: results[0]?.max_marks as number || 100 },
                  },
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
