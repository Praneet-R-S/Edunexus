'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import {
  CalendarCheck, BookOpen, ClipboardList, MessageSquare,
  Users, CheckCircle, AlertCircle, Clock, TrendingUp
} from 'lucide-react';
import ChartComponent from '@/components/ui/Chart';

export default function TeacherDashboard() {
  const t = useTranslations();
  const [teacher, setTeacher] = useState<Record<string, unknown> | null>(null);
  const [homework, setHomework] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [attendanceMarked, setAttendanceMarked] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const extra = localStorage.getItem('edunexus-extra');
        let teacherData = null;
        if (extra) {
          teacherData = JSON.parse(extra);
        }
        setTeacher(teacherData);

        const hwRes = await fetch(`/api/homework?teacher_id=${teacherData?.id || 'tch_01'}`);
        const hwData = await hwRes.json();
        if (hwData.success) setHomework(hwData.data);
      } catch (error) {
        console.error('Error loading teacher dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const classes = teacher?.classes_assigned ? (teacher.classes_assigned as string).split(',') : ['8A', '8B', '9A'];
  const timetable = [
    { period: 1, time: '08:30 - 09:15', subject: teacher?.subject || 'English', class: '8B', room: 'Room 8B' },
    { period: 2, time: '09:15 - 10:00', subject: teacher?.subject || 'English', class: '8A', room: 'Room 8A' },
    { period: 3, time: '10:15 - 11:00', subject: teacher?.subject || 'English', class: '9A', room: 'Room 9A' },
    { period: 4, time: '11:00 - 11:45', subject: 'Free Period', class: '-', room: '-' },
    { period: 5, time: '12:30 - 13:15', subject: teacher?.subject || 'English', class: '8B', room: 'Room 8B' },
  ];

  const currentPeriod = (() => {
    const now = new Date();
    const hour = now.getHours();
    if (hour < 9) return 1;
    if (hour < 10) return 2;
    if (hour < 11) return 3;
    if (hour < 12) return 4;
    return 5;
  })();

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
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('common.welcomeBack')}, {String(teacher?.name || 'Teacher')}!</h1>
          <p className="text-muted">{String(teacher?.subject || 'English')} • Class Teacher of {String(teacher?.class_teacher_of || '8B')}</p>
        </div>
        <div className="flex gap-sm">
          <Link href="/teacher/attendance" className="btn btn-primary">
            <CalendarCheck size={18} /> {t('dashboard.markAttendance')}
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-4 mb-lg">
        <div className="stats-card indigo">
          <div className="stats-icon indigo"><Users size={22} /></div>
          <div className="card-value">{classes.length}</div>
          <div className="card-subtitle">Assigned Classes</div>
        </div>
        <div className="stats-card teal">
          <div className="stats-icon teal"><CalendarCheck size={22} /></div>
          <div className="card-value">{attendanceMarked ? <CheckCircle size={28} color="var(--success)" /> : <AlertCircle size={28} color="var(--warning)" />}</div>
          <div className="card-subtitle">{t('dashboard.todayAttendance')}</div>
        </div>
        <div className="stats-card gold">
          <div className="stats-icon gold"><BookOpen size={22} /></div>
          <div className="card-value">{homework.length}</div>
          <div className="card-subtitle">Active Assignments</div>
        </div>
        <div className="stats-card danger">
          <div className="stats-icon danger"><MessageSquare size={22} /></div>
          <div className="card-value">3</div>
          <div className="card-subtitle">Unread Messages</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
        {/* Today's Schedule */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title"><Clock size={16} style={{ marginRight: '6px' }} />{t('dashboard.todaySchedule')}</h3>
          </div>
          <div className="flex-col gap-sm">
            {timetable.map((entry) => (
              <div
                key={entry.period}
                className={`schedule-item ${entry.period === currentPeriod ? 'current' : ''}`}
                style={{ minWidth: 'auto' }}
              >
                <div className="flex-between">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>Period {entry.period}</div>
                    <div className="text-sm text-muted">{entry.time}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{String(entry.subject)}</div>
                    <div className="text-sm text-muted">Class {String(entry.class)} • {String(entry.room)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Homework & Quick Actions */}
        <div className="flex-col gap-lg">
          {/* Homework Assignments */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title"><BookOpen size={16} style={{ marginRight: '6px' }} />Recent Homework</h3>
              <Link href="/teacher/homework" className="btn btn-ghost btn-sm">{t('dashboard.viewAll')}</Link>
            </div>
            <div className="flex-col gap-sm">
              {homework.slice(0, 3).map((hw) => {
                const completionRate = hw.total_students ? Math.round(((hw.completion_count as number) / (hw.total_students as number)) * 100) : 0;
                return (
                  <div key={hw.id as string} style={{
                    padding: 'var(--space-md)', borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)',
                  }}>
                    <div className="flex-between mb-sm">
                      <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{hw.title as string}</div>
                      <span className="badge badge-circular">{hw.subject as string}</span>
                    </div>
                    <div className="flex-between text-sm">
                      <span className="text-muted">Class {String(hw.class_name)}-{String(hw.section)} • Due: {new Date(hw.due_date as string).toLocaleDateString()}</span>
                      <span style={{ color: completionRate > 70 ? 'var(--success)' : 'var(--warning)' }}>
                        {completionRate}% {t('homework.completionRate')}
                      </span>
                    </div>
                    <div style={{ marginTop: '8px', height: '4px', background: 'var(--border-color)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${completionRate}%`, background: completionRate > 70 ? 'var(--success)' : 'var(--warning)', borderRadius: '2px', transition: 'width 0.5s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 className="card-title mb-md">{t('dashboard.quickActions')}</h3>
            <div className="flex-col gap-sm">
              <Link href="/teacher/attendance" className="btn btn-secondary w-full" style={{ justifyContent: 'flex-start' }}>
                <CalendarCheck size={18} /> {t('dashboard.markAttendance')}
              </Link>
              <Link href="/teacher/homework" className="btn btn-secondary w-full" style={{ justifyContent: 'flex-start' }}>
                <BookOpen size={18} /> {t('dashboard.uploadHomework')}
              </Link>
              <Link href="/teacher/marks" className="btn btn-secondary w-full" style={{ justifyContent: 'flex-start' }}>
                <ClipboardList size={18} /> {t('dashboard.enterMarks')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
