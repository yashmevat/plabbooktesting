import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcrypt';
import { generateToken } from '@/lib/auth';

const WEBHOOK_URL = process.env.PLABCOACH_SYNC_URL || 'https://plabcoachdb.vercel.app/api/webhook/plabcoach';
const WEBHOOK_SECRET = process.env.PLABCOACH_WEBHOOK_SECRET || '';

async function sendUserCreatedWebhook(user) {
  try {
    await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(WEBHOOK_SECRET ? { 'x-webhook-secret': WEBHOOK_SECRET } : {}),
      },
      body: JSON.stringify({
        event: 'user.created',
        data: {
          id: String(user.id),     // important for external_user_id mapping in 3000
          name: `${user.first_name} ${user.last_name}`.trim(),
          email: user.email,
        },
      }),
    });
  } catch (err) {
    // webhook fail hone par signup ko fail mat karo
    console.error('Webhook send failed:', err.message);
  }
}

export async function POST(request) {
  try {
    const { first_name, last_name, email, contact_number, password } = await request.json();

    if (!first_name || !last_name || !email || !contact_number || !password) {
      return NextResponse.json(
        { success: false, error: 'Sab fields required hain' },
        { status: 400 }
      );
    }

    const [existing] = await pool.query(
      'SELECT id FROM dummy_users WHERE email = ?',
      [email]
    );

    if (existing.length > 0) {
      return NextResponse.json(
        { success: false, error: 'Email already registered hai' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const username = `${first_name} ${last_name}`.trim();

    const [result] = await pool.query(
      'INSERT INTO dummy_users (first_name, last_name, username, email, contact_number, password) VALUES (?, ?, ?, ?, ?, ?)',
      [first_name, last_name, username, email, contact_number, hashedPassword]
    );

    const user = {
      id: result.insertId,
      first_name,
      last_name,
      username,
      email,
      contact_number,
    };
    const token = generateToken(user);

    // send webhook (non-blocking style possible, but await with try/catch is okay)
    // await sendUserCreatedWebhook(user);

    const response = NextResponse.json({ success: true, user, token });

    response.cookies.set('token_3001', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { success: false, error: 'Signup failed' },
      { status: 500 }
    );
  }
}