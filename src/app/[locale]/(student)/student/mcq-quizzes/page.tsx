'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { BrainCircuit, Clock, CheckCircle, XCircle, ChevronRight, ArrowLeft, Trophy } from 'lucide-react';

type Quiz = { id: string; title: string; subject: string; chapter: string; question_count: number; timer_minutes: number | null; difficulty: string; attempt?: { id: string; score: number; total: number; submitted_at: string } | null };
type Question = { id: string; question: string; option_a: string; option_b: string; option_c: string; option_d: string; correct_option?: string; explanation?: string; topic_tag: string };

export default function StudentMCQPage() {
  const t = useTranslations();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQ, setCurrentQ] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ score: number; total: number; percentage: number; questions: Question[]; answers: Record<string, string> } | null>(null);
  const [timer, setTimer] = useState(0);
  const [phase, setPhase] = useState<'list' | 'quiz' | 'result'>('list');

  useEffect(() => {
    const load = async () => {
      try {
        const extra = localStorage.getItem('edunexus-extra');
        let cls = '8', sec = 'B', sid = 'std_01';
        if (extra) { const p = JSON.parse(extra); const s = Array.isArray(p) ? p[0] : p; cls = s.class_name || '8'; sec = s.section || 'B'; sid = s.id || 'std_01'; }
        const res = await fetch(`/api/mcq?class=${cls}&section=${sec}&student_id=${sid}`);
        const data = await res.json();
        if (data.success) setQuizzes(data.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  // Timer
  useEffect(() => {
    if (phase !== 'quiz' || !activeQuiz?.timer_minutes) return;
    const interval = setInterval(() => setTimer(t => { if (t <= 0) return 0; return t - 1; }), 1000);
    return () => clearInterval(interval);
  }, [phase, activeQuiz]);

  const startQuiz = async (quiz: Quiz) => {
    try {
      const res = await fetch(`/api/mcq?quiz_id=${quiz.id}`);
      const data = await res.json();
      if (data.success) {
        setQuestions(data.data.questions);
        setActiveQuiz(quiz);
        setAnswers({});
        setCurrentQ(0);
        setResult(null);
        setTimer(quiz.timer_minutes ? quiz.timer_minutes * 60 : 0);
        setPhase('quiz');
      }
    } catch (e) { console.error(e); }
  };

  const submitQuiz = async () => {
    if (!activeQuiz) return;
    setSubmitting(true);
    try {
      const extra = localStorage.getItem('edunexus-extra');
      let sid = 'std_01';
      if (extra) { const p = JSON.parse(extra); sid = (Array.isArray(p) ? p[0] : p).id || 'std_01'; }
      const res = await fetch('/api/mcq', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'submit', quiz_id: activeQuiz.id, student_id: sid, answers, started_at: new Date().toISOString() }),
      });
      const data = await res.json();
      if (data.success) { setResult(data.data); setPhase('result'); }
    } catch (e) { console.error(e); }
    finally { setSubmitting(false); }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const options = ['A', 'B', 'C', 'D'] as const;

  if (loading) return <div className="page-container"><div className="skeleton" style={{ height: '300px' }} /></div>;

  // Result view
  if (phase === 'result' && result) {
    return (
      <div className="page-container">
        <div className="page-header">
          <button className="btn btn-ghost" onClick={() => { setPhase('list'); setResult(null); }}><ArrowLeft size={18} /> Back to Quizzes</button>
        </div>
        <div className="card text-center" style={{ padding: 'var(--space-2xl)' }}>
          <Trophy size={48} style={{ color: result.percentage >= 80 ? 'var(--accent-gold)' : result.percentage >= 50 ? 'var(--primary-400)' : 'var(--danger)', marginBottom: '16px' }} />
          <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>{result.score}/{result.total}</h2>
          <p className="text-muted mb-lg">{result.percentage}% — {result.percentage >= 80 ? 'Excellent!' : result.percentage >= 50 ? 'Good effort!' : 'Keep practicing!'}</p>
          <div className="grid grid-3 mb-lg" style={{ maxWidth: '400px', margin: '0 auto var(--space-lg)' }}>
            <div className="stats-card teal"><div className="card-value" style={{ fontSize: '1.25rem' }}>{result.score}</div><div className="card-subtitle">Correct</div></div>
            <div className="stats-card danger"><div className="card-value" style={{ fontSize: '1.25rem' }}>{result.total - result.score}</div><div className="card-subtitle">Wrong</div></div>
            <div className="stats-card gold"><div className="card-value" style={{ fontSize: '1.25rem' }}>{result.percentage}%</div><div className="card-subtitle">Score</div></div>
          </div>
        </div>
        <h3 className="card-title mt-lg mb-md">Review Answers</h3>
        <div className="flex-col gap-md">
          {result.questions.map((q, i) => {
            const studentAns = result.answers[q.id];
            const isCorrect = studentAns === q.correct_option;
            return (
              <div key={q.id} className="card">
                <div className="flex gap-sm mb-md" style={{ alignItems: 'flex-start' }}>
                  <span className={`badge ${isCorrect ? 'badge-completed' : 'badge-overdue'}`} style={{ flexShrink: 0 }}>{isCorrect ? <CheckCircle size={12} /> : <XCircle size={12} />} Q{i + 1}</span>
                  <p style={{ fontWeight: 600, fontSize: '0.9375rem', margin: 0 }}>{q.question}</p>
                </div>
                <div className="flex-col gap-sm">
                  {options.map(opt => {
                    const key = `option_${opt.toLowerCase()}` as keyof Question;
                    const isStudentChoice = studentAns === opt;
                    const isCorrectOpt = q.correct_option === opt;
                    let cls = 'mcq-option';
                    if (isCorrectOpt) cls += ' correct';
                    else if (isStudentChoice && !isCorrectOpt) cls += ' wrong';
                    return (
                      <div key={opt} className={cls}>
                        <span className="mcq-option-letter">{opt}</span>
                        <span>{q[key] as string}</span>
                        {isStudentChoice && !isCorrectOpt && <span className="text-xs" style={{ marginLeft: 'auto', color: 'var(--danger)' }}>Your answer</span>}
                        {isCorrectOpt && <span className="text-xs" style={{ marginLeft: 'auto', color: 'var(--success)' }}>Correct</span>}
                      </div>
                    );
                  })}
                </div>
                {!isCorrect && q.explanation && <div className="mcq-explanation"><strong>Explanation:</strong> {q.explanation}</div>}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Quiz taking view
  if (phase === 'quiz' && questions.length > 0) {
    const q = questions[currentQ];
    return (
      <div className="page-container">
        <div className="flex-between mb-lg">
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700 }}>{activeQuiz?.title}</h2>
          <div className="flex gap-md" style={{ alignItems: 'center' }}>
            {timer > 0 && <span className="badge badge-circular" style={{ fontSize: '0.875rem' }}><Clock size={14} /> {formatTime(timer)}</span>}
            <span className="text-sm text-muted">Q {currentQ + 1} / {questions.length}</span>
          </div>
        </div>
        {/* Progress bar */}
        <div style={{ height: '4px', background: 'var(--border-color)', borderRadius: '2px', marginBottom: 'var(--space-lg)' }}>
          <div style={{ height: '100%', width: `${((currentQ + 1) / questions.length) * 100}%`, background: 'linear-gradient(90deg, var(--primary-400), var(--accent-teal))', borderRadius: '2px', transition: 'width 0.3s ease' }} />
        </div>
        <div className="card" style={{ padding: 'var(--space-xl)' }}>
          <p style={{ fontWeight: 600, fontSize: '1.0625rem', marginBottom: 'var(--space-lg)' }}>{q.question}</p>
          <div className="flex-col gap-sm">
            {options.map(opt => {
              const key = `option_${opt.toLowerCase()}` as keyof Question;
              return (
                <div key={opt} className={`mcq-option ${answers[q.id] === opt ? 'selected' : ''}`} onClick={() => setAnswers(prev => ({ ...prev, [q.id]: opt }))}>
                  <span className="mcq-option-letter">{opt}</span>
                  <span>{q[key] as string}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="flex-between mt-lg">
          <button className="btn btn-secondary" disabled={currentQ === 0} onClick={() => setCurrentQ(c => c - 1)}>Previous</button>
          {currentQ < questions.length - 1 ? (
            <button className="btn btn-primary" onClick={() => setCurrentQ(c => c + 1)}>Next <ChevronRight size={16} /></button>
          ) : (
            <button className="btn btn-success" onClick={submitQuiz} disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Quiz'}</button>
          )}
        </div>
      </div>
    );
  }

  // Quiz list
  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><BrainCircuit size={24} style={{ marginRight: '8px' }} />MCQ Quizzes</h1>
      </div>
      <div className="flex-col gap-md">
        {quizzes.length === 0 ? (
          <div className="card text-center p-lg"><p className="text-muted">{t('common.noData')}</p></div>
        ) : quizzes.map(q => (
          <div key={q.id} className="card" style={{ padding: 'var(--space-lg)' }}>
            <div className="flex-between">
              <div>
                <h3 style={{ fontWeight: 700, marginBottom: '4px' }}>{q.title}</h3>
                <p className="text-sm text-muted">{q.subject} • {q.chapter} • {q.question_count} questions • {q.difficulty}</p>
              </div>
              <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                {q.attempt ? (
                  <>
                    <span className="badge badge-completed"><CheckCircle size={12} /> {q.attempt.score}/{q.attempt.total}</span>
                    <button className="btn btn-ghost btn-sm" onClick={() => startQuiz(q)}>Retake</button>
                  </>
                ) : (
                  <button className="btn btn-primary btn-sm" onClick={() => startQuiz(q)}>Start Quiz</button>
                )}
              </div>
            </div>
            {q.timer_minutes && <span className="text-xs text-muted"><Clock size={12} /> {q.timer_minutes} min timer</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
