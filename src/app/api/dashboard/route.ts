import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET() {
  try {
    const db = getDB();
    const today = new Date().toISOString().split('T')[0];

    const totalStudents = (db.prepare('SELECT COUNT(*) as c FROM students WHERE status = ?').get('active') as { c: number }).c;
    const totalTeachers = (db.prepare('SELECT COUNT(*) as c FROM teachers').get() as { c: number }).c;

    const todayAttendance = db.prepare(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late
      FROM attendance WHERE date = ?
    `).get(today) as { total: number; present: number; absent: number; late: number };

    const feeSummary = db.prepare(`
      SELECT 
        SUM(CASE WHEN status = 'paid' THEN paid_amount ELSE 0 END) as collected,
        SUM(CASE WHEN status != 'paid' THEN amount - paid_amount ELSE 0 END) as pending
      FROM fee_records
    `).get() as { collected: number; pending: number };

    const activeBuses = (db.prepare("SELECT COUNT(*) as c FROM bus_routes WHERE status = 'in-transit'").get() as { c: number }).c;

    const totalAnnouncements = (db.prepare('SELECT COUNT(*) as c FROM announcements WHERE is_published = 1').get() as { c: number }).c;

    const homeworkStats = db.prepare(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
      FROM homework_submissions
    `).get() as { total: number; completed: number };

    // Attendance trend (last 30 days)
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

    // Class-wise attendance
    const classAttendance = db.prepare(`
      SELECT 
        s.class_name, s.section,
        COUNT(*) as total,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent
      FROM attendance a
      JOIN students s ON a.student_id = s.id
      WHERE a.date = ?
      GROUP BY s.class_name, s.section
    `).all(today);

    // Recent announcements
    const recentAnnouncements = db.prepare('SELECT * FROM announcements WHERE is_published = 1 ORDER BY published_at DESC LIMIT 5').all();

    // Bus routes
    const busRoutes = db.prepare('SELECT * FROM bus_routes').all();

    return NextResponse.json({
      success: true,
      data: {
        totalStudents,
        totalTeachers,
        todayAttendance,
        feeSummary,
        activeBuses,
        totalAnnouncements,
        homeworkCompletionRate: homeworkStats.total > 0 ? Math.round((homeworkStats.completed / homeworkStats.total) * 100) : 0,
        trend,
        classAttendance,
        recentAnnouncements,
        busRoutes,
      },
    });
  } catch (error) {
    console.error('Dashboard API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
