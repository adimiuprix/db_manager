import { NextResponse } from 'next/server';
import { query, DbConfig } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { config, database }: { config: DbConfig; database: string } = await request.json();
    const rows = await query('SHOW TABLES', [], { ...config, database });
    return NextResponse.json(rows);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
