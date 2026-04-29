'use client';

import { useState, useEffect } from 'react';
import ConnectionForm from '@/components/ConnectionForm';
import Sidebar from '@/components/Sidebar';
import DataTable from '@/components/DataTable';
import SQLEditor from '@/components/SQLEditor';

export type DbConfig = {
  host: string;
  user: string;
  password?: string;
  database?: string;
  port?: number;
};

export type DbColumn = {
  Field: string;
  Type: string;
  Null: string;
  Key: string;
  Default: any;
  Extra: string;
};

export type DbRow = Record<string, any>;

export default function Home() {
  const [config, setConfig] = useState<DbConfig | null>(null);
  const [databases, setDatabases] = useState<string[]>([]);
  const [selectedDb, setSelectedDb] = useState<string>('');
  const [tables, setTables] = useState<string[]>([]);
  const [selectedTable, setSelectedTable] = useState<string>('');
  const [data, setData] = useState<{ rows: DbRow[]; columns: DbColumn[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<'browse' | 'sql'>('browse');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [savedConfigState, setSavedConfigState] = useState<DbConfig | null>(null);

  // Load config and state from localStorage on mount
  useEffect(() => {
    const savedConfig = localStorage.getItem('db_config');
    const savedDb = localStorage.getItem('selected_db');
    const savedTable = localStorage.getItem('selected_table');

    if (savedConfig) {
      try {
        const parsed = JSON.parse(savedConfig);
        setSavedConfigState(parsed);
        handleConnect(parsed).then(() => {
          if (savedDb) {
            // Restore DB and tables
            fetchTables(savedDb, parsed).then(() => {
              if (savedTable) {
                // Restore table data
                fetchData(savedTable, savedDb, parsed);
              }
            });
          }
        });
      } catch (e) {
        localStorage.removeItem('db_config');
      }
    }
  }, []);

  const handleConnect = async (newConfig: DbConfig) => {
    setLoading(true);
    try {
      const res = await fetch('/api/db/databases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newConfig),
      });
      const dbs = await res.json();
      if (dbs.error) throw new Error(dbs.error);
      
      setDatabases(dbs.map((d: { Database: string }) => d.Database));
      setConfig(newConfig);
      localStorage.setItem('db_config', JSON.stringify(newConfig));
    } catch (err: any) {
      alert('Connection failed: ' + err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const fetchTables = async (db: string, overrideConfig?: DbConfig) => {
    const activeConfig = overrideConfig || config;
    if (!activeConfig) return;
    
    setLoading(true);
    setSelectedDb(db);
    setSelectedTable('');
    setData(null);
    localStorage.setItem('selected_db', db);
    localStorage.removeItem('selected_table');
    
    try {
      const res = await fetch('/api/db/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config: activeConfig, database: db }),
      });
      const t = await res.json();
      if (t.error) throw new Error(t.error);
      
      if (Array.isArray(t)) {
        setTables(t.map((row: DbRow) => Object.values(row)[0] as string));
      } else {
        setTables([]);
      }
    } catch (err: any) {
      alert('Error fetching tables: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchData = async (table: string, overrideDb?: string, overrideConfig?: DbConfig) => {
    const activeConfig = overrideConfig || config;
    const activeDb = overrideDb || selectedDb;
    
    if (!activeConfig || !activeDb) return;
    
    setLoading(true);
    setSelectedTable(table);
    setView('browse');
    localStorage.setItem('selected_table', table);
    
    try {
      const res = await fetch('/api/db/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config: activeConfig, database: activeDb, table }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      setData(result);
    } catch (err: any) {
      alert('Error fetching data: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!config) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-900 to-black">
        <div className="w-full max-w-md p-8 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl">
          <h1 className="text-3xl font-bold text-white mb-6 text-center bg-gradient-to-r from-cyan-400 to-indigo-500 bg-clip-text text-transparent">
            Database Manager
          </h1>
          <ConnectionForm 
            onConnect={handleConnect} 
            loading={loading} 
            initialData={savedConfigState} 
          />
        </div>
      </main>
    );
  }

  return (
    <main className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden relative">
      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className={`fixed inset-y-0 left-0 z-[70] transform transition-transform duration-300 md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar 
          databases={databases} 
          onSelectDb={fetchTables} 
          selectedDb={selectedDb}
          tables={tables}
          onSelectTable={(table) => {
            fetchData(table);
            setIsSidebarOpen(false); // Close sidebar on mobile after selection
          }}
          selectedTable={selectedTable}
          onRefresh={() => handleConnect(config!)}
          config={config}
        />
      </div>
      
      <section className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-4 md:px-6 bg-white/5 backdrop-blur-md">
          <div className="flex items-center gap-3">
            {/* Hamburger Menu */}
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 rounded-lg hover:bg-white/5 md:hidden text-slate-400"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="flex items-center gap-2 truncate">
              <span className="hidden sm:inline text-sm text-slate-400">Database:</span>
              <button 
                onClick={() => selectedDb && fetchTables(selectedDb)}
                className="font-semibold text-cyan-400 truncate max-w-[100px] sm:max-w-none hover:text-cyan-300 transition-colors"
              >
                {selectedDb || 'None'}
              </button>
              {selectedTable && (
                <>
                  <span className="text-slate-600">/</span>
                  <button 
                    onClick={() => fetchData(selectedTable)}
                    className="font-semibold text-indigo-400 truncate max-w-[100px] sm:max-w-none hover:text-indigo-300 transition-colors"
                  >
                    {selectedTable}
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setView('browse')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${view === 'browse' ? 'bg-cyan-500/20 text-cyan-300' : 'hover:bg-white/5'}`}
            >
              Browse
            </button>
            <button 
              onClick={() => setView('sql')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${view === 'sql' ? 'bg-indigo-500/20 text-indigo-300' : 'hover:bg-white/5'}`}
            >
              SQL Editor
            </button>
            <button 
              onClick={() => {
                setConfig(null);
                localStorage.removeItem('db_config');
                localStorage.removeItem('selected_db');
                localStorage.removeItem('selected_table');
              }}
              className="ml-4 px-4 py-1.5 rounded-lg text-sm font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all"
            >
              Disconnect
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-6">
          {loading && (
            <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
            </div>
          )}

          {view === 'browse' ? (
            data ? (
              <DataTable 
                data={data} 
                config={config} 
                database={selectedDb} 
                table={selectedTable}
                onRefresh={() => fetchData(selectedTable)} 
              />
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 italic">
                Select a table from the sidebar to browse data.
              </div>
            )
          ) : (
            <SQLEditor config={config} database={selectedDb} />
          )}
        </div>
      </section>
    </main>
  );
}
