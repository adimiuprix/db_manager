import { NextResponse } from 'next/server';
import { query, DbConfig } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const config: DbConfig = await request.json();
    // Jika config kosong dari frontend, query akan menggunakan env
    const rows = await query('SHOW DATABASES', [], config);
    return NextResponse.json(rows);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
