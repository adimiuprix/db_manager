import mysql from 'mysql2/promise';

export type DbConfig = {
  host: string;
  user: string;
  password?: string;
  database?: string;
  port?: number;
};

let pool: mysql.Pool | null = null;
let currentConfig: DbConfig | null = null;

export async function getPool(config?: DbConfig) {
  if (!config && !currentConfig) {
    throw new Error('Database configuration is required. Please login first.');
  }

  // Use provided config or current active config
  const targetConfig: DbConfig = {
    host: config?.host || currentConfig?.host || 'localhost',
    user: config?.user || currentConfig?.user || 'root',
    password: config?.password ?? currentConfig?.password ?? '',
    database: config?.database || currentConfig?.database || 'mysql',
    port: config?.port || currentConfig?.port || 3306,
  };

  // If pool exists and config hasn't changed, reuse it
  if (pool && currentConfig && 
      currentConfig.host === targetConfig.host &&
      currentConfig.user === targetConfig.user &&
      currentConfig.password === targetConfig.password &&
      currentConfig.port === targetConfig.port &&
      currentConfig.database === targetConfig.database) {
    return pool;
  }

  // Close old pool if configuration changed
  if (pool) {
    await pool.end();
  }

  pool = mysql.createPool({
    ...targetConfig,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
  
  currentConfig = targetConfig;
  return pool;
}

export async function query(sql: string, params: any[] = [], config?: DbConfig) {
  const p = await getPool(config);
  
  // Test connection immediately
  const conn = await p.getConnection();
  try {
    const [rows] = await conn.execute(sql, params);
    return rows;
  } finally {
    conn.release();
  }
}

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
    currentConfig = null;
  }
}

/**
 * Escapes a MySQL identifier (database, table, or column name)
 */
export function escapeId(id: string): string {
  return `\`${id.replace(/`/g, '``')}\``;
}
