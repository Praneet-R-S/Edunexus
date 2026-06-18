import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const db = getDB();
    const { searchParams } = new URL(request.url);
    const classFilter = searchParams.get('class');
    const sectionFilter = searchParams.get('section');

    let query = 'SELECT * FROM students WHERE status = ?';
    const params: string[] = ['active'];

    if (classFilter) {
      query += ' AND class_name = ?';
      params.push(classFilter);
    }
    if (sectionFilter) {
      query += ' AND section = ?';
      params.push(sectionFilter);
    }

    query += ' ORDER BY class_name, section, roll_number';
    const students = db.prepare(query).all(...params);

    return NextResponse.json({ success: true, data: students });
  } catch (error) {
    console.error('Students API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = getDB();
    const body = await request.json();
    const id = `std_${Date.now()}`;
    
    db.prepare(`INSERT INTO students (id, name, roll_number, class_name, section, parent_name, date_of_birth, gender, blood_group, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(id, body.name, body.roll_number, body.class_name, body.section, body.parent_name, body.date_of_birth, body.gender, body.blood_group, body.address);

    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(id);
    return NextResponse.json({ success: true, data: student }, { status: 201 });
  } catch (error) {
    console.error('Create student error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
