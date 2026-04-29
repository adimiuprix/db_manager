import { NextResponse } from 'next/server';
import { query, DbConfig } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { config, database, sql } = await request.json();
    const result = await query(sql, [], { ...config, database });
    return NextResponse.json({ result });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
