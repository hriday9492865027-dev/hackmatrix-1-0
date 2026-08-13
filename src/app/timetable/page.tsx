'use client';

import React, { useState, useCallback } from 'react';
import {
  Calendar,
  Users,
  Plus,
  RefreshCw,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  Building,
  Filter,
  X,
  BookOpen,
  Layers,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Clock,
  ShieldCheck,
  Loader2,
  Zap,
  Bot,
  Download,
} from 'lucide-react';
import { TimetableGrid } from '@/components/timetable/TimetableGrid';
import { useAppStore } from '@/lib/store/useAppStore';
import { analyzeWorkload } from '@/lib/engine/workloadOptimizer';
import { SubjectType } from '@/lib/types';
import {
  generateTimetableWithAI,
  AIGenerationResult,
  AISectionTimetable,
  AITimetableSlot,
  setRuntimeApiKey,
} from '@/lib/ai/openRouterService';

type MainTabMode = 'CLASS_TIMETABLE' | 'FACULTY_TIMETABLE';

interface WizardSubject {
  code: string;
  name: string;
  type: 'Theory' | 'Lab' | 'Activity';
  hoursPerWeek: number;
  relatedDeptIds: string[];
  assignedFacultyId?: string;
}

const DAYS_SHORT = ['MON', 'TUE', 'WED', 'THU', 'FRI'] as const;
const PERIODS_LIST = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'] as const;

// Color mapping for subject codes in the grid
const SUBJECT_COLORS: Record<string, string> = {};
const COLOR_PALETTE = [
  'from-indigo-600/80 to-indigo-800/80 text-indigo-100',
  'from-purple-600/80 to-purple-800/80 text-purple-100',
  'from-violet-600/80 to-violet-800/80 text-violet-100',
  'from-fuchsia-600/80 to-fuchsia-800/80 text-fuchsia-100',
  'from-blue-600/80 to-blue-800/80 text-blue-100',
  'from-cyan-600/80 to-cyan-800/80 text-cyan-100',
  'from-teal-600/80 to-teal-800/80 text-teal-100',
  'from-emerald-600/80 to-emerald-800/80 text-emerald-100',
  'from-amber-600/80 to-amber-800/80 text-amber-100',
  'from-orange-600/80 to-orange-800/80 text-orange-100',
  'from-rose-600/80 to-rose-800/80 text-rose-100',
  'from-pink-600/80 to-pink-800/80 text-pink-100',
];
let colorIndex = 0;
function getSubjectColor(code: string): string {
  if (!SUBJECT_COLORS[code]) {
    SUBJECT_COLORS[code] = COLOR_PALETTE[colorIndex % COLOR_PALETTE.length];
    colorIndex++;
  }
  return SUBJECT_COLORS[code];
}

