import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const db = getDB();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const limit = parseInt(searchParams.get('limit') || '20');

    let query = 'SELECT * FROM announcements WHERE is_published = 1';
    const params: (string | number)[] = [];

    if (category && category !== 'all') {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ' ORDER BY published_at DESC LIMIT ?';
    params.push(limit);

    const announcements = db.prepare(query).all(...params);

    return NextResponse.json({ success: true, data: announcements });
  } catch (error) {
    console.error('Announcements API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = getDB();
    const body = await request.json();
    const id = `ann_${Date.now()}`;

    db.prepare(`INSERT INTO announcements (id, title, content, category, author_id, author_name, author_role, target_audience, target_class, language) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(id, body.title, body.content, body.category, body.author_id, body.author_name, body.author_role, body.target_audience, body.target_class, body.language || 'both');

    return NextResponse.json({ success: true, data: { id } }, { status: 201 });
  } catch (error) {
    console.error('Create announcement error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
