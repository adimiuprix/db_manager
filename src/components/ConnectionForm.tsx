'use client';

import { useState, useEffect } from 'react';
import { DbConfig } from '@/app/page';

interface Props {
  onConnect: (config: DbConfig) => void;
  loading: boolean;
  initialData?: DbConfig | null;
}

export default function ConnectionForm({ onConnect, loading, initialData }: Props) {
  const [form, setForm] = useState<DbConfig>({
    host: 'localhost',
    user: 'root',
    password: '',
    port: 3306,
  });

  const [savedConfigs, setSavedConfigs] = useState<DbConfig[]>([]);

  // Load all saved configs for the dropdown
  useEffect(() => {
    const saved = localStorage.getItem('db_configs_list');
    if (saved) {
      try {
        setSavedConfigs(JSON.parse(saved));
      } catch (e) {
        setSavedConfigs([]);
      }
    }
  }, []);

  // Update form if initialData changes
  useEffect(() => {
    if (initialData) {
      setForm(prev => ({
        ...prev,
        ...initialData,
        password: initialData.password || prev.password || ''
      }));
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Save to history list if not already there (simple de-dupe by host/user/port)
    const exists = savedConfigs.some(c => c.host === form.host && c.user === form.user && c.port === form.port);
    if (!exists) {
      const newList = [form, ...savedConfigs].slice(0, 5); // Keep last 5
      setSavedConfigs(newList);
      localStorage.setItem('db_configs_list', JSON.stringify(newList));
    }
    
    onConnect(form);
  };

  const handleSelectSaved = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const index = parseInt(e.target.value);
    if (!isNaN(index) && savedConfigs[index]) {
      setForm(savedConfigs[index]);
    }
  };

  return (
    <div className="space-y-6">
      {savedConfigs.length > 0 && (
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Quick Select (History)</label>
          <select 
            onChange={handleSelectSaved}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all appearance-none cursor-pointer"
          >
            <option value="" className="bg-slate-900">Select a saved connection...</option>
            {savedConfigs.map((cfg, i) => (
              <option key={i} value={i} className="bg-slate-900">
                {cfg.user}@{cfg.host}:{cfg.port}
              </option>
            ))}
          </select>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Host</label>
          <input
            type="text"
            value={form.host}
            onChange={(e) => setForm({ ...form, host: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all"
            placeholder="localhost"
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">User</label>
            <input
              type="text"
              value={form.user}
              onChange={(e) => setForm({ ...form, user: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all"
              placeholder="root"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Port</label>
            <input
              type="number"
              value={form.port}
              onChange={(e) => setForm({ ...form, port: parseInt(e.target.value) || 0 })}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all"
              placeholder="3306"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Password</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full mt-6 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Connecting...' : 'Connect to MySQL'}
        </button>
      </form>
    </div>
  );
}
