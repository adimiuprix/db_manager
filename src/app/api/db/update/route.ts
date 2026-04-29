import { NextResponse } from 'next/server';
import { query, DbConfig, escapeId } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { config, database, table, primaryKey, primaryKeyValue, data } = await request.json();
    
    // Construct SET part of the query
    const keys = Object.keys(data).filter(k => k !== primaryKey);
    const setClause = keys.map(k => `${escapeId(k)} = ?`).join(', ');
    const values = keys.map(k => data[k]);
    
    const sql = `UPDATE ${escapeId(table)} SET ${setClause} WHERE ${escapeId(primaryKey)} = ?`;
    await query(sql, [...values, primaryKeyValue], { ...config, database });
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
