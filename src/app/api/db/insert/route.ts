import { NextResponse } from 'next/server';
import { query, DbConfig, escapeId } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { config, database, table, data } = await request.json();
    
    const keys = Object.keys(data);
    const columns = keys.map(k => escapeId(k)).join(', ');
    const placeholders = keys.map(() => '?').join(', ');
    const values = keys.map(k => data[k]);
    
    const sql = `INSERT INTO ${escapeId(table)} (${columns}) VALUES (${placeholders})`;
    await query(sql, values, { ...config, database });
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
