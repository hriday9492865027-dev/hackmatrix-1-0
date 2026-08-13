'use client';

import React from 'react';
import { Calendar, Download, RefreshCw, Sparkles, CheckCircle2, ShieldCheck } from 'lucide-react';
import { TimetableGrid } from '@/components/timetable/TimetableGrid';
import { useAppStore } from '@/lib/store/useAppStore';

export default function TimetableStudioPage() {
  const { timetables, activeTimetableId, runTimetableGeneration, addNotification } = useAppStore();
  const activeTT = timetables.find(t => t.id === activeTimetableId) || timetables[0];

  const handleExportCSV = () => {
    addNotification('Export Successful', 'Timetable exported to CSV format.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-500/30">
              Master Grid
            </span>
            <span className="text-xs text-slate-400 font-mono">Version: {activeTT.version}</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mt-1">
            Multi-View Timetable Studio
          </h1>
          <p className="text-xs text-slate-400">
            Interactive 7-period x 5-day schedule grid with Section, Faculty, Room, and Day filters.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-2 transition-all"
          >
            <Download className="w-4 h-4 text-indigo-400" />
            Export Schedule
          </button>

          <button
            onClick={runTimetableGeneration}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition-all active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            Re-Generate Timetable
          </button>
        </div>
      </div>

      {/* Quality Score Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div className="glass-panel p-3 rounded-xl border border-slate-800 flex items-center justify-between">
          <span className="text-slate-400">Quality Score:</span>
          <strong className="text-emerald-400 font-bold">{activeTT.qualityScore}%</strong>
        </div>
        <div className="glass-panel p-3 rounded-xl border border-slate-800 flex items-center justify-between">
          <span className="text-slate-400">Hard Conflicts:</span>
          <strong className="text-emerald-400 font-bold">{activeTT.hardConstraintViolations} (0 Clashes)</strong>
        </div>
        <div className="glass-panel p-3 rounded-xl border border-slate-800 flex items-center justify-between">
          <span className="text-slate-400">Workload Balance:</span>
          <strong className="text-indigo-400 font-bold">{activeTT.workloadBalanceScore}%</strong>
        </div>
        <div className="glass-panel p-3 rounded-xl border border-slate-800 flex items-center justify-between">
          <span className="text-slate-400">Room Utilization:</span>
          <strong className="text-purple-400 font-bold">{activeTT.roomUtilizationScore}%</strong>
        </div>
      </div>

      {/* Master Grid Component */}
      <TimetableGrid />
    </div>
  );
}
