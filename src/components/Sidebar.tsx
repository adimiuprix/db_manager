'use client';

import { useState } from 'react';

interface Props {
  databases: string[];
  selectedDb: string;
  onSelectDb: (db: string) => void;
  tables: string[];
  selectedTable: string;
  onSelectTable: (table: string) => void;
  onRefresh: () => void;
  config: any;
}

export default function Sidebar({
  databases,
  selectedDb,
  onSelectDb,
  tables,
  selectedTable,
  onSelectTable,
  onRefresh,
  config
}: Props) {
  const [showDbModal, setShowDbModal] = useState(false);
  const [showTableModal, setShowTableModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateDb = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/db/create-database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config, name: newName }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      setShowDbModal(false);
      setNewName('');
      onRefresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTable = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/db/create-table', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config, database: selectedDb, name: newName }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      setShowTableModal(false);
      setNewName('');
      onSelectDb(selectedDb); // Refresh tables
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="w-72 h-full border-r border-white/5 flex flex-col bg-slate-900/50 backdrop-blur-xl">
      <div className="p-6 border-b border-white/5">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <span className="w-2 h-6 bg-cyan-500 rounded-full"></span>
          Explorer
        </h2>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-4 space-y-6">
          {/* Databases Section */}
          <section>
            <div className="flex items-center justify-between mb-3 px-2">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Databases</h3>
              <button 
                onClick={() => setShowDbModal(true)}
                className="p-1 rounded bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 transition-all"
                title="New Database"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
            <div className="space-y-1">
              {databases.map((db) => (
                <button
                  key={db}
                  onClick={() => onSelectDb(db)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all flex items-center gap-2 ${
                    selectedDb === db 
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' 
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 1.105 3.582 2 8 2s8-.895 8-2V7m0 10c0 1.105-3.582 2-8 2s-8-.895-8-2M4 7c0-1.105 3.582-2 8-2s8 .895 8 2M4 7c0 1.105 3.582 2 8 2s8-.895 8-2" />
                  </svg>
                  {db}
                </button>
              ))}
            </div>
          </section>

          {/* Tables Section */}
          {selectedDb && (
            <section className="animate-in fade-in slide-in-from-left-2 duration-300">
              <div className="flex items-center justify-between mb-3 px-2">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Tables</h3>
                <button 
                  onClick={() => setShowTableModal(true)}
                  className="p-1 rounded bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 transition-all"
                  title="New Table"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
              <div className="space-y-1">
                {tables.length > 0 ? (
                  tables.map((table) => (
                    <button
                      key={table}
                      onClick={() => onSelectTable(table)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all flex items-center gap-2 ${
                        selectedTable === table 
                          ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' 
                          : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                      }`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      {table}
                    </button>
                  ))
                ) : (
                  <p className="text-xs text-slate-600 px-3 italic">No tables found.</p>
                )}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Modals */}
      {(showDbModal || showTableModal) && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
          <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-sm p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold text-white mb-4">
              Create New {showDbModal ? 'Database' : 'Table'}
            </h3>
            <form onSubmit={showDbModal ? handleCreateDb : handleCreateTable} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-400 uppercase">Name</label>
                <input 
                  type="text" 
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  placeholder={showDbModal ? "my_new_db" : "my_new_table"}
                  required
                />
              </div>
              {showTableModal && (
                <p className="text-[10px] text-slate-500 italic">
                  Note: Table will be created with default 'id' and 'created_at' columns.
                </p>
              )}
              <div className="flex gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={() => { setShowDbModal(false); setShowTableModal(false); setNewName(''); }}
                  className="flex-1 px-4 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-lg shadow-cyan-500/20 disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      <div className="p-4 border-t border-white/5 text-[10px] text-slate-600 text-center uppercase tracking-tighter">
        Antigravity DB Manager v1.0
      </div>
    </aside>
  );
}
