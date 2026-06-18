'use client';
import { useTranslations } from 'next-intl';
import { Route } from 'lucide-react';
export default function TransportRoutesPage() { const t = useTranslations(); return (<div className="page-container"><div className="page-header"><h1 className="page-title"><Route size={24} style={{ marginRight: '8px' }} />{t('nav.routes')}</h1></div><div className="card"><p className="text-muted p-lg text-center">Define bus routes with stop sequences, GPS coordinates, and student assignments.</p></div></div>); }
