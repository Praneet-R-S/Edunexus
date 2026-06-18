'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { BookOpen, CheckCircle, Clock, AlertTriangle, Filter } from 'lucide-react';

export default function StudentHomeworkPage() {
  const t = useTranslations();
  const [homework, setHomework] = useState<Array<Record<string, unknown>>>([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomework = async () => {
      try {
        const extra = localStorage.getItem('edunexus-extra');
        let className = '8', section = 'B', studentId = 'std_01';
        if (extra) {
          const parsed = JSON.parse(extra);
          const s = Array.isArray(parsed) ? parsed[0] : parsed;
          className = s.class_name || '8';
          section = s.section || 'B';
          studentId = s.id || 'std_01';
        }
        const res = await fetch(`/api/homework?class=${className}&section=${section}&student_id=${studentId}`);
        const data = await res.json();
        if (data.success) setHomework(data.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    loadHomework();
  }, []);

  const handleMarkComplete = async (hwId: string) => {
    const extra = localStorage.getItem('edunexus-extra');
    let studentId = 'std_01';
    if (extra) {
      const parsed = JSON.parse(extra);
      studentId = (Array.isArray(parsed) ? parsed[0] : parsed).id || 'std_01';
    }
    await fetch('/api/homework', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ homework_id: hwId, student_id: studentId, status: 'completed' }),
    });
    setHomework(prev => prev.map(h => h.id === hwId ? { ...h, submission_status: 'completed' } : h));
  };

  const filtered = homework.filter(h => {
    if (filter === 'pending') return h.submission_status !== 'completed';
    if (filter === 'completed') return h.submission_status === 'completed';
    if (filter === 'overdue') return h.submission_status !== 'completed' && new Date(h.due_date as string) < new Date();
    return true;
  });

  const subjectColors: Record<string, string> = {
    English: '#5C6BC0', Mathematics: '#E53935', Science: '#43A047', Tamil: '#F9A825', 'Social Science': '#00897B',
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><BookOpen size={24} style={{ marginRight: '8px' }} />{t('homework.title')}</h1>
      </div>

      <div className="tabs">
        {['all', 'pending', 'completed', 'overdue'].map(f => (
          <button key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? t('common.all') : t(`homework.${f === 'pending' ? 'upcoming' : f}`)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex-col gap-md">{[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '100px' }} />)}</div>
      ) : (
        <div className="flex-col gap-md">
          {filtered.map(hw => {
            const isOverdue = new Date(hw.due_date as string) < new Date() && hw.submission_status !== 'completed';
            const isDone = hw.submission_status === 'completed';
            return (
              <div key={hw.id as string} className="card" style={{ borderLeft: `4px solid ${subjectColors[hw.subject as string] || '#5C6BC0'}` }}>
                <div className="flex-between mb-sm">
                  <div className="flex gap-md" style={{ alignItems: 'center' }}>
                    <div style={{ 
                      width: '40px', height: '40px', borderRadius: 'var(--radius-md)',
                      background: `${subjectColors[hw.subject as string]}20`, color: subjectColors[hw.subject as string],
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      <BookOpen size={20} />
                    </div>
                    <div>
                      <h4 style={{ fontSize: '1rem', marginBottom: '2px' }}>{hw.title as string}</h4>
                      <span className="text-sm text-muted">{hw.subject as string} • {hw.teacher_name as string}</span>
                    </div>
                  </div>
                  <span className={`badge ${isDone ? 'badge-completed' : isOverdue ? 'badge-overdue' : 'badge-pending'}`}>
                    {isDone ? <><CheckCircle size={12} /> {t('homework.completed')}</> :
                     isOverdue ? <><AlertTriangle size={12} /> {t('homework.overdue')}</> :
                     <><Clock size={12} /> {t('homework.upcoming')}</>}
                  </span>
                </div>
                <p className="text-sm text-muted mb-md">{hw.description as string}</p>
                <div className="flex-between">
                  <div className="flex gap-lg text-sm">
                    <span><strong>{t('homework.dueDate')}:</strong> {new Date(hw.due_date as string).toLocaleDateString()}</span>
                    <span className={`badge ${hw.is_mandatory ? 'badge-circular' : 'badge-notice'}`}>
                      {hw.is_mandatory ? t('homework.mandatory') : t('homework.optional')}
                    </span>
                  </div>
                  {!isDone && (
                    <button className="btn btn-success btn-sm" onClick={() => handleMarkComplete(hw.id as string)}>
                      <CheckCircle size={14} /> {t('homework.markComplete')}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && <div className="empty-state"><p className="text-muted">{t('common.noData')}</p></div>}
        </div>
      )}
    </div>
  );
}
