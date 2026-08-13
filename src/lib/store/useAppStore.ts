import { create } from 'zustand';
import {
  UserRole,
  Department,
  Section,
  Faculty,
  Subject,
  Activity,
  Room,
  Timetable,
  TimetableEntry,
  AbsenceRecord,
  MultiAbsenceSolution,
  AuditLog,
  SearchResultItem,
  DayOfWeek,
} from '../types';
import {
  INITIAL_DEPARTMENTS,
  INITIAL_SECTIONS,
  INITIAL_FACULTY,
  INITIAL_SUBJECTS,
  INITIAL_ACTIVITIES,
  INITIAL_ROOMS,
  INITIAL_TIMETABLE,
} from '../data/seedData';
import { validateTimetableConstraints, generateOptimizedTimetable } from '../engine/constraintSolver';
import { optimizeFacultyWorkload } from '../engine/workloadOptimizer';
import { solveAbsenceEmergency } from '../engine/absenceSolver';

export interface AppState {
  // Current session
  currentRole: UserRole;
  setRole: (role: UserRole) => void;
  selectedDepartmentId: string;
  setSelectedDepartmentId: (deptId: string) => void;

  // Master Entity Collections
  departments: Department[];
  sections: Section[];
  faculty: Faculty[];
  subjects: Subject[];
  activities: Activity[];
  rooms: Room[];
  timetables: Timetable[];
  activeTimetableId: string;
  temporaryOverrides: TimetableEntry[]; // Temporary substitution layer!
  absenceRecords: AbsenceRecord[];
  activeAbsenceSolution: MultiAbsenceSolution | null;
  auditLogs: AuditLog[];
  notifications: { id: string; title: string; message: string; type: 'info' | 'warning' | 'success' | 'danger'; timestamp: string }[];

  // Entity CRUD
  addDepartment: (dept: Department) => void;
  addSection: (sec: Section) => void;
  addFaculty: (fac: Faculty) => void;
  updateFaculty: (fac: Faculty) => void;
  addSubject: (subj: Subject) => void;
  addRoom: (room: Room) => void;

  // Engine Actions
  runTimetableGeneration: () => void;
  runWorkloadOptimization: () => void;
  triggerFacultyAbsence: (absentFacultyIds: string[], targetDay: DayOfWeek, dateStr: string) => MultiAbsenceSolution;
  applyAbsenceSolution: (solution: MultiAbsenceSolution) => void;
  clearTemporaryOverrides: () => void;
  
  // Search & Logs
  globalSearch: (query: string) => SearchResultItem[];
  addLog: (action: string, details: string, isTemporary?: boolean) => void;
  addNotification: (title: string, message: string, type: 'info' | 'warning' | 'success' | 'danger') => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentRole: 'ADMIN_HOD',
  setRole: (role) => set({ currentRole: role }),
  selectedDepartmentId: 'dept-cse',
  setSelectedDepartmentId: (deptId) => set({ selectedDepartmentId: deptId }),

  departments: INITIAL_DEPARTMENTS,
  sections: INITIAL_SECTIONS,
  faculty: INITIAL_FACULTY,
  subjects: INITIAL_SUBJECTS,
  activities: INITIAL_ACTIVITIES,
  rooms: INITIAL_ROOMS,
  timetables: [INITIAL_TIMETABLE],
  activeTimetableId: 'tt-cse-s3-v1',
  temporaryOverrides: [],
  absenceRecords: [],
  activeAbsenceSolution: null,
  auditLogs: [
    {
      id: 'log-1',
      timestamp: new Date().toISOString(),
      userName: 'Administrator',
      role: 'ADMIN_HOD',
      action: 'SYSTEM_INIT',
      details: 'AcadOptima system initialized with CSE Department seed timetable V1.',
      isTemporary: false,
    },
  ],
  notifications: [
    {
      id: 'n-1',
      title: 'Timetable Validated',
      message: 'CSE Semester III timetable loaded with 100% hard constraint satisfaction.',
      type: 'success',
      timestamp: 'Just now',
    },
    {
      id: 'n-2',
      title: 'Workload Warning',
      message: 'Dr. R. Kumar is currently overloaded by 3 hours (19/16h).',
      type: 'warning',
      timestamp: '5 min ago',
    },
  ],

  addDepartment: (dept) => {
    set((state) => ({ departments: [...state.departments, dept] }));
    get().addLog('ADD_DEPARTMENT', `Added department ${dept.name} (${dept.code}).`);
  },

