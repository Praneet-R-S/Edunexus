'use client';

import { useState, useEffect } from 'react';
import { Microscope, Upload, ChevronRight, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';

type Exam = { exam_name: string; exam_type: string; subject: string; max_marks: number; date: string; total_students: number; failed_count: number };
type FailedStudent = { student_id: string; student_name: string; roll_number: string; marks_obtained: number; max_marks: number; analysis: { weakAreas: string[]; comments: string; suggestions: string } };
type AnalysisData = { exam: Record<string, unknown>; summary: { totalStudents: number; passed: number; failed: number; passPercentage: number; averageMarks: number; weakTopics: string[]; recommendation: string }; failedStudents: FailedStudent[]; analyzedAt: string };

export default function TeacherExamBotPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0); // 0=list, 1=basics, 2=upload, 3=failed students, 4=results
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploaded, setUploaded] = useState({ paper: false, syllabus: false });

  const getTid = () => { const e = localStorage.getItem('edunexus-extra'); return e ? JSON.parse(e).id || 'tch_01' : 'tch_01'; };

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/exam-bot?teacher_id=${getTid()}`);
        const data = await res.json();
        if (data.success) setExams(data.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const startAnalysis = async (exam: Exam) => {
    setSelectedExam(exam);
    setStep(1);
    setAnalysis(null);
    setUploaded({ paper: false, syllabus: false });
  };

  const runAnalysis = async () => {
    if (!selectedExam) return;
    setAnalyzing(true);
    try {
      await fetch('/api/exam-bot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ exam_id: selectedExam.exam_name, action: 'analyze' }) });
      const res = await fetch(`/api/exam-bot?exam_id=${encodeURIComponent(selectedExam.exam_name)}&analysis=true`);
      const data = await res.json();
      if (data.success) { setAnalysis(data.data); setStep(4); }
    } catch (e) { console.error(e); }
    finally { setAnalyzing(false); }
  };

  const steps = ['Exam Basics', 'Upload Papers', 'Failed Students', 'Analysis'];

  if (loading) return <div className="page-container"><div className="skeleton" style={{ height: '300px' }} /></div>;

  // Wizard views
  if (step > 0 && selectedExam) {
    return (
      <div className="page-container">
        <div className="page-header">
          <button className="btn btn-ghost" onClick={() => setStep(0)}>← Back to Exams</button>
        </div>

        {/* Stepper */}
        <div className="wizard-stepper">
          {steps.map((s, i) => (
            <div key={s} style={{ display: 'contents' }}>
              <div className={`wizard-step ${step === i + 1 ? 'active' : step > i + 1 ? 'completed' : ''}`} onClick={() => step > i + 1 && setStep(i + 1)}>
                <span className="wizard-step-num">{step > i + 1 ? <CheckCircle size={14} /> : i + 1}</span>
                {s}
              </div>
              {i < steps.length - 1 && <div className={`wizard-connector ${step > i + 1 ? 'completed' : ''}`} />}
            </div>
          ))}
        </div>

        {/* Step 1: Basics */}
        {step === 1 && (
          <div className="card" style={{ padding: 'var(--space-xl)' }}>
            <h2 style={{ fontWeight: 700, marginBottom: 'var(--space-lg)' }}>{selectedExam.exam_name}</h2>
            <div className="grid grid-3 mb-lg" style={{ gap: 'var(--space-md)' }}>
              <div className="input-group"><label>Subject</label><input className="input" value={selectedExam.subject} readOnly /></div>
              <div className="input-group"><label>Exam Type</label><input className="input" value={selectedExam.exam_type} readOnly /></div>
              <div className="input-group"><label>Max Marks</label><input className="input" value={selectedExam.max_marks} readOnly /></div>
              <div className="input-group"><label>Date</label><input className="input" value={new Date(selectedExam.date).toLocaleDateString()} readOnly /></div>
              <div className="input-group"><label>Total Students</label><input className="input" value={selectedExam.total_students} readOnly /></div>
              <div className="input-group"><label>Failed Count</label><input className="input" value={selectedExam.failed_count} readOnly style={{ color: 'var(--danger)' }} /></div>
            </div>
            <button className="btn btn-primary" onClick={() => setStep(2)}>Next: Upload Papers <ChevronRight size={16} /></button>
          </div>
        )}

        {/* Step 2: Upload */}
        {step === 2 && (
          <div className="card" style={{ padding: 'var(--space-xl)' }}>
            <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-lg)' }}>Upload Documents</h3>
            <div className="grid grid-2" style={{ gap: 'var(--space-lg)' }}>
              <div>
                <p className="text-sm font-semibold mb-sm">Question Paper</p>
                <div className={`file-upload-zone ${uploaded.paper ? 'active' : ''}`} onClick={() => setUploaded(u => ({ ...u, paper: true }))}>
                  {uploaded.paper ? <><CheckCircle size={24} style={{ color: 'var(--success)' }} /><p style={{ color: 'var(--success)', fontWeight: 600, marginTop: '8px' }}>question_paper.pdf uploaded</p></> : <><Upload size={24} style={{ color: 'var(--text-tertiary)' }} /><p className="text-sm text-muted mt-sm">Click to upload question paper</p></>}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold mb-sm">Syllabus / Portions</p>
                <div className={`file-upload-zone ${uploaded.syllabus ? 'active' : ''}`} onClick={() => setUploaded(u => ({ ...u, syllabus: true }))}>
                  {uploaded.syllabus ? <><CheckCircle size={24} style={{ color: 'var(--success)' }} /><p style={{ color: 'var(--success)', fontWeight: 600, marginTop: '8px' }}>syllabus.pdf uploaded</p></> : <><Upload size={24} style={{ color: 'var(--text-tertiary)' }} /><p className="text-sm text-muted mt-sm">Click to upload syllabus</p></>}
                </div>
              </div>
            </div>
            <div className="flex gap-md mt-lg">
              <button className="btn btn-secondary" onClick={() => setStep(1)}>Back</button>
              <button className="btn btn-primary" onClick={() => setStep(3)}>Next: Review Students <ChevronRight size={16} /></button>
            </div>
          </div>
        )}

        {/* Step 3: Failed students */}
        {step === 3 && (
          <div className="card" style={{ padding: 'var(--space-xl)' }}>
            <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-lg)' }}>Failed Students Preview</h3>
            <p className="text-sm text-muted mb-md">{selectedExam.failed_count} students scored below 40% pass mark</p>
            <div className="flex gap-md mt-lg">
              <button className="btn btn-secondary" onClick={() => setStep(2)}>Back</button>
              <button className="btn btn-success" onClick={runAnalysis} disabled={analyzing}>
                {analyzing ? <><Loader2 size={16} className="animate-pulse" /> Analyzing with AI...</> : <><Microscope size={16} /> Start AI Analysis</>}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Results */}
        {step === 4 && analysis && (
          <div className="flex-col gap-lg">
            {/* Summary cards */}
            <div className="grid grid-4">
              <div className="stats-card teal"><div className="card-value">{analysis.summary.passPercentage}%</div><div className="card-subtitle">Pass Rate</div></div>
              <div className="stats-card indigo"><div className="card-value">{analysis.summary.passed}</div><div className="card-subtitle">Passed</div></div>
              <div className="stats-card danger"><div className="card-value">{analysis.summary.failed}</div><div className="card-subtitle">Failed</div></div>
              <div className="stats-card gold"><div className="card-value">{analysis.summary.averageMarks}</div><div className="card-subtitle">Avg Marks</div></div>
            </div>

            {/* Recommendations */}
            <div className="card" style={{ padding: 'var(--space-xl)' }}>
              <h3 style={{ fontWeight: 700, marginBottom: '12px' }}>🤖 AI Recommendations</h3>
              <p className="text-sm mb-md" style={{ color: 'var(--text-secondary)' }}>{analysis.summary.recommendation}</p>
              <h4 style={{ fontWeight: 600, marginBottom: '8px' }}>Top Weak Topics:</h4>
              <div className="flex gap-sm flex-wrap">
                {analysis.summary.weakTopics.map(t => <span key={t} className="badge badge-overdue">{t}</span>)}
              </div>
              <p className="text-xs text-muted mt-md">Analysis completed: {new Date(analysis.analyzedAt).toLocaleString()}</p>
            </div>

            {/* Per-student analysis */}
            <h3 className="card-title">Per-Student Analysis</h3>
            <div className="flex-col gap-md">
              {analysis.failedStudents.map(s => (
                <div key={s.student_id} className="card" style={{ padding: 'var(--space-lg)', borderLeft: '4px solid var(--danger)' }}>
                  <div className="flex-between mb-sm">
                    <div><strong>{s.student_name}</strong> <span className="text-sm text-muted">({s.roll_number})</span></div>
                    <span className="badge badge-overdue">{s.marks_obtained}/{s.max_marks}</span>
                  </div>
                  <div className="mb-sm"><strong className="text-sm">Weak Areas:</strong>
                    <div className="flex gap-sm mt-sm flex-wrap">{s.analysis.weakAreas.map(w => <span key={w} className="badge badge-pending">{w}</span>)}</div>
                  </div>
                  <p className="text-sm text-muted mb-sm"><AlertTriangle size={12} /> {s.analysis.comments}</p>
                  <p className="text-sm" style={{ color: 'var(--accent-teal)' }}>💡 {s.analysis.suggestions}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted text-center" style={{ fontStyle: 'italic' }}>AI output is advisory. Teachers decide the final remedial plan.</p>
          </div>
        )}
      </div>
    );
  }

  // Exam list
  return (
    <div className="page-container">
      <div className="page-header"><h1 className="page-title"><Microscope size={24} style={{ marginRight: '8px' }} />Exam Bot</h1></div>
      <div className="table-container">
        <table>
          <thead><tr><th>Exam</th><th>Subject</th><th>Type</th><th>Date</th><th>Students</th><th>Failed</th><th></th></tr></thead>
          <tbody>
            {exams.map((e, i) => (
              <tr key={i}>
                <td style={{ fontWeight: 600 }}>{e.exam_name}</td>
                <td>{e.subject}</td>
                <td><span className="badge badge-circular">{e.exam_type}</span></td>
                <td>{new Date(e.date).toLocaleDateString()}</td>
                <td>{e.total_students}</td>
                <td><span className={`badge ${e.failed_count > 0 ? 'badge-overdue' : 'badge-completed'}`}>{e.failed_count}</span></td>
                <td><button className="btn btn-primary btn-sm" onClick={() => startAnalysis(e)}>Analyze</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
