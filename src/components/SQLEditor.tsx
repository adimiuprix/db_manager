'use client';

import { useState } from 'react';
import { DbConfig } from '@/app/page';

interface Props {
  config: DbConfig;
  database: string;
}

export default function SQLEditor({ config, database }: Props) {
  const [sql, setSql] = useState('SELECT * FROM users LIMIT 10;');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runQuery = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/db/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config, database, sql }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data.result);
    } catch (err: any) {
      setError(err.message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-300">
      <div className="flex-1 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Execute SQL</h3>
          <button
            onClick={runQuery}
            disabled={loading || !sql}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg font-bold transition-all flex items-center gap-2 shadow-lg shadow-indigo-500/20"
          >
            {loading ? (
              <span className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"></span>
            ) : (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
              </svg>
            )}
            Run Query
          </button>
        </div>
        
        <div className="flex-1 relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-xl blur opacity-10 group-hover:opacity-20 transition duration-1000 group-hover:duration-200"></div>
          <textarea
            value={sql}
            onChange={(e) => setSql(e.target.value)}
            className="relative w-full h-full bg-slate-900 border border-white/10 rounded-xl p-6 font-mono text-indigo-300 focus:outline-none focus:border-indigo-500/50 resize-none transition-all"
            spellCheck={false}
          />
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col border border-white/5 bg-slate-900/50 rounded-xl">
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase">Result</span>
          {result && Array.isArray(result) && (
            <span className="text-[10px] text-slate-600">{result.length} rows returned</span>
          )}
        </div>
        
        <div className="flex-1 overflow-auto p-4 custom-scrollbar">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-lg text-sm font-mono">
              <span className="font-bold">Error:</span> {error}
            </div>
          )}
          
          {!result && !error && (
            <div className="h-full flex items-center justify-center text-slate-600 italic text-sm">
              Run a query to see the results here.
            </div>
          )}

          {result && (
            <pre className="text-xs text-indigo-200/80 font-mono whitespace-pre">
              {JSON.stringify(result, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
