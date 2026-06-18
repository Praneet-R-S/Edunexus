'use client';
import { useTranslations } from 'next-intl';
import { Users } from 'lucide-react';
export default function TransportDriversPage() { const t = useTranslations(); return (<div className="page-container"><div className="page-header"><h1 className="page-title"><Users size={24} style={{ marginRight: '8px' }} />{t('nav.drivers')}</h1></div><div className="card"><p className="text-muted p-lg text-center">Driver management — driver profiles, bus assignments, and login credentials.</p></div></div>); }
