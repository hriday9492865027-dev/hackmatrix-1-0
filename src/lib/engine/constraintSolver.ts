import { TimetableEntry, Faculty, Subject, Room, Section, DayOfWeek, PeriodNumber } from '../types';

export interface ConstraintCheckResult {
  isValid: boolean;
  violations: {
    type: 'Hard' | 'Soft';
    code: string;
    description: string;
    affectedEntries?: string[];
  }[];
  qualityScore: number; // 0 - 100
  hardViolationCount: number;
  softViolationCount: number;
  workloadBalanceScore: number;
  roomUtilizationScore: number;
}

export function validateTimetableConstraints(
  entries: TimetableEntry[],
  facultyList: Faculty[],
  subjectList: Subject[],
  roomList: Room[],
  sectionList: Section[]
): ConstraintCheckResult {
  const violations: ConstraintCheckResult['violations'] = [];
  let hardViolationCount = 0;
  let softViolationCount = 0;

  // Map entries by Day + Period
  const slotMap: Record<string, TimetableEntry[]> = {};
  entries.forEach((e) => {
    const key = `${e.day}-${e.period}`;
    if (!slotMap[key]) slotMap[key] = [];
    slotMap[key].push(e);
  });

  // 1. HARD: Section Conflicts (1 section can only have 1 entry per day+period)
  Object.entries(slotMap).forEach(([slot, slotEntries]) => {
    const sectionSeen: Record<string, TimetableEntry> = {};
    slotEntries.forEach((entry) => {
      if (sectionSeen[entry.sectionId]) {
        hardViolationCount++;
        violations.push({
          type: 'Hard',
          code: 'SECTION_CLASH',
          description: `Section ${entry.sectionId} has multiple classes scheduled simultaneously at ${slot}.`,
          affectedEntries: [entry.id, sectionSeen[entry.sectionId].id],
        });
      } else {
        sectionSeen[entry.sectionId] = entry;
      }
    });
  });

  // 2. HARD: Faculty Conflicts (1 faculty member can only teach 1 class per day+period)
  Object.entries(slotMap).forEach(([slot, slotEntries]) => {
    const facultySeen: Record<string, TimetableEntry> = {};
    slotEntries.forEach((entry) => {
      if (entry.facultyId) {
        if (facultySeen[entry.facultyId]) {
          const facName = facultyList.find(f => f.id === entry.facultyId)?.name || entry.facultyId;
          hardViolationCount++;
          violations.push({
            type: 'Hard',
            code: 'FACULTY_CLASH',
            description: `Faculty ${facName} is double-booked to teach multiple classes simultaneously at ${slot}.`,
            affectedEntries: [entry.id, facultySeen[entry.facultyId].id],
          });
        } else {
          facultySeen[entry.facultyId] = entry;
        }
      }
    });
  });

  // 3. HARD: Room Conflicts (1 room can only host 1 class per day+period)
  Object.entries(slotMap).forEach(([slot, slotEntries]) => {
    const roomSeen: Record<string, TimetableEntry> = {};
    slotEntries.forEach((entry) => {
      if (entry.roomId) {
        if (roomSeen[entry.roomId]) {
          const roomName = roomList.find(r => r.id === entry.roomId)?.name || entry.roomId;
          hardViolationCount++;
          violations.push({
            type: 'Hard',
            code: 'ROOM_CLASH',
            description: `Room ${roomName} is double-booked for multiple sections at ${slot}.`,
            affectedEntries: [entry.id, roomSeen[entry.roomId].id],
          });
        } else {
          roomSeen[entry.roomId] = entry;
        }
      }
    });
  });

  // 4. HARD: Room Type Matching (Labs must be in Laboratory rooms)
  entries.forEach((entry) => {
    const subj = subjectList.find(s => s.id === entry.subjectId);
    const rm = roomList.find(r => r.id === entry.roomId);
    if (subj && subj.type === 'Lab' && rm && rm.type !== 'Laboratory') {
      hardViolationCount++;
      violations.push({
        type: 'Hard',
        code: 'INVALID_ROOM_TYPE',
        description: `Lab subject ${subj.name} is scheduled in a non-laboratory room (${rm.name}).`,
        affectedEntries: [entry.id],
      });
    }
  });

  // 5. SOFT: Faculty Workload Limit Check & Balance Score Calculation
  const facultyWorkloadMap: Record<string, number> = {};
  entries.forEach((e) => {
    if (e.facultyId) {
      facultyWorkloadMap[e.facultyId] = (facultyWorkloadMap[e.facultyId] || 0) + 1;
    }
  });

  let totalWorkloadDev = 0;
  facultyList.forEach((fac) => {
    const assigned = facultyWorkloadMap[fac.id] || 0;
    if (assigned > fac.workloadLimit) {
      softViolationCount++;
      violations.push({
        type: 'Soft',
        code: 'FACULTY_OVERLOADED',
        description: `${fac.name} (${fac.designation}) is assigned ${assigned} periods (Limit: ${fac.workloadLimit}h).`,
      });
    }
    const target = fac.workloadLimit * 0.9;
    totalWorkloadDev += Math.abs(assigned - target);
  });

  // Compute scores
  const workloadBalanceScore = Math.max(0, Math.min(100, Math.round(100 - (totalWorkloadDev / (facultyList.length || 1)) * 4)));
  const occupiedSlots = entries.length;
  const totalSlotsAvailable = sectionList.length * 35;
  const roomUtilizationScore = Math.min(100, Math.round((occupiedSlots / Math.max(1, totalSlotsAvailable)) * 100));

  const hardPenalty = hardViolationCount * 25;
  const softPenalty = softViolationCount * 2;
  const rawQuality = 100 - hardPenalty - softPenalty;
  const qualityScore = Math.max(0, Math.min(100, Math.round(rawQuality * 10) / 10));

  return {
    isValid: hardViolationCount === 0,
    violations,
    qualityScore,
    hardViolationCount,
    softViolationCount,
    workloadBalanceScore,
    roomUtilizationScore,
  };
}

