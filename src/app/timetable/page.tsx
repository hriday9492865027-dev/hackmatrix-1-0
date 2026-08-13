'use client';

import React, { useState } from 'react';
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
} from 'lucide-react';
import { TimetableGrid } from '@/components/timetable/TimetableGrid';
import { useAppStore } from '@/lib/store/useAppStore';
import { analyzeWorkload } from '@/lib/engine/workloadOptimizer';
import { SubjectType } from '@/lib/types';

type MainTabMode = 'CLASS_TIMETABLE' | 'FACULTY_TIMETABLE';

interface WizardSubject {
  code: string;
  name: string;
  type: 'Theory' | 'Lab' | 'Activity';
  hoursPerWeek: number;
  relatedDeptIds: string[];
  assignedFacultyId?: string;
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
  const [wizSectionCount, setWizSectionCount] = useState<number>(4); // Default 4 = A, B, C, D

  // Step 2 subjects list
  const [wizSubjects, setWizSubjects] = useState<WizardSubject[]>([
    { code: 'CS301', name: 'Data Structures & Algorithms', type: 'Theory', hoursPerWeek: 4, relatedDeptIds: ['dept-cse', 'dept-ai', 'dept-ds'] },
    { code: 'CS302', name: 'Database Management Systems', type: 'Theory', hoursPerWeek: 4, relatedDeptIds: ['dept-cse', 'dept-it'] },
    { code: 'CS301L', name: 'Data Structures Lab', type: 'Lab', hoursPerWeek: 3, relatedDeptIds: ['dept-cse'] },
    { code: 'ACT01', name: 'Sports & Athletics', type: 'Activity', hoursPerWeek: 2, relatedDeptIds: ['dept-cse'] },
    { code: 'ACT02', name: 'Library & Self Study', type: 'Activity', hoursPerWeek: 2, relatedDeptIds: ['dept-cse'] },
  ]);

  // Step 2 Add Subject inputs
  const [newSubjCode, setNewSubjCode] = useState('');
  const [newSubjName, setNewSubjName] = useState('');
  const [newSubjType, setNewSubjType] = useState<'Theory' | 'Lab' | 'Activity'>('Theory');
  const [newSubjHours, setNewSubjHours] = useState(4);
  const [newSubjDepts, setNewSubjDepts] = useState<string[]>(['dept-cse']);

  // Step 3 selected faculty branches
  const [wizSelectedFacultyDepts, setWizSelectedFacultyDepts] = useState<string[]>(['dept-cse', 'dept-bsh']);

  const activeTT = timetables.find(t => t.id === activeTimetableId) || timetables[0];
  const workloadAnalysis = analyzeWorkload(activeTT.entries, faculty);

  // Alphabet section labels (A to Z)
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const wizardSectionLabels = alphabet.slice(0, wizSectionCount);

  // Faculty workload map for quick lookup
  const facultyWorkloadLookup = new Map(
    workloadAnalysis.facultyWorkload.map(w => [w.facultyId, w])
  );

  // Underloaded faculty pool
  const underloadedFaculty = faculty.filter((fac) => {
    const wl = facultyWorkloadLookup.get(fac.id);
    const current = wl ? wl.currentWorkload : fac.currentWorkload;
    return current < fac.workloadLimit;
  });

