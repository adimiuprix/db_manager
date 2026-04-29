import { NextResponse } from 'next/server';
import { query, DbConfig } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { config, database, name } = await request.json();
    
    if (!/^[a-zA-Z0-9_]+$/.test(name)) {
      throw new Error('Invalid table name.');
    }
    
    const sql = `CREATE TABLE \`${name}\` (id INT AUTO_INCREMENT PRIMARY KEY, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`;
    await query(sql, [], { ...config, database });
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
