'use client';

import React, { useState } from 'react';
import { Users, Plus, Filter, Search, ShieldCheck, CheckCircle2, AlertTriangle, Scale, X } from 'lucide-react';
import { useAppStore } from '@/lib/store/useAppStore';
import { Designation } from '@/lib/types';
import { analyzeWorkload } from '@/lib/engine/workloadOptimizer';

export default function RegisterFacultyPage() {
  const {
    faculty,
    departments,
    timetables,
    activeTimetableId,
    addFaculty,
    addNotification,
  } = useAppStore();

  const [selectedBranch, setSelectedBranch] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  // New Faculty Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [homeDepartmentId, setHomeDepartmentId] = useState('dept-cse');
  const [designation, setDesignation] = useState<Designation>('Assistant Professor');

  const activeTT = timetables.find(t => t.id === activeTimetableId) || timetables[0];
  const workloadAnalysis = activeTT ? analyzeWorkload(activeTT.entries, faculty) : { facultyWorkload: [], overloadedCount: 0, balancedCount: 0, underloadedCount: 0, totalAssignedHours: 0 };

  // Map faculty workload to lookup
  const facultyWorkloadLookup = new Map(
    workloadAnalysis.facultyWorkload.map(w => [w.facultyId, w])
  );

  // Workload limit defaults enforced strictly:
  // Professor = 10 hrs/week
  // Associate Professor = 16 hrs/week
  // Assistant Professor = 20 hrs/week
  const getDesignationLimit = (des: Designation): number => {
    switch (des) {
      case 'Professor': return 10;
      case 'Associate Professor': return 16;
      case 'Assistant Professor': return 20;
    }
  };

  const handleAddFacultySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const limit = getDesignationLimit(designation);

    addFaculty({
      id: `fac-${Date.now()}`,
      name: name.trim(),
      email: email.trim() || `${name.toLowerCase().replace(/\s+/g, '')}@univ.edu`,
      homeDepartmentId,
      teachingDepartmentIds: [homeDepartmentId],
      designation,
      workloadLimit: limit,
      subjectsExpertise: ['subj-ds', 'subj-dbms'],
      preferredSectionIds: [],
      preferenceLevel: 'Preferred',
      unavailability: [],
      status: 'Balanced',
      currentWorkload: 0,
    });

    addNotification(
      'Faculty Registered Successfully',
      `Registered ${name} (${designation}) with strict workload cap of ${limit} hrs/week.`,
      'success'
    );

    // Reset Form
    setName('');
    setEmail('');
    setIsAddModalOpen(false);
  };

  // Filter faculty list by Branch & Search Query
  const filteredFaculty = faculty.filter((fac) => {
    if (selectedBranch !== 'ALL' && fac.homeDepartmentId !== selectedBranch) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = fac.name.toLowerCase().includes(q);
      const matchEmail = fac.email.toLowerCase().includes(q);
      const matchDes = fac.designation.toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchDes) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-2xl border border-indigo-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-500/30">
              College Faculty Directory
            </span>
            <span className="text-xs text-slate-400 font-mono">Workload Limit Enforced</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mt-1">
            Registered Faculty Management
          </h1>
          <p className="text-xs text-slate-400">
            View all registered college faculty across branches, inspect exact workload status (<code className="text-indigo-300 font-bold">Hours/Limit</code>), and register new staff.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-500/25 flex items-center gap-2 transition-all active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          ADD NEW FACULTY
        </button>
      </div>

      {/* Designation Rules Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="p-3.5 rounded-xl glass-panel border border-slate-800 flex items-center justify-between">
          <div>
            <div className="font-bold text-slate-200">Professor Cap</div>
            <div className="text-[11px] text-slate-400">Max 10 hrs / week for any sections</div>
          </div>
          <span className="px-2.5 py-1 text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 rounded-lg">10h / wk</span>
        </div>

        <div className="p-3.5 rounded-xl glass-panel border border-slate-800 flex items-center justify-between">
          <div>
            <div className="font-bold text-slate-200">Associate Professor Cap</div>
            <div className="text-[11px] text-slate-400">Max 16 hrs / week for any sections</div>
          </div>
          <span className="px-2.5 py-1 text-xs font-mono font-bold bg-purple-500/20 text-purple-300 rounded-lg">16h / wk</span>
        </div>

        <div className="p-3.5 rounded-xl glass-panel border border-slate-800 flex items-center justify-between">
          <div>
            <div className="font-bold text-slate-200">Assistant Professor Cap</div>
            <div className="text-[11px] text-slate-400">Max 20 hrs / week for any sections</div>
          </div>
          <span className="px-2.5 py-1 text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 rounded-lg">20h / wk</span>
        </div>
      </div>

      {/* Filter & Search Controls */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        {/* Branch Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold text-slate-300">Filter by Branch:</span>
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="bg-slate-900 text-slate-100 border border-slate-700 px-3 py-1.5 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="ALL">All Branches ({faculty.length})</option>
            {departments.map((dept) => {
              const count = faculty.filter(f => f.homeDepartmentId === dept.id).length;
              return (
                <option key={dept.id} value={dept.id}>
                  {dept.name} ({dept.code}) - {count} Faculty
                </option>
              );
            })}
          </select>
        </div>

        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by faculty name, designation..."
            className="w-full bg-slate-900 border border-slate-800 text-slate-100 text-xs pl-9 pr-4 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Main Registered Faculty Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-200 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            Registered Faculty Directory ({filteredFaculty.length} Listed)
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            Format: Assigned / Allowed Limit
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase font-semibold text-[11px]">
                <th className="p-3.5 w-16 text-center">S.No.</th>
                <th className="p-3.5">Faculty Branch</th>
                <th className="p-3.5">Faculty Name</th>
                <th className="p-3.5">Designation</th>
                <th className="p-3.5 text-center">Workload Status (Hrs/Limit)</th>
                <th className="p-3.5 text-center">Capacity State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredFaculty.map((fac, index) => {
                const deptObj = departments.find(d => d.id === fac.homeDepartmentId);
                const wlInfo = facultyWorkloadLookup.get(fac.id);
                const currentWl = wlInfo ? wlInfo.currentWorkload : fac.currentWorkload;
                const limit = fac.workloadLimit;

                let statusText: 'Overloaded' | 'Balanced' | 'Underloaded' = 'Balanced';
                let statusBadgeStyle = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';

                if (currentWl > limit) {
                  statusText = 'Overloaded';
                  statusBadgeStyle = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
                } else if (currentWl < Math.floor(limit * 0.7)) {
                  statusText = 'Underloaded';
                  statusBadgeStyle = 'bg-purple-500/20 text-purple-300 border-purple-500/30';
                }

                return (
                  <tr key={fac.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="p-3.5 text-center font-mono text-slate-400 font-bold">{index + 1}</td>

                    <td className="p-3.5">
                      <div className="font-bold text-slate-200">{deptObj?.name || 'Department'}</div>
                      <div className="text-[10px] text-indigo-400 font-mono">{deptObj?.code || fac.homeDepartmentId}</div>
                    </td>

                    <td className="p-3.5">
                      <div className="font-bold text-slate-100">{fac.name}</div>
                      <div className="text-[10px] text-slate-400">{fac.email}</div>
                    </td>

                    <td className="p-3.5">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-medium">
                        {fac.designation}
                      </span>
                    </td>

                    <td className="p-3.5 text-center">
                      <div className="font-mono font-black text-sm text-indigo-300">
                        {currentWl} / {limit} hrs
                      </div>
                      <div className="text-[10px] text-slate-500">weekly teaching</div>
                    </td>

                    <td className="p-3.5 text-center">
                      <span className={`px-3 py-1 text-xs font-bold rounded-full border ${statusBadgeStyle}`}>
                        {statusText}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {filteredFaculty.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    No faculty found matching the selected branch or search query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Faculty Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md glass-panel rounded-2xl border border-slate-700 shadow-2xl overflow-hidden space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-100 flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-400" />
                Add New Faculty Member
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddFacultySubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Faculty Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Rajesh Sharma"
                  className="w-full bg-slate-900 border border-slate-700 text-slate-100 p-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. rsharma@univ.edu"
                  className="w-full bg-slate-900 border border-slate-700 text-slate-100 p-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Faculty Branch / Department *</label>
                <select
                  value={homeDepartmentId}
                  onChange={(e) => setHomeDepartmentId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-100 p-2.5 rounded-xl focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Designation Dropdown *</label>
                <select
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value as Designation)}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-100 p-2.5 rounded-xl font-bold focus:outline-none focus:border-indigo-500 cursor-pointer text-indigo-300"
                >
                  <option value="Assistant Professor">Assistant Professor (Cap: 20 hrs/week)</option>
                  <option value="Associate Professor">Associate Professor (Cap: 16 hrs/week)</option>
                  <option value="Professor">Professor (Cap: 10 hrs/week)</option>
                </select>
              </div>

              {/* Dynamic Rules Reminder Pill */}
              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-200 text-[11px] font-medium">
                <strong>Enforced Cap Rule:</strong> {designation} is automatically assigned a maximum workload limit of <strong>{getDesignationLimit(designation)} hrs/week</strong> across any sections.
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-600/25"
                >
                  Save & Register
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
