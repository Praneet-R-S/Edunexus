'use client';
import { useTranslations } from 'next-intl';
import { Bus } from 'lucide-react';
export default function AdminTransportPage() { const t = useTranslations(); return (<div className="page-container"><div className="page-header"><h1 className="page-title"><Bus size={24} style={{ marginRight: '8px' }} />{t('nav.transport')}</h1></div><div className="card"><p className="text-muted p-lg text-center">Transport management — bus routes, driver assignments, live fleet tracking.</p></div></div>); }
