'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { CalendarCheck } from 'lucide-react';
import ChartComponent from '@/components/ui/Chart';

export default function StudentAttendancePage() {
  const t = useTranslations();
  const [attendance, setAttendance] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const extra = localStorage.getItem('edunexus-extra');
        let studentId = 'std_01';
        if (extra) {
          const parsed = JSON.parse(extra);
          studentId = (Array.isArray(parsed) ? parsed[0] : parsed).id || 'std_01';
        }
        const now = new Date();
        const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const res = await fetch(`/api/attendance?student_id=${studentId}&month=${month}`);
        const data = await res.json();
        if (data.success) setAttendance(data.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const summary = attendance?.summary as { total_days: number; present: number; absent: number; late: number; holidays: number; percentage: number } | undefined;
  const records = (attendance?.records || []) as Array<{ date: string; status: string }>;

  const statusColor: Record<string, string> = { present: '#43A047', absent: '#E53935', late: '#FB8C00', holiday: '#1E88E5', 'half-day': '#F9A825' };

  // Build calendar grid for current month
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const calendarDays: Array<{ day: number; status: string | null }> = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push({ day: 0, status: null });
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const record = records.find(r => r.date === dateStr);
    calendarDays.push({ day: d, status: record?.status || null });
  }

  if (loading) {
    return <div className="page-container"><div className="skeleton" style={{ height: '400px' }} /></div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><CalendarCheck size={24} style={{ marginRight: '8px' }} />{t('attendance.title')}</h1>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-4 mb-lg">
        {[
          { label: t('attendance.totalDays'), val: summary?.total_days || 0, color: 'indigo' },
          { label: t('attendance.present'), val: summary?.present || 0, color: 'teal' },
          { label: t('attendance.absent'), val: summary?.absent || 0, color: 'danger' },
          { label: t('attendance.percentage'), val: `${summary?.percentage || 0}%`, color: 'gold' },
        ].map((s, i) => (
          <div key={i} className={`stats-card ${s.color}`}>
            <div className="card-value">{s.val}</div>
            <div className="card-subtitle">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
        {/* Calendar Heatmap */}
        <div className="card">
          <h3 className="card-title mb-md">{t('attendance.monthlyView')} — {now.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
          <div className="attendance-calendar" style={{ marginBottom: 'var(--space-md)' }}>
            {days.map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-tertiary)', padding: '4px' }}>{d}</div>
            ))}
            {calendarDays.map((cd, i) => (
              <div
                key={i}
                className={`calendar-day ${cd.status || 'empty'}`}
                style={cd.day === 0 ? { visibility: 'hidden' } : undefined}
                title={cd.status ? `${cd.day}: ${cd.status}` : undefined}
              >
                {cd.day > 0 ? cd.day : ''}
              </div>
            ))}
          </div>
          {/* Legend */}
          <div className="flex gap-lg" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
            {Object.entries(statusColor).map(([status, color]) => (
              <div key={status} className="flex gap-sm text-xs" style={{ alignItems: 'center' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: `${color}30` }}></span>
                {t(`attendance.${status === 'half-day' ? 'halfDay' : status}`)}
              </div>
            ))}
          </div>
        </div>

        {/* Attendance Trend */}
        <div className="card">
          <h3 className="card-title mb-md">{t('results.performanceTrend')}</h3>
          <ChartComponent
            type="doughnut"
            height={250}
            data={{
              labels: [t('attendance.present'), t('attendance.absent'), t('attendance.late')],
              datasets: [{
                data: [summary?.present || 0, summary?.absent || 0, summary?.late || 0],
                backgroundColor: ['#43A047', '#E53935', '#FB8C00'],
                borderWidth: 0,
                borderRadius: 4,
              }]
            }}
          />
        </div>
      </div>

      {/* Recent Records */}
      <div className="card mt-lg">
        <h3 className="card-title mb-md">{t('attendance.attendanceHistory')}</h3>
        <div className="table-container" style={{ border: 'none' }}>
          <table>
            <thead>
              <tr>
                <th>{t('attendance.date')}</th>
                <th>{t('attendance.status')}</th>
              </tr>
            </thead>
            <tbody>
              {records.slice(0, 15).map((r, i) => (
                <tr key={i}>
                  <td>{new Date(r.date).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</td>
                  <td><span className={`badge badge-${r.status}`}>{t(`attendance.${r.status === 'half-day' ? 'halfDay' : r.status}`)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
