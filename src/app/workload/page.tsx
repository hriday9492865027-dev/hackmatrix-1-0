'use client';

import React, { useState } from 'react';
import { Scale, RefreshCw, CheckCircle2, AlertTriangle, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useAppStore } from '@/lib/store/useAppStore';
import { analyzeWorkload } from '@/lib/engine/workloadOptimizer';
import { OptimizationDiff } from '@/lib/engine/workloadOptimizer';

export default function WorkloadPage() {
  const { timetables, activeTimetableId, faculty, subjects, runWorkloadOptimization } = useAppStore();
  const activeTT = timetables.find(t => t.id === activeTimetableId) || timetables[0];

  const workloadData = activeTT ? analyzeWorkload(activeTT.entries, faculty) : { facultyWorkload: [], overloadedCount: 0, balancedCount: 0, underloadedCount: 0, totalAssignedHours: 0 };
  const [lastDiff, setLastDiff] = useState<OptimizationDiff | null>(null);

  const handleOptimize = () => {
    runWorkloadOptimization();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-card p-6 rounded-2xl border border-purple-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold bg-purple-500/20 text-purple-300 rounded-full border border-purple-500/30">
              Workload Engine
            </span>
            <span className="text-xs text-slate-400 font-mono">Designation Limit Enforcer</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mt-1">
            Faculty Workload Optimization & Re-Balancing
          </h1>
          <p className="text-xs text-slate-400">
            Redistribute period assignments from overloaded faculty to underloaded qualified staff while maintaining 100% hard constraints.
          </p>
        </div>

        <button
          onClick={handleOptimize}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-purple-500/25 flex items-center gap-2 transition-all active:scale-95 shrink-0"
        >
          <Scale className="w-4 h-4" />
          OPTIMIZE WORKLOAD BALANCE
        </button>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-xs text-slate-400 font-medium">Overloaded Faculty</div>
          <div className="text-2xl font-black text-amber-400">{workloadData.overloadedCount}</div>
          <div className="text-[11px] text-slate-500">Exceeds Designation Cap</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-xs text-slate-400 font-medium">Balanced Faculty</div>
          <div className="text-2xl font-black text-emerald-400">{workloadData.balancedCount}</div>
          <div className="text-[11px] text-slate-500">Within Optimal Capacity</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-xs text-slate-400 font-medium">Underloaded Faculty</div>
          <div className="text-2xl font-black text-purple-400">{workloadData.underloadedCount}</div>
          <div className="text-[11px] text-slate-500">Spare Capacity Available</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-xs text-slate-400 font-medium">Total Teaching Hours</div>
          <div className="text-2xl font-black text-indigo-300">{workloadData.totalAssignedHours}h</div>
          <div className="text-[11px] text-slate-500">Across 8 Sections</div>
        </div>
      </div>

      {/* Faculty Workload Roster */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-slate-200">Faculty Capacity & Teaching Assignment Breakdown</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase font-semibold">
                <th className="p-3">Faculty Name</th>
                <th className="p-3">Designation</th>
                <th className="p-3">Allowed Limit</th>
                <th className="p-3">Assigned Hours</th>
                <th className="p-3">Remaining Capacity</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {workloadData.facultyWorkload.map((fac) => (
                <tr key={fac.facultyId} className="hover:bg-slate-900/40 transition-colors">
                  <td className="p-3 font-bold text-slate-200">{fac.facultyName}</td>
                  <td className="p-3 text-slate-400">{fac.designation}</td>
                  <td className="p-3 font-mono font-semibold text-slate-300">{fac.workloadLimit}h / week</td>
                  <td className="p-3 font-mono font-bold text-indigo-300">{fac.currentWorkload}h</td>
                  <td className="p-3 font-mono text-slate-400">
                    {fac.remainingCapacity >= 0 ? `${fac.remainingCapacity}h spare` : `${Math.abs(fac.remainingCapacity)}h OVER`}
                  </td>
                  <td className="p-3">
                    <span className={`px-2.5 py-1 text-[11px] font-bold rounded-full border ${
                      fac.status === 'Overloaded'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        : fac.status === 'Balanced'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                    }`}>
                      {fac.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
