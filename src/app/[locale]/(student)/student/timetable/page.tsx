'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Calendar, List } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const subjectColors: Record<string, string> = {
  English: '#5C6BC0', Mathematics: '#E53935', Science: '#43A047', Tamil: '#F9A825',
  'Social Science': '#00897B', 'Computer Science': '#1E88E5', 'Physical Education': '#FB8C00',
};

type TimetableEntry = { id: string; day: string; period: number; start_time: string; end_time: string; subject: string; teacher_name: string; room: string };

export default function StudentTimetablePage() {
  const t = useTranslations();
  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'grid' | 'agenda'>('grid');
  const [selectedDay, setSelectedDay] = useState(DAYS[new Date().getDay() === 0 ? 0 : Math.min(new Date().getDay() - 1, 4)]);

  useEffect(() => {
    const load = async () => {
      try {
        const extra = localStorage.getItem('edunexus-extra');
        let cls = '8', sec = 'B';
        if (extra) { const p = JSON.parse(extra); const s = Array.isArray(p) ? p[0] : p; cls = s.class_name || '8'; sec = s.section || 'B'; }
        const res = await fetch(`/api/timetable?class=${cls}&section=${sec}`);
        const data = await res.json();
        if (data.success) setEntries(data.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const periods = [...new Set(entries.map(e => e.period))].sort((a, b) => a - b);
  const getEntry = (day: string, period: number) => entries.find(e => e.day === day && e.period === period);

  if (loading) return <div className="page-container"><div className="skeleton" style={{ height: '400px' }} /></div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><Calendar size={24} style={{ marginRight: '8px' }} />{t('nav.timetable')}</h1>
        <div className="tabs" style={{ marginBottom: 0 }}>
          <button className={`tab ${view === 'grid' ? 'active' : ''}`} onClick={() => setView('grid')}><Calendar size={14} /> Weekly</button>
          <button className={`tab ${view === 'agenda' ? 'active' : ''}`} onClick={() => setView('agenda')}><List size={14} /> Daily</button>
        </div>
      </div>

      {view === 'grid' ? (
        <div className="card" style={{ overflow: 'auto' }}>
          <div className="timetable-grid" style={{ gridTemplateColumns: `100px repeat(${periods.length}, 1fr)` }}>
            {/* Header row */}
            <div className="timetable-header-cell">Day</div>
            {periods.map(p => {
              const sample = entries.find(e => e.period === p);
              return <div key={p} className="timetable-header-cell">P{p}<br/><span style={{ fontSize: '0.65rem', fontWeight: 400 }}>{sample?.start_time}–{sample?.end_time}</span></div>;
            })}
            {/* Day rows */}
            {DAYS.map(day => (
              <>
                <div key={`label-${day}`} className="timetable-day-label">{day.slice(0, 3)}</div>
                {periods.map(p => {
                  const entry = getEntry(day, p);
                  return (
                    <div key={`${day}-${p}`} className={`timetable-cell ${entry ? 'filled' : ''}`} style={entry ? { borderLeftColor: subjectColors[entry.subject] || '#5C6BC0', borderLeftWidth: '3px' } : undefined}>
                      {entry ? (<><span className="timetable-subject" style={{ color: subjectColors[entry.subject] }}>{entry.subject}</span><span className="timetable-teacher">{entry.teacher_name}</span></>) : <span className="text-xs text-muted">—</span>}
                    </div>
                  );
                })}
              </>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-col gap-md">
          <div className="tabs">
            {DAYS.map(d => (
              <button key={d} className={`tab ${selectedDay === d ? 'active' : ''}`} onClick={() => setSelectedDay(d)}>{d.slice(0, 3)}</button>
            ))}
          </div>
          <div className="flex-col gap-sm">
            {entries.filter(e => e.day === selectedDay).sort((a, b) => a.period - b.period).map(entry => (
              <div key={entry.id} className="card" style={{ padding: 'var(--space-md)', borderLeft: `4px solid ${subjectColors[entry.subject] || '#5C6BC0'}` }}>
                <div className="flex-between">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: subjectColors[entry.subject] }}>{entry.subject}</div>
                    <div className="text-sm text-muted">{entry.teacher_name} • {entry.room}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="badge badge-circular">Period {entry.period}</div>
                    <div className="text-xs text-muted mt-sm">{entry.start_time} – {entry.end_time}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