  // Handle Faculty Change submission
  const handleFacultyChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fcSectionId || !fcSubjectId || !fcNewFacultyId) {
      alert('Please select a section, subject, and replacement faculty.');
      return;
    }
    reassignFacultyInTimetable(fcSectionId, fcSubjectId, fcNewFacultyId);
    setIsFacultyChangeModalOpen(false);
  };

  // Step 2: Add dynamic subject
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

  // Final Wizard creation
  const handleFinalizeCreateTimetable = () => {
    createCustomBranchTimetable(wizBranchId, wizardSectionLabels, wizSubjects);
    setIsCreateWizardOpen(false);
    setWizStep(1);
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

          {/* Top Selector Tabs: Class Timetable vs Faculty Timetable */}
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
            {/* Branch Selector Dropdown (All 11 Branches) */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200">
                <Building className="w-4 h-4 text-indigo-400" />
                <span>Select Branch:</span>
                <select
                  value={selectedBranchId}
                  onChange={(e) => {
                    setSelectedBranchId(e.target.value);
                    setSelectedDepartmentId(e.target.value);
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

            {/* 2 Primary Buttons at Top of Timetable: Faculty Change & Create New Timetable */}
            <div className="flex items-center gap-3 shrink-0">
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

      {/* Main Render Grid */}
      <TimetableGrid />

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
              <button
                onClick={() => setIsFacultyChangeModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFacultyChangeSubmit} className="space-y-4 text-xs">
              {/* Select Section */}
              <div>
                <label className="font-semibold text-slate-300 block mb-1">1. Select Target Section</label>
                <select
                  value={fcSectionId}
                  onChange={(e) => setFcSectionId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-100 p-2.5 rounded-xl font-semibold focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {sections.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      Section {sec.name} ({sec.studentCount} Students)
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Subject */}
              <div>
                <label className="font-semibold text-slate-300 block mb-1">2. Select Subject for Faculty Change</label>
                <select
                  value={fcSubjectId}
                  onChange={(e) => setFcSubjectId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-100 p-2.5 rounded-xl font-semibold focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {subjects.map((subj) => (
                    <option key={subj.id} value={subj.id}>
                      {subj.code}: {subj.name} ({subj.type})
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Faculty Branch */}
              <div>
                <label className="font-semibold text-slate-300 block mb-1">3. Desired Faculty Branch</label>
                <select
                  value={fcTargetBranchId}
                  onChange={(e) => setFcTargetBranchId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-100 p-2.5 rounded-xl font-semibold focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="ALL">All College Branches</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name} ({dept.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Underloaded Faculty Replacement */}
              <div>
                <label className="font-semibold text-slate-300 block mb-1">
                  4. Select Underloaded Replacement Faculty *
                </label>
                <select
                  value={fcNewFacultyId}
                  onChange={(e) => setFcNewFacultyId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-100 p-2.5 rounded-xl font-bold focus:outline-none focus:border-indigo-500 cursor-pointer text-indigo-300"
                >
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
                <strong>Faculty Replacement Rule:</strong> Replaces existing faculty for Section <strong>{sections.find(s => s.id === fcSectionId)?.name}</strong> with selected underloaded teacher while preserving permanent timetable structure.
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFacultyChangeModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold shadow-lg shadow-amber-500/25"
                >
                  Confirm Re-Assignment
                </button>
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
            {/* Wizard Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-100 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-indigo-400" />
                  Guided Timetable Generator Wizard (Step {wizStep} of 4)
                </h3>
                <p className="text-xs text-slate-400">Configure branch, sections A-Z, subjects, and assign underloaded faculty.</p>
              </div>
              <button
                onClick={() => setIsCreateWizardOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* STEP 1: Branch & Sections Count (A to Z) */}
            {wizStep === 1 && (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Target Branch *</label>
                  <select
                    value={wizBranchId}
                    onChange={(e) => setWizBranchId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-slate-100 p-2.5 rounded-xl font-bold text-indigo-300 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name} ({dept.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-300 block mb-1">
                    Number of Sections in Alphabets (A to Z): <strong className="text-indigo-300">{wizSectionCount} Sections</strong>
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={26}
                    value={wizSectionCount}
                    onChange={(e) => setWizSectionCount(Number(e.target.value))}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {wizardSectionLabels.map((secName) => (
                      <span key={secName} className="px-2.5 py-1 font-bold text-xs bg-slate-900 text-indigo-300 rounded border border-slate-800">
                        Section {secName}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-800">
                  <button
                    onClick={() => setWizStep(2)}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-2"
                  >
                    Next: Add Subjects & Hours <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Add Subjects, Labs, Extra Periods & Hours/Week */}
            {wizStep === 2 && (
              <div className="space-y-4 text-xs">
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
                  <div className="font-bold text-slate-200">Add Subject / Lab / Extra Activity</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      placeholder="Code (e.g. CS305)"
                      value={newSubjCode}
                      onChange={(e) => setNewSubjCode(e.target.value)}
                      className="bg-slate-950 border border-slate-800 p-2 rounded-lg text-slate-100"
                    />
                    <input
                      type="text"
                      placeholder="Subject Name"
                      value={newSubjName}
                      onChange={(e) => setNewSubjName(e.target.value)}
                      className="bg-slate-950 border border-slate-800 p-2 rounded-lg text-slate-100"
                    />
                    <select
                      value={newSubjType}
                      onChange={(e) => setNewSubjType(e.target.value as any)}
                      className="bg-slate-950 border border-slate-800 p-2 rounded-lg text-slate-100"
                    >
                      <option value="Theory">Theory</option>
                      <option value="Lab">Lab (3-Period Block)</option>
                      <option value="Activity">Extra Period (Sports/Library)</option>
                    </select>
                    <input
                      type="number"
                      placeholder="Hrs / Week"
                      value={newSubjHours}
                      onChange={(e) => setNewSubjHours(Number(e.target.value))}
                      className="bg-slate-950 border border-slate-800 p-2 rounded-lg text-slate-100 font-mono"
                    />
                  </div>
                  <button
                    onClick={handleAddWizardSubject}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add to List
                  </button>
                </div>

                {/* Configured subjects table */}
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  <div className="font-bold text-slate-300">Added Subjects ({wizSubjects.length}):</div>
                  {wizSubjects.map((sub, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-100">{sub.code}: {sub.name}</span>
                        <span className="ml-2 text-[10px] text-indigo-400 font-mono">({sub.type})</span>
                      </div>
                      <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 font-mono font-bold rounded">
                        {sub.hoursPerWeek} hrs/wk
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between pt-4 border-t border-slate-800">
                  <button onClick={() => setWizStep(1)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold">
                    Back
                  </button>
                  <button onClick={() => setWizStep(3)} className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold flex items-center gap-2">
                    Next: Select Faculty Branches <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Select Faculty Branches & View Faculty Pool (hrs assigned / max limit) */}
            {wizStep === 3 && (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">
                    Select Faculty Branches Needed for Teaching
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                    {departments.map((dept) => {
                      const isChecked = wizSelectedFacultyDepts.includes(dept.id);
                      return (
                        <button
                          key={dept.id}
                          type="button"
                          onClick={() => {
                            if (isChecked) {
                              setWizSelectedFacultyDepts(wizSelectedFacultyDepts.filter(id => id !== dept.id));
                            } else {
                              setWizSelectedFacultyDepts([...wizSelectedFacultyDepts, dept.id]);
                            }
                          }}
                          className={`p-2 rounded-xl text-left border text-xs font-semibold flex items-center justify-between ${
                            isChecked
                              ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-200'
                              : 'bg-slate-900 border-slate-800 text-slate-400'
                          }`}
                        >
                          <span>{dept.code}</span>
                          {isChecked && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Faculty pool view */}
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1 border-t border-slate-800 pt-3">
                  <div className="font-bold text-slate-200">
                    Faculty Pool from Selected Branches (Assigned / Max Allotted):
                  </div>
                  {faculty
                    .filter(f => wizSelectedFacultyDepts.includes(f.homeDepartmentId))
                    .map((fac) => {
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
                  <button onClick={() => setWizStep(2)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold">
                    Back
                  </button>
                  <button onClick={() => setWizStep(4)} className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold flex items-center gap-2">
                    Next: Assign Faculties Matrix <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Subject Matrix with + Assign Faculties button */}
            {wizStep === 4 && (
              <div className="space-y-4 text-xs">
                <div className="font-bold text-slate-200">
                  Subject-to-Faculty Assignment Matrix:
                </div>

                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {wizSubjects.map((sub, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-slate-100">{sub.code}: {sub.name}</div>
                        <div className="text-[10px] text-slate-400">
                          {sub.type} • {sub.hoursPerWeek} hrs/week
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {sub.assignedFacultyId ? (
                          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {faculty.find(f => f.id === sub.assignedFacultyId)?.name}
                          </span>
                        ) : null}

                        <select
                          value={sub.assignedFacultyId || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            const updated = [...wizSubjects];
                            updated[idx].assignedFacultyId = val;
                            setWizSubjects(updated);
                          }}
                          className="bg-slate-950 border border-slate-700 text-indigo-300 font-bold p-2 rounded-lg text-xs cursor-pointer focus:outline-none"
                        >
                          <option value="">+ Assign Faculties</option>
                          {underloadedFaculty.map((fac) => {
                            const wl = facultyWorkloadLookup.get(fac.id);
                            const current = wl ? wl.currentWorkload : fac.currentWorkload;
                            return (
                              <option key={fac.id} value={fac.id}>
                                {fac.name} ({current}/{fac.workloadLimit} hrs)
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between pt-4 border-t border-slate-800">
                  <button onClick={() => setWizStep(3)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold">
                    Back
                  </button>
                  <button
                    onClick={handleFinalizeCreateTimetable}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-500/25 flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    FINALIZE & GENERATE TIMETABLE
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
