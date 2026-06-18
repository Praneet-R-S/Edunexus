import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: NextRequest) {
  try {
    const db = getDB();
    const { searchParams } = new URL(request.url);
    const classFilter = searchParams.get('class');
    const sectionFilter = searchParams.get('section');
    const teacherId = searchParams.get('teacher_id');
    const studentId = searchParams.get('student_id');

    let query = `SELECT h.*, t.name as teacher_name FROM homework h LEFT JOIN teachers t ON h.teacher_id = t.id WHERE 1=1`;
    const params: string[] = [];

    if (classFilter) {
      query += ' AND h.class_name = ?';
      params.push(classFilter);
    }
    if (sectionFilter) {
      query += ' AND h.section = ?';
      params.push(sectionFilter);
    }
    if (teacherId) {
      query += ' AND h.teacher_id = ?';
      params.push(teacherId);
    }

    query += ' ORDER BY h.due_date ASC';
    const homework = db.prepare(query).all(...params);

    // If student_id provided, also get their submission status
    if (studentId) {
      const homeworkWithStatus = (homework as Array<Record<string, unknown>>).map((hw) => {
        const submission = db.prepare(
          'SELECT * FROM homework_submissions WHERE homework_id = ? AND student_id = ?'
        ).get(hw.id as string, studentId) as Record<string, string> | undefined;
        
        const totalSubmissions = db.prepare(
          'SELECT COUNT(*) as count FROM homework_submissions WHERE homework_id = ? AND status = ?'
        ).get(hw.id as string, 'completed') as { count: number };

        const totalStudents = db.prepare(
          'SELECT COUNT(*) as count FROM students WHERE class_name = ? AND section = ?'
        ).get(hw.class_name as string, hw.section as string) as { count: number };

        return {
          ...hw,
          submission_status: submission?.status || 'not-started',
          completion_count: totalSubmissions.count,
          total_students: totalStudents.count,
        };
      });
      return NextResponse.json({ success: true, data: homeworkWithStatus });
    }

    // Add completion stats for teacher view
    const homeworkWithStats = (homework as Array<Record<string, unknown>>).map((hw) => {
      const completed = db.prepare(
        'SELECT COUNT(*) as count FROM homework_submissions WHERE homework_id = ? AND status = ?'
      ).get(hw.id as string, 'completed') as { count: number };

      const total = db.prepare(
        'SELECT COUNT(*) as count FROM students WHERE class_name = ? AND section = ?'
      ).get(hw.class_name as string, hw.section as string) as { count: number };

      return {
        ...hw,
        completion_count: completed.count,
        total_students: total.count,
      };
    });

    return NextResponse.json({ success: true, data: homeworkWithStats });
  } catch (error) {
    console.error('Homework API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = getDB();
    const body = await request.json();
    const id = `hw_${Date.now()}`;

    db.prepare(`INSERT INTO homework (id, title, description, subject, class_name, section, teacher_id, due_date, is_mandatory) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(id, body.title, body.description, body.subject, body.class_name, body.section, body.teacher_id, body.due_date, body.is_mandatory ? 1 : 0);

    // Create submission entries for all students in the class
    const students = db.prepare('SELECT id FROM students WHERE class_name = ? AND section = ?')
      .all(body.class_name, body.section) as Array<{ id: string }>;

    const insertSub = db.prepare('INSERT INTO homework_submissions (id, homework_id, student_id, status) VALUES (?, ?, ?, ?)');
    for (const s of students) {
      insertSub.run(uuidv4(), id, s.id, 'not-started');
    }

    return NextResponse.json({ success: true, data: { id } }, { status: 201 });
  } catch (error) {
    console.error('Create homework error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const db = getDB();
    const { homework_id, student_id, status } = await request.json();

    db.prepare(`UPDATE homework_submissions SET status = ?, submitted_at = datetime('now') WHERE homework_id = ? AND student_id = ?`)
      .run(status, homework_id, student_id);

    return NextResponse.json({ success: true, message: 'Submission updated' });
  } catch (error) {
    console.error('Update submission error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
