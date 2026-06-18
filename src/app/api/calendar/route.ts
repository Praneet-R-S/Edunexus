import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET() {
  try {
    const db = getDB();
    const events = db.prepare('SELECT * FROM calendar_events ORDER BY start_date ASC').all();
    return NextResponse.json({ success: true, data: events });
  } catch (error) {
    console.error('Calendar API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
