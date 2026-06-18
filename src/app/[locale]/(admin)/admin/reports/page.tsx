'use client';
import { useTranslations } from 'next-intl';
import { BarChart3 } from 'lucide-react';
export default function AdminReportsPage() { const t = useTranslations(); return (<div className="page-container"><div className="page-header"><h1 className="page-title"><BarChart3 size={24} style={{ marginRight: '8px' }} />{t('nav.reports')}</h1></div><div className="card"><p className="text-muted p-lg text-center">Reports & Analytics — attendance, academic performance, fee collection, platform usage reports. Export as PDF/Excel.</p></div></div>); }
