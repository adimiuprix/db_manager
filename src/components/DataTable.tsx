'use client';

import { useState } from 'react';
import { DbRow, DbColumn, DbConfig } from '@/app/page';

interface Props {
  data: {
    rows: DbRow[];
    columns: DbColumn[];
  };
  config: DbConfig;
  database: string;
  table: string;
  onRefresh: () => void;
}

export default function DataTable({ data, config, database, table, onRefresh }: Props) {
  const { rows, columns } = data;
  const [editingRow, setEditingRow] = useState<DbRow | null>(null);
  const [addingRow, setAddingRow] = useState<DbRow | null>(null);
  const [loading, setLoading] = useState(false);

  // Find Primary Key
  const primaryKeyColumn = columns.find(col => col.Key === 'PRI');
  const primaryKey = primaryKeyColumn?.Field;

  const handleDelete = async (row: DbRow) => {
    if (!primaryKey) {
      alert("Cannot delete: No primary key found for this table.");
      return;
    }

    if (!confirm(`Are you sure you want to delete this row where ${primaryKey} = ${row[primaryKey]}?`)) {
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/db/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config,
          database,
          table,
          primaryKey,
          primaryKeyValue: row[primaryKey],
        }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      onRefresh();
    } catch (err: any) {
      alert('Delete failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRow || !primaryKey) return;

    setLoading(true);
    try {
      const res = await fetch('/api/db/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config,
          database,
          table,
          primaryKey,
          primaryKeyValue: editingRow[primaryKey],
          data: editingRow,
        }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      setEditingRow(null);
      onRefresh();
    } catch (err: any) {
      alert('Update failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInsert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingRow) return;

    setLoading(true);
    try {
      const res = await fetch('/api/db/insert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config,
          database,
          table,
          data: addingRow,
        }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      setAddingRow(null);
      onRefresh();
    } catch (err: any) {
      alert('Insert failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const initNewRow = () => {
    const newRow: DbRow = {};
    columns.forEach(col => {
      if (col.Extra !== 'auto_increment') {
        // For enum, default to the first value if no default is provided
        if (col.Type.startsWith('enum')) {
          const match = col.Type.match(/enum\((.*)\)/);
          if (match && match[1]) {
            const values = match[1].split(',').map(v => v.replace(/'/g, ''));
            newRow[col.Field] = col.Default || values[0];
          }
        } else {
          newRow[col.Field] = col.Default || null;
        }
      }
    });
    setAddingRow(newRow);
  };

  if (rows.length === 0 && !addingRow) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-4">
        <svg className="w-16 h-16 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 7v10c0 1.105 3.582 2 8 2s8-.895 8-2V7m0 10c0 1.105-3.582 2-8 2s-8-.895-8-2M4 7c0-1.105 3.582-2 8-2s8 .895 8 2M4 7c0 1.105 3.582 2 8 2s8-.895 8-2" />
        </svg>
        <p className="italic">This table has no records.</p>
        <button 
          onClick={initNewRow}
          className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-2 rounded-lg font-bold transition-all shadow-lg shadow-cyan-500/20"
        >
          Add First Row
        </button>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-hidden flex flex-col rounded-xl border border-white/5 bg-slate-900/40 backdrop-blur-sm relative">
      {loading && (
        <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] z-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-cyan-500"></div>
        </div>
      )}

      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/5">
        <h3 className="text-sm font-semibold text-slate-300">Data Browser</h3>
        <button 
          onClick={initNewRow}
          className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-cyan-500/20"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Insert Row
        </button>
      </div>

      <div className="overflow-auto flex-1 custom-scrollbar">
        <table className="w-full text-left border-collapse min-w-max">
          <thead className="sticky top-[0px] z-10 bg-slate-800/90 backdrop-blur-md">
            <tr>
              <th className="px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-white/10 w-24">
                Actions
              </th>
              {columns.map((col) => (
                <th 
                  key={col.Field} 
                  className="px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-white/10"
                >
                  <div className="flex flex-col">
                    <span className={col.Key === 'PRI' ? 'text-cyan-400 flex items-center gap-1' : ''}>
                      {col.Field}
                      {col.Key === 'PRI' && <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z" clipRule="evenodd" /></svg>}
                    </span>
                    <span className="text-[10px] font-normal opacity-50 lowercase">{col.Type}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-white/5 transition-colors group">
                <td className="px-4 py-3 border-b border-white/5 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => {
                        const formattedRow = { ...row };
                        columns.forEach(col => {
                          if ((col.Type.includes('datetime') || col.Type.includes('timestamp')) && formattedRow[col.Field]) {
                            const dateStr = String(formattedRow[col.Field]);
                            if (dateStr.includes('T') && dateStr.includes('Z')) {
                              formattedRow[col.Field] = dateStr.replace('T', ' ').replace(/\.\d+Z$/, '');
                            }
                          }
                        });
                        setEditingRow(formattedRow);
                      }}
                      className="p-1.5 rounded bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => handleDelete(row)}
                      className="p-1.5 rounded bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
                {columns.map((col) => (
                  <td key={col.Field} className="px-4 py-3 text-sm text-slate-300 font-mono">
                    {row[col.Field] === null ? (
                      <span className="text-slate-600 italic">NULL</span>
                    ) : (
                      String(row[col.Field])
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit/Add Modal */}
      {(editingRow || addingRow) && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-6">
          <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-2xl shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span className={`p-2 rounded ${addingRow ? 'bg-cyan-500/20 text-cyan-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </span>
                {addingRow ? 'Insert New Row' : 'Edit Row'}
              </h3>
              <button onClick={() => { setEditingRow(null); setAddingRow(null); }} className="text-slate-500 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l18 18" />
                </svg>
              </button>
            </div>
            <form onSubmit={addingRow ? handleInsert : handleUpdate} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                {columns.map(col => {
                  const isAutoInc = col.Extra === 'auto_increment';
                  if (addingRow && isAutoInc) return null; // Hide auto-inc on add

                  const currentRow = addingRow || editingRow!;
                  return (
                    <div key={col.Field} className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1">
                        {col.Field}
                        {col.Key === 'PRI' && !addingRow && <span className="text-[10px] text-cyan-500">(Primary Key - Read Only)</span>}
                        {col.Null === 'NO' && <span className="text-red-500">*</span>}
                      </label>
                      {col.Type.startsWith('enum') ? (
                        <select
                          value={currentRow[col.Field] === null ? '' : currentRow[col.Field]}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (addingRow) setAddingRow({...addingRow, [col.Field]: val});
                            else setEditingRow({...editingRow!, [col.Field]: val});
                          }}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all"
                        >
                          {(col.Type.match(/enum\((.*)\)/)?.[1] || '').split(',').map(v => {
                            const val = v.trim().replace(/'/g, '');
                            return <option key={val} value={val} className="bg-slate-800">{val}</option>;
                          })}
                        </select>
                      ) : (
                        <input
                          type={col.Type.includes('int') || col.Type.includes('decimal') || col.Type.includes('float') ? 'number' : 'text'}
                          value={currentRow[col.Field] === null ? '' : currentRow[col.Field]}
                          onChange={(e) => {
                            const val = e.target.value;
                            let finalVal: any = val;
                            if (val === '' && col.Null === 'YES') {
                              finalVal = null;
                            } else if (e.target.type === 'number') {
                              finalVal = val === '' ? null : Number(val);
                            }
                            
                            if (addingRow) setAddingRow({...addingRow, [col.Field]: finalVal});
                            else setEditingRow({...editingRow!, [col.Field]: finalVal});
                          }}
                          disabled={!addingRow && col.Key === 'PRI'}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                          placeholder={col.Null === 'YES' ? 'NULL' : ''}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="mt-8 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => { setEditingRow(null); setAddingRow(null); }}
                  className="px-6 py-2 rounded-lg text-sm font-semibold text-slate-400 hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className={`${addingRow ? 'bg-cyan-600 hover:bg-cyan-500' : 'bg-indigo-600 hover:bg-indigo-500'} text-white px-8 py-2 rounded-lg font-bold transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50`}
                >
                  {loading ? 'Processing...' : (addingRow ? 'Insert Row' : 'Save Changes')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="p-3 border-t border-white/5 bg-white/5 flex items-center justify-between text-xs text-slate-500">
        <div>Showing {rows.length} rows</div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1 rounded bg-white/5 hover:bg-white/10 disabled:opacity-30" disabled>Previous</button>
          <button className="px-3 py-1 rounded bg-white/5 hover:bg-white/10 disabled:opacity-30" disabled>Next</button>
        </div>
      </div>
    </div>
  );
}
