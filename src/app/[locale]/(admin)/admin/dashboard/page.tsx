'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import {
  Users, GraduationCap, CalendarCheck, CreditCard, Bus,
  Megaphone, TrendingUp, BarChart3, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import ChartComponent from '@/components/ui/Chart';

export default function AdminDashboard() {
  const t = useTranslations();
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch('/api/dashboard');
        const json = await res.json();
        if (json.success) setData(json.data);
      } catch (error) {
        console.error('Error loading admin dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading || !data) {
    return (
      <div className="page-container">
        <div className="grid grid-4">
          {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: '120px' }} />)}
        </div>
      </div>
    );
  }

  const todayAtt = data.todayAttendance as { total: number; present: number; absent: number; late: number };
  const feeSummary = data.feeSummary as { collected: number; pending: number };
  const attPercentage = todayAtt.total > 0 ? Math.round((todayAtt.present / todayAtt.total) * 100) : 0;
  const trend = data.trend as Array<{ date: string; total: number; present: number }>;
  const classAtt = data.classAttendance as Array<{ class_name: string; section: string; total: number; present: number; absent: number }>;
  const announcements = data.recentAnnouncements as Array<Record<string, unknown>>;
  const busRoutes = data.busRoutes as Array<Record<string, unknown>>;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('nav.dashboard')}</h1>
          <p className="text-muted">{t('admin.schoolName')} • {t('admin.academicYear')}</p>
        </div>
        <div className="flex gap-sm">
          <Link href="/admin/announcements" className="btn btn-primary">
            <Megaphone size={18} /> {t('dashboard.sendAnnouncement')}
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-4 mb-lg">
        <div className="stats-card indigo">
          <div className="flex-between">
            <div className="stats-icon indigo"><CalendarCheck size={22} /></div>
            <span className="stats-change positive"><ArrowUpRight size={12} /> 2.1%</span>
          </div>
          <div className="card-value">{attPercentage}%</div>
          <div className="card-subtitle">{t('dashboard.todayAttendance')} ({todayAtt.present}/{todayAtt.total})</div>
        </div>

        <div className="stats-card teal">
          <div className="flex-between">
            <div className="stats-icon teal"><GraduationCap size={22} /></div>
          </div>
          <div className="card-value">{data.totalStudents as number}</div>
          <div className="card-subtitle">{t('dashboard.totalStudents')}</div>
        </div>

        <div className="stats-card gold">
          <div className="flex-between">
            <div className="stats-icon gold"><CreditCard size={22} /></div>
            <span className="stats-change positive"><ArrowUpRight size={12} /> ₹{((feeSummary.collected || 0) / 1000).toFixed(0)}K</span>
          </div>
          <div className="card-value">₹{((feeSummary.collected || 0) / 1000).toFixed(0)}K</div>
          <div className="card-subtitle">{t('dashboard.feesCollected')}</div>
        </div>

        <div className="stats-card danger">
          <div className="flex-between">
            <div className="stats-icon danger"><Bus size={22} /></div>
          </div>
          <div className="card-value">{data.activeBuses as number}</div>
          <div className="card-subtitle">{t('dashboard.activeBuses')}</div>
        </div>
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-lg)' }} className="mb-lg">
        {/* Attendance Trend Chart */}
        <div className="card">
          <h3 className="card-title mb-md"><TrendingUp size={16} style={{ marginRight: '6px' }} />{t('dashboard.attendanceTrend')}</h3>
          <ChartComponent
            type="line"
            height={280}
            data={{
              labels: trend.map(d => {
                const date = new Date(d.date);
                return `${date.getDate()}/${date.getMonth() + 1}`;
              }),
              datasets: [{
                label: t('attendance.present'),
                data: trend.map(d => d.total > 0 ? Math.round((d.present / d.total) * 100) : 0),
                borderColor: '#5C6BC0',
                backgroundColor: 'rgba(92, 107, 192, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 2,
                pointHoverRadius: 6,
              }]
            }}
            options={{
              scales: {
                y: { beginAtZero: true, max: 100, ticks: { callback: (v: string | number) => `${v}%` } },
              },
              plugins: { legend: { display: false } },
            }}
          />
        </div>

        {/* Fee Collection Doughnut */}
        <div className="card">
          <h3 className="card-title mb-md"><CreditCard size={16} style={{ marginRight: '6px' }} />{t('dashboard.feeCollection')}</h3>
          <ChartComponent
            type="doughnut"
            height={280}
            data={{
              labels: [t('fees.paid'), t('fees.pending')],
              datasets: [{
                data: [feeSummary.collected || 0, feeSummary.pending || 0],
                backgroundColor: ['#43A047', '#E53935'],
                borderWidth: 0,
                borderRadius: 4,
              }]
            }}
          />
        </div>
      </div>

      {/* Class-wise Attendance & Recent Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
        {/* Class-wise Attendance Table */}
        <div className="card">
          <h3 className="card-title mb-md"><BarChart3 size={16} style={{ marginRight: '6px' }} />{t('dashboard.classWiseAttendance')}</h3>
          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>{t('attendance.class')}</th>
                  <th>{t('attendance.present')}</th>
                  <th>{t('attendance.absent')}</th>
                  <th>{t('attendance.percentage')}</th>
                </tr>
              </thead>
              <tbody>
                {classAtt.map((cls, i) => {
                  const pct = cls.total > 0 ? Math.round((cls.present / cls.total) * 100) : 0;
                  return (
                    <tr key={i}>
                      <td style={{ fontWeight: 600 }}>Class {cls.class_name}-{cls.section}</td>
                      <td><span className="badge badge-present">{cls.present}</span></td>
                      <td><span className="badge badge-absent">{cls.absent}</span></td>
                      <td>
                        <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                          <div style={{ flex: 1, height: '6px', background: 'var(--border-color)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${pct}%`, background: pct > 80 ? 'var(--success)' : pct > 60 ? 'var(--warning)' : 'var(--danger)', borderRadius: '3px' }} />
                          </div>
                          <span className="text-sm font-semibold">{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Announcements */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title"><Megaphone size={16} style={{ marginRight: '6px' }} />{t('dashboard.latestAnnouncements')}</h3>
            <Link href="/admin/announcements" className="btn btn-ghost btn-sm">{t('dashboard.viewAll')}</Link>
          </div>
          <div className="flex-col gap-sm">
            {announcements.map((ann) => (
              <div key={ann.id as string} className="announcement-item">
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '4px' }}>{ann.title as string}</div>
                  <div className="text-xs text-muted">
                    {new Date(ann.published_at as string).toLocaleDateString()} • 
                    {t('announcements.readBy')} {ann.read_count as number}/{ann.total_recipients as number}
                  </div>
                </div>
                <span className={`badge badge-${ann.category}`}>{t(`announcements.${ann.category}`)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
