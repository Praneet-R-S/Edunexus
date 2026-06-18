'use client';

import { useState, useEffect } from 'react';
import { Calendar } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const subjectColors: Record<string, string> = { English: '#5C6BC0', Mathematics: '#E53935', Science: '#43A047', Tamil: '#F9A825', 'Social Science': '#00897B', 'Computer Science': '#1E88E5', 'Physical Education': '#FB8C00' };
type Entry = { id: string; day: string; period: number; start_time: string; end_time: string; subject: string; teacher_name: string; room: string; class_name: string; section: string };

export default function TeacherTimetablePage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const extra = localStorage.getItem('edunexus-extra');
        let name = 'Mr. Rajan';
        if (extra) { const p = JSON.parse(extra); name = (p.name || 'Mr. Rajan').split(' ')[1] || p.name?.split(' ')[0] || 'Rajan'; }
        const res = await fetch(`/api/timetable?teacher_name=${encodeURIComponent(name)}`);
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
        <h1 className="page-title"><Calendar size={24} style={{ marginRight: '8px' }} />My Timetable</h1>
      </div>
      <div className="card" style={{ overflow: 'auto' }}>
        <div className="timetable-grid" style={{ gridTemplateColumns: `100px repeat(${periods.length || 7}, 1fr)` }}>
          <div className="timetable-header-cell">Day</div>
          {periods.map(p => {
            const s = entries.find(e => e.period === p);
            return <div key={p} className="timetable-header-cell">P{p}<br/><span style={{ fontSize: '0.65rem', fontWeight: 400 }}>{s?.start_time}–{s?.end_time}</span></div>;
          })}
          {DAYS.map(day => (
            <>
              <div key={`l-${day}`} className="timetable-day-label">{day.slice(0, 3)}</div>
              {periods.map(p => {
                const e = getEntry(day, p);
                return (
                  <div key={`${day}-${p}`} className={`timetable-cell ${e ? 'filled' : ''}`} style={e ? { borderLeftColor: subjectColors[e.subject] || '#5C6BC0', borderLeftWidth: '3px' } : undefined}>
                    {e ? (<><span className="timetable-subject" style={{ color: subjectColors[e.subject] }}>{e.subject}</span><span className="timetable-teacher">Class {e.class_name}-{e.section}</span><span className="timetable-teacher">{e.room}</span></>) : <span className="text-xs text-muted">Free</span>}
                  </div>
                );
              })}
            </>
          ))}
        </div>
      </div>
    </div>
  );
}
