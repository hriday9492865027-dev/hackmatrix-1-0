'use client';

import React from 'react';
import { BarChart3, Clock, ShieldCheck, History, ArrowUpRight, Sparkles } from 'lucide-react';
import { useAppStore } from '@/lib/store/useAppStore';

export default function AnalyticsPage() {
  const { timetables, auditLogs } = useAppStore();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-500/30">
              Audit & Governance
            </span>
            <span className="text-xs text-slate-400 font-mono">Immutability Log</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mt-1">
            Analytics, Version History & Audit Log
          </h1>
          <p className="text-xs text-slate-400">
            Full compliance trail tracking timetable generation, optimization runs, and temporary emergency substitutions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Version History */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <History className="w-4 h-4 text-indigo-400" />
            Timetable Version History
          </h3>

          <div className="space-y-3">
            {timetables.map((tt) => (
              <div key={tt.id} className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100">{tt.name} ({tt.version})</span>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 rounded-full">
                    {tt.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-400 text-[11px]">
                  <span>Quality: <strong className="text-emerald-400">{tt.qualityScore}%</strong></span>
                  <span>Workload Balance: <strong className="text-indigo-400">{tt.workloadBalanceScore}%</strong></span>
                  <span className="font-mono text-[10px] text-slate-500">{new Date(tt.updatedAt).toLocaleTimeString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Log Stream */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-400" />
            Real-Time Audit Trail
          </h3>

          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-indigo-300">{log.action}</span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">{log.details}</p>
                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                  <span>User: {log.userName} ({log.role})</span>
                  {log.isTemporary && <span className="text-amber-400 font-semibold">TEMPORARY OVERRIDE</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
