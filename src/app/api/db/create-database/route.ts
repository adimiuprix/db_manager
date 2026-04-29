import { NextResponse } from 'next/server';
import { query, DbConfig } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { config, name } = await request.json();
    
    // Validate name to prevent injection
    if (!/^[a-zA-Z0-9_]+$/.test(name)) {
      throw new Error('Invalid database name. Only alphanumeric and underscores allowed.');
    }
    
    const sql = `CREATE DATABASE \`${name}\``;
    await query(sql, [], config);
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
