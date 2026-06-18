'use client';
import { useTranslations } from 'next-intl';
import { CalendarCheck } from 'lucide-react';
export default function AdminAttendancePage() {
  const t = useTranslations();
  return (
    <div className="page-container">
      <div className="page-header"><h1 className="page-title"><CalendarCheck size={24} style={{ marginRight: '8px' }} />{t('nav.attendance')}</h1></div>
      <div className="card"><p className="text-muted p-lg text-center">School-wide attendance monitoring — heatmaps, chronic absentee reports, and compliance tracking.</p></div>
    </div>
  );
}
