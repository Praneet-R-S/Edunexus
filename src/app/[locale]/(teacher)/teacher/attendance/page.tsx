'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { CalendarCheck, Check, X, Clock, Save } from 'lucide-react';

export default function TeacherAttendancePage() {
  const t = useTranslations();
  const [students, setStudents] = useState<Array<Record<string, unknown>>>([]);
  const [attendanceState, setAttendanceState] = useState<Record<string, string>>({});
  const [selectedClass, setSelectedClass] = useState('8');
  const [selectedSection, setSelectedSection] = useState('B');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const res = await fetch(`/api/students?class=${selectedClass}&section=${selectedSection}`);
      const data = await res.json();
      if (data.success) {
        setStudents(data.data);
        const state: Record<string, string> = {};
        data.data.forEach((s: Record<string, unknown>) => { state[s.id as string] = 'present'; });
        setAttendanceState(state);
      }
      setLoading(false);
    };
    load();
  }, [selectedClass, selectedSection]);

  const handleSave = async () => {
    setSaving(true);
    const today = new Date().toISOString().split('T')[0];
    const records = Object.entries(attendanceState).map(([studentId, status]) => ({
      student_id: studentId, date: today, status, marked_by: 'tch_01',
    }));
    await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ records }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const markAll = (status: string) => {
    const state: Record<string, string> = {};
    students.forEach(s => { state[s.id as string] = status; });
    setAttendanceState(state);
  };

  const presentCount = Object.values(attendanceState).filter(s => s === 'present').length;
  const absentCount = Object.values(attendanceState).filter(s => s === 'absent').length;
  const lateCount = Object.values(attendanceState).filter(s => s === 'late').length;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><CalendarCheck size={24} style={{ marginRight: '8px' }} />{t('attendance.markAttendance')}</h1>
        <div className="flex gap-sm">
          <select className="select" value={selectedClass} onChange={e => setSelectedClass(e.target.value)} style={{ width: '100px' }}>
            <option value="8">Class 8</option><option value="9">Class 9</option><option value="10">Class 10</option>
          </select>
          <select className="select" value={selectedSection} onChange={e => setSelectedSection(e.target.value)} style={{ width: '100px' }}>
            <option value="A">Section A</option><option value="B">Section B</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-3 mb-lg">
        <div className="stats-card teal"><div className="card-value">{presentCount}</div><div className="card-subtitle">{t('attendance.present')}</div></div>
        <div className="stats-card danger"><div className="card-value">{absentCount}</div><div className="card-subtitle">{t('attendance.absent')}</div></div>
        <div className="stats-card gold"><div className="card-value">{lateCount}</div><div className="card-subtitle">{t('attendance.late')}</div></div>
      </div>

      {/* Actions */}
      <div className="flex-between mb-md">
        <div className="flex gap-sm">
          <button className="btn btn-success btn-sm" onClick={() => markAll('present')}><Check size={14} /> {t('attendance.markAllPresent')}</button>
        </div>
        <div className="flex gap-sm">
          <span className="text-sm text-muted">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      {/* Student List */}
      {loading ? <div className="skeleton" style={{ height: '400px' }} /> : (
        <div className="card">
          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>{t('attendance.rollNumber')}</th>
                  <th>{t('attendance.studentName')}</th>
                  <th>{t('attendance.status')}</th>
                </tr>
              </thead>
              <tbody>
                {students.map(s => (
                  <tr key={s.id as string}>
                    <td style={{ fontWeight: 600 }}>{s.roll_number as string}</td>
                    <td>
                      <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                        <div style={{
                          width: '32px', height: '32px', borderRadius: 'var(--radius-full)',
                          background: 'linear-gradient(135deg, var(--primary-400), var(--accent-teal))',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: 'white', fontSize: '0.75rem', fontWeight: 600,
                        }}>{(s.name as string).split(' ').map(n => n[0]).join('')}</div>
                        {s.name as string}
                      </div>
                    </td>
                    <td>
                      <div className="flex gap-xs">
                        {['present', 'absent', 'late'].map(status => (
                          <button
                            key={status}
                            className={`btn btn-sm ${attendanceState[s.id as string] === status ? 
                              (status === 'present' ? 'btn-success' : status === 'absent' ? 'btn-danger' : 'btn-primary') : 'btn-ghost'}`}
                            onClick={() => setAttendanceState({ ...attendanceState, [s.id as string]: status })}
                            style={{ minWidth: '80px', textTransform: 'capitalize' }}
                          >
                            {status === 'present' ? <Check size={14} /> : status === 'absent' ? <X size={14} /> : <Clock size={14} />}
                            {t(`attendance.${status}`)}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex-between mt-lg" style={{ padding: 'var(--space-md) 0' }}>
            <div className="text-sm text-muted">
              {students.length} students • {presentCount} present • {absentCount} absent • {lateCount} late
            </div>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? <div className="loader" style={{ width: '18px', height: '18px', borderWidth: '2px' }} /> : <Save size={18} />}
              {saved ? '✓ Saved!' : t('attendance.saveAttendance')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
