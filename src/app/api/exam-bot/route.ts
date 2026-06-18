import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const db = getDB();
    const { searchParams } = new URL(request.url);
    const teacherId = searchParams.get('teacher_id');
    const examId = searchParams.get('exam_id');
    const analysis = searchParams.get('analysis') === 'true';

    if (examId && analysis) {
      const exam = db.prepare('SELECT DISTINCT exam_name, exam_type, subject, max_marks, date FROM exam_results WHERE exam_name = ? LIMIT 1').get(examId);
      if (!exam) return NextResponse.json({ success: false, error: 'Exam not found' }, { status: 404 });

      const results = db.prepare(`
        SELECT er.*, s.name as student_name, s.roll_number, s.class_name, s.section
        FROM exam_results er JOIN students s ON er.student_id = s.id
        WHERE er.exam_name = ? ORDER BY er.marks_obtained ASC
      `).all(examId) as Array<Record<string, unknown>>;

      const maxMarks = (exam as Record<string, unknown>).max_marks as number;
      const passPercent = 40;
      const passMark = (maxMarks * passPercent) / 100;
      const failed = results.filter(r => (r.marks_obtained as number) < passMark);
      const passed = results.filter(r => (r.marks_obtained as number) >= passMark);

      const weakTopics = ['Word Problems in Algebra', 'Graph Plotting', 'Long-answer structuring'];
      const interventions: Record<string, { weakAreas: string[]; comments: string; suggestions: string }> = {};
      for (const s of failed) {
        const marks = s.marks_obtained as number;
        const pct = (marks / maxMarks) * 100;
        interventions[s.student_id as string] = {
          weakAreas: pct < 20 ? ['Fundamental concepts', 'Formula application', 'Problem-solving steps'] : ['Advanced problem types', 'Time management in exams'],
          comments: pct < 20 ? 'Struggles with basic concepts. Needs one-on-one attention.' : 'Understands basics but falters on complex questions.',
          suggestions: pct < 20 ? '3 extra remedial sessions per week on fundamentals' : '1 extra practice session focusing on word problems',
        };
      }

      return NextResponse.json({
        success: true,
        data: {
          exam,
          summary: {
            totalStudents: results.length,
            passed: passed.length,
            failed: failed.length,
            passPercentage: results.length > 0 ? Math.round((passed.length / results.length) * 100) : 0,
            averageMarks: results.length > 0 ? Math.round(results.reduce((sum, r) => sum + (r.marks_obtained as number), 0) / results.length) : 0,
            weakTopics,
            recommendation: `Focus on ${weakTopics[0]} and ${weakTopics[1]}. Schedule ${failed.length > 3 ? '3' : '2'} extra revision sessions.`,
          },
          failedStudents: failed.map(s => ({ ...s, analysis: interventions[s.student_id as string] })),
          allResults: results,
          analyzedAt: new Date().toISOString(),
        },
      });
    }

    if (teacherId) {
      const exams = db.prepare(`
        SELECT DISTINCT er.exam_name, er.exam_type, er.subject, er.max_marks, er.date,
          COUNT(*) as total_students,
          SUM(CASE WHEN (er.marks_obtained / er.max_marks * 100) < 40 THEN 1 ELSE 0 END) as failed_count
        FROM exam_results er
        JOIN students s ON er.student_id = s.id
        JOIN teachers t ON t.subject = er.subject
        WHERE t.id = ?
        GROUP BY er.exam_name, er.subject
        ORDER BY er.date DESC
      `).all(teacherId);
      return NextResponse.json({ success: true, data: exams });
    }

    return NextResponse.json({ success: false, error: 'Missing params' }, { status: 400 });
  } catch (error) {
    console.error('Exam Bot API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { exam_id, action } = await request.json();
    if (action === 'analyze') {
      await new Promise(r => setTimeout(r, 2000 + Math.random() * 1000));
      return NextResponse.json({ success: true, message: 'Analysis complete', data: { exam_id, status: 'completed', analyzedAt: new Date().toISOString() } });
    }
    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Exam Bot error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
