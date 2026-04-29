import { NextResponse } from 'next/server';
import { query, DbConfig, escapeId } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { config, database, table, primaryKey, primaryKeyValue } = await request.json();
    
    const sql = `DELETE FROM ${escapeId(table)} WHERE ${escapeId(primaryKey)} = ?`;
    await query(sql, [primaryKeyValue], { ...config, database });
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
