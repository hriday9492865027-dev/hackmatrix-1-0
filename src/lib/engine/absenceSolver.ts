import {
  TimetableEntry,
  Faculty,
  Subject,
  Section,
  Room,
  DayOfWeek,
  PeriodNumber,
  CandidateScore,
  AffectedClass,
  MultiAbsenceSolution,
} from '../types';

export function solveAbsenceEmergency(
  absentFacultyIds: string[],
  targetDay: DayOfWeek,
  targetDate: string,
  entries: TimetableEntry[],
  facultyList: Faculty[],
  subjectList: Subject[],
  sectionList: Section[],
  roomList: Room[]
): MultiAbsenceSolution {
  // 1. Identify all affected classes on targetDay where facultyId is in absentFacultyIds
  const affectedEntries = entries.filter(
    e => e.day === targetDay && e.facultyId && absentFacultyIds.includes(e.facultyId)
  );

  const affectedClasses: AffectedClass[] = [];
  const globalExplanations: string[] = [];

  // Track faculty assigned in this solver run to prevent multi-absence double booking!
  const solverAssignedInSlot: Record<string, string[]> = {}; // key: `${day}-${period}`, val: array of facultyIds

  affectedEntries.forEach((entry) => {
    const section = sectionList.find(s => s.id === entry.sectionId);
    const subject = subjectList.find(s => s.id === entry.subjectId);
    const origFac = facultyList.find(f => f.id === entry.facultyId);
    const room = roomList.find(r => r.id === entry.roomId);

    const slotKey = `${entry.day}-${entry.period}`;
    if (!solverAssignedInSlot[slotKey]) {
      solverAssignedInSlot[slotKey] = [];
    }

    // Evaluate ALL faculty members for this exact affected slot
    const candidates: CandidateScore[] = facultyList.map((candidate) => {
      // 1. Is exact period free?
      // A faculty member is BUSY if they have a teaching entry at (entry.day, entry.period) OR are absent!
      const isAbsent = absentFacultyIds.includes(candidate.id);
      
      const teachingInCurrentTimetable = entries.some(
        e => e.facultyId === candidate.id && e.day === entry.day && e.period === entry.period
      );

      const alreadyAssignedBySolver = solverAssignedInSlot[slotKey].includes(candidate.id);

      const isExactPeriodFree = !isAbsent && !teachingInCurrentTimetable && !alreadyAssignedBySolver;

      // 2. Is qualified for subject?
      const isQualified = subject ? subject.qualifiedFacultyIds.includes(candidate.id) : false;

      // 3. Workload capacity
      const currentWorkload = entries.filter(e => e.facultyId === candidate.id).length;
      const workloadLimit = candidate.workloadLimit;
      const hasWorkloadHeadroom = currentWorkload < workloadLimit;

      // 4. Section preference
      const preferenceMatch = candidate.preferredSectionIds.includes(entry.sectionId);

      // Calculate score breakdown
      const exactPeriodFreeScore = isExactPeriodFree ? 40 : 0;
      const subjectExpertiseScore = isQualified ? 30 : 0;
      const workloadScore = hasWorkloadHeadroom
        ? Math.min(15, Math.round(((workloadLimit - currentWorkload) / workloadLimit) * 15))
        : 0;
      const preferenceScore = preferenceMatch ? 10 : 0;
      const conflictRiskScore = isExactPeriodFree && isQualified ? 5 : 0;

      const totalScore = isExactPeriodFree && isQualified
        ? exactPeriodFreeScore + subjectExpertiseScore + workloadScore + preferenceScore + conflictRiskScore
        : 0; // 0 if unfree or unqualified!

      // Human-readable rationale
      let explanation = '';
      if (!isExactPeriodFree) {
        if (isAbsent) explanation = `${candidate.name} is marked absent today.`;
        else if (alreadyAssignedBySolver) explanation = `${candidate.name} was assigned to another emergency sub in this period.`;
        else explanation = `${candidate.name} is BUSY teaching another section at ${entry.day} Period ${entry.period}.`;
      } else if (!isQualified) {
        explanation = `${candidate.name} is free at Period ${entry.period}, but lacks domain qualification for ${subject?.name || 'this subject'}.`;
      } else {
        explanation = `Selected: Free at P${entry.period}, Qualified for ${subject?.name || 'subject'}, Workload ${currentWorkload}/${workloadLimit}h${preferenceMatch ? ', Preferred Section' : ''}.`;
      }

      return {
        facultyId: candidate.id,
        facultyName: candidate.name,
        isExactPeriodFree,
        isQualified,
        currentWorkload,
        workloadLimit,
        preferenceMatch,
        totalScore,
        scoreBreakdown: {
          exactPeriodFreeScore,
          subjectExpertiseScore,
          workloadScore,
          preferenceScore,
          conflictRiskScore,
        },
        explanation,
      };
    });

    // Sort candidates by total score descending
    candidates.sort((a, b) => b.totalScore - a.totalScore);

    // Pick top candidate if valid
    const topCandidate = candidates[0] && candidates[0].totalScore > 0 ? candidates[0] : null;

    if (topCandidate) {
      solverAssignedInSlot[slotKey].push(topCandidate.facultyId);

      affectedClasses.push({
        entryId: entry.id,
        day: entry.day,
        period: entry.period,
        sectionId: entry.sectionId,
        sectionName: section?.name || entry.sectionId,
        subjectId: entry.subjectId,
        subjectName: subject?.name || entry.subjectId,
        originalFacultyId: entry.facultyId || '',
        originalFacultyName: origFac?.name || 'Faculty',
        roomId: entry.roomId,
        roomName: room?.name || entry.roomId,
        eligibleCandidates: candidates.filter(c => c.totalScore > 0),
        selectedReplacementFacultyId: topCandidate.facultyId,
        selectedReplacementFacultyName: topCandidate.facultyName,
        isCovered: true,
      });

      globalExplanations.push(
        `[Covered] Section ${section?.name}: ${subject?.name} (${entry.day} P${entry.period}) re-assigned to ${topCandidate.facultyName} (Score: ${topCandidate.totalScore}/100).`
      );
    } else {
      affectedClasses.push({
        entryId: entry.id,
        day: entry.day,
        period: entry.period,
        sectionId: entry.sectionId,
        sectionName: section?.name || entry.sectionId,
        subjectId: entry.subjectId,
        subjectName: subject?.name || entry.subjectId,
        originalFacultyId: entry.facultyId || '',
        originalFacultyName: origFac?.name || 'Faculty',
        roomId: entry.roomId,
        roomName: room?.name || entry.roomId,
        eligibleCandidates: candidates,
        isCovered: false,
        uncoveredReason: `No qualified faculty member is FREE at exact slot ${entry.day} Period ${entry.period}.`,
      });

      globalExplanations.push(
        `[UNCOVERED] Section ${section?.name}: ${subject?.name} (${entry.day} P${entry.period}) cannot be covered because all qualified faculty are occupied.`
      );
    }
  });

  const coveredCount = affectedClasses.filter(c => c.isCovered).length;
  const totalCount = affectedClasses.length;
  const coveragePercentage = totalCount > 0 ? Math.round((coveredCount / totalCount) * 100) : 100;

  let status: MultiAbsenceSolution['status'] = 'FEASIBLE';
  if (totalCount === 0) status = 'FEASIBLE';
  else if (coveredCount === totalCount) status = 'FEASIBLE';
  else if (coveredCount > 0) status = 'PARTIALLY_FEASIBLE';
  else status = 'INFEASIBLE';

  return {
    date: targetDate,
    absentFacultyIds,
    totalAffectedClasses: totalCount,
    coveredClassesCount: coveredCount,
    uncoveredClassesCount: totalCount - coveredCount,
    coveragePercentage,
    status,
    affectedClasses,
    globalExplanations,
  };
}
