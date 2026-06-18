'use client';
import { useTranslations } from 'next-intl';
import { Megaphone } from 'lucide-react';
export default function TeacherAnnouncementsPage() {
  const t = useTranslations();
  return (
    <div className="page-container">
      <div className="page-header"><h1 className="page-title"><Megaphone size={24} style={{ marginRight: '8px' }} />{t('nav.announcements')}</h1></div>
      <div className="card"><p className="text-muted p-lg text-center">Send class-specific announcements to students and parents.</p></div>
    </div>
  );
}
