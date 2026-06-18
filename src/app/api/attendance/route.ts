import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: NextRequest) {
  try {
    const db = getDB();
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('student_id');
    const classFilter = searchParams.get('class');
    const sectionFilter = searchParams.get('section');
    const date = searchParams.get('date');
    const month = searchParams.get('month');

    if (studentId && month) {
      // Get monthly attendance for a student
      const records = db.prepare(
        `SELECT * FROM attendance WHERE student_id = ? AND date LIKE ? ORDER BY date DESC`
      ).all(studentId, `${month}%`) as Array<Record<string, unknown>>;

      // Calculate summary
      const total = records.length;
      const present = records.filter((r: Record<string, unknown>) => r.status === 'present').length;
      const absent = records.filter((r: Record<string, unknown>) => r.status === 'absent').length;
      const late = records.filter((r: Record<string, unknown>) => r.status === 'late').length;
      const holidays = records.filter((r: Record<string, unknown>) => r.status === 'holiday').length;

      return NextResponse.json({
        success: true,
        data: {
          records,
          summary: {
            total_days: total,
            present,
            absent,
            late,
            holidays,
            percentage: total > 0 ? Math.round(((present + late) / total) * 100) : 0,
            red_flag: total > 0 && Math.round(((present + late) / total) * 100) < 40,
            flag_level: total > 0
              ? Math.round(((present + late) / total) * 100) < 40 ? 'critical'
              : Math.round(((present + late) / total) * 100) < 60 ? 'warning'
              : 'ok'
              : 'ok',
          },
        },
      });
    }

    if (classFilter && sectionFilter && date) {
      // Get class attendance for a specific date
      const records = db.prepare(`
        SELECT a.*, s.name as student_name, s.roll_number, s.class_name, s.section 
        FROM attendance a 
        JOIN students s ON a.student_id = s.id 
        WHERE s.class_name = ? AND s.section = ? AND a.date = ?
        ORDER BY s.roll_number
      `).all(classFilter, sectionFilter, date);

      return NextResponse.json({ success: true, data: records });
    }

    // Get today's attendance summary for admin
    const today = new Date().toISOString().split('T')[0];
    const summary = db.prepare(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late
      FROM attendance WHERE date = ?
    `).get(today);

    // Per-class breakdown
    const classBreakdown = db.prepare(`
      SELECT 
        s.class_name, s.section,
        COUNT(*) as total,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late
      FROM attendance a
      JOIN students s ON a.student_id = s.id
      WHERE a.date = ?
      GROUP BY s.class_name, s.section
      ORDER BY s.class_name, s.section
    `).all(today);

    // Trend data (last 30 days)
    const trend = db.prepare(`
      SELECT 
        date,
        COUNT(*) as total,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present
      FROM attendance
      WHERE date >= date('now', '-30 days')
      GROUP BY date
      ORDER BY date
    `).all();

    return NextResponse.json({
      success: true,
      data: { summary, classBreakdown, trend },
    });
  } catch (error) {
    console.error('Attendance API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = getDB();
    const { records } = await request.json();

    const stmt = db.prepare(`
      INSERT OR REPLACE INTO attendance (id, student_id, date, status, marked_by, marked_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'))
    `);

    const insertMany = db.transaction((recs: Array<{ student_id: string; date: string; status: string; marked_by: string }>) => {
      for (const r of recs) {
        // Check if attendance exists for this student and date
        const existing = db.prepare('SELECT id FROM attendance WHERE student_id = ? AND date = ?').get(r.student_id, r.date) as { id: string } | undefined;
        const id = existing ? existing.id : uuidv4();
        stmt.run(id, r.student_id, r.date, r.status, r.marked_by);
      }
    });

    insertMany(records);

    return NextResponse.json({ success: true, message: 'Attendance saved successfully' });
  } catch (error) {
    console.error('Save attendance error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
