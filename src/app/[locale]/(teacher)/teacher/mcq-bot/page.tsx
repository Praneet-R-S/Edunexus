'use client';

import { useState, useEffect } from 'react';
import { BrainCircuit, Plus, Sparkles, Trash2, Edit, Eye, RefreshCw } from 'lucide-react';

type Quiz = { id: string; title: string; subject: string; class_name: string; section: string; chapter: string; difficulty: string; status: string; question_count: number; attempt_count: number; timer_minutes: number | null };
type Question = { id: string; question: string; option_a: string; option_b: string; option_c: string; option_d: string; correct_option: string; explanation: string; topic_tag: string; order_num: number };

const SUBJECTS = ['Mathematics', 'Science', 'English', 'Tamil', 'Social Science'];
const CLASSES = [{ c: '8', s: 'A' }, { c: '8', s: 'B' }, { c: '9', s: 'A' }, { c: '9', s: 'B' }, { c: '10', s: 'A' }];

export default function TeacherMCQBotPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', subject: 'Mathematics', class_name: '8', section: 'B', chapter: '', difficulty: 'medium', timer_minutes: 15 });
  const [questions, setQuestions] = useState<Question[]>([]);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadQuizzes(); }, []);

  const getTeacherId = () => { const e = localStorage.getItem('edunexus-extra'); if (e) { const p = JSON.parse(e); return p.id || 'tch_01'; } return 'tch_01'; };

  const loadQuizzes = async () => {
    try {
      const res = await fetch(`/api/mcq?teacher_id=${getTeacherId()}`);
      const data = await res.json();
      if (data.success) setQuizzes(data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const generateQuestions = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/mcq', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'generate', subject: form.subject, chapter: form.chapter, difficulty: form.difficulty, count: 5 }) });
      const data = await res.json();
      if (data.success) setQuestions(data.data);
    } catch (e) { console.error(e); }
    finally { setGenerating(false); }
  };

  const saveQuiz = async (status: string) => {
    setSaving(true);
    try {
      const res = await fetch('/api/mcq', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'save', quiz_id: editId, ...form, teacher_id: getTeacherId(), questions, status }) });
      const data = await res.json();
      if (data.success) { setShowForm(false); setEditId(null); setQuestions([]); loadQuizzes(); }
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const deleteQuiz = async (id: string) => {
    try { await fetch(`/api/mcq?quiz_id=${id}`, { method: 'DELETE' }); loadQuizzes(); } catch (e) { console.error(e); }
  };

  const editQuiz = async (q: Quiz) => {
    try {
      const res = await fetch(`/api/mcq?quiz_id=${q.id}&include_answers=true`);
      const data = await res.json();
      if (data.success) {
        setForm({ title: q.title, subject: q.subject, class_name: q.class_name, section: q.section, chapter: q.chapter, difficulty: q.difficulty, timer_minutes: q.timer_minutes || 15 });
        setQuestions(data.data.questions);
        setEditId(q.id);
        setShowForm(true);
      }
    } catch (e) { console.error(e); }
  };

  const updateQuestion = (idx: number, field: string, value: string) => {
    setQuestions(prev => prev.map((q, i) => i === idx ? { ...q, [field]: value } : q));
  };

  if (loading) return <div className="page-container"><div className="skeleton" style={{ height: '300px' }} /></div>;

  // Form view
  if (showForm) {
    return (
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">{editId ? 'Edit Quiz' : 'Create MCQ Quiz'}</h1>
          <button className="btn btn-ghost" onClick={() => { setShowForm(false); setEditId(null); setQuestions([]); }}>Cancel</button>
        </div>
        <div className="card mb-lg" style={{ padding: 'var(--space-xl)' }}>
          <div className="grid grid-2 mb-lg" style={{ gap: 'var(--space-md)' }}>
            <div className="input-group"><label>Quiz Title</label><input className="input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Algebra — Linear Equations" /></div>
            <div className="input-group"><label>Subject</label><select className="select" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}>{SUBJECTS.map(s => <option key={s}>{s}</option>)}</select></div>
            <div className="input-group"><label>Class & Section</label><select className="select" value={`${form.class_name}-${form.section}`} onChange={e => { const [c, s] = e.target.value.split('-'); setForm(f => ({ ...f, class_name: c, section: s })); }}>{CLASSES.map(c => <option key={`${c.c}-${c.s}`} value={`${c.c}-${c.s}`}>Class {c.c}-{c.s}</option>)}</select></div>
            <div className="input-group"><label>Chapter / Topic</label><input className="input" value={form.chapter} onChange={e => setForm(f => ({ ...f, chapter: e.target.value }))} placeholder="e.g. Linear Equations" /></div>
            <div className="input-group"><label>Difficulty</label><select className="select" value={form.difficulty} onChange={e => setForm(f => ({ ...f, difficulty: e.target.value }))}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></div>
            <div className="input-group"><label>Timer (min)</label><input className="input" type="number" value={form.timer_minutes} onChange={e => setForm(f => ({ ...f, timer_minutes: parseInt(e.target.value) || 0 }))} /></div>
          </div>
          <button className="btn btn-primary" onClick={generateQuestions} disabled={generating}>
            {generating ? <><RefreshCw size={16} className="animate-pulse" /> Generating...</> : <><Sparkles size={16} /> Generate Questions with AI</>}
          </button>
        </div>

        {questions.length > 0 && (
          <>
            <h3 className="card-title mb-md">Questions ({questions.length})</h3>
            <div className="flex-col gap-md mb-lg">
              {questions.map((q, idx) => (
                <div key={q.id || idx} className="card" style={{ padding: 'var(--space-lg)' }}>
                  <div className="flex-between mb-sm">
                    <span className="badge badge-circular">Q{idx + 1}</span>
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => setQuestions(prev => prev.filter((_, i) => i !== idx))}><Trash2 size={14} /></button>
                  </div>
                  <div className="input-group mb-md"><label>Question</label><textarea className="textarea" value={q.question} onChange={e => updateQuestion(idx, 'question', e.target.value)} rows={2} /></div>
                  <div className="grid grid-2" style={{ gap: 'var(--space-sm)' }}>
                    {(['A', 'B', 'C', 'D'] as const).map(opt => (
                      <div key={opt} className="flex gap-sm" style={{ alignItems: 'center' }}>
                        <input type="radio" name={`correct_${idx}`} checked={q.correct_option === opt} onChange={() => updateQuestion(idx, 'correct_option', opt)} style={{ accentColor: 'var(--success)' }} />
                        <span style={{ fontWeight: 600, width: '20px' }}>{opt}</span>
                        <input className="input" value={q[`option_${opt.toLowerCase()}` as keyof Question] as string} onChange={e => updateQuestion(idx, `option_${opt.toLowerCase()}`, e.target.value)} style={{ flex: 1 }} />
                      </div>
                    ))}
                  </div>
                  <div className="input-group mt-sm"><label>Explanation</label><input className="input" value={q.explanation} onChange={e => updateQuestion(idx, 'explanation', e.target.value)} /></div>
                </div>
              ))}
            </div>
            <div className="flex gap-md">
              <button className="btn btn-secondary" onClick={() => saveQuiz('draft')} disabled={saving}>Save as Draft</button>
              <button className="btn btn-success" onClick={() => saveQuiz('published')} disabled={saving}>{saving ? 'Saving...' : 'Publish Quiz'}</button>
            </div>
          </>
        )}
      </div>
    );
  }

  // List view
  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><BrainCircuit size={24} style={{ marginRight: '8px' }} />MCQ Bot</h1>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setForm({ title: '', subject: 'Mathematics', class_name: '8', section: 'B', chapter: '', difficulty: 'medium', timer_minutes: 15 }); setQuestions([]); }}><Plus size={18} /> Create Quiz</button>
      </div>
      <div className="table-container">
        <table>
          <thead><tr><th>Title</th><th>Subject</th><th>Class</th><th>Chapter</th><th>Questions</th><th>Status</th><th>Attempts</th><th>Actions</th></tr></thead>
          <tbody>
            {quizzes.map(q => (
              <tr key={q.id}>
                <td style={{ fontWeight: 600 }}>{q.title}</td>
                <td>{q.subject}</td>
                <td>{q.class_name}-{q.section}</td>
                <td className="text-sm text-muted">{q.chapter}</td>
                <td>{q.question_count}</td>
                <td><span className={`badge ${q.status === 'published' ? 'badge-completed' : 'badge-pending'}`}>{q.status}</span></td>
                <td>{q.attempt_count}</td>
                <td>
                  <div className="flex gap-sm">
                    <button className="btn btn-ghost btn-sm" onClick={() => editQuiz(q)}><Edit size={14} /></button>
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => deleteQuiz(q.id)}><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
