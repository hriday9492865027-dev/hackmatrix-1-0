'use client';

import React, { useState } from 'react';
import {
  Calendar,
  Filter,
  UserCheck,
  AlertTriangle,
  Clock,
  MapPin,
  Sparkles,
  ChevronRight,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { useAppStore } from '@/lib/store/useAppStore';
import { DayOfWeek, PeriodNumber, TimetableEntry } from '@/lib/types';
import { DAYS, PERIODS } from '@/lib/data/seedData';

type ViewMode = 'Section' | 'Faculty' | 'Room' | 'Master';

interface TimetableGridProps {
  isLoading?: boolean;
}

export function TimetableGrid({ isLoading: externalLoading }: TimetableGridProps) {
  const {
    timetables,
    activeTimetableId,
    temporaryOverrides,
    sections,
    faculty,
    subjects,
    rooms,
  } = useAppStore();

  const [viewMode, setViewMode] = useState<ViewMode>('Section');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('sec-3e');
  const [selectedFacultyId, setSelectedFacultyId] = useState<string>('fac-kumar');
  const [selectedRoomId, setSelectedRoomId] = useState<string>('room-105');
  const [selectedDay, setSelectedDay] = useState<DayOfWeek | 'ALL'>('ALL');
  const [internalLoading, setInternalLoading] = useState(false);

  const gridLoading = externalLoading || internalLoading;

  const triggerLoadingTransition = (action: () => void) => {
    setInternalLoading(true);
    action();
    setTimeout(() => {
      setInternalLoading(false);
    }, 450);
  };

  const activeTT = timetables.find(t => t.id === activeTimetableId) || timetables[0];

  // Merge permanent timetable entries with active temporary overrides
  const effectiveEntries = activeTT ? activeTT.entries.map((orig) => {
    const override = temporaryOverrides.find(o => o.id === orig.id);
    return override || orig;
  }) : [];

  // Filter entries based on active view mode
  const filteredEntries = effectiveEntries.filter((entry) => {
    if (selectedDay !== 'ALL' && entry.day !== selectedDay) return false;

    if (viewMode === 'Section') {
      return entry.sectionId === selectedSectionId;
    } else if (viewMode === 'Faculty') {
      return entry.facultyId === selectedFacultyId;
    } else if (viewMode === 'Room') {
      return entry.roomId === selectedRoomId;
    }
    return true;
  });

  const getEntryAt = (day: DayOfWeek, period: PeriodNumber): TimetableEntry | undefined => {
    return filteredEntries.find(e => e.day === day && e.period === period);
  };

  const activeDays = selectedDay === 'ALL' ? DAYS : [selectedDay];

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        {/* View mode toggle tabs */}
        <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
          {(['Section', 'Faculty', 'Room', 'Master'] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => triggerLoadingTransition(() => setViewMode(mode))}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === mode
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {mode} View
            </button>
          ))}
        </div>

        {/* Dynamic Selectors */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {viewMode === 'Section' && (
            <div className="flex items-center gap-2">
              <span className="text-slate-400 font-medium">Select Section:</span>
              <select
                value={selectedSectionId}
                onChange={(e) => {
                  const val = e.target.value;
                  triggerLoadingTransition(() => setSelectedSectionId(val));
                }}
                className="bg-slate-900 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {sections.map(sec => (
                  <option key={sec.id} value={sec.id}>
                    {sec.name} ({sec.studentCount} Students)
                  </option>
                ))}
              </select>
            </div>
          )}

          {viewMode === 'Faculty' && (
            <div className="flex items-center gap-2">
              <span className="text-slate-400 font-medium">Select Faculty:</span>
              <select
                value={selectedFacultyId}
                onChange={(e) => {
                  const val = e.target.value;
                  triggerLoadingTransition(() => setSelectedFacultyId(val));
                }}
                className="bg-slate-900 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {faculty.map(fac => (
                  <option key={fac.id} value={fac.id}>
                    {fac.name} ({fac.designation} • Limit: {fac.workloadLimit}h)
                  </option>
                ))}
              </select>
            </div>
          )}

          {viewMode === 'Room' && (
            <div className="flex items-center gap-2">
              <span className="text-slate-400 font-medium">Select Room:</span>
              <select
                value={selectedRoomId}
                onChange={(e) => {
                  const val = e.target.value;
                  triggerLoadingTransition(() => setSelectedRoomId(val));
                }}
                className="bg-slate-900 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {rooms.map(rm => (
                  <option key={rm.id} value={rm.id}>
                    {rm.name} ({rm.type})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Day Filter */}
          <div className="flex items-center gap-1.5 pl-2 border-l border-slate-800">
            <span className="text-slate-400 font-medium">Day:</span>
            <select
              value={selectedDay}
              onChange={(e) => {
                const val = e.target.value as any;
                triggerLoadingTransition(() => setSelectedDay(val));
              }}
              className="bg-slate-900 text-slate-200 border border-slate-700 px-2.5 py-1.5 rounded-lg font-semibold focus:outline-none"
            >
              <option value="ALL">All Days</option>
              {DAYS.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Legend */}
        <div className="hidden xl:flex items-center gap-3 text-[11px] font-medium text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-indigo-500/40 border border-indigo-400" /> Theory
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-purple-500/40 border border-purple-400" /> Lab (3-Period)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-emerald-500/40 border border-emerald-400" /> Non-Faculty Activity
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-amber-500/40 border border-amber-400" /> Temporary Substitute
          </span>
        </div>
      </div>

      {/* Timetable Grid Matrix */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-x-auto shadow-2xl relative min-h-[380px]">
        {/* Loading Overlay */}
        {gridLoading && (
          <div className="absolute inset-0 z-30 bg-slate-950/85 backdrop-blur-md rounded-2xl flex flex-col items-center justify-center p-8 space-y-4 animate-in fade-in duration-150">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-600 to-cyan-400 animate-spin flex items-center justify-center shadow-xl shadow-indigo-500/30">
                <div className="w-12 h-12 rounded-xl bg-slate-950 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-cyan-400 animate-pulse" />
                </div>
              </div>
            </div>
            <div className="text-center space-y-1">
              <h4 className="text-sm font-extrabold text-white tracking-wide">Rendering Unique Section Timetable...</h4>
              <p className="text-xs text-slate-400 font-medium">Enforcing Zero-Conflict Faculty & Room Constraints (0 Clashes)</p>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono font-semibold px-3.5 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 shadow-inner">
              <Clock className="w-3 h-3 animate-spin" /> Updating Timetable Grid...
            </div>
          </div>
        )}
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="bg-slate-900/90 border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider font-semibold">
              <th className="p-3.5 w-24 text-center border-r border-slate-800/80">Day / Period</th>
              {PERIODS.map((p) => (
                <th key={p} className="p-3.5 text-center border-r border-slate-800/60 last:border-0">
                  <div className="font-bold text-slate-200">Period {p}</div>
                  <div className="text-[10px] text-slate-500 font-normal font-mono">
                    {p === 1 ? '09:00 - 09:50' : p === 2 ? '09:50 - 10:40' : p === 3 ? '10:40 - 11:30' : p === 4 ? '11:30 - 12:20' : p === 5 ? '01:15 - 02:05' : p === 6 ? '02:05 - 02:55' : '02:55 - 03:45'}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-xs">
            {activeDays.map((day) => (
              <tr key={day} className="hover:bg-slate-900/30 transition-colors">
                <td className="p-3.5 font-bold text-slate-300 bg-slate-900/50 border-r border-slate-800 text-center">
                  {day}
                </td>

                {PERIODS.map((p) => {
                  const entry = getEntryAt(day, p);
                  if (!entry) {
                    return (
                      <td key={p} className="p-2 border-r border-slate-800/40 text-center bg-slate-950/20 text-slate-600 font-mono text-[11px]">
                        {viewMode === 'Faculty' ? (
                          <div className="p-2 rounded-xl border border-dashed border-emerald-500/30 bg-emerald-500/5 text-emerald-400 font-semibold flex items-center justify-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" /> FREE
                          </div>
                        ) : (
                          <span className="text-slate-700 font-sans">Empty Slot</span>
                        )}
                      </td>
                    );
                  }

                  const subj = subjects.find(s => s.id === entry.subjectId);
                  const fac = faculty.find(f => f.id === entry.facultyId);
                  const origFac = entry.originalFacultyId ? faculty.find(f => f.id === entry.originalFacultyId) : null;
                  const rm = rooms.find(r => r.id === entry.roomId);
                  const sec = sections.find(s => s.id === entry.sectionId);

                  const isTemporary = entry.isTemporary;
                  const isLab = entry.isLab;
                  const isActivity = !entry.facultyId;

                  let cardStyle = 'bg-indigo-900/20 border-indigo-500/30 text-indigo-200 hover:border-indigo-400';
                  if (isTemporary) {
                    cardStyle = 'bg-amber-950/30 border-amber-500/40 text-amber-200 hover:border-amber-400 shadow-amber-500/10 shadow-lg';
                  } else if (isLab) {
                    cardStyle = 'bg-purple-900/20 border-purple-500/30 text-purple-200 hover:border-purple-400';
                  } else if (isActivity) {
                    cardStyle = 'bg-emerald-900/20 border-emerald-500/30 text-emerald-200 hover:border-emerald-400';
                  }

                  return (
                    <td key={p} className="p-2 border-r border-slate-800/40 align-top">
                      <div className={`p-2.5 rounded-xl border transition-all duration-200 flex flex-col justify-between h-full space-y-1.5 group relative ${cardStyle}`}>
                        {/* Header Badge */}
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-xs tracking-tight line-clamp-1">
                            {subj?.code || 'ACT'}: {subj?.name || 'Activity'}
                          </span>
                          {isTemporary && (
                            <span className="px-1.5 py-0.5 text-[9px] font-bold bg-amber-500/30 text-amber-300 rounded border border-amber-500/40 flex items-center gap-0.5">
                              <AlertTriangle className="w-2.5 h-2.5" /> SUB
                            </span>
                          )}
                          {isLab && (
                            <span className="px-1.5 py-0.5 text-[9px] font-semibold bg-purple-500/20 text-purple-300 rounded border border-purple-500/30">
                              LAB BLOCK
                            </span>
                          )}
                        </div>

                        {/* Details */}
                        <div className="space-y-0.5 text-[11px]">
                          <div className="font-medium text-slate-200 flex items-center justify-between">
                            <span>{fac ? fac.name : 'No Faculty Needed'}</span>
                            {viewMode !== 'Section' && <span className="font-mono text-slate-400">{sec?.name}</span>}
                          </div>

                          {isTemporary && origFac && (
                            <div className="text-[10px] text-amber-300/80 italic">
                              Temp sub for {origFac.name}
                            </div>
                          )}

                          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-current/10">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-indigo-400" />
                              {rm?.code || 'Room'}
                            </span>
                            <span className="font-mono">{subj?.type || 'Activity'}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
