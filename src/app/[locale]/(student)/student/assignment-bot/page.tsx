'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { FileCheck, Upload, CheckCircle, AlertTriangle, XCircle, Loader2 } from 'lucide-react';

type Assignment = { id: string; title: string; subject: string; due_date: string; description: string; submission_id?: string; ai_verdict?: string; ai_feedback?: string; ai_score?: number; teacher_marks?: number; teacher_comments?: string; submission_date?: string };

const verdictLabels: Record<string, { label: string; icon: React.ReactNode }> = {
  correct: { label: 'Looks Correct', icon: <CheckCircle size={16} /> },
  partially_correct: { label: 'Partially Correct', icon: <AlertTriangle size={16} /> },
  needs_improvement: { label: 'Needs Improvement', icon: <XCircle size={16} /> },
};

export default function StudentAssignmentBotPage() {
  const t = useTranslations();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Assignment | null>(null);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const extra = localStorage.getItem('edunexus-extra');
      let sid = 'std_01', cls = '8', sec = 'B';
      if (extra) { const p = JSON.parse(extra); const s = Array.isArray(p) ? p[0] : p; sid = s.id || 'std_01'; cls = s.class_name || '8'; sec = s.section || 'B'; }
      const res = await fetch(`/api/assignment-bot?student_id=${sid}&class=${cls}&section=${sec}`);
      const data = await res.json();
      if (data.success) setAssignments(data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const submitAssignment = async (hw: Assignment) => {
    setUploading(true);
    try {
      const extra = localStorage.getItem('edunexus-extra');
      let sid = 'std_01';
      if (extra) { const p = JSON.parse(extra); sid = (Array.isArray(p) ? p[0] : p).id || 'std_01'; }
      const res = await fetch('/api/assignment-bot', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ homework_id: hw.id, student_id: sid, file_name: fileName || 'assignment.pdf' }),
      });
      const data = await res.json();
      if (data.success) {
        setSelected({ ...hw, submission_id: data.data.id, ai_verdict: data.data.ai_verdict, ai_feedback: JSON.stringify(data.data.ai_feedback), ai_score: data.data.ai_score, submission_date: new Date().toISOString() });
        loadData();
      }
    } catch (e) { console.error(e); }
    finally { setUploading(false); }
  };

  const parseFeedback = (f?: string): string[] => { try { return f ? JSON.parse(f) : []; } catch { return []; } };

  if (loading) return <div className="page-container"><div className="skeleton" style={{ height: '300px' }} /></div>;

  // Detail view
  if (selected) {
    const feedback = parseFeedback(selected.ai_feedback);
    const verdict = selected.ai_verdict ? verdictLabels[selected.ai_verdict] : null;
    return (
      <div className="page-container">
        <div className="page-header">
          <button className="btn btn-ghost" onClick={() => setSelected(null)}>← Back</button>
        </div>
        <div className="card mb-lg" style={{ padding: 'var(--space-xl)' }}>
          <h2 style={{ fontWeight: 700, marginBottom: '4px' }}>{selected.title}</h2>
          <p className="text-sm text-muted mb-md">{selected.subject} • Due: {new Date(selected.due_date).toLocaleDateString()}</p>
          {selected.description && <p className="text-sm" style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>{selected.description}</p>}

          {/* Upload area */}
          {!selected.submission_id && (
            <>
              <div className="file-upload-zone mb-md" onClick={() => setFileName('my_assignment.pdf')}>
                <Upload size={32} style={{ color: 'var(--text-tertiary)', marginBottom: '8px' }} />
                <p style={{ fontWeight: 600, margin: 0 }}>{fileName || 'Click to select file'}</p>
                <p className="text-xs text-muted">PDF, DOC, or images • Max 10MB</p>
              </div>
              {fileName && <p className="text-sm mb-md" style={{ color: 'var(--success)' }}>📎 {fileName}</p>}
              <button className="btn btn-primary w-full" onClick={() => submitAssignment(selected)} disabled={uploading || !fileName}>
                {uploading ? <><Loader2 size={18} className="animate-pulse" /> Analyzing with AI...</> : <><FileCheck size={18} /> Submit & Get AI Feedback</>}
              </button>
            </>
          )}

          {/* AI Feedback */}
          {selected.submission_id && verdict && (
            <div className="ai-feedback-panel mt-lg animate-fadeUp">
              <h3 style={{ fontWeight: 700, marginBottom: '12px', fontSize: '1rem' }}>🤖 AI Feedback</h3>
              <div className={`ai-verdict ${selected.ai_verdict}`}>{verdict.icon} {verdict.label}</div>
              {selected.ai_score !== undefined && (
                <p className="text-sm mb-md" style={{ color: 'var(--text-secondary)' }}>AI Confidence Score: <strong>{selected.ai_score}/100</strong></p>
              )}
              <ul className="ai-feedback-list">
                {feedback.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
              <p className="text-xs text-muted mt-md" style={{ fontStyle: 'italic' }}>This is AI-generated guidance, not final grading. Your teacher will review and assign marks.</p>
            </div>
          )}

          {/* Teacher feedback if available */}
          {selected.teacher_marks !== undefined && selected.teacher_marks !== null && (
            <div className="card mt-lg" style={{ background: 'var(--bg-tertiary)', padding: 'var(--space-lg)' }}>
              <h4 style={{ fontWeight: 700, marginBottom: '8px' }}>👩‍🏫 Teacher Marks: {selected.teacher_marks}</h4>
              {selected.teacher_comments && <p className="text-sm">{selected.teacher_comments}</p>}
            </div>
          )}
        </div>
      </div>
    );
  }

  // List view
  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><FileCheck size={24} style={{ marginRight: '8px' }} />Assignment Bot</h1>
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr><th>Assignment</th><th>Subject</th><th>Due Date</th><th>Status</th><th>AI Score</th><th>Marks</th><th></th></tr>
          </thead>
          <tbody>
            {assignments.map(a => {
              const isSubmitted = !!a.submission_id;
              const isOverdue = !isSubmitted && new Date(a.due_date) < new Date();
              return (
                <tr key={a.id}>
                  <td style={{ fontWeight: 600 }}>{a.title}</td>
                  <td>{a.subject}</td>
                  <td>{new Date(a.due_date).toLocaleDateString()}</td>
                  <td>
                    {isSubmitted && a.ai_verdict ? (
                      <span className={`ai-verdict ${a.ai_verdict}`} style={{ fontSize: '0.7rem', padding: '2px 8px', marginBottom: 0 }}>{verdictLabels[a.ai_verdict]?.icon} {verdictLabels[a.ai_verdict]?.label}</span>
                    ) : isOverdue ? (
                      <span className="badge badge-overdue"><AlertTriangle size={12} /> Overdue</span>
                    ) : (
                      <span className="badge badge-pending">Not Submitted</span>
                    )}
                  </td>
                  <td>{a.ai_score !== undefined && a.ai_score !== null ? `${a.ai_score}/100` : '—'}</td>
                  <td>{a.teacher_marks !== undefined && a.teacher_marks !== null ? a.teacher_marks : '—'}</td>
                  <td><button className="btn btn-ghost btn-sm" onClick={() => setSelected(a)}>{isSubmitted ? 'View' : 'Submit'}</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