  addSection: (sec) => {
    set((state) => ({ sections: [...state.sections, sec] }));
    get().addLog('ADD_SECTION', `Added section ${sec.name} for Semester ${sec.semester}.`);
  },

  addFaculty: (fac) => {
    set((state) => ({ faculty: [...state.faculty, fac] }));
    get().addLog('ADD_FACULTY', `Registered faculty ${fac.name} (${fac.designation}, Limit: ${fac.workloadLimit}h).`);
  },

  updateFaculty: (fac) => {
    set((state) => ({
      faculty: state.faculty.map((f) => (f.id === fac.id ? fac : f)),
    }));
    get().addLog('UPDATE_FACULTY', `Updated profile & preferences for ${fac.name}.`);
  },

  addSubject: (subj) => {
    set((state) => ({ subjects: [...state.subjects, subj] }));
    get().addLog('ADD_SUBJECT', `Added subject ${subj.name} (${subj.code}, ${subj.type}).`);
  },

  addRoom: (room) => {
    set((state) => ({ rooms: [...state.rooms, room] }));
    get().addLog('ADD_ROOM', `Added room ${room.name} (${room.type}, Capacity: ${room.capacity}).`);
  },

  runTimetableGeneration: () => {
    const { sections, faculty, subjects, rooms } = get();
    const newEntries = generateOptimizedTimetable(sections, faculty, subjects, rooms);
    const validation = validateTimetableConstraints(newEntries, faculty, subjects, rooms, sections);

    const newTimetable: Timetable = {
      id: `tt-cse-v${get().timetables.length + 1}`,
      name: `CSE Timetable Version ${get().timetables.length + 1}`,
      departmentId: get().selectedDepartmentId,
      academicYear: '2026-2027',
      semester: 3,
      version: `CSE-S3-V${get().timetables.length + 1}`,
      status: 'Published',
      entries: newEntries,
      qualityScore: validation.qualityScore,
      hardConstraintViolations: validation.hardViolationCount,
      softConstraintScore: 100 - validation.softViolationCount * 2,
      workloadBalanceScore: validation.workloadBalanceScore,
      roomUtilizationScore: validation.roomUtilizationScore,
      updatedAt: new Date().toISOString(),
    };

    set((state) => ({
      timetables: [newTimetable, ...state.timetables],
      activeTimetableId: newTimetable.id,
      temporaryOverrides: [],
    }));

    get().addLog('GENERATE_TIMETABLE', `Generated new master timetable version ${newTimetable.version} with Quality Score ${newTimetable.qualityScore}%.`);
    get().addNotification('New Timetable Generated', `Version ${newTimetable.version} published successfully with ${validation.hardViolationCount} conflicts.`, 'success');
  },

  runWorkloadOptimization: () => {
    const { timetables, activeTimetableId, faculty, subjects } = get();
    const activeTT = timetables.find(t => t.id === activeTimetableId);
    if (!activeTT) return;

    const { updatedEntries, diff } = optimizeFacultyWorkload(activeTT.entries, faculty, subjects);
    
    set((state) => ({
      timetables: state.timetables.map((t) =>
        t.id === activeTimetableId
          ? {
              ...t,
              entries: updatedEntries,
              version: `${t.version}-OPT`,
              workloadBalanceScore: diff.afterBalanceScore,
              updatedAt: new Date().toISOString(),
            }
          : t
      ),
    }));

    get().addLog('OPTIMIZE_WORKLOAD', `Optimized faculty workload: Reassigned ${diff.changedEntriesCount} classes. Overloaded count shifted from ${diff.beforeOverloadedCount} to ${diff.afterOverloadedCount}.`);
    get().addNotification('Workload Optimized', `Rebalanced ${diff.changedEntriesCount} teaching slots across faculty members.`, 'info');
  },

  triggerFacultyAbsence: (absentFacultyIds, targetDay, dateStr) => {
    const { timetables, activeTimetableId, temporaryOverrides, faculty, subjects, sections, rooms } = get();
    const activeTT = timetables.find(t => t.id === activeTimetableId);
    
    // Combine permanent timetable entries with existing temporary overrides
    const effectiveEntries = activeTT ? activeTT.entries.map((orig) => {
      const override = temporaryOverrides.find(o => o.id === orig.id);
      return override || orig;
    }) : [];

    const solution = solveAbsenceEmergency(
      absentFacultyIds,
      targetDay,
      dateStr,
      effectiveEntries,
      faculty,
      subjects,
      sections,
      rooms
    );

    set({ activeAbsenceSolution: solution });

    const names = absentFacultyIds
      .map(id => faculty.find(f => f.id === id)?.name || id)
      .join(', ');

    get().addLog('TRIGGER_ABSENCE', `Disruption triggered: Faculty absence logged for ${names} on ${targetDay} (${dateStr}). ${solution.coveredClassesCount}/${solution.totalAffectedClasses} classes covered.`);
    
    get().addNotification(
      'Emergency Absence Triggered',
      `Identified ${solution.totalAffectedClasses} affected classes. Emergency coverage status: ${solution.status}.`,
      solution.status === 'FEASIBLE' ? 'success' : 'warning'
    );

    return solution;
  },

