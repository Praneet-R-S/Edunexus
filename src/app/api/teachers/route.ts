import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET() {
  try {
    const db = getDB();
    const teachers = db.prepare('SELECT * FROM teachers ORDER BY name').all();
    return NextResponse.json({ success: true, data: teachers });
  } catch (error) {
    console.error('Teachers API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
