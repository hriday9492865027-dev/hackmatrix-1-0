'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  UserCheck,
  CheckCircle2,
  XCircle,
  Sparkles,
  Clock,
  ArrowRight,
  ShieldAlert,
  Sliders,
  ChevronDown,
  Info,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { useAppStore } from '@/lib/store/useAppStore';
import { DayOfWeek } from '@/lib/types';
import { DAYS } from '@/lib/data/seedData';

export function EmergencyCoverageCenter() {
  const {
    faculty,
    triggerFacultyAbsence,
    applyAbsenceSolution,
    activeAbsenceSolution,
    temporaryOverrides,
    clearTemporaryOverrides,
  } = useAppStore();

  const [selectedFacultyIds, setSelectedFacultyIds] = useState<string[]>(['fac-kumar']);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Wednesday');
  const [selectedDate, setSelectedDate] = useState<string>('2026-08-12');
  const [expandedCandidateClassId, setExpandedCandidateClassId] = useState<string | null>(null);

  const handleToggleFaculty = (facId: string) => {
    if (selectedFacultyIds.includes(facId)) {
      if (selectedFacultyIds.length > 1) {
        setSelectedFacultyIds(selectedFacultyIds.filter(id => id !== facId));
      }
    } else {
      setSelectedFacultyIds([...selectedFacultyIds, facId]);
    }
  };

  const handleRunAbsenceSolver = () => {
    triggerFacultyAbsence(selectedFacultyIds, selectedDay, selectedDate);
  };

  const handleApplySolution = () => {
    if (activeAbsenceSolution) {
      applyAbsenceSolution(activeAbsenceSolution);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Showcase Banner */}
      <div className="glass-card p-6 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-slate-900 via-slate-900/90 to-amber-950/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="space-y-1 z-10">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold bg-amber-500/20 text-amber-400 rounded-full border border-amber-500/40 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> Emergency Coverage Center
            </span>
            <span className="text-xs font-semibold text-slate-400">Core Innovation Story</span>
          </div>
          <h2 className="text-xl font-extrabold text-white tracking-tight">
            Exact Free-Period Matching & Dynamic Substitution
          </h2>
          <p className="text-xs text-slate-400 max-w-2xl">
            Simulate faculty disruptions. Our engine checks who is genuinely <strong className="text-emerald-400">FREE at the exact period</strong>, solves candidate collisions globally for multiple absences, and preserves permanent timetable integrity.
          </p>
        </div>

        <div className="flex items-center gap-3 z-10 shrink-0">
          {temporaryOverrides.length > 0 && (
            <button
              onClick={clearTemporaryOverrides}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 flex items-center gap-2 transition-all"
            >
              <RotateCcw className="w-4 h-4 text-slate-400" />
              Restore Permanent Timetable
            </button>
          )}

          <button
            onClick={handleRunAbsenceSolver}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-extrabold text-xs shadow-lg shadow-amber-500/25 flex items-center gap-2 transition-all active:scale-95"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            TRIGGER DISRUPTION & FIND REPLACEMENTS
          </button>
        </div>
      </div>

      {/* Step 1 & Configuration Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Disruption Parameters Panel */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-400" />
              1. Disruption Parameters
            </h3>
            <span className="text-[10px] font-semibold text-slate-400">Multi-Faculty Support</span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Target Day & Date</label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={selectedDay}
                  onChange={(e) => setSelectedDay(e.target.value as DayOfWeek)}
                  className="bg-slate-900 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium focus:outline-none"
                >
                  {DAYS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>

                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Select Absent Faculty ({selectedFacultyIds.length} Selected)
              </label>
              <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                {faculty.map((fac) => {
                  const isSelected = selectedFacultyIds.includes(fac.id);
                  return (
                    <button
                      key={fac.id}
                      onClick={() => handleToggleFaculty(fac.id)}
                      className={`w-full text-left p-2.5 rounded-xl text-xs flex items-center justify-between border transition-all ${
                        isSelected
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-200 font-semibold'
                          : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-slate-200">{fac.name}</div>
                        <div className="text-[10px] text-slate-400">{fac.designation} • {fac.homeDepartmentId.toUpperCase()}</div>
                      </div>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-amber-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Global Feasibility & Summary */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              2. Emergency Feasibility Matrix
            </h3>
            {activeAbsenceSolution && (
              <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${
                activeAbsenceSolution.status === 'FEASIBLE'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              }`}>
                Coverage: {activeAbsenceSolution.coveragePercentage}% ({activeAbsenceSolution.status})
              </span>
            )}
          </div>

          {!activeAbsenceSolution ? (
            <div className="p-12 text-center text-slate-500 text-xs space-y-2">
              <Sparkles className="w-8 h-8 text-amber-400/50 mx-auto animate-pulse" />
              <p className="font-semibold text-slate-300">No Disruption Triggered Yet</p>
              <p>Select absent faculty members on the left and click "TRIGGER DISRUPTION".</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Summary KPIs */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div className="text-xs text-slate-400 font-medium">Affected Classes</div>
                  <div className="text-xl font-black text-amber-400">{activeAbsenceSolution.totalAffectedClasses}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div className="text-xs text-slate-400 font-medium">Covered Classes</div>
                  <div className="text-xl font-black text-emerald-400">{activeAbsenceSolution.coveredClassesCount}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div className="text-xs text-slate-400 font-medium">Uncovered</div>
                  <div className="text-xl font-black text-rose-400">{activeAbsenceSolution.uncoveredClassesCount}</div>
                </div>
              </div>

              {/* Action Button */}
              {activeAbsenceSolution.coveredClassesCount > 0 && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                  <div className="text-xs text-emerald-300 font-medium">
                    Solution ready. Apply temporary substitutes to active timetable?
                  </div>
                  <button
                    onClick={handleApplySolution}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
                  >
                    Apply Substitution Overrides
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Step 3: Affected Classes & Candidate Scoring Table */}
      {activeAbsenceSolution && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-indigo-400" />
            3. Exact Free-Period Candidate Evaluation & Scoring
          </h3>

          <div className="space-y-3">
            {activeAbsenceSolution.affectedClasses.map((ac) => {
              const isExpanded = expandedCandidateClassId === ac.entryId;

              return (
                <div key={ac.entryId} className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
                  <div className="p-4 flex flex-wrap items-center justify-between gap-3 bg-slate-900/60">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-bold text-xs">
                        {ac.sectionName}
                      </div>
                      <div>
                        <div className="font-bold text-slate-100 text-sm">{ac.subjectName}</div>
                        <div className="text-xs text-slate-400">
                          {ac.day} Period {ac.period} • Absent: <strong className="text-amber-400">{ac.originalFacultyName}</strong> • Room {ac.roomName}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {ac.isCovered ? (
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          Sub: {ac.selectedReplacementFacultyName}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold">
                          <XCircle className="w-4 h-4 text-rose-400" />
                          Uncovered
                        </div>
                      )}

                      <button
                        onClick={() => setExpandedCandidateClassId(isExpanded ? null : ac.entryId)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center gap-1.5"
                      >
                        <span>Candidates ({ac.eligibleCandidates.length})</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Candidate Inspection Matrix */}
                  {isExpanded && (
                    <div className="p-4 bg-slate-950/40 border-t border-slate-800 space-y-3">
                      <div className="text-xs font-semibold text-slate-400">
                        Exact Period Availability & Scoring Breakdown:
                      </div>

                      <div className="space-y-2">
                        {ac.eligibleCandidates.map((cand) => (
                          <div
                            key={cand.facultyId}
                            className={`p-3 rounded-xl border text-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3 ${
                              cand.facultyId === ac.selectedReplacementFacultyId
                                ? 'bg-indigo-950/30 border-indigo-500/50 text-indigo-100 ring-1 ring-indigo-500/30'
                                : 'bg-slate-900/60 border-slate-800/80 text-slate-300'
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-100 text-xs">{cand.facultyName}</span>
                                {cand.facultyId === ac.selectedReplacementFacultyId && (
                                  <span className="px-2 py-0.5 text-[9px] font-bold bg-indigo-500 text-white rounded-full">
                                    SELECTED #1
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-400">{cand.explanation}</p>
                            </div>

                            <div className="flex items-center gap-3 text-[11px] font-mono shrink-0">
                              <span className={`px-2 py-1 rounded border font-semibold ${cand.isExactPeriodFree ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border-rose-500/30'}`}>
                                Free: {cand.isExactPeriodFree ? 'YES' : 'NO'}
                              </span>
                              <span className="px-2 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700">
                                Workload: {cand.currentWorkload}/{cand.workloadLimit}h
                              </span>
                              <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-bold text-xs">
                                Score: {cand.totalScore}/100
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