  applyAbsenceSolution: (solution) => {
    const newOverrides: TimetableEntry[] = [];

    solution.affectedClasses.forEach((ac) => {
      if (ac.isCovered && ac.selectedReplacementFacultyId) {
        const { timetables, activeTimetableId } = get();
        const activeTT = timetables.find(t => t.id === activeTimetableId);
        const originalEntry = activeTT?.entries.find(e => e.id === ac.entryId);
        
        if (originalEntry) {
          newOverrides.push({
            ...originalEntry,
            facultyId: ac.selectedReplacementFacultyId,
            isTemporary: true,
            originalFacultyId: ac.originalFacultyId,
            overrideReason: `Emergency substitution for absent ${ac.originalFacultyName} on ${solution.date}`,
          });
        }
      }
    });

    set((state) => ({
      temporaryOverrides: [...state.temporaryOverrides.filter(o => !newOverrides.some(n => n.id === o.id)), ...newOverrides],
      absenceRecords: [
        {
          id: `abs-${Date.now()}`,
          date: solution.date,
          absentFacultyIds: solution.absentFacultyIds,
          reason: 'Emergency Leave',
          createdAt: new Date().toISOString(),
        },
        ...state.absenceRecords,
      ],
    }));

    get().addLog('APPLY_ABSENCE_OVERRIDE', `Published temporary timetable overrides for ${newOverrides.length} covered classes. Permanent timetable remains safe.`, true);
    get().addNotification('Temporary Timetable Active', `Applied ${newOverrides.length} temporary substitution entries to active schedule.`, 'info');
  },

  clearTemporaryOverrides: () => {
    set({ temporaryOverrides: [], activeAbsenceSolution: null });
    get().addLog('CLEAR_OVERRIDES', 'Cleared all temporary timetable overrides. Permanent timetable restored.');
    get().addNotification('Overrides Cleared', 'Permanent timetable restored to baseline state.', 'info');
  },

  globalSearch: (query) => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    const { faculty, subjects, sections, rooms } = get();
    const results: SearchResultItem[] = [];

    faculty.forEach((f) => {
      if (f.name.toLowerCase().includes(q) || f.designation.toLowerCase().includes(q) || f.email.toLowerCase().includes(q)) {
        results.push({
          id: f.id,
          title: f.name,
          subtitle: `${f.designation} • Workload: ${f.currentWorkload}/${f.workloadLimit}h`,
          type: 'Faculty',
          url: '/timetable',
        });
      }
    });

    subjects.forEach((s) => {
      if (s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)) {
        results.push({
          id: s.id,
          title: `${s.code}: ${s.name}`,
          subtitle: `${s.type} • ${s.weeklySessions} sessions/wk`,
          type: 'Subject',
          url: '/timetable',
        });
      }
    });

    sections.forEach((sec) => {
      if (sec.name.toLowerCase().includes(q)) {
        results.push({
          id: sec.id,
          title: `Section ${sec.name}`,
          subtitle: `Semester ${sec.semester} • ${sec.studentCount} Students`,
          type: 'Section',
          url: '/timetable',
        });
      }
    });

    rooms.forEach((r) => {
      if (r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q)) {
        results.push({
          id: r.id,
          title: r.name,
          subtitle: `${r.type} • Capacity ${r.capacity}`,
          type: 'Room',
          url: '/timetable',
        });
      }
    });

    return results;
  },

  addLog: (action, details, isTemporary = false) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userName: 'Admin User',
      role: get().currentRole,
      action,
      details,
      isTemporary,
    };
    set((state) => ({ auditLogs: [newLog, ...state.auditLogs] }));
  },

  addNotification: (title, message, type) => {
    const newNotif = {
      id: `n-${Date.now()}`,
      title,
      message,
      type,
      timestamp: 'Just now',
    };
    set((state) => ({ notifications: [newNotif, ...state.notifications] }));
  },
}));
