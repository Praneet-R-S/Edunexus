'use client';
import { useTranslations } from 'next-intl';
import { Settings } from 'lucide-react';
export default function AdminSettingsPage() { const t = useTranslations(); return (<div className="page-container"><div className="page-header"><h1 className="page-title"><Settings size={24} style={{ marginRight: '8px' }} />{t('nav.systemSettings')}</h1></div><div className="card"><p className="text-muted p-lg text-center">System Configuration — school profile, notification settings, fee structure, grade config, language settings, data backup.</p></div></div>); }
