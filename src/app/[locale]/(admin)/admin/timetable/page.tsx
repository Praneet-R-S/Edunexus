'use client';

import { useState, useEffect } from 'react';
import { Calendar, Plus, Save, Trash2, X, AlertTriangle } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const PERIODS = [
  { num: 1, start: '08:30', end: '09:15' }, { num: 2, start: '09:15', end: '10:00' },
  { num: 3, start: '10:15', end: '11:00' }, { num: 4, start: '11:00', end: '11:45' },
  { num: 5, start: '12:30', end: '13:15' }, { num: 6, start: '13:15', end: '14:00' },
  { num: 7, start: '14:15', end: '15:00' }, { num: 8, start: '15:00', end: '15:45' },
];
const SUBJECTS = ['Mathematics', 'Science', 'English', 'Tamil', 'Social Science', 'Computer Science', 'Physical Education'];
const TEACHERS = [
  { name: 'Mr. Rajan', subject: 'English' }, { name: 'Ms. Priya', subject: 'Mathematics' },
  { name: 'Dr. Kumar', subject: 'Science' }, { name: 'Mrs. Lakshmi', subject: 'Tamil' },
  { name: 'Mr. Suresh', subject: 'Social Science' }, { name: 'Ms. Deepa', subject: 'Computer Science' },
];
const CLASSES = [{ c: '8', s: 'A' }, { c: '8', s: 'B' }, { c: '9', s: 'A' }, { c: '9', s: 'B' }, { c: '10', s: 'A' }];

const subjectColors: Record<string, string> = { English: '#5C6BC0', Mathematics: '#E53935', Science: '#43A047', Tamil: '#F9A825', 'Social Science': '#00897B', 'Computer Science': '#1E88E5', 'Physical Education': '#FB8C00' };

type Cell = { id?: string; day: string; period: number; subject: string; teacher_name: string; room: string };

export default function AdminTimetablePage() {
  const [cls, setCls] = useState('8');
  const [sec, setSec] = useState('B');
  const [grid, setGrid] = useState<Record<string, Cell>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editCell, setEditCell] = useState<{ day: string; period: number } | null>(null);
  const [editForm, setEditForm] = useState({ subject: '', teacher_name: '', room: '' });

  useEffect(() => { loadTimetable(); }, [cls, sec]);

  const loadTimetable = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/timetable?class=${cls}&section=${sec}`);
      const data = await res.json();
      if (data.success) {
        const g: Record<string, Cell> = {};
        for (const e of data.data as Cell[]) { g[`${e.day}-${e.period}`] = e; }
        setGrid(g);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const openEdit = (day: string, period: number) => {
    const existing = grid[`${day}-${period}`];
    setEditForm(existing ? { subject: existing.subject, teacher_name: existing.teacher_name, room: existing.room } : { subject: '', teacher_name: '', room: '' });
    setEditCell({ day, period });
  };

  const applyEdit = () => {
    if (!editCell) return;
    const key = `${editCell.day}-${editCell.period}`;
    if (!editForm.subject) { setGrid(g => { const n = { ...g }; delete n[key]; return n; }); }
    else { setGrid(g => ({ ...g, [key]: { day: editCell.day, period: editCell.period, subject: editForm.subject, teacher_name: editForm.teacher_name, room: editForm.room } })); }
    setEditCell(null);
  };

  const clearDay = (day: string) => {
    setGrid(g => { const n = { ...g }; for (const k of Object.keys(n)) { if (k.startsWith(day)) delete n[k]; } return n; });
  };

  const saveTimetable = async () => {
    setSaving(true);
    try {
      const entries = Object.values(grid).map(c => ({ day: c.day, period: c.period, start_time: PERIODS.find(p => p.num === c.period)?.start || '', end_time: PERIODS.find(p => p.num === c.period)?.end || '', subject: c.subject, teacher_name: c.teacher_name, room: c.room }));
      await fetch('/api/timetable', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ class_name: cls, section: sec, entries }) });
      loadTimetable();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><Calendar size={24} style={{ marginRight: '8px' }} />Timetable Builder</h1>
        <div className="flex gap-md" style={{ alignItems: 'center' }}>
          <select className="select" style={{ width: '150px', minHeight: '36px' }} value={`${cls}-${sec}`} onChange={e => { const [c, s] = e.target.value.split('-'); setCls(c); setSec(s); }}>
            {CLASSES.map(c => <option key={`${c.c}-${c.s}`} value={`${c.c}-${c.s}`}>Class {c.c}-{c.s}</option>)}
          </select>
          <button className="btn btn-success" onClick={saveTimetable} disabled={saving}><Save size={16} /> {saving ? 'Saving...' : 'Save'}</button>
        </div>
      </div>

      {loading ? <div className="skeleton" style={{ height: '500px' }} /> : (
        <div className="card" style={{ overflow: 'auto' }}>
          <div className="timetable-grid" style={{ gridTemplateColumns: `100px repeat(${PERIODS.length}, 1fr)` }}>
            <div className="timetable-header-cell">Day</div>
            {PERIODS.map(p => (
              <div key={p.num} className="timetable-header-cell">P{p.num}<br/><span style={{ fontSize: '0.6rem', fontWeight: 400 }}>{p.start}–{p.end}</span></div>
            ))}
            {DAYS.map(day => (
              <div key={day} style={{ display: 'contents' }}>
                <div className="timetable-day-label" style={{ justifyContent: 'space-between' }}>
                  {day.slice(0, 3)}
                  <button onClick={() => clearDay(day)} title="Clear day" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', padding: '2px' }}><Trash2 size={12} /></button>
                </div>
                {PERIODS.map(p => {
                  const cell = grid[`${day}-${p.num}`];
                  return (
                    <div key={`${day}-${p.num}`} className={`timetable-cell ${cell ? 'filled' : ''}`} onClick={() => openEdit(day, p.num)} style={cell ? { borderLeftColor: subjectColors[cell.subject] || '#5C6BC0', borderLeftWidth: '3px' } : undefined}>
                      {cell ? (<><span className="timetable-subject" style={{ color: subjectColors[cell.subject] }}>{cell.subject}</span><span className="timetable-teacher">{cell.teacher_name}</span>{cell.room && <span className="timetable-teacher">{cell.room}</span>}</>) : <Plus size={14} style={{ color: 'var(--text-tertiary)' }} />}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cell editor modal */}
      {editCell && (
        <div className="modal-overlay" onClick={() => setEditCell(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>{editCell.day} — Period {editCell.period}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setEditCell(null)}><X size={18} /></button>
            </div>
            <div className="input-group mb-md"><label>Subject</label>
              <select className="select" value={editForm.subject} onChange={e => setEditForm(f => ({ ...f, subject: e.target.value }))}>
                <option value="">— Empty —</option>
                {SUBJECTS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="input-group mb-md"><label>Teacher</label>
              <select className="select" value={editForm.teacher_name} onChange={e => setEditForm(f => ({ ...f, teacher_name: e.target.value }))}>
                <option value="">Select teacher</option>
                {TEACHERS.map(t => <option key={t.name} value={t.name}>{t.name} ({t.subject})</option>)}
              </select>
            </div>
            <div className="input-group mb-lg"><label>Room</label><input className="input" value={editForm.room} onChange={e => setEditForm(f => ({ ...f, room: e.target.value }))} placeholder="e.g. Room 101" /></div>
            <div className="flex gap-md">
              <button className="btn btn-secondary" onClick={() => setEditCell(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={applyEdit}>Apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
