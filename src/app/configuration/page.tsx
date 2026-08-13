'use client';

import React, { useState } from 'react';
import { Settings2, Plus, Users, BookOpen, Layers, DoorOpen, Building, CheckCircle2, Save } from 'lucide-react';
import { useAppStore } from '@/lib/store/useAppStore';
import { Designation } from '@/lib/types';

export default function ConfigurationPage() {
  const {
    departments,
    sections,
    faculty,
    subjects,
    rooms,
    addSection,
    addFaculty,
    addSubject,
    addRoom,
    addNotification,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<'Sections' | 'Faculty' | 'Subjects' | 'Rooms'>('Sections');

  // Form states
  const [newSecName, setNewSecName] = useState('CSE-3I');
  const [newSecStrength, setNewSecStrength] = useState(65);

  const [newFacName, setNewFacName] = useState('');
  const [newFacDept, setNewFacDept] = useState('dept-cse');
  const [newFacDesignation, setNewFacDesignation] = useState<Designation>('Assistant Professor');
  const [newFacLimit, setNewFacLimit] = useState(20);

  const handleAddSection = (e: React.FormEvent) => {
    e.preventDefault();
    addSection({
      id: `sec-${Date.now()}`,
      departmentId: 'dept-cse',
      academicYear: '2026-2027',
      year: 2,
      semester: 3,
      name: newSecName,
      studentCount: Number(newSecStrength),
    });
    setNewSecName('');
    addNotification('Section Created', `Added new section ${newSecName}.`, 'success');
  };

  const handleAddFaculty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFacName.trim()) return;
    addFaculty({
      id: `fac-${Date.now()}`,
      name: newFacName,
      email: `${newFacName.toLowerCase().replace(/\s+/g, '')}@univ.edu`,
      homeDepartmentId: newFacDept,
      teachingDepartmentIds: [newFacDept, 'dept-cse'],
      designation: newFacDesignation,
      workloadLimit: Number(newFacLimit),
      subjectsExpertise: ['subj-ds', 'subj-dbms'],
      preferredSectionIds: [],
      preferenceLevel: 'Preferred',
      unavailability: [],
      status: 'Balanced',
      currentWorkload: 0,
    });
    setNewFacName('');
    addNotification('Faculty Registered', `Registered ${newFacName} (${newFacDesignation}).`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-500/30">
              Department Admin
            </span>
            <span className="text-xs text-slate-400 font-mono">CSE Department</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mt-1">
            Department & Resource Configuration
          </h1>
          <p className="text-xs text-slate-400">
            Configure dynamic sections (A-N), faculty workload caps, cross-department teachers, labs, and classroom allocations.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-semibold">
        {(['Sections', 'Faculty', 'Subjects', 'Rooms'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeTab === tab
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab 1: Sections */}
      {activeTab === 'Sections' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleAddSection} className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-200">Add New Section</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Section Name</label>
                <input
                  type="text"
                  required
                  value={newSecName}
                  onChange={(e) => setNewSecName(e.target.value)}
                  placeholder="e.g. CSE-3I"
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 p-2.5 rounded-lg focus:outline-none"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Student Strength</label>
                <input
                  type="number"
                  required
                  value={newSecStrength}
                  onChange={(e) => setNewSecStrength(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 p-2.5 rounded-lg focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Section
              </button>
            </div>
          </form>

          <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-200">Configured Sections ({sections.length})</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {sections.map((sec) => (
                <div key={sec.id} className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-1">
                  <div className="font-bold text-slate-100 text-sm">{sec.name}</div>
                  <div className="text-slate-400">{sec.studentCount} Students</div>
                  <div className="text-[10px] text-indigo-400 font-mono">Sem {sec.semester} • 35 slots/wk</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Faculty */}
      {activeTab === 'Faculty' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleAddFaculty} className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-200">Register Faculty Member</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Faculty Name</label>
                <input
                  type="text"
                  required
                  value={newFacName}
                  onChange={(e) => setNewFacName(e.target.value)}
                  placeholder="e.g. Dr. H. Vance"
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 p-2.5 rounded-lg focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Designation</label>
                <select
                  value={newFacDesignation}
                  onChange={(e) => {
                    const des = e.target.value as Designation;
                    setNewFacDesignation(des);
                    setNewFacLimit(des === 'Professor' ? 10 : des === 'Associate Professor' ? 16 : 20);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 p-2 rounded-lg font-medium focus:outline-none"
                >
                  <option value="Professor">Professor (10h default cap)</option>
                  <option value="Associate Professor">Associate Professor (16h default cap)</option>
                  <option value="Assistant Professor">Assistant Professor (20h default cap)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Home Department</label>
                <select
                  value={newFacDept}
                  onChange={(e) => setNewFacDept(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 p-2 rounded-lg font-medium focus:outline-none"
                >
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Configurable Workload Limit (Hours)</label>
                <input
                  type="number"
                  value={newFacLimit}
                  onChange={(e) => setNewFacLimit(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 p-2.5 rounded-lg focus:outline-none font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" /> Register Faculty
              </button>
            </div>
          </form>

          <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-200">Registered Faculty ({faculty.length})</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {faculty.map((fac) => (
                <div key={fac.id} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-200">{fac.name}</div>
                    <div className="text-[11px] text-slate-400">
                      {fac.designation} • Dept: <strong className="text-indigo-300">{fac.homeDepartmentId.toUpperCase()}</strong>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-indigo-300">{fac.workloadLimit}h Limit</span>
                    {fac.homeDepartmentId !== 'dept-cse' && (
                      <div className="text-[10px] text-purple-400 font-semibold">CROSS-DEPT</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3 & 4 placeholder info */}
      {(activeTab === 'Subjects' || activeTab === 'Rooms') && (
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 text-xs space-y-3">
          <h3 className="font-bold text-slate-200 text-sm">Active Configured {activeTab}</h3>
          <p className="text-slate-400">
            All theory subjects, 3-period lab blocks, and classrooms are initialized with full verification rules.
          </p>
        </div>
      )}
    </div>
  );
}
