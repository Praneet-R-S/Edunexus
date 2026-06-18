'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { CreditCard, CheckCircle, Clock, AlertTriangle, Download } from 'lucide-react';

export default function StudentFeesPage() {
  const t = useTranslations();
  const [feeData, setFeeData] = useState<{ fees: Array<Record<string, unknown>>; summary: Record<string, number> } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const extra = localStorage.getItem('edunexus-extra');
        let studentId = 'std_01';
        if (extra) {
          const p = JSON.parse(extra);
          studentId = (Array.isArray(p) ? p[0] : p).id || 'std_01';
        }
        const res = await fetch(`/api/fees?student_id=${studentId}`);
        const data = await res.json();
        if (data.success) setFeeData(data.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const feeTypeLabels: Record<string, string> = {
    tuition: 'Tuition Fee', transport: 'Transport Fee', library: 'Library Fee',
    sports: 'Sports Fee', lab: 'Laboratory Fee', exam: 'Exam Fee',
  };

  const statusIcon = (status: string) => {
    if (status === 'paid') return <CheckCircle size={14} color="var(--success)" />;
    if (status === 'overdue') return <AlertTriangle size={14} color="var(--danger)" />;
    return <Clock size={14} color="var(--warning)" />;
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><CreditCard size={24} style={{ marginRight: '8px' }} />{t('fees.title')}</h1>
      </div>

      {loading ? <div className="skeleton" style={{ height: '400px' }} /> : feeData && (
        <>
          {/* Summary */}
          <div className="grid grid-3 mb-lg">
            <div className="stats-card teal">
              <div className="card-value">₹{(feeData.summary.total_paid || 0).toLocaleString()}</div>
              <div className="card-subtitle">{t('fees.paid')}</div>
            </div>
            <div className="stats-card danger">
              <div className="card-value">₹{((feeData.summary.total_amount - feeData.summary.total_paid) || 0).toLocaleString()}</div>
              <div className="card-subtitle">{t('fees.pendingFees')}</div>
            </div>
            <div className="stats-card indigo">
              <div className="card-value">₹{(feeData.summary.total_amount || 0).toLocaleString()}</div>
              <div className="card-subtitle">{t('fees.totalDue')}</div>
            </div>
          </div>

          {/* Fee Table */}
          <div className="card">
            <h3 className="card-title mb-md">{t('fees.feeStructure')}</h3>
            <div className="table-container" style={{ border: 'none' }}>
              <table>
                <thead>
                  <tr>
                    <th>Fee Type</th>
                    <th>{t('fees.amount')}</th>
                    <th>{t('fees.dueDate')}</th>
                    <th>{t('attendance.status')}</th>
                    <th>{t('fees.method')}</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {feeData.fees.map((fee, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600 }}>{feeTypeLabels[fee.fee_type as string] || String(fee.fee_type)}</td>
                      <td>₹{(fee.amount as number).toLocaleString()}</td>
                      <td className="text-muted">{new Date(fee.due_date as string).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge badge-${fee.status === 'paid' ? 'completed' : fee.status === 'overdue' ? 'overdue' : 'pending'}`}>
                          {statusIcon(fee.status as string)} {t(`fees.${fee.status}`)}
                        </span>
                      </td>
                      <td className="text-muted">{String(fee.payment_method || '-')}</td>
                      <td>
                        {fee.status === 'paid' ? (
                          <button className="btn btn-ghost btn-sm"><Download size={14} /></button>
                        ) : (
                          <button className="btn btn-primary btn-sm">{t('fees.payNow')}</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