export default function TimetableStudioPage() {
  const {
    timetables,
    activeTimetableId,
    departments,
    sections,
    faculty,
    subjects,
    rooms,
    selectedDepartmentId,
    setSelectedDepartmentId,
    reassignFacultyInTimetable,
    createCustomBranchTimetable,
    addNotification,
  } = useAppStore();

  const [mainTab, setMainTab] = useState<MainTabMode>('CLASS_TIMETABLE');
  const [selectedBranchId, setSelectedBranchId] = useState<string>(selectedDepartmentId || 'dept-cse');

  // AI Generation State
  const [isAIGenerating, setIsAIGenerating] = useState(false);
  const [aiProgress, setAIProgress] = useState('');
  const [aiResult, setAIResult] = useState<AIGenerationResult | null>(null);
  const [aiError, setAIError] = useState<string | null>(null);
  const [showAITimetable, setShowAITimetable] = useState(false);
  const [aiApiKeyInput, setAiApiKeyInput] = useState('');
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);

  // Modals state
  const [isFacultyChangeModalOpen, setIsFacultyChangeModalOpen] = useState(false);
  const [isCreateWizardOpen, setIsCreateWizardOpen] = useState(false);

  // Faculty Change Form State
  const [fcSectionId, setFcSectionId] = useState<string>('');
  const [fcSubjectId, setFcSubjectId] = useState<string>('');
  const [fcTargetBranchId, setFcTargetBranchId] = useState<string>('ALL');
  const [fcNewFacultyId, setFcNewFacultyId] = useState<string>('');

  // Create New Timetable Wizard State
  const [wizStep, setWizStep] = useState<1 | 2 | 3 | 4>(1);
  const [wizBranchId, setWizBranchId] = useState<string>('dept-cse');
  const [wizSectionCount, setWizSectionCount] = useState<number>(4);

  const [wizSubjects, setWizSubjects] = useState<WizardSubject[]>([
    { code: 'CS301', name: 'Data Structures & Algorithms', type: 'Theory', hoursPerWeek: 4, relatedDeptIds: ['dept-cse'] },
    { code: 'CS302', name: 'Database Management Systems', type: 'Theory', hoursPerWeek: 4, relatedDeptIds: ['dept-cse'] },
    { code: 'CS301L', name: 'Data Structures Lab', type: 'Lab', hoursPerWeek: 3, relatedDeptIds: ['dept-cse'] },
    { code: 'ACT01', name: 'Sports & Athletics', type: 'Activity', hoursPerWeek: 2, relatedDeptIds: ['dept-cse'] },
    { code: 'ACT02', name: 'Library & Self Study', type: 'Activity', hoursPerWeek: 2, relatedDeptIds: ['dept-cse'] },
  ]);

  const [newSubjCode, setNewSubjCode] = useState('');
  const [newSubjName, setNewSubjName] = useState('');
  const [newSubjType, setNewSubjType] = useState<'Theory' | 'Lab' | 'Activity'>('Theory');
  const [newSubjHours, setNewSubjHours] = useState(4);
  const [newSubjDepts, setNewSubjDepts] = useState<string[]>(['dept-cse']);
  const [wizSelectedFacultyDepts, setWizSelectedFacultyDepts] = useState<string[]>(['dept-cse', 'dept-bsh']);

  const activeTT = timetables.find(t => t.id === activeTimetableId) || timetables[0];
  const workloadAnalysis = activeTT ? analyzeWorkload(activeTT.entries, faculty) : { facultyWorkload: [], overloadedCount: 0, balancedCount: 0, underloadedCount: 0, totalAssignedHours: 0 };
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const wizardSectionLabels = alphabet.slice(0, wizSectionCount);

  const facultyWorkloadLookup = new Map(
    workloadAnalysis.facultyWorkload.map(w => [w.facultyId, w])
  );

  const underloadedFaculty = faculty.filter((fac) => {
    const wl = facultyWorkloadLookup.get(fac.id);
    const current = wl ? wl.currentWorkload : fac.currentWorkload;
    return current < fac.workloadLimit;
  });

  // ===== AI TIMETABLE GENERATION =====
  const handleAIGenerate = useCallback(async () => {
    // Set runtime API key if user provided one
    if (aiApiKeyInput.trim()) {
      setRuntimeApiKey(aiApiKeyInput.trim());
    }

    setIsAIGenerating(true);
    setAIError(null);
    setAIProgress('Initializing AI engine...');

    const selectedBranch = departments.find(d => d.id === selectedBranchId);
    if (!selectedBranch) {
      setAIError('Please select a valid branch.');
      setIsAIGenerating(false);
      return;
    }

    const branchSections = sections.filter(s => s.departmentId === selectedBranchId);
    const sectionLabels = branchSections.length > 0
      ? branchSections.map(s => s.name.split('-').pop() || s.name)
      : ['A', 'B', 'C', 'D'];

    // Build subject info from store
    const branchSubjects = subjects.filter(
      s => s.departmentId === selectedBranchId || s.qualifiedFacultyIds.some(fid => faculty.find(f => f.id === fid)?.homeDepartmentId === selectedBranchId)
    );

    const subjectInfos = branchSubjects.map(s => ({
      code: s.code,
      name: s.name,
      type: s.type,
      hoursPerWeek: s.weeklySessions,
      qualifiedFaculty: s.qualifiedFacultyIds.map(fid => faculty.find(f => f.id === fid)?.name || fid),
    }));

    // Build faculty pool
    const facultyPool = faculty
      .filter(f => f.homeDepartmentId === selectedBranchId || f.teachingDepartmentIds.includes(selectedBranchId))
      .map(f => {
        const wl = facultyWorkloadLookup.get(f.id);
        const dept = departments.find(d => d.id === f.homeDepartmentId);
        return {
          id: f.id,
          name: f.name,
          designation: f.designation,
          branch: dept?.code || 'N/A',
          workloadLimit: f.workloadLimit,
          currentWorkload: wl ? wl.currentWorkload : f.currentWorkload,
          expertise: f.subjectsExpertise.map(sid => subjects.find(s => s.id === sid)?.code || sid),
        };
      });

    try {
      const result = await generateTimetableWithAI(
        selectedBranch.code,
        selectedBranch.name,
        sectionLabels,
        subjectInfos,
        facultyPool,
        (msg) => setAIProgress(msg)
      );

      setAIResult(result);
      setShowAITimetable(true);
      setAIProgress('');
      addNotification(
        'AI Timetable Generated',
        `Generated ${result.sections.length} section timetables for ${selectedBranch.code} using AI with workload optimization.`,
        'success'
      );
    } catch (err: any) {
      setAIError(err.message || 'AI generation failed.');
    } finally {
      setIsAIGenerating(false);
    }
  }, [selectedBranchId, departments, sections, subjects, faculty, facultyWorkloadLookup, addNotification]);

  const handleFacultyChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fcSectionId || !fcSubjectId || !fcNewFacultyId) {
      alert('Please select a section, subject, and replacement faculty.');
      return;
    }
    reassignFacultyInTimetable(fcSectionId, fcSubjectId, fcNewFacultyId);
    setIsFacultyChangeModalOpen(false);
  };

  const handleAddWizardSubject = () => {
    if (!newSubjName.trim() || !newSubjCode.trim()) return;
    setWizSubjects([
      ...wizSubjects,
      {
        code: newSubjCode.trim().toUpperCase(),
        name: newSubjName.trim(),
        type: newSubjType,
        hoursPerWeek: Number(newSubjHours),
        relatedDeptIds: newSubjDepts,
      },
    ]);
    setNewSubjCode('');
    setNewSubjName('');
  };

  const handleFinalizeCreateTimetable = () => {
    createCustomBranchTimetable(wizBranchId, wizardSectionLabels, wizSubjects);
    setIsCreateWizardOpen(false);
    setWizStep(1);
  };

  // ===== RENDER AI TIMETABLE GRID (matching the image format exactly) =====
  const renderAITimetableGrid = (sectionTT: AISectionTimetable) => {
    return (
      <div className="overflow-x-auto rounded-2xl border border-purple-500/30 shadow-2xl shadow-purple-500/10">
        <table className="w-full border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-gradient-to-r from-purple-800 to-indigo-800">
              <th className="p-3.5 text-center text-xs font-bold text-purple-100 uppercase tracking-wider border-r border-purple-600/50 w-20">
                Day
              </th>
              {PERIODS_LIST.map((p) => (
                <th key={p} className="p-3.5 text-center text-xs font-bold text-purple-100 uppercase tracking-wider border-r border-purple-600/50 last:border-r-0">
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAYS_SHORT.map((day, dayIdx) => {
              const dayGrid = sectionTT.grid?.[day];
              return (
                <tr
                  key={day}
                  className={`transition-colors ${dayIdx % 2 === 0 ? 'bg-purple-950/40' : 'bg-indigo-950/30'} hover:bg-purple-900/30`}
                >
                  <td className="p-3.5 text-center font-extrabold text-sm text-purple-200 border-r border-purple-700/40 bg-purple-900/50">
                    {day}
                  </td>
                  {PERIODS_LIST.map((period) => {
                    const slot: AITimetableSlot | undefined = dayGrid?.[period];
                    const code = slot?.subjectCode || '—';
                    const colorClass = slot ? getSubjectColor(code) : '';

                    return (
                      <td
                        key={period}
                        className="p-1.5 border-r border-purple-700/30 last:border-r-0 text-center"
                      >
                        {slot ? (
                          <div
                            className={`bg-gradient-to-br ${colorClass} rounded-xl px-2 py-3 font-extrabold text-sm tracking-wide shadow-md hover:scale-105 transition-transform cursor-default group relative`}
                            title={`${slot.subjectName}\nFaculty: ${slot.facultyName}\nType: ${slot.type}`}
                          >
                            {code}

                            {/* Hover tooltip */}
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-[11px] text-left font-normal text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 whitespace-nowrap shadow-2xl">
                              <div className="font-bold text-indigo-300">{slot.subjectName}</div>
                              <div className="text-slate-400">Faculty: <span className="text-slate-200">{slot.facultyName}</span></div>
                              <div className="text-slate-400">Type: <span className="text-slate-200">{slot.type}</span></div>
                            </div>
                          </div>
                        ) : (
                          <div className="text-slate-600 font-mono text-xs py-3">—</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Studio Header & Top Selector Tabs */}
      <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-xs font-bold bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-500/30">
                Academic Studio
              </span>
              <span className="text-xs text-slate-400 font-mono">11 College Branches Supported</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight mt-1">
              Timetable Management Studio
            </h1>
          </div>

          <div className="flex items-center gap-1 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 shrink-0">
            <button
              onClick={() => setMainTab('CLASS_TIMETABLE')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                mainTab === 'CLASS_TIMETABLE'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Calendar className="w-4 h-4" /> Class Timetable
            </button>
            <button
              onClick={() => setMainTab('FACULTY_TIMETABLE')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                mainTab === 'FACULTY_TIMETABLE'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users className="w-4 h-4" /> Faculty Timetable
            </button>
          </div>
        </div>

        {/* CLASS TIMETABLE MODE CONTROLS */}
        {mainTab === 'CLASS_TIMETABLE' && (
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200">
                <Building className="w-4 h-4 text-indigo-400" />
                <span>Select Branch:</span>
                <select
                  value={selectedBranchId}
                  onChange={(e) => {
                    setSelectedBranchId(e.target.value);
                    setSelectedDepartmentId(e.target.value);
                    setShowAITimetable(false);
                    setAIResult(null);
                  }}
                  className="bg-transparent text-indigo-300 font-extrabold cursor-pointer focus:outline-none"
                >
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id} className="bg-slate-900 text-slate-100">
                      {dept.name} ({dept.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 flex-wrap">
              {/* AI API Key Toggle */}
              <button
                onClick={() => setShowApiKeyInput(!showApiKeyInput)}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition-all"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                {showApiKeyInput ? 'Hide API Key' : 'AI Config'}
              </button>

              {showApiKeyInput && (
                <input
                  type="password"
                  placeholder="Paste OpenRouter API key (sk-or-v1-...)"
                  value={aiApiKeyInput}
                  onChange={(e) => setAiApiKeyInput(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-slate-100 text-xs px-3 py-2 rounded-xl w-72 focus:outline-none focus:border-emerald-500 font-mono"
                />
              )}
              {/* AI Generate Button */}
              <button
                onClick={handleAIGenerate}
                disabled={isAIGenerating}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-500/25 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed ring-1 ring-white/20"
              >
                {isAIGenerating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Bot className="w-4 h-4" />
                )}
                {isAIGenerating ? 'AI Generating...' : 'AI Generate Timetable'}
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              </button>

              <button
                onClick={() => {
                  const secInDept = sections.filter(s => s.departmentId === selectedBranchId);
                  setFcSectionId(secInDept[0]?.id || sections[0]?.id || '');
                  setFcSubjectId(subjects[0]?.id || '');
                  setIsFacultyChangeModalOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all active:scale-95"
              >
                <UserCheck className="w-4 h-4" />
                Faculty Change
              </button>

              <button
                onClick={() => {
                  setWizBranchId(selectedBranchId);
                  setWizStep(1);
                  setIsCreateWizardOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-500/25 flex items-center gap-2 transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                Create New Timetable
              </button>
            </div>
          </div>
        )}
      </div>

      {/* AI Progress Bar */}
      {isAIGenerating && (
        <div className="glass-panel p-5 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 space-y-3 animate-pulse">
          <div className="flex items-center gap-3">
            <Bot className="w-6 h-6 text-emerald-400 animate-bounce" />
            <div>
              <div className="font-bold text-sm text-emerald-200">AcadOptima AI Engine Working...</div>
              <div className="text-xs text-emerald-400/80">{aiProgress}</div>
            </div>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-cyan-500 h-2 rounded-full animate-progress" style={{ width: '65%', animation: 'progress 2s ease-in-out infinite' }} />
          </div>
        </div>
      )}

      {/* AI Error */}
      {aiError && (
        <div className="glass-panel p-4 rounded-2xl border border-red-500/30 bg-red-950/20 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
          <div>
            <div className="font-bold text-sm text-red-200">AI Generation Failed</div>
            <div className="text-xs text-red-400/80">{aiError}</div>
          </div>
          <button
            onClick={() => setAIError(null)}
            className="ml-auto p-1 rounded-lg hover:bg-slate-800 text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ================= AI GENERATED TIMETABLE DISPLAY ================= */}
      {showAITimetable && aiResult && (
        <div className="space-y-6">
          {/* AI Result Header */}
          <div className="glass-panel p-5 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/30 to-teal-950/20">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-emerald-500/25">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="font-black text-white text-base">AI-Generated Timetable — {aiResult.branchCode}</div>
                  <div className="text-xs text-emerald-400">{aiResult.sections.length} Section(s) • Faculty Workload Optimized</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setShowAITimetable(false); setAIResult(null); }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" /> Close
                </button>
                <button
                  onClick={handleAIGenerate}
                  disabled={isAIGenerating}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Regenerate
                </button>
              </div>
            </div>

            {/* AI Explanation */}
            {aiResult.aiExplanation && (
              <div className="mt-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300">
                <span className="font-bold text-emerald-400">AI Notes:</span> {aiResult.aiExplanation}
              </div>
            )}
          </div>

          {/* Per-Section Timetable Grids in the image format */}
          {aiResult.sections.map((secTT, idx) => (
            <div key={idx} className="space-y-3">
              <div className="flex items-center gap-3 px-1">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center text-white font-black text-sm shadow-md">
                  {secTT.sectionName}
                </div>
                <div>
                  <div className="font-bold text-white text-sm">Section {secTT.sectionName} — {aiResult.branchCode}</div>
                  <div className="text-[11px] text-slate-400">AI-Generated • 7 Periods × 5 Days</div>
                </div>
              </div>
              {renderAITimetableGrid(secTT)}
            </div>
          ))}

          {/* Faculty Workload Summary */}
          {aiResult.workloadSummary && aiResult.workloadSummary.length > 0 && (
            <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
              <div className="p-4 border-b border-slate-800 bg-slate-900/80 flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" />
                <h3 className="font-bold text-sm text-slate-200">AI Faculty Workload Summary</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase font-semibold text-[11px]">
                      <th className="p-3 text-left">Faculty</th>
                      <th className="p-3 text-left">Designation</th>
                      <th className="p-3 text-center">Assigned Hrs</th>
                      <th className="p-3 text-center">Max Hrs</th>
                      <th className="p-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {aiResult.workloadSummary.map((ws, i) => (
                      <tr key={i} className="hover:bg-slate-900/40 transition-colors">
                        <td className="p-3 font-bold text-slate-100">{ws.facultyName}</td>
                        <td className="p-3 text-slate-300">{ws.designation}</td>
                        <td className="p-3 text-center font-mono font-bold text-indigo-300">{ws.assignedHours}</td>
                        <td className="p-3 text-center font-mono text-slate-400">{ws.maxHours}</td>
                        <td className="p-3 text-center">
                          <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${
                            ws.status === 'Balanced'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                              : ws.status === 'Overloaded'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                              : 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                          }`}>
                            {ws.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Default Grid (existing timetables) - show when AI result not active */}
      {!showAITimetable && <TimetableGrid />}

      {/* ======================================================== */}
      {/* MODAL 1: FACULTY CHANGE MODAL                            */}
      {/* ======================================================== */}
      {isFacultyChangeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-lg glass-panel rounded-2xl border border-slate-700 shadow-2xl overflow-hidden space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-100 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-amber-400" />
                Faculty Re-Assignment & Change
              </h3>
              <button onClick={() => setIsFacultyChangeModalOpen(false)} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFacultyChangeSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">1. Select Target Section</label>
                <select value={fcSectionId} onChange={(e) => setFcSectionId(e.target.value)} className="w-full bg-slate-900 border border-slate-700 text-slate-100 p-2.5 rounded-xl font-semibold focus:outline-none focus:border-indigo-500 cursor-pointer">
                  {sections.map((sec) => (
                    <option key={sec.id} value={sec.id}>Section {sec.name} ({sec.studentCount} Students)</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">2. Select Subject for Faculty Change</label>
                <select value={fcSubjectId} onChange={(e) => setFcSubjectId(e.target.value)} className="w-full bg-slate-900 border border-slate-700 text-slate-100 p-2.5 rounded-xl font-semibold focus:outline-none focus:border-indigo-500 cursor-pointer">
                  {subjects.map((subj) => (
                    <option key={subj.id} value={subj.id}>{subj.code}: {subj.name} ({subj.type})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">3. Desired Faculty Branch</label>
                <select value={fcTargetBranchId} onChange={(e) => setFcTargetBranchId(e.target.value)} className="w-full bg-slate-900 border border-slate-700 text-slate-100 p-2.5 rounded-xl font-semibold focus:outline-none focus:border-indigo-500 cursor-pointer">
                  <option value="ALL">All College Branches</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>{dept.name} ({dept.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">4. Select Underloaded Replacement Faculty *</label>
                <select value={fcNewFacultyId} onChange={(e) => setFcNewFacultyId(e.target.value)} className="w-full bg-slate-900 border border-slate-700 text-slate-100 p-2.5 rounded-xl font-bold focus:outline-none focus:border-indigo-500 cursor-pointer text-indigo-300">
                  <option value="">-- Choose Underloaded Faculty --</option>
                  {underloadedFaculty
                    .filter(f => fcTargetBranchId === 'ALL' || f.homeDepartmentId === fcTargetBranchId)
                    .map((fac) => {
                      const wl = facultyWorkloadLookup.get(fac.id);
                      const current = wl ? wl.currentWorkload : fac.currentWorkload;
                      const dept = departments.find(d => d.id === fac.homeDepartmentId);
                      return (
                        <option key={fac.id} value={fac.id}>
                          {fac.name} ({fac.designation} • {dept?.code}) — Load: {current}/{fac.workloadLimit} hrs [UNDERLOAD]
                        </option>
                      );
                    })}
                </select>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px]">
                <strong>Faculty Replacement Rule:</strong> Replaces existing faculty for Section <strong>{sections.find(s => s.id === fcSectionId)?.name}</strong> with selected underloaded teacher.
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button type="button" onClick={() => setIsFacultyChangeModalOpen(false)} className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold shadow-lg shadow-amber-500/25">Confirm Re-Assignment</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: CREATE NEW TIMETABLE GUIDED WIZARD              */}
      {/* ======================================================== */}
      {isCreateWizardOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="w-full max-w-2xl glass-panel rounded-2xl border border-slate-700 shadow-2xl overflow-hidden space-y-4 p-6 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-100 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-indigo-400" />
                  Guided Timetable Generator Wizard (Step {wizStep} of 4)
                </h3>
                <p className="text-xs text-slate-400">Configure branch, sections A-Z, subjects, and assign underloaded faculty.</p>
              </div>
              <button onClick={() => setIsCreateWizardOpen(false)} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* STEP 1 */}
            {wizStep === 1 && (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Target Branch *</label>
                  <select value={wizBranchId} onChange={(e) => setWizBranchId(e.target.value)} className="w-full bg-slate-900 border border-slate-700 text-slate-100 p-2.5 rounded-xl font-bold text-indigo-300 focus:outline-none focus:border-indigo-500 cursor-pointer">
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>{dept.name} ({dept.code})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">
                    Number of Sections (A to Z): <strong className="text-indigo-300">{wizSectionCount} Sections</strong>
                  </label>
                  <input type="range" min={1} max={26} value={wizSectionCount} onChange={(e) => setWizSectionCount(Number(e.target.value))} className="w-full accent-indigo-500 cursor-pointer" />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {wizardSectionLabels.map((secName) => (
                      <span key={secName} className="px-2.5 py-1 font-bold text-xs bg-slate-900 text-indigo-300 rounded border border-slate-800">Section {secName}</span>
                    ))}
                  </div>
                </div>
                <div className="flex justify-end pt-4 border-t border-slate-800">
                  <button onClick={() => setWizStep(2)} className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-2">
                    Next: Add Subjects & Hours <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {wizStep === 2 && (
              <div className="space-y-4 text-xs">
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
                  <div className="font-bold text-slate-200">Add Subject / Lab / Extra Activity</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <input type="text" placeholder="Code (e.g. CS305)" value={newSubjCode} onChange={(e) => setNewSubjCode(e.target.value)} className="bg-slate-950 border border-slate-800 p-2 rounded-lg text-slate-100" />
                    <input type="text" placeholder="Subject Name" value={newSubjName} onChange={(e) => setNewSubjName(e.target.value)} className="bg-slate-950 border border-slate-800 p-2 rounded-lg text-slate-100" />
                    <select value={newSubjType} onChange={(e) => setNewSubjType(e.target.value as any)} className="bg-slate-950 border border-slate-800 p-2 rounded-lg text-slate-100">
                      <option value="Theory">Theory</option>
                      <option value="Lab">Lab (3-Period Block)</option>
                      <option value="Activity">Extra Period (Sports/Library)</option>
                    </select>
                    <input type="number" placeholder="Hrs / Week" value={newSubjHours} onChange={(e) => setNewSubjHours(Number(e.target.value))} className="bg-slate-950 border border-slate-800 p-2 rounded-lg text-slate-100 font-mono" />
                  </div>
                  <button onClick={handleAddWizardSubject} className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5" /> Add to List
                  </button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  <div className="font-bold text-slate-300">Added Subjects ({wizSubjects.length}):</div>
                  {wizSubjects.map((sub, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-100">{sub.code}: {sub.name}</span>
                        <span className="ml-2 text-[10px] text-indigo-400 font-mono">({sub.type})</span>
                      </div>
                      <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 font-mono font-bold rounded">{sub.hoursPerWeek} hrs/wk</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between pt-4 border-t border-slate-800">
                  <button onClick={() => setWizStep(1)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold">Back</button>
                  <button onClick={() => setWizStep(3)} className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold flex items-center gap-2">Next: Select Faculty Branches <ArrowRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {wizStep === 3 && (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Select Faculty Branches Needed</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                    {departments.map((dept) => {
                      const isChecked = wizSelectedFacultyDepts.includes(dept.id);
                      return (
                        <button key={dept.id} type="button" onClick={() => isChecked ? setWizSelectedFacultyDepts(wizSelectedFacultyDepts.filter(id => id !== dept.id)) : setWizSelectedFacultyDepts([...wizSelectedFacultyDepts, dept.id])}
                          className={`p-2 rounded-xl text-left border text-xs font-semibold flex items-center justify-between ${isChecked ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-200' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                          <span>{dept.code}</span>
                          {isChecked && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1 border-t border-slate-800 pt-3">
                  <div className="font-bold text-slate-200">Faculty Pool (Assigned / Max Allotted):</div>
                  {faculty.filter(f => wizSelectedFacultyDepts.includes(f.homeDepartmentId)).map((fac) => {
                    const wl = facultyWorkloadLookup.get(fac.id);
                    const current = wl ? wl.currentWorkload : fac.currentWorkload;
                    const dept = departments.find(d => d.id === fac.homeDepartmentId);
                    return (
                      <div key={fac.id} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                        <div>
                          <span className="font-bold text-slate-100">{fac.name}</span>
                          <span className="text-[10px] text-slate-400 ml-2">({fac.designation} • {dept?.code})</span>
                        </div>
                        <span className={`px-2 py-0.5 text-xs font-mono font-bold rounded ${current < fac.workloadLimit ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
                          {current} / {fac.workloadLimit} hrs
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between pt-4 border-t border-slate-800">
                  <button onClick={() => setWizStep(2)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold">Back</button>
                  <button onClick={() => setWizStep(4)} className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold flex items-center gap-2">Next: Assign Faculties Matrix <ArrowRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}

            {/* STEP 4 */}
            {wizStep === 4 && (
              <div className="space-y-4 text-xs">
                <div className="font-bold text-slate-200">Subject-to-Faculty Assignment Matrix:</div>
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {wizSubjects.map((sub, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-slate-100">{sub.code}: {sub.name}</div>
                        <div className="text-[10px] text-slate-400">{sub.type} • {sub.hoursPerWeek} hrs/week</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {sub.assignedFacultyId && (
                          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {faculty.find(f => f.id === sub.assignedFacultyId)?.name}
                          </span>
                        )}
                        <select value={sub.assignedFacultyId || ''} onChange={(e) => { const updated = [...wizSubjects]; updated[idx].assignedFacultyId = e.target.value; setWizSubjects(updated); }}
                          className="bg-slate-950 border border-slate-700 text-indigo-300 font-bold p-2 rounded-lg text-xs cursor-pointer focus:outline-none">
                          <option value="">+ Assign Faculties</option>
                          {underloadedFaculty.map((fac) => {
                            const wl = facultyWorkloadLookup.get(fac.id);
                            const current = wl ? wl.currentWorkload : fac.currentWorkload;
                            return <option key={fac.id} value={fac.id}>{fac.name} ({current}/{fac.workloadLimit} hrs)</option>;
                          })}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between pt-4 border-t border-slate-800">
                  <button onClick={() => setWizStep(3)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold">Back</button>
                  <button onClick={handleFinalizeCreateTimetable} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-500/25 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> FINALIZE & GENERATE
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Progress animation CSS */}
      <style jsx>{`
        @keyframes progress {
          0% { width: 20%; }
          50% { width: 80%; }
          100% { width: 20%; }
        }
      `}</style>
    </div>
  );
}
