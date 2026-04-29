import { NextResponse } from 'next/server';
import { query, DbConfig, escapeId } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { config, database, table, limit = 100, offset = 0 } = await request.json();
    
    const tableId = escapeId(table);
    const rows = await query(`SELECT * FROM ${tableId} LIMIT ${Number(limit)} OFFSET ${Number(offset)}`, [], { ...config, database });
    const columns = await query(`DESCRIBE ${tableId}`, [], { ...config, database });
    
    return NextResponse.json({ rows, columns });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
