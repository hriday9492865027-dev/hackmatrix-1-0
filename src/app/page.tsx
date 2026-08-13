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
  Filter,
} from 'lucide-react';
import { useAppStore } from '@/lib/store/useAppStore';
import { analyzeWorkload } from '@/lib/engine/workloadOptimizer';

export default function DashboardPage() {
  const {
    timetables,
    activeTimetableId,
    faculty,
    departments,
    sections,
    subjects,
    rooms,
    runTimetableGeneration,
    runWorkloadOptimization,
    triggerFacultyAbsence,
    currentRole,
  } = useAppStore();

  const activeTT = timetables.find(t => t.id === activeTimetableId) || timetables[0];
  const overallWorkload = activeTT ? analyzeWorkload(activeTT.entries, faculty) : { 
    facultyWorkload: [], 
    overloadedCount: 0, 
    balancedCount: 0, 
    underloadedCount: 0, 
    totalAssignedHours: 0 
  };

  // Compute workload statistics grouped by branch / department
  const branchWorkloadStats = departments.map((dept) => {
    const deptFaculty = faculty.filter(f => f.homeDepartmentId === dept.id);
    const deptWorkloadEntries = overallWorkload.facultyWorkload.filter(
      w => deptFaculty.some(f => f.id === w.facultyId)
    );

    let overloaded = 0;
    let balanced = 0;
    let underloaded = 0;

    deptWorkloadEntries.forEach((w) => {
      if (w.status === 'Overloaded') overloaded++;
      else if (w.status === 'Underloaded') underloaded++;
      else balanced++;
    });

    return {
      deptId: dept.id,
      deptName: dept.name,
      deptCode: dept.code,
      totalFaculty: deptFaculty.length,
      overloaded,
      balanced,
      underloaded,
    };
  });

  const handleDemoDisruption = () => {
    triggerFacultyAbsence(['fac-kumar'], 'Wednesday', '2026-08-12');
  };

  return (
    <div className="space-y-12">
      {/* NEW HERO SECTION */}
      <div className="flex flex-col items-center text-center justify-center py-10 space-y-6">
        <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight drop-shadow-md">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-400 to-cyan-400">
            AcadOptima Scheduling
          </span>{' '}
          Model
        </h1>
        <p className="text-slate-300 max-w-2xl text-lg font-medium leading-relaxed drop-shadow-sm">
          Configure branches, register faculty, and automatically generate optimized timetables. Get balanced workload reports and absence management in seconds.
        </p>

        {/* Server/Branch Pills */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
          <button className="px-5 py-2.5 rounded-full bg-[#20233b]/80 text-slate-300 text-sm font-semibold border border-white/5 hover:bg-[#2a2e4a] transition-colors">
            Branch 1
          </button>
          <button className="px-5 py-2.5 rounded-full bg-[#2a2e4a] text-white text-sm font-semibold border border-green-500/40 shadow-[0_0_20px_-5px_rgba(34,197,94,0.3)] flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-green-400 shadow-[0_0_8px_#4ade80]"></span>
            Active Branch
          </button>
          <button className="px-5 py-2.5 rounded-full bg-[#20233b]/80 text-slate-300 text-sm font-semibold border border-white/5 hover:bg-[#2a2e4a] transition-colors">
            Branch 3
          </button>
          <button className="px-5 py-2.5 rounded-full bg-[#20233b]/80 text-slate-300 text-sm font-semibold border border-white/5 hover:bg-[#2a2e4a] transition-colors">
            Branch 4
          </button>
        </div>
      </div>

      {/* BRANCH-WISE WORKLOAD STATUS SECTION (Requirement 1) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-slate-100 flex items-center gap-2">
            <Building className="w-4 h-4 text-indigo-400" />
            Branch-Wise Faculty Workload Status
          </h2>
          <span className="text-xs text-slate-400">Calculated across all college departments</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {branchWorkloadStats.map((branch) => (
            <div
              key={branch.deptId}
              className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4 hover:border-indigo-500/30 transition-all shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-100">{branch.deptName}</h3>
                  <span className="text-[11px] font-mono text-indigo-400 font-semibold">{branch.deptCode} Branch</span>
                </div>
                <span className="px-2.5 py-1 text-xs font-bold bg-slate-900 text-slate-300 rounded-lg border border-slate-800">
                  {branch.totalFaculty} Faculty
                </span>
              </div>

              {/* Status Breakdown Counters */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
                  <div className="text-[10px] text-amber-300/80 font-bold uppercase tracking-wider">Overload</div>
                  <div className="text-lg font-black text-amber-400 mt-0.5">{branch.overloaded}</div>
                </div>

                <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30">
                  <div className="text-[10px] text-purple-300/80 font-bold uppercase tracking-wider">Underload</div>
                  <div className="text-lg font-black text-purple-400 mt-0.5">{branch.underloaded}</div>
                </div>

                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                  <div className="text-[10px] text-emerald-300/80 font-bold uppercase tracking-wider">Balanced</div>
                  <div className="text-lg font-black text-emerald-400 mt-0.5">{branch.balanced}</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1">
                <span className="text-slate-400">Total Assigned Load</span>
                <Link
                  href="/faculty"
                  className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
                >
                  View Branch Roster <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-semibold">Quality Score</div>
          <div className="text-xl font-black text-emerald-400">{activeTT?.qualityScore || 0}%</div>
          <div className="text-[10px] text-slate-500">100% Hard Valid</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-semibold">Total Overloaded</div>
          <div className="text-xl font-black text-amber-400">{overallWorkload.overloadedCount} Fac</div>
          <div className="text-[10px] text-slate-500">Exceeds Cap</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-semibold">Total Balanced</div>
          <div className="text-xl font-black text-indigo-400">{overallWorkload.balancedCount} Fac</div>
          <div className="text-[10px] text-slate-500">Optimal Load</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-semibold">Total Underloaded</div>
          <div className="text-xl font-black text-purple-400">{overallWorkload.underloadedCount} Fac</div>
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
          <div className="text-[10px] text-slate-500">Across Branches</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-semibold">Room Util</div>
          <div className="text-xl font-black text-indigo-300">{activeTT?.roomUtilizationScore || 0}%</div>
          <div className="text-[10px] text-slate-500">11 Rooms</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-semibold">Active Ver</div>
          <div className="text-base font-extrabold text-slate-200 line-clamp-1">{activeTT?.version || 'N/A'}</div>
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
            <Link href="/faculty" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1">
              Register Faculty <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {overallWorkload.facultyWorkload.slice(0, 5).map((fac) => (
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
              href="/faculty"
              className="p-4 rounded-2xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-purple-500/40 transition-all space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 group-hover:scale-110 transition-transform">
                  <Users className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <h4 className="font-bold text-sm text-slate-200">Register Faculty Directory</h4>
              <p className="text-xs text-slate-400">
                View all registered faculty, filter by branch, and add new teachers with designation caps.
              </p>
            </Link>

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
          </div>
        </div>
      </div>
    </div>
  );
}
