'use client';

import React, { useState } from 'react';
import {
  Search,
  Bell,
  Sparkles,
  Bot,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  Info,
  ChevronDown,
  Building,
} from 'lucide-react';
import { useAppStore } from '@/lib/store/useAppStore';

interface TopbarProps {
  onOpenSearch: () => void;
  onToggleCopilot: () => void;
}

export function Topbar({ onOpenSearch, onToggleCopilot }: TopbarProps) {
  const {
    currentRole,
    departments,
    selectedDepartmentId,
    setSelectedDepartmentId,
    notifications,
  } = useAppStore();

  const [showNotifications, setShowNotifications] = useState(false);

  const selectedDept = departments.find(d => d.id === selectedDepartmentId) || departments[0];

  return (
    <header className="h-16 glass-panel border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 z-20 shrink-0">
      {/* Department Selector & Breadcrumb */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs font-semibold text-slate-300">
          <Building className="w-4 h-4 text-indigo-400" />
          <select
            value={selectedDepartmentId}
            onChange={(e) => setSelectedDepartmentId(e.target.value)}
            className="bg-transparent text-slate-100 font-semibold focus:outline-none cursor-pointer"
          >
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id} className="bg-slate-900 text-slate-100">
                {dept.name} ({dept.code})
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </div>

        <div className="hidden md:flex items-center gap-2 text-xs text-slate-400 font-medium">
          <span>Academic Year: <strong className="text-slate-200">2026-2027</strong></span>
          <span>•</span>
          <span>Semester: <strong className="text-slate-200">III</strong></span>
        </div>
      </div>

      {/* Center Search Trigger */}
      <button
        onClick={onOpenSearch}
        className="hidden lg:flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-900/70 border border-slate-800/80 text-xs text-slate-400 hover:text-slate-200 hover:border-indigo-500/40 transition-all w-80 shadow-inner"
      >
        <Search className="w-4 h-4 text-indigo-400" />
        <span className="flex-1 text-left">Search faculty, subjects, sections...</span>
        <kbd className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-slate-800 text-slate-300 rounded border border-slate-700">
          ⌘K
        </kbd>
      </button>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* AI Copilot Trigger */}
        <button
          onClick={onToggleCopilot}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-lg shadow-indigo-500/25 transition-all ring-1 ring-white/20 active:scale-95"
        >
          <Bot className="w-4 h-4 animate-bounce" />
          <span>AcadOptima AI</span>
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
        </button>

        {/* Notifications Popover Toggle */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl bg-slate-900/60 border border-slate-800 hover:bg-slate-800 text-slate-300 transition-all relative"
          >
            <Bell className="w-4 h-4 text-slate-300" />
            {notifications.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-indigo-500 ring-2 ring-slate-950 animate-ping" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 glass-panel rounded-2xl border border-slate-800 shadow-2xl p-4 space-y-3 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-xs font-bold text-slate-100 flex items-center gap-2">
                  <Bell className="w-3.5 h-3.5 text-indigo-400" />
                  Notifications & Alerts
                </h3>
                <span className="text-[10px] font-semibold px-2 py-0.5 bg-indigo-500/20 text-indigo-300 rounded-full">
                  {notifications.length} New
                </span>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {notifications.map((n) => (
                  <div key={n.id} className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-200">{n.title}</span>
                      <span className="text-[10px] text-slate-500">{n.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-slate-400">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-md">
            {currentRole === 'ADMIN_HOD' ? 'AD' : currentRole === 'FACULTY' ? 'FC' : 'ST'}
          </div>
        </div>
      </div>
    </header>
  );
}