export function generateOptimizedTimetable(
  sections: Section[],
  faculty: Faculty[],
  subjects: Subject[],
  rooms: Room[]
): TimetableEntry[] {
  const entries: TimetableEntry[] = [];
  const days: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  // Set to track double-booking: "day-period-facultyId"
  const busyFaculty = new Set<string>();

  // Standard fallback subjects if custom list is empty
  const fallbackSubjects: Subject[] = [
    { id: 'subj-ds', code: 'CS301', name: 'Data Structures & Algorithms', departmentId: 'dept-cse', type: 'Theory', weeklySessions: 4, periodsPerSession: 1, qualifiedFacultyIds: [], requiredRoomType: 'Classroom' },
    { id: 'subj-dbms', code: 'CS302', name: 'Database Management Systems', departmentId: 'dept-cse', type: 'Theory', weeklySessions: 4, periodsPerSession: 1, qualifiedFacultyIds: [], requiredRoomType: 'Classroom' },
    { id: 'subj-os', code: 'CS303', name: 'Operating Systems', departmentId: 'dept-cse', type: 'Theory', weeklySessions: 3, periodsPerSession: 1, qualifiedFacultyIds: [], requiredRoomType: 'Classroom' },
    { id: 'subj-cn', code: 'CS304', name: 'Computer Networks', departmentId: 'dept-cse', type: 'Theory', weeklySessions: 3, periodsPerSession: 1, qualifiedFacultyIds: [], requiredRoomType: 'Classroom' },
    { id: 'subj-math3', code: 'MA301', name: 'Discrete Mathematics', departmentId: 'dept-bsh', type: 'Theory', weeklySessions: 4, periodsPerSession: 1, qualifiedFacultyIds: [], requiredRoomType: 'Classroom' },
    { id: 'subj-uhv', code: 'HS301', name: 'Universal Human Values', departmentId: 'dept-bsh', type: 'Theory', weeklySessions: 2, periodsPerSession: 1, qualifiedFacultyIds: [], requiredRoomType: 'Classroom' },
    { id: 'subj-ds-lab', code: 'CS301L', name: 'Data Structures Laboratory', departmentId: 'dept-cse', type: 'Lab', weeklySessions: 1, periodsPerSession: 3, qualifiedFacultyIds: [], requiredRoomType: 'Laboratory' },
    { id: 'subj-dbms-lab', code: 'CS302L', name: 'DBMS Laboratory', departmentId: 'dept-cse', type: 'Lab', weeklySessions: 1, periodsPerSession: 3, qualifiedFacultyIds: [], requiredRoomType: 'Laboratory' },
  ];

  const effectiveSubjects = subjects.length > 0 ? subjects : fallbackSubjects;

  const activityList = [
    { id: 'act-sports', code: 'SPORTS', name: 'Sports & Athletics' },
    { id: 'act-library', code: 'LIBRARY', name: 'Library & Self-Study' },
    { id: 'act-counsel', code: 'MENTORING', name: 'Counseling & Mentoring' },
  ];

  const classroomList = rooms.filter(r => r.type === 'Classroom');
  const labroomList = rooms.filter(r => r.type === 'Laboratory');

  sections.forEach((sec, secIdx) => {
    const defaultRoom = sec.assignedRoomId || classroomList[secIdx % (classroomList.length || 1)]?.id || `room-${101 + secIdx}`;
    const labRoom = labroomList[secIdx % (labroomList.length || 1)]?.id || 'room-ds-lab';

    const theorySubjs = effectiveSubjects.filter(s => s.type === 'Theory');
    const labSubjs = effectiveSubjects.filter(s => s.type === 'Lab');

    // Section-specific rotated subject order to guarantee UNIQUE schedules
    const rotatedTheory = theorySubjs.length > 0
      ? [...theorySubjs.slice(secIdx % theorySubjs.length), ...theorySubjs.slice(0, secIdx % theorySubjs.length)]
      : fallbackSubjects.filter(s => s.type === 'Theory');

    // Stagger lab days per section so sections don't have labs on identical days
    const labDay1Idx = secIdx % 5;
    const labDay2Idx = (secIdx + 2) % 5;

    days.forEach((day, dayIdx) => {
      const isLabDay1 = dayIdx === labDay1Idx && labSubjs.length > 0;
      const isLabDay2 = dayIdx === labDay2Idx && labSubjs.length > 1;

      for (let p = 1 as PeriodNumber; p <= 7; p++) {
        if (isLabDay1 && p >= 5) {
          // Lab Session 1
          const labSubj = labSubjs[0];
          const availFac = faculty.find(f =>
            (f.subjectsExpertise.includes(labSubj.id) || f.subjectsExpertise.includes(labSubj.code) || f.homeDepartmentId === sec.departmentId) &&
            !busyFaculty.has(`${day}-${p}-${f.id}`)
          );
          const facId = availFac?.id;
          if (facId) busyFaculty.add(`${day}-${p}-${facId}`);

          entries.push({
            id: `gen-${sec.id}-${day.toLowerCase()}-${p}`,
            day,
            period: p,
            sectionId: sec.id,
            subjectId: labSubj.id,
            facultyId: facId,
            roomId: labRoom,
            isLab: true,
            labBlockId: `block-${labSubj.id}-${sec.id}`,
          });
        } else if (isLabDay2 && p >= 5) {
          // Lab Session 2
          const labSubj = labSubjs[1] || labSubjs[0];
          const availFac = faculty.find(f =>
            (f.subjectsExpertise.includes(labSubj.id) || f.subjectsExpertise.includes(labSubj.code) || f.homeDepartmentId === sec.departmentId) &&
            !busyFaculty.has(`${day}-${p}-${f.id}`)
          );
          const facId = availFac?.id;
          if (facId) busyFaculty.add(`${day}-${p}-${facId}`);

          entries.push({
            id: `gen-${sec.id}-${day.toLowerCase()}-${p}`,
            day,
            period: p,
            sectionId: sec.id,
            subjectId: labSubj.id,
            facultyId: facId,
            roomId: labRoom,
            isLab: true,
            labBlockId: `block-${labSubj.id}-${sec.id}`,
          });
        } else if (p === 4) {
          // Activity Slot
          const act = activityList[(secIdx + dayIdx) % activityList.length];
          entries.push({
            id: `gen-${sec.id}-${day.toLowerCase()}-${p}`,
            day,
            period: p,
            sectionId: sec.id,
            subjectId: act.id,
            facultyId: undefined,
            roomId: defaultRoom,
            isLab: false,
          });
        } else {
          // Unique Theory Slot
          const subjIdx = (secIdx * 2 + dayIdx * 3 + p) % rotatedTheory.length;
          const subj = rotatedTheory[subjIdx];

          let availFac = faculty.find(f =>
            (f.subjectsExpertise.includes(subj.id) || f.subjectsExpertise.includes(subj.code) || f.homeDepartmentId === sec.departmentId) &&
            !busyFaculty.has(`${day}-${p}-${f.id}`)
          );

          if (!availFac) {
            availFac = faculty.find(f => !busyFaculty.has(`${day}-${p}-${f.id}`));
          }

          const facId = availFac?.id;
          if (facId) busyFaculty.add(`${day}-${p}-${facId}`);

          entries.push({
            id: `gen-${sec.id}-${day.toLowerCase()}-${p}`,
            day,
            period: p,
            sectionId: sec.id,
            subjectId: subj.id,
            facultyId: facId,
            roomId: defaultRoom,
            isLab: false,
          });
        }
      }
    });
  });

  return entries;
}
