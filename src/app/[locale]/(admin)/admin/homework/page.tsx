'use client';
import { useTranslations } from 'next-intl';
import { BookOpen } from 'lucide-react';
export default function AdminHomeworkPage() {
  const t = useTranslations();
  return (
    <div className="page-container">
      <div className="page-header"><h1 className="page-title"><BookOpen size={24} style={{ marginRight: '8px' }} />{t('nav.homework')}</h1></div>
      <div className="card"><p className="text-muted p-lg text-center">School-wide homework compliance overview — track assignments across all classes and teachers.</p></div>
    </div>
  );
}
