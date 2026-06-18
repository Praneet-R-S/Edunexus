import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: NextRequest) {
  try {
    const db = getDB();
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('student_id');
    const teacherId = searchParams.get('teacher_id');
    const homeworkId = searchParams.get('homework_id');

    if (studentId) {
      const cls = searchParams.get('class') || '8';
      const sec = searchParams.get('section') || 'B';
      const rows = db.prepare(`
        SELECT h.*, sub.id as submission_id, sub.file_name, sub.ai_verdict, sub.ai_feedback, sub.ai_score,
          sub.teacher_marks, sub.teacher_comments, sub.submitted_at as submission_date, sub.feedback_at
        FROM homework h LEFT JOIN assignment_submissions sub ON sub.homework_id = h.id AND sub.student_id = ?
        WHERE h.class_name = ? AND h.section = ? ORDER BY h.due_date DESC
      `).all(studentId, cls, sec);
      return NextResponse.json({ success: true, data: rows });
    }

    if (teacherId && homeworkId) {
      const subs = db.prepare(`
        SELECT sub.*, s.name as student_name, s.roll_number FROM assignment_submissions sub
        JOIN students s ON sub.student_id = s.id WHERE sub.homework_id = ? ORDER BY sub.submitted_at DESC
      `).all(homeworkId);
      const hw = db.prepare('SELECT class_name, section FROM homework WHERE id = ?').get(homeworkId) as { class_name: string; section: string } | undefined;
      const total = hw ? (db.prepare('SELECT COUNT(*) as c FROM students WHERE class_name=? AND section=?').get(hw.class_name, hw.section) as { c: number }).c : 0;
      return NextResponse.json({ success: true, data: { submissions: subs, totalStudents: total } });
    }

    if (teacherId) {
      const rows = db.prepare(`
        SELECT h.*, (SELECT COUNT(*) FROM assignment_submissions WHERE homework_id=h.id) as submission_count,
          (SELECT COUNT(*) FROM assignment_submissions WHERE homework_id=h.id AND ai_verdict='correct') as strong_count,
          (SELECT COUNT(*) FROM assignment_submissions WHERE homework_id=h.id AND ai_verdict='needs_improvement') as weak_count,
          (SELECT COUNT(*) FROM students WHERE class_name=h.class_name AND section=h.section) as total_students
        FROM homework h WHERE h.teacher_id = ? ORDER BY h.due_date DESC
      `).all(teacherId);
      return NextResponse.json({ success: true, data: rows });
    }

    return NextResponse.json({ success: false, error: 'Missing params' }, { status: 400 });
  } catch (error) {
    console.error('Assignment Bot API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = getDB();
    const { homework_id, student_id, file_name } = await request.json();
    if (!homework_id || !student_id) return NextResponse.json({ success: false, error: 'homework_id and student_id required' }, { status: 400 });

    await new Promise(r => setTimeout(r, 1500 + Math.random() * 1000));

    const verdicts = ['correct', 'partially_correct', 'needs_improvement'] as const;
    const verdict = verdicts[Math.floor(Math.random() * 3)];
    const feedbackMap: Record<string, string[]> = {
      correct: ['Work is complete and demonstrates understanding.', 'Good presentation and organization.', 'Consider reviewing edge cases for deeper mastery.'],
      partially_correct: ['Partial understanding demonstrated.', 'Some sections need revision — check steps carefully.', 'Review the key concepts and try the last section again.'],
      needs_improvement: ['Significant improvements needed.', 'Please review the assignment guidelines.', 'Core concepts need more practice — revisit textbook chapter.', 'Seek help from your teacher for difficult sections.'],
    };
    const score = verdict === 'correct' ? 75 + Math.floor(Math.random() * 25) : verdict === 'partially_correct' ? 45 + Math.floor(Math.random() * 30) : 20 + Math.floor(Math.random() * 25);
    const subId = uuidv4();

    db.prepare(`INSERT OR REPLACE INTO assignment_submissions (id, homework_id, student_id, file_name, ai_verdict, ai_feedback, ai_score, submitted_at, feedback_at) VALUES (?,?,?,?,?,?,?,datetime('now'),datetime('now'))`).run(
      subId, homework_id, student_id, file_name || 'assignment.pdf', verdict, JSON.stringify(feedbackMap[verdict]), score
    );

    return NextResponse.json({ success: true, data: { id: subId, ai_verdict: verdict, ai_feedback: feedbackMap[verdict], ai_score: score } });
  } catch (error) {
    console.error('Assignment Bot submit error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const db = getDB();
    const { submission_id, teacher_marks, teacher_comments } = await request.json();
    if (!submission_id) return NextResponse.json({ success: false, error: 'submission_id required' }, { status: 400 });
    db.prepare('UPDATE assignment_submissions SET teacher_marks=?, teacher_comments=? WHERE id=?').run(teacher_marks, teacher_comments, submission_id);
    return NextResponse.json({ success: true, message: 'Marks updated' });
  } catch (error) {
    console.error('Assignment Bot update error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
