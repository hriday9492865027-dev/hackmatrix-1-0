'use client';

import React from 'react';
import Link from 'next/link';
import {
  Calendar,
  AlertTriangle,
  Scale,
  FlaskConical,
  CheckCircle2,
  Users,
  Building,
  Layers,
  BookOpen,
  DoorOpen,
  Zap,
  ArrowUpRight,
  ShieldCheck,
  Activity,
  Clock,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useAppStore } from '@/lib/store/useAppStore';
import { analyzeWorkload } from '@/lib/engine/workloadOptimizer';

export default function DashboardPage() {
  const {
    timetables,
    activeTimetableId,
    faculty,
    sections,
    subjects,
    rooms,
    runTimetableGeneration,
    runWorkloadOptimization,
    triggerFacultyAbsence,
    auditLogs,
    currentRole,
  } = useAppStore();

  const activeTT = timetables.find(t => t.id === activeTimetableId) || timetables[0];
  const workloadData = analyzeWorkload(activeTT.entries, faculty);

  const handleDemoDisruption = () => {
    triggerFacultyAbsence(['fac-kumar'], 'Wednesday', '2026-08-12');
  };

  return (
    <div className="space-y-6">
      {/* Executive Hero Banner */}
      <div className="glass-card p-6 rounded-3xl border border-indigo-500/30 bg-gradient-to-br from-slate-900 via-slate-900/90 to-indigo-950/40 relative overflow-hidden shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 z-10 relative">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 text-xs font-extrabold bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-500/30 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Hackathon Showcase Ready
              </span>
              <span className="text-xs font-semibold text-slate-400">CSE Department • Semester III</span>
            </div>

            <h1 className="text-2xl lg:text-3xl font-black text-white tracking-tight">
              AcadOptima Scheduling & Workload Optimization Engine
            </h1>

            <p className="text-xs text-slate-300 leading-relaxed">
              Core Innovation Cycle: <strong className="text-indigo-300">Generate → Optimize → Disrupt → Recover → Explain</strong>. Powered by CP-SAT constraint solver rules & exact free-period matching.
            </p>
          </div>

          {/* Quick Demo Triggers */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={handleDemoDisruption}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all active:scale-95"
            >
              <AlertTriangle className="w-4 h-4" />
              Demo: Dr. Kumar Absence
            </button>

            <button
              onClick={runWorkloadOptimization}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition-all active:scale-95"
            >
              <Scale className="w-4 h-4" />
              Re-Optimize Workload
            </button>

            <button
              onClick={runTimetableGeneration}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center gap-2 transition-all"
            >
              <Zap className="w-4 h-4 text-indigo-400" />
              Generate Timetable
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-semibold">Quality Score</div>
          <div className="text-xl font-black text-emerald-400">{activeTT.qualityScore}%</div>
          <div className="text-[10px] text-slate-500">100% Hard Valid</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-semibold">Overloaded</div>
          <div className="text-xl font-black text-amber-400">{workloadData.overloadedCount} Fac</div>
          <div className="text-[10px] text-slate-500">Exceeds Cap</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-semibold">Balanced</div>
          <div className="text-xl font-black text-indigo-400">{workloadData.balancedCount} Fac</div>
          <div className="text-[10px] text-slate-500">Optimal Load</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-semibold">Underloaded</div>
          <div className="text-xl font-black text-purple-400">{workloadData.underloadedCount} Fac</div>
          <div className="text-[10px] text-slate-500">Spare Capacity</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-semibold">Sections</div>
          <div className="text-xl font-black text-white">{sections.length}</div>
          <div className="text-[10px] text-slate-500">Sec A to H</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-semibold">Faculty Total</div>
          <div className="text-xl font-black text-white">{faculty.length}</div>
          <div className="text-[10px] text-slate-500">Incl Cross-Dept</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-semibold">Room Util</div>
          <div className="text-xl font-black text-indigo-300">{activeTT.roomUtilizationScore}%</div>
          <div className="text-[10px] text-slate-500">11 Rooms</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-semibold">Active Ver</div>
          <div className="text-base font-extrabold text-slate-200 line-clamp-1">{activeTT.version}</div>
          <div className="text-[10px] text-emerald-400">Published</div>
        </div>
      </div>

      {/* Main Grid: Workload Status & Quick Action Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Workload Status Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Scale className="w-4 h-4 text-indigo-400" />
              Faculty Workload Status
            </h3>
            <Link href="/workload" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1">
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {workloadData.facultyWorkload.slice(0, 5).map((fac) => (
              <div key={fac.facultyId} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200">{fac.facultyName}</span>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                    fac.status === 'Overloaded'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      : fac.status === 'Balanced'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                  }`}>
                    {fac.status} ({fac.currentWorkload}/{fac.workloadLimit}h)
                  </span>
                </div>

                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      fac.status === 'Overloaded'
                        ? 'bg-amber-500'
                        : fac.status === 'Balanced'
                        ? 'bg-emerald-400'
                        : 'bg-purple-400'
                    }`}
                    style={{ width: `${Math.min(100, (fac.currentWorkload / fac.workloadLimit) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Navigation Cards */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Zap className="w-4 h-4 text-indigo-400" />
              AcadOptima Core Modules
            </h3>
            <span className="text-xs text-slate-400">Click to explore module</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/timetable"
              className="p-4 rounded-2xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/40 transition-all space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 group-hover:scale-110 transition-transform">
                  <Calendar className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <h4 className="font-bold text-sm text-slate-200">Multi-View Timetable Studio</h4>
              <p className="text-xs text-slate-400">
                Interactive 7-period grid with Section, Faculty, Room, and Day views.
              </p>
            </Link>

            <Link
              href="/absence"
              className="p-4 rounded-2xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 transition-all space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:scale-110 transition-transform">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <h4 className="font-bold text-sm text-slate-200">Emergency Coverage Center</h4>
              <p className="text-xs text-slate-400">
                Exact free-period candidate matching & multi-faculty substitution engine.
              </p>
            </Link>

            <Link
              href="/workload"
              className="p-4 rounded-2xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-purple-500/40 transition-all space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 group-hover:scale-110 transition-transform">
                  <Scale className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <h4 className="font-bold text-sm text-slate-200">Workload Balancer</h4>
              <p className="text-xs text-slate-400">
                Redistribute teaching load to eliminate overload while maintaining hard constraints.
              </p>
            </Link>

            <Link
              href="/simulator"
              className="p-4 rounded-2xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition-all space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-110 transition-transform">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <h4 className="font-bold text-sm text-slate-200">What-If Sandbox Simulator</h4>
              <p className="text-xs text-slate-400">
                Test hypothetical room closures, preference shifts, and section additions safely.
              </p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
