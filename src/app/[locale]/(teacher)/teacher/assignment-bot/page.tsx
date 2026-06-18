'use client';

import { useState, useEffect } from 'react';
import { FileCheck, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

type Assignment = { id: string; title: string; subject: string; class_name: string; section: string; due_date: string; submission_count: number; strong_count: number; weak_count: number; total_students: number };
type Submission = { id: string; student_name: string; roll_number: string; ai_verdict: string; ai_feedback: string; ai_score: number; teacher_marks: number | null; teacher_comments: string | null; submitted_at: string };

const verdictInfo: Record<string, { label: string; icon: React.ReactNode; cls: string }> = {
  correct: { label: 'Strong', icon: <CheckCircle size={14} />, cls: 'badge-completed' },
  partially_correct: { label: 'Partial', icon: <AlertTriangle size={14} />, cls: 'badge-pending' },
  needs_improvement: { label: 'Weak', icon: <XCircle size={14} />, cls: 'badge-overdue' },
};

export default function TeacherAssignmentBotPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Assignment | null>(null);
  const [submissions, setSubs] = useState<Submission[]>([]);
  const [totalStudents, setTotal] = useState(0);
  const [editMarks, setEditMarks] = useState<Record<string, { marks: string; comments: string }>>({});

  const getTid = () => { const e = localStorage.getItem('edunexus-extra'); return e ? JSON.parse(e).id || 'tch_01' : 'tch_01'; };

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/assignment-bot?teacher_id=${getTid()}`);
        const data = await res.json();
        if (data.success) setAssignments(data.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const loadSubmissions = async (hw: Assignment) => {
    setSelected(hw);
    try {
      const res = await fetch(`/api/assignment-bot?teacher_id=${getTid()}&homework_id=${hw.id}`);
      const data = await res.json();
      if (data.success) { setSubs(data.data.submissions); setTotal(data.data.totalStudents); }
    } catch (e) { console.error(e); }
  };

  const saveMarks = async (subId: string) => {
    const edit = editMarks[subId];
    if (!edit) return;
    try {
      await fetch('/api/assignment-bot', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ submission_id: subId, teacher_marks: parseInt(edit.marks), teacher_comments: edit.comments }) });
      loadSubmissions(selected!);
    } catch (e) { console.error(e); }
  };

  const parseFeedback = (f: string): string[] => { try { return JSON.parse(f); } catch { return []; } };

  if (loading) return <div className="page-container"><div className="skeleton" style={{ height: '300px' }} /></div>;

  if (selected) {
    return (
      <div className="page-container">
        <div className="page-header">
          <div><button className="btn btn-ghost mb-sm" onClick={() => { setSelected(null); setSubs([]); }}>← Back</button><h1 className="page-title">{selected.title}</h1><p className="text-sm text-muted">{selected.subject} • Class {selected.class_name}-{selected.section} • {submissions.length}/{totalStudents} submitted</p></div>
        </div>
        <div className="table-container">
          <table>
            <thead><tr><th>Student</th><th>Roll</th><th>AI Verdict</th><th>AI Score</th><th>Teacher Marks</th><th>Comments</th><th></th></tr></thead>
            <tbody>
              {submissions.map(s => {
                const v = verdictInfo[s.ai_verdict];
                const edit = editMarks[s.id];
                return (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600 }}>{s.student_name}</td>
                    <td>{s.roll_number}</td>
                    <td>{v ? <span className={`badge ${v.cls}`}>{v.icon} {v.label}</span> : '—'}</td>
                    <td>{s.ai_score}/100</td>
                    <td><input className="input" style={{ width: '60px', padding: '4px 8px', minHeight: '32px' }} value={edit?.marks ?? (s.teacher_marks ?? '')} onChange={e => setEditMarks(p => ({ ...p, [s.id]: { marks: e.target.value, comments: p[s.id]?.comments || s.teacher_comments || '' } }))} placeholder="—" /></td>
                    <td><input className="input" style={{ width: '150px', padding: '4px 8px', minHeight: '32px' }} value={edit?.comments ?? (s.teacher_comments ?? '')} onChange={e => setEditMarks(p => ({ ...p, [s.id]: { marks: p[s.id]?.marks ?? String(s.teacher_marks ?? ''), comments: e.target.value } }))} placeholder="Add comment" /></td>
                    <td><button className="btn btn-primary btn-sm" onClick={() => saveMarks(s.id)} disabled={!editMarks[s.id]}>Save</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header"><h1 className="page-title"><FileCheck size={24} style={{ marginRight: '8px' }} />Assignment Bot</h1></div>
      <div className="table-container">
        <table>
          <thead><tr><th>Assignment</th><th>Subject</th><th>Class</th><th>Due Date</th><th>Submissions</th><th>Strong</th><th>Weak</th><th></th></tr></thead>
          <tbody>
            {assignments.map(a => (
              <tr key={a.id}>
                <td style={{ fontWeight: 600 }}>{a.title}</td>
                <td>{a.subject}</td>
                <td>{a.class_name}-{a.section}</td>
                <td>{new Date(a.due_date).toLocaleDateString()}</td>
                <td>{a.submission_count}/{a.total_students}</td>
                <td><span className="badge badge-completed">{a.strong_count}</span></td>
                <td><span className="badge badge-overdue">{a.weak_count}</span></td>
                <td><button className="btn btn-ghost btn-sm" onClick={() => loadSubmissions(a)}>View</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
