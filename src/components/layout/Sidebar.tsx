'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Calendar,
  AlertTriangle,
  Scale,
  FlaskConical,
  Settings2,
  BarChart3,
  Shield,
  Layers,
  Sparkles,
  Bot,
  GraduationCap,
  Users,
  Building2,
  Clock,
  DoorOpen,
} from 'lucide-react';
import { useAppStore } from '@/lib/store/useAppStore';
import { UserRole } from '@/lib/types';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  badgeColor?: string;
  roles?: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Register Faculty', href: '/faculty', icon: Users, badge: 'New', badgeColor: 'bg-indigo-500/20 text-indigo-300' },
  { label: 'Timetable Studio', href: '/timetable', icon: Calendar, badge: 'Live', badgeColor: 'bg-emerald-500/20 text-emerald-400' },
  { label: 'Emergency Coverage', href: '/absence', icon: AlertTriangle, badge: 'Disrupt -> Recover', badgeColor: 'bg-amber-500/20 text-amber-300' },
  { label: 'Workload Balancer', href: '/workload', icon: Scale },
  { label: 'What-If Simulator', href: '/simulator', icon: FlaskConical },
  { label: 'Configuration Wizard', href: '/configuration', icon: Settings2, roles: ['ADMIN_HOD'] },
  { label: 'Analytics & Audit', href: '/analytics', icon: BarChart3, roles: ['ADMIN_HOD', 'FACULTY'] },
];

export function Sidebar() {
  const pathname = usePathname();
  const { currentRole, setRole, temporaryOverrides, activeAbsenceSolution } = useAppStore();

  const roleColors: Record<UserRole, string> = {
    ADMIN_HOD: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    FACULTY: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    STUDENT: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    VIEWER: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
  };

  return (
    <aside className="w-64 glass-panel border-r border-slate-800 flex flex-col h-screen sticky top-0 z-30 shrink-0">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/25 ring-1 ring-white/20">
          <GraduationCap className="w-6 h-6 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
              AcadOptima
            </h1>
            <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 rounded border border-indigo-500/30">
              v1.0
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium tracking-wide">AI Academic Scheduling</p>
        </div>
      </div>

      {/* Role Selector Badge */}
      <div className="px-4 py-3 border-b border-slate-800/60 bg-slate-900/40">
        <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
          <span>Active Role</span>
          <Shield className="w-3.5 h-3.5 text-indigo-400" />
        </div>
        <select
          value={currentRole}
          onChange={(e) => setRole(e.target.value as UserRole)}
          className={`w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-indigo-500 ${roleColors[currentRole]}`}
        >
          <option value="ADMIN_HOD" className="bg-slate-900 text-slate-100">HOD / Administrator</option>
          <option value="FACULTY" className="bg-slate-900 text-slate-100">Faculty View</option>
          <option value="STUDENT" className="bg-slate-900 text-slate-100">Student View</option>
          <option value="VIEWER" className="bg-slate-900 text-slate-100">Guest / Viewer</option>
        </select>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          Core Engine
        </div>

        {NAV_ITEMS.map((item) => {
          if (item.roles && !item.roles.includes(currentRole)) return null;
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group relative ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600/90 to-purple-600/80 text-white shadow-lg shadow-indigo-600/20 ring-1 ring-white/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'}`} />
              <span className="flex-1">{item.label}</span>

              {item.badge && (
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border border-current/20 ${item.badgeColor || 'bg-indigo-500/20 text-indigo-300'}`}>
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}

        {/* Temporary Override Banner if active */}
        {temporaryOverrides.length > 0 && (
          <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-semibold">
              <Clock className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              <span>Temporary Schedule</span>
            </div>
            <p className="text-[11px] text-amber-200/80">
              {temporaryOverrides.length} substitute assignment(s) currently active.
            </p>
          </div>
        )}
      </nav>

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-900/30 text-[11px] text-slate-500 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="font-medium text-slate-400">CP-SAT Engine Ready</span>
        </div>
        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
      </div>
    </aside>
  );
}
