'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { BookOpen, Plus, CheckCircle } from 'lucide-react';

export default function TeacherHomeworkPage() {
  const t = useTranslations();
  const [homework, setHomework] = useState<Array<Record<string, unknown>>>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', subject: 'English', class_name: '8', section: 'B', due_date: '', is_mandatory: true });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const extra = localStorage.getItem('edunexus-extra');
      const teacherId = extra ? JSON.parse(extra).id || 'tch_01' : 'tch_01';
      const res = await fetch(`/api/homework?teacher_id=${teacherId}`);
      const data = await res.json();
      if (data.success) setHomework(data.data);
      setLoading(false);
    };
    load();
  }, []);

  const handleCreate = async () => {
    const extra = localStorage.getItem('edunexus-extra');
    const teacherId = extra ? JSON.parse(extra).id || 'tch_01' : 'tch_01';
    await fetch('/api/homework', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, teacher_id: teacherId }),
    });
    setShowForm(false);
    setForm({ title: '', description: '', subject: 'English', class_name: '8', section: 'B', due_date: '', is_mandatory: true });
    // Reload
    const res = await fetch(`/api/homework?teacher_id=${teacherId}`);
    const data = await res.json();
    if (data.success) setHomework(data.data);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><BookOpen size={24} style={{ marginRight: '8px' }} />{t('homework.title')}</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}><Plus size={18} /> {t('homework.uploadHomework')}</button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="card mb-lg animate-fadeUp">
          <h3 className="card-title mb-md">{t('homework.uploadHomework')}</h3>
          <div className="grid grid-2 gap-md mb-md">
            <div className="input-group"><label>{t('homework.assignmentTitle')}</label><input className="input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} /></div>
            <div className="input-group"><label>{t('homework.subject')}</label>
              <select className="select" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})}>
                <option>English</option><option>Mathematics</option><option>Science</option><option>Tamil</option><option>Social Science</option>
              </select>
            </div>
            <div className="input-group"><label>{t('attendance.class')}</label>
              <select className="select" value={form.class_name} onChange={e => setForm({...form, class_name: e.target.value})}>
                <option value="8">8</option><option value="9">9</option><option value="10">10</option>
              </select>
            </div>
            <div className="input-group"><label>{t('homework.dueDate')}</label><input type="date" className="input" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} /></div>
          </div>
          <div className="input-group mb-md"><label>{t('homework.description')}</label><textarea className="textarea" value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} /></div>
          <div className="flex gap-sm">
            <button className="btn btn-primary" onClick={handleCreate}><CheckCircle size={16} /> {t('common.submit')}</button>
            <button className="btn btn-ghost" onClick={() => setShowForm(false)}>{t('common.cancel')}</button>
          </div>
        </div>
      )}

      {loading ? <div className="skeleton" style={{ height: '300px' }} /> : (
        <div className="flex-col gap-md">
          {homework.map(hw => {
            const rate = hw.total_students ? Math.round(((hw.completion_count as number) / (hw.total_students as number)) * 100) : 0;
            return (
              <div key={hw.id as string} className="card">
                <div className="flex-between mb-sm">
                  <h4>{hw.title as string}</h4>
                  <span className="badge badge-circular">{hw.subject as string}</span>
                </div>
                <p className="text-sm text-muted mb-md">{hw.description as string}</p>
                <div className="flex-between">
                  <span className="text-sm">Class {String(hw.class_name)}-{String(hw.section)} • Due: {new Date(hw.due_date as string).toLocaleDateString()}</span>
                  <div className="flex gap-md" style={{ alignItems: 'center' }}>
                    <span className="text-sm font-semibold">{rate}% completed</span>
                    <div style={{ width: '100px', height: '6px', background: 'var(--border-color)', borderRadius: '3px' }}>
                      <div style={{ width: `${rate}%`, height: '100%', background: rate > 70 ? 'var(--success)' : 'var(--warning)', borderRadius: '3px' }} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
