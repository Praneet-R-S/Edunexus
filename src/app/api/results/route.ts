import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const db = getDB();
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('student_id');
    const classFilter = searchParams.get('class');
    const sectionFilter = searchParams.get('section');
    const examType = searchParams.get('exam_type');

    if (studentId) {
      let query = 'SELECT * FROM exam_results WHERE student_id = ?';
      const params: string[] = [studentId];
      if (examType) {
        query += ' AND exam_type = ?';
        params.push(examType);
      }
      query += ' ORDER BY date DESC, subject';
      const results = db.prepare(query).all(...params);
      return NextResponse.json({ success: true, data: results });
    }

    if (classFilter && sectionFilter) {
      const students = db.prepare('SELECT id, name, roll_number FROM students WHERE class_name = ? AND section = ?')
        .all(classFilter, sectionFilter) as Array<{ id: string; name: string; roll_number: string }>;

      const resultsWithStudents = students.map(s => {
        const results = db.prepare('SELECT * FROM exam_results WHERE student_id = ? ORDER BY date DESC, subject')
          .all(s.id);
        return { ...s, results };
      });

      return NextResponse.json({ success: true, data: resultsWithStudents });
    }

    return NextResponse.json({ success: false, error: 'student_id or class+section required' }, { status: 400 });
  } catch (error) {
    console.error('Results API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
