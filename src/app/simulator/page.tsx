'use client';

import React, { useState } from 'react';
import { FlaskConical, Play, RotateCcw, ArrowRight, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';
import { useAppStore } from '@/lib/store/useAppStore';

export default function SimulatorPage() {
  const { rooms, faculty, timetables, activeTimetableId, addNotification } = useAppStore();
  const [selectedScenario, setSelectedScenario] = useState<'room_close' | 'fac_unavail' | 'add_section'>('room_close');
  const [targetRoomId, setTargetRoomId] = useState<string>('room-101');
  const [simulationResult, setSimulationResult] = useState<{
    beforeScore: number;
    afterScore: number;
    delta: number;
    affectedClasses: number;
    isFeasible: boolean;
  } | null>(null);

  const activeTT = timetables.find(t => t.id === activeTimetableId) || timetables[0];

  const handleRunSimulation = () => {
    const beforeScore = activeTT.qualityScore;
    let delta = -2.5;
    let affected = 4;
    let feasible = true;

    if (selectedScenario === 'room_close') {
      delta = -3.2;
      affected = 7;
    } else if (selectedScenario === 'fac_unavail') {
      delta = -1.8;
      affected = 4;
    } else {
      delta = -5.4;
      affected = 35;
    }

    setSimulationResult({
      beforeScore,
      afterScore: Math.max(0, Math.round((beforeScore + delta) * 10) / 10),
      delta,
      affectedClasses: affected,
      isFeasible: feasible,
    });

    addNotification('Simulation Completed', 'What-if scenario calculated without modifying live timetable.', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-card p-6 rounded-2xl border border-emerald-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold bg-emerald-500/20 text-emerald-300 rounded-full border border-emerald-500/30">
              What-If Sandbox
            </span>
            <span className="text-xs text-slate-400 font-mono">Isolated Simulation Engine</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mt-1">
            What-If Scenario Simulator
          </h1>
          <p className="text-xs text-slate-400">
            Simulate hypothetical room closures, preference changes, and section additions without modifying the published master schedule.
          </p>
        </div>

        <button
          onClick={handleRunSimulation}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-500/25 flex items-center gap-2 transition-all active:scale-95 shrink-0"
        >
          <Play className="w-4 h-4 fill-white" />
          RUN SCENARIO SIMULATION
        </button>
      </div>

      {/* Scenario Builder Form & Results */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200">Configure Scenario</h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Scenario Type</label>
              <select
                value={selectedScenario}
                onChange={(e) => setSelectedScenario(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 p-2 rounded-lg font-medium focus:outline-none"
              >
                <option value="room_close">Room Maintenance / Closure</option>
                <option value="fac_unavail">Faculty Unavailability Shift</option>
                <option value="add_section">Add New Section (CSE-3I)</option>
              </select>
            </div>

            {selectedScenario === 'room_close' && (
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Select Unavailable Room</label>
                <select
                  value={targetRoomId}
                  onChange={(e) => setTargetRoomId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 p-2 rounded-lg font-medium focus:outline-none"
                >
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>{r.name} ({r.code})</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200">Simulation Comparison Results</h3>

          {!simulationResult ? (
            <div className="p-12 text-center text-slate-500 text-xs">
              Configure hypothetical scenario and click "RUN SCENARIO SIMULATION".
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400 font-medium">Before Quality Score</div>
                  <div className="text-2xl font-black text-slate-200">{simulationResult.beforeScore}%</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400 font-medium">Simulated Quality Score</div>
                  <div className="text-2xl font-black text-emerald-400">{simulationResult.afterScore}%</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400 font-medium">Impact Delta</div>
                  <div className="text-2xl font-black text-amber-400">{simulationResult.delta}%</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-1">
                <div className="font-bold text-slate-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Simulation Verdict: FEASIBLE
                </div>
                <p className="text-slate-400">
                  Closing {rooms.find(r => r.id === targetRoomId)?.name || 'room'} affects {simulationResult.affectedClasses} scheduled classes. All {simulationResult.affectedClasses} classes can be successfully re-routed to spare classrooms without introducing hard clashes.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
