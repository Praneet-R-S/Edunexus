import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: NextRequest) {
  try {
    const db = getDB();
    const { searchParams } = new URL(request.url);
    const teacherId = searchParams.get('teacher_id');
    const studentId = searchParams.get('student_id');
    const className = searchParams.get('class');
    const section = searchParams.get('section');
    const quizId = searchParams.get('quiz_id');
    const includeAnswers = searchParams.get('include_answers') === 'true';

    // Get single quiz with questions
    if (quizId) {
      const quiz = db.prepare('SELECT * FROM mcq_quizzes WHERE id = ?').get(quizId);
      if (!quiz) return NextResponse.json({ success: false, error: 'Quiz not found' }, { status: 404 });

      let questions;
      if (includeAnswers) {
        questions = db.prepare('SELECT * FROM mcq_questions WHERE quiz_id = ? ORDER BY order_num').all(quizId);
      } else {
        questions = db.prepare('SELECT id, quiz_id, question, option_a, option_b, option_c, option_d, topic_tag, order_num FROM mcq_questions WHERE quiz_id = ? ORDER BY order_num').all(quizId);
      }

      // Get attempt count
      const attemptCount = db.prepare('SELECT COUNT(*) as count FROM mcq_attempts WHERE quiz_id = ?').get(quizId) as { count: number };

      return NextResponse.json({ success: true, data: { ...quiz as object, questions, attemptCount: attemptCount.count } });
    }

    // Teacher's quizzes
    if (teacherId) {
      const quizzes = db.prepare(`
        SELECT q.*, 
          (SELECT COUNT(*) FROM mcq_questions WHERE quiz_id = q.id) as question_count,
          (SELECT COUNT(DISTINCT student_id) FROM mcq_attempts WHERE quiz_id = q.id) as attempt_count
        FROM mcq_quizzes q WHERE q.teacher_id = ? ORDER BY q.created_at DESC
      `).all(teacherId);
      return NextResponse.json({ success: true, data: quizzes });
    }

    // Student's available quizzes
    if (className && section) {
      const quizzes = db.prepare(`
        SELECT q.*, 
          (SELECT COUNT(*) FROM mcq_questions WHERE quiz_id = q.id) as question_count
        FROM mcq_quizzes q WHERE q.class_name = ? AND q.section = ? AND q.status = 'published' ORDER BY q.created_at DESC
      `).all(className, section);

      // Attach attempt info for student
      if (studentId) {
        const result = (quizzes as Array<Record<string, unknown>>).map(q => {
          const attempt = db.prepare('SELECT id, score, total, submitted_at FROM mcq_attempts WHERE quiz_id = ? AND student_id = ? ORDER BY submitted_at DESC LIMIT 1').get(q.id, studentId);
          return { ...q, attempt: attempt || null };
        });
        return NextResponse.json({ success: true, data: result });
      }

      return NextResponse.json({ success: true, data: quizzes });
    }

    return NextResponse.json({ success: false, error: 'Missing query parameters' }, { status: 400 });
  } catch (error) {
    console.error('MCQ API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = getDB();
    const body = await request.json();
    const { action } = body;

    // Generate AI questions
    if (action === 'generate') {
      const { subject, chapter, difficulty, count } = body;
      // Simulate AI delay
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

      const templates: Record<string, Array<{ q: string; a: string; b: string; c: string; d: string; correct: string; explanation: string }>> = {
        Mathematics: [
          { q: 'Simplify: 4(2x + 3) - 2(x - 1)', a: '6x + 14', b: '6x + 10', c: '10x + 14', d: '8x + 10', correct: 'A', explanation: '4(2x+3) - 2(x-1) = 8x+12-2x+2 = 6x+14' },
          { q: 'Find the value of x if 7x - 14 = 0', a: '7', b: '14', c: '2', d: '-2', correct: 'C', explanation: '7x = 14, so x = 14/7 = 2' },
          { q: 'What is the slope of y = 3x + 5?', a: '5', b: '3', c: '-3', d: '1/3', correct: 'B', explanation: 'In y = mx + c, slope m = 3' },
        ],
        Science: [
          { q: 'Which organelle is the powerhouse of the cell?', a: 'Nucleus', b: 'Ribosome', c: 'Mitochondria', d: 'Golgi body', correct: 'C', explanation: 'Mitochondria generate ATP through cellular respiration, earning the title "powerhouse of the cell".' },
          { q: 'What is the SI unit of force?', a: 'Joule', b: 'Newton', c: 'Watt', d: 'Pascal', correct: 'B', explanation: 'The SI unit of force is Newton (N), named after Sir Isaac Newton.' },
          { q: 'pH of a neutral solution is:', a: '0', b: '7', c: '14', d: '1', correct: 'B', explanation: 'A neutral solution (like pure water) has pH = 7. Below 7 is acidic, above 7 is basic.' },
        ],
        English: [
          { q: 'Identify the adjective: "The tall boy ran quickly."', a: 'boy', b: 'ran', c: 'tall', d: 'quickly', correct: 'C', explanation: '"Tall" is an adjective modifying the noun "boy".' },
          { q: '"She has been reading since morning" is in which tense?', a: 'Present Perfect', b: 'Present Perfect Continuous', c: 'Past Perfect', d: 'Simple Present', correct: 'B', explanation: 'The structure "has/have been + V-ing" indicates Present Perfect Continuous tense.' },
        ],
      };

      const pool = templates[subject] || templates['Mathematics'];
      const numQ = Math.min(count || 5, pool.length);
      const generated = pool.slice(0, numQ).map((q, i) => ({
        id: `gen_${uuidv4().slice(0, 8)}`,
        question: q.q,
        option_a: q.a,
        option_b: q.b,
        option_c: q.c,
        option_d: q.d,
        correct_option: q.correct,
        explanation: q.explanation,
        topic_tag: chapter || subject,
        order_num: i + 1,
      }));

      return NextResponse.json({ success: true, data: generated });
    }

    // Submit quiz attempt
    if (action === 'submit') {
      const { quiz_id, student_id, answers } = body;
      const questions = db.prepare('SELECT id, correct_option FROM mcq_questions WHERE quiz_id = ? ORDER BY order_num').all(quiz_id) as Array<{ id: string; correct_option: string }>;

      let score = 0;
      const answerMap = answers as Record<string, string>;
      for (const q of questions) {
        if (answerMap[q.id] === q.correct_option) score++;
      }

      const attemptId = uuidv4();
      db.prepare('INSERT INTO mcq_attempts (id, quiz_id, student_id, answers, score, total, status, started_at, submitted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime(\'now\'))').run(
        attemptId, quiz_id, student_id, JSON.stringify(answers), score, questions.length, 'completed', body.started_at || new Date().toISOString()
      );

      // Get full questions with explanations for review
      const fullQuestions = db.prepare('SELECT * FROM mcq_questions WHERE quiz_id = ? ORDER BY order_num').all(quiz_id);

      return NextResponse.json({
        success: true,
        data: {
          attemptId,
          score,
          total: questions.length,
          percentage: Math.round((score / questions.length) * 100),
          questions: fullQuestions,
          answers: answerMap,
        },
      });
    }

    // Save/update quiz (teacher)
    if (action === 'save') {
      const { quiz_id, title, subject, class_name, section, chapter, difficulty, timer_minutes, teacher_id, questions, status } = body;
      const id = quiz_id || uuidv4();

      if (quiz_id) {
        db.prepare('UPDATE mcq_quizzes SET title=?, subject=?, chapter=?, difficulty=?, timer_minutes=?, status=? WHERE id=?').run(title, subject, chapter, difficulty, timer_minutes, status || 'draft', quiz_id);
        db.prepare('DELETE FROM mcq_questions WHERE quiz_id = ?').run(quiz_id);
      } else {
        db.prepare('INSERT INTO mcq_quizzes (id, title, subject, class_name, section, chapter, difficulty, teacher_id, status, timer_minutes) VALUES (?,?,?,?,?,?,?,?,?,?)').run(
          id, title, subject, class_name, section, chapter, difficulty, teacher_id, status || 'draft', timer_minutes
        );
      }

      // Insert questions
      if (questions && Array.isArray(questions)) {
        const stmt = db.prepare('INSERT INTO mcq_questions (id, quiz_id, question, option_a, option_b, option_c, option_d, correct_option, explanation, topic_tag, order_num) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
        for (const [i, q] of (questions as Array<Record<string, string>>).entries()) {
          stmt.run(q.id || uuidv4(), id, q.question, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_option, q.explanation || '', q.topic_tag || '', i + 1);
        }
      }

      return NextResponse.json({ success: true, data: { id, message: status === 'published' ? 'Quiz published' : 'Quiz saved as draft' } });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('MCQ API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const db = getDB();
    const { searchParams } = new URL(request.url);
    const quizId = searchParams.get('quiz_id');
    if (!quizId) return NextResponse.json({ success: false, error: 'quiz_id required' }, { status: 400 });
    db.prepare('DELETE FROM mcq_attempts WHERE quiz_id = ?').run(quizId);
    db.prepare('DELETE FROM mcq_questions WHERE quiz_id = ?').run(quizId);
    db.prepare('DELETE FROM mcq_quizzes WHERE id = ?').run(quizId);
    return NextResponse.json({ success: true, message: 'Quiz deleted' });
  } catch (error) {
    console.error('MCQ delete error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
