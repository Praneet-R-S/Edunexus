'use client';
import { useTranslations } from 'next-intl';
import { MessageSquare } from 'lucide-react';
export default function TeacherMessagesPage() {
  const t = useTranslations();
  return (
    <div className="page-container">
      <div className="page-header"><h1 className="page-title"><MessageSquare size={24} style={{ marginRight: '8px' }} />{t('nav.chat')}</h1></div>
      <div className="card"><p className="text-muted p-lg text-center">In-browser messaging with parents — view and respond to parent queries.</p></div>
    </div>
  );
}
