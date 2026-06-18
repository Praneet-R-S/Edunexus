'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Award, TrendingUp } from 'lucide-react';
import ChartComponent from '@/components/ui/Chart';

export default function StudentResultsPage() {
  const t = useTranslations();
  const [results, setResults] = useState<Array<Record<string, unknown>>>([]);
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
        const res = await fetch(`/api/results?student_id=${studentId}`);
        const data = await res.json();
        if (data.success) setResults(data.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const examGroups: Record<string, Array<Record<string, unknown>>> = {};
  for (const r of results) {
    const key = r.exam_name as string;
    if (!examGroups[key]) examGroups[key] = [];
    examGroups[key].push(r);
  }

  const subjectColors: Record<string, string> = {
    English: '#5C6BC0', Mathematics: '#E53935', Science: '#43A047', Tamil: '#F9A825', 'Social Science': '#00897B',
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><Award size={24} style={{ marginRight: '8px' }} />{t('results.title')}</h1>
      </div>

      {loading ? (
        <div className="skeleton" style={{ height: '400px' }} />
      ) : (
        <>
          {/* Performance Chart */}
          {results.length > 0 && (
            <div className="card mb-lg">
              <h3 className="card-title mb-md"><TrendingUp size={16} style={{ marginRight: '6px' }} />{t('results.subjectWise')}</h3>
              <ChartComponent
                type="bar"
                height={300}
                data={{
                  labels: [...new Set(results.map(r => r.subject as string))],
                  datasets: Object.keys(examGroups).map((exam, i) => ({
                    label: exam,
                    data: [...new Set(results.map(r => r.subject as string))].map(sub => {
                      const r = examGroups[exam].find((x: Record<string, unknown>) => x.subject === sub);
                      return r ? ((r.marks_obtained as number) / (r.max_marks as number)) * 100 : 0;
                    }),
                    backgroundColor: i === 0 ? 'rgba(92, 107, 192, 0.7)' : 'rgba(0, 137, 123, 0.7)',
                    borderRadius: 6,
                    borderSkipped: false,
                  })),
                }}
                options={{
                  scales: {
                    y: { beginAtZero: true, max: 100, ticks: { callback: (v: string | number) => `${v}%` } },
                  },
                }}
              />
            </div>
          )}

          {/* Result Tables */}
          {Object.entries(examGroups).map(([examName, exams]) => (
            <div key={examName} className="card mb-lg">
              <h3 className="card-title mb-md">{examName}</h3>
              <div className="table-container" style={{ border: 'none' }}>
                <table>
                  <thead>
                    <tr>
                      <th>{t('results.subject')}</th>
                      <th>{t('results.marksObtained')}</th>
                      <th>{t('results.maxMarks')}</th>
                      <th>{t('results.percentage')}</th>
                      <th>{t('results.grade')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(exams as Array<Record<string, unknown>>).map((r: Record<string, unknown>, i: number) => {
                      const pct = Math.round(((r.marks_obtained as number) / (r.max_marks as number)) * 100);
                      return (
                        <tr key={i}>
                          <td>
                            <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                              <span className="subject-dot" style={{ background: subjectColors[r.subject as string] }}></span>
                              {r.subject as string}
                            </div>
                          </td>
                          <td style={{ fontWeight: 600 }}>{r.marks_obtained as number}</td>
                          <td className="text-muted">{r.max_marks as number}</td>
                          <td>
                            <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                              <div style={{ width: '60px', height: '6px', background: 'var(--border-color)', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${pct}%`, background: pct >= 80 ? 'var(--success)' : pct >= 50 ? 'var(--warning)' : 'var(--danger)', borderRadius: '3px' }} />
                              </div>
                              {pct}%
                            </div>
                          </td>
                          <td><span className={`badge ${pct >= 80 ? 'badge-completed' : pct >= 50 ? 'badge-pending' : 'badge-overdue'}`}>{r.grade as string}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
