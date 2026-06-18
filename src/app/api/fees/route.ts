import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const db = getDB();
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('student_id');

    if (studentId) {
      const fees = db.prepare('SELECT * FROM fee_records WHERE student_id = ? ORDER BY due_date DESC')
        .all(studentId);

      const summary = db.prepare(`
        SELECT 
          SUM(amount) as total_amount,
          SUM(paid_amount) as total_paid,
          SUM(amount - paid_amount) as total_pending
        FROM fee_records WHERE student_id = ?
      `).get(studentId);

      return NextResponse.json({ success: true, data: { fees, summary } });
    }

    // Admin view - all fees
    const summary = db.prepare(`
      SELECT 
        SUM(amount) as total_amount,
        SUM(paid_amount) as total_paid,
        SUM(CASE WHEN status = 'paid' THEN paid_amount ELSE 0 END) as collected,
        SUM(CASE WHEN status != 'paid' THEN amount - paid_amount ELSE 0 END) as pending,
        COUNT(CASE WHEN status = 'overdue' THEN 1 END) as overdue_count
      FROM fee_records
    `).get();

    const byType = db.prepare(`
      SELECT fee_type, SUM(amount) as total, SUM(paid_amount) as collected
      FROM fee_records GROUP BY fee_type
    `).all();

    return NextResponse.json({ success: true, data: { summary, byType } });
  } catch (error) {
    console.error('Fees API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
