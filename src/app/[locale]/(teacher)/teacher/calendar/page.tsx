'use client';
import { useTranslations } from 'next-intl';
import { Calendar } from 'lucide-react';
export default function TeacherCalendarPage() {
  const t = useTranslations();
  return (
    <div className="page-container">
      <div className="page-header"><h1 className="page-title"><Calendar size={24} style={{ marginRight: '8px' }} />{t('nav.calendar')}</h1></div>
      <div className="card"><p className="text-muted p-lg text-center">Academic calendar with exam dates, events, and PTM schedules.</p></div>
    </div>
  );
}
