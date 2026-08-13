import { TimetableEntry, Faculty, Subject } from '../types';

export interface WorkloadAnalysis {
  facultyWorkload: {
    facultyId: string;
    facultyName: string;
    designation: string;
    workloadLimit: number;
    currentWorkload: number;
    remainingCapacity: number;
    status: 'Overloaded' | 'Balanced' | 'Underloaded';
  }[];
  overloadedCount: number;
  balancedCount: number;
  underloadedCount: number;
  totalAssignedHours: number;
}

export interface OptimizationDiff {
  changedEntriesCount: number;
  beforeOverloadedCount: number;
  afterOverloadedCount: number;
  beforeBalanceScore: number;
  afterBalanceScore: number;
  reassignedList: {
    sectionName: string;
    subjectName: string;
    day: string;
    period: number;
    fromFacultyName: string;
    toFacultyName: string;
    reason: string;
  }[];
}

export function analyzeWorkload(
  entries: TimetableEntry[],
  facultyList: Faculty[]
): WorkloadAnalysis {
  const workloadMap: Record<string, number> = {};
  
  entries.forEach((entry) => {
    if (entry.facultyId) {
      workloadMap[entry.facultyId] = (workloadMap[entry.facultyId] || 0) + 1;
    }
  });

  let overloadedCount = 0;
  let balancedCount = 0;
  let underloadedCount = 0;
  let totalAssignedHours = 0;

  const facultyWorkload = facultyList.map((fac) => {
    const currentWorkload = workloadMap[fac.id] || 0;
    totalAssignedHours += currentWorkload;
    const remainingCapacity = fac.workloadLimit - currentWorkload;

    let status: 'Overloaded' | 'Balanced' | 'Underloaded' = 'Balanced';
    if (currentWorkload > fac.workloadLimit) {
      status = 'Overloaded';
      overloadedCount++;
    } else if (currentWorkload < Math.floor(fac.workloadLimit * 0.7)) {
      status = 'Underloaded';
      underloadedCount++;
    } else {
      balancedCount++;
    }

    return {
      facultyId: fac.id,
      facultyName: fac.name,
      designation: fac.designation,
      workloadLimit: fac.workloadLimit,
      currentWorkload,
      remainingCapacity,
      status,
    };
  });

  return {
    facultyWorkload,
    overloadedCount,
    balancedCount,
    underloadedCount,
    totalAssignedHours,
  };
}

export function optimizeFacultyWorkload(
  entries: TimetableEntry[],
  facultyList: Faculty[],
  subjectsList: Subject[]
): { updatedEntries: TimetableEntry[]; diff: OptimizationDiff } {
  const initialAnalysis = analyzeWorkload(entries, facultyList);
  const updatedEntries = JSON.parse(JSON.stringify(entries)) as TimetableEntry[];
  const reassignedList: OptimizationDiff['reassignedList'] = [];

  // Identify overloaded faculty
  const overloadedFac = initialAnalysis.facultyWorkload.filter(f => f.status === 'Overloaded');
  
  overloadedFac.forEach((targetFac) => {
    const facObj = facultyList.find(f => f.id === targetFac.facultyId);
    if (!facObj) return;

    // Find entries assigned to this overloaded faculty
    const facEntries = updatedEntries.filter(e => e.facultyId === targetFac.facultyId);
    let excess = facEntries.length - targetFac.workloadLimit;

    for (const entry of facEntries) {
      if (excess <= 0) break;

      const subj = subjectsList.find(s => s.id === entry.subjectId);
      if (!subj) continue;

      // Find underloaded faculty qualified for this subject who is FREE at entry.day and entry.period
      const eligibleUnderloaded = facultyList.filter((candidate) => {
        if (candidate.id === targetFac.facultyId) return false;
        if (!subj.qualifiedFacultyIds.includes(candidate.id)) return false;

        // Check current workload
        const candWorkload = updatedEntries.filter(e => e.facultyId === candidate.id).length;
        if (candWorkload >= candidate.workloadLimit) return false;

        // Check if candidate is FREE at this exact day & period!
        const isBusy = updatedEntries.some(
          e => e.facultyId === candidate.id && e.day === entry.day && e.period === entry.period
        );

        return !isBusy;
      });

      if (eligibleUnderloaded.length > 0) {
        // Pick best candidate with lowest current workload
        eligibleUnderloaded.sort((a, b) => {
          const wA = updatedEntries.filter(e => e.facultyId === a.id).length;
          const wB = updatedEntries.filter(e => e.facultyId === b.id).length;
          return wA - wB;
        });

        const selectedSubstitute = eligibleUnderloaded[0];
        entry.facultyId = selectedSubstitute.id;
        excess--;

        reassignedList.push({
          sectionName: entry.sectionId.toUpperCase(),
          subjectName: subj.name,
          day: entry.day,
          period: entry.period,
          fromFacultyName: facObj.name,
          toFacultyName: selectedSubstitute.name,
          reason: `Rebalanced assignment to reduce ${facObj.name}'s overload and utilize ${selectedSubstitute.name}'s spare capacity.`,
        });
      }
    }
  });

  const finalAnalysis = analyzeWorkload(updatedEntries, facultyList);

  const diff: OptimizationDiff = {
    changedEntriesCount: reassignedList.length,
    beforeOverloadedCount: initialAnalysis.overloadedCount,
    afterOverloadedCount: finalAnalysis.overloadedCount,
    beforeBalanceScore: Math.round((1 - initialAnalysis.overloadedCount / Math.max(1, facultyList.length)) * 100),
    afterBalanceScore: Math.round((1 - finalAnalysis.overloadedCount / Math.max(1, facultyList.length)) * 100),
    reassignedList,
  };

  return { updatedEntries, diff };
}
