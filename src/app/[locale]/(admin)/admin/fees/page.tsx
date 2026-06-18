'use client';
import { useTranslations } from 'next-intl';
import { CreditCard } from 'lucide-react';
export default function AdminFeesPage() { const t = useTranslations(); return (<div className="page-container"><div className="page-header"><h1 className="page-title"><CreditCard size={24} style={{ marginRight: '8px' }} />{t('nav.fees')}</h1></div><div className="card"><p className="text-muted p-lg text-center">Fee management — collection reports, pending fee alerts, and payment reconciliation.</p></div></div>); }
