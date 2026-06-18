import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: NextRequest) {
  try {
    const db = getDB();
    const { searchParams } = new URL(request.url);
    const className = searchParams.get('class');
    const section = searchParams.get('section');
    const teacherName = searchParams.get('teacher_name');

    if (className && section) {
      const rows = db.prepare('SELECT * FROM timetable WHERE class_name = ? AND section = ? ORDER BY CASE day WHEN \'Monday\' THEN 1 WHEN \'Tuesday\' THEN 2 WHEN \'Wednesday\' THEN 3 WHEN \'Thursday\' THEN 4 WHEN \'Friday\' THEN 5 WHEN \'Saturday\' THEN 6 END, period').all(className, section);
      return NextResponse.json({ success: true, data: rows });
    }

    if (teacherName) {
      const rows = db.prepare('SELECT * FROM timetable WHERE teacher_name LIKE ? ORDER BY CASE day WHEN \'Monday\' THEN 1 WHEN \'Tuesday\' THEN 2 WHEN \'Wednesday\' THEN 3 WHEN \'Thursday\' THEN 4 WHEN \'Friday\' THEN 5 WHEN \'Saturday\' THEN 6 END, period').all(`%${teacherName}%`);
      return NextResponse.json({ success: true, data: rows });
    }

    // List all classes that have timetables
    const classes = db.prepare('SELECT DISTINCT class_name, section FROM timetable ORDER BY class_name, section').all();
    return NextResponse.json({ success: true, data: classes });
  } catch (error) {
    console.error('Timetable API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = getDB();
    const { entries, class_name, section } = await request.json();

    if (!entries || !Array.isArray(entries)) {
      return NextResponse.json({ success: false, error: 'entries array required' }, { status: 400 });
    }

    // Clear existing timetable for this class
    if (class_name && section) {
      db.prepare('DELETE FROM timetable WHERE class_name = ? AND section = ?').run(class_name, section);
    }

    const stmt = db.prepare('INSERT INTO timetable (id, day, period, start_time, end_time, subject, teacher_name, room, class_name, section) VALUES (?,?,?,?,?,?,?,?,?,?)');
    const insertMany = db.transaction((rows: Array<Record<string, unknown>>) => {
      for (const e of rows) {
        stmt.run(e.id || uuidv4(), e.day, e.period, e.start_time, e.end_time, e.subject, e.teacher_name, e.room || '', e.class_name || class_name, e.section || section);
      }
    });
    insertMany(entries);

    return NextResponse.json({ success: true, message: 'Timetable saved' });
  } catch (error) {
    console.error('Timetable save error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const db = getDB();
    const { searchParams } = new URL(request.url);
    const className = searchParams.get('class');
    const section = searchParams.get('section');
    const day = searchParams.get('day');

    if (className && section && day) {
      db.prepare('DELETE FROM timetable WHERE class_name=? AND section=? AND day=?').run(className, section, day);
    } else if (className && section) {
      db.prepare('DELETE FROM timetable WHERE class_name=? AND section=?').run(className, section);
    }
    return NextResponse.json({ success: true, message: 'Timetable cleared' });
  } catch (error) {
    console.error('Timetable delete error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
