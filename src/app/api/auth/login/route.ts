import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'edunexus-secret-key-2025';

export async function POST(request: NextRequest) {
  try {
    const { email, password, role } = await request.json();

    if (!email || !password || !role) {
      return NextResponse.json(
        { success: false, error: 'Email, password, and role are required' },
        { status: 400 }
      );
    }

    const db = getDB();
    const user = db.prepare('SELECT * FROM users WHERE email = ? AND role = ?').get(email, role) as Record<string, string> | undefined;

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or role' },
        { status: 401 }
      );
    }

    const isValid = bcryptjs.compareSync(password, user.password);
    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid password' },
        { status: 401 }
      );
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Get additional role-specific data
    let additionalData = {};
    if (user.role === 'teacher') {
      const teacher = db.prepare('SELECT * FROM teachers WHERE user_id = ?').get(user.id);
      additionalData = { teacher };
    } else if (user.role === 'student') {
      const student = db.prepare('SELECT * FROM students WHERE user_id = ?').get(user.id);
      additionalData = { student };
    } else if (user.role === 'parent') {
      const children = db.prepare('SELECT * FROM students WHERE parent_id = ?').all(user.id);
      additionalData = { children };
    }

    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json({
      success: true,
      data: {
        token,
        user: userWithoutPassword,
        ...additionalData,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
