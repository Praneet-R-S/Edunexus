'use client';
import { useTranslations } from 'next-intl';
import { ClipboardList } from 'lucide-react';
export default function TeacherMarksPage() {
  const t = useTranslations();
  return (
    <div className="page-container">
      <div className="page-header"><h1 className="page-title"><ClipboardList size={24} style={{ marginRight: '8px' }} />{t('nav.marks')}</h1></div>
      <div className="card"><p className="text-muted p-lg text-center">Marks entry module — Select class, exam, and subject to enter marks for students.</p></div>
    </div>
  );
}
