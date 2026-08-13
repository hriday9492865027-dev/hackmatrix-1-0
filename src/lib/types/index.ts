export type UserRole = 'ADMIN_HOD' | 'FACULTY' | 'STUDENT' | 'VIEWER';

export type Designation = 'Professor' | 'Associate Professor' | 'Assistant Professor';

export type SubjectType = 'Theory' | 'Lab';

export type RoomType = 'Classroom' | 'Laboratory' | 'Seminar Hall' | 'Other';

export type PreferenceLevel = 'Preferred' | 'Strong Preference' | 'Mandatory';

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';

export type PeriodNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface Department {
  id: string;
  name: string;
  code: string;
  building: string;
}

export interface Section {
  id: string;
  departmentId: string;
  academicYear: string; // e.g. "2026-2027"
  year: number; // 1, 2, 3, 4
  semester: number; // 1-8
  name: string; // "A", "B", ..., "H"
  studentCount: number;
  assignedRoomId?: string;
  notes?: string;
}

export interface Faculty {
  id: string;
  name: string;
  email: string;
  homeDepartmentId: string;
  teachingDepartmentIds: string[]; // supports cross-department
  designation: Designation;
  workloadLimit: number; // Professor=10, Assoc=16, Asst=20 (configurable)
  subjectsExpertise: string[]; // subjectIds
  preferredSectionIds: string[];
  preferenceLevel: PreferenceLevel;
  unavailability: { day: DayOfWeek; period: PeriodNumber }[];
  status: 'Overloaded' | 'Balanced' | 'Underloaded';
  currentWorkload: number;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  departmentId: string;
  type: SubjectType;
  weeklySessions: number; // e.g. 4 classes per week
  periodsPerSession: number; // 1 for theory, 3 for lab
  qualifiedFacultyIds: string[];
  preferredDays?: DayOfWeek[];
  preferredPeriods?: PeriodNumber[];
  requiredRoomType?: RoomType;
}

export interface Lab {
  id: string;
  code: string;
  name: string;
  departmentId: string;
  sessionsPerWeek: number; // e.g. 1
  periodsPerSession: number; // e.g. 3
  qualifiedFacultyIds: string[];
  requiredRoomId?: string;
  preferredDays?: DayOfWeek[];
}

export interface Activity {
  id: string;
  code: string;
  name: string;
  type: 'Sports' | 'Library' | 'Counseling' | 'Other';
  weeklySessions: number; // e.g. 2
  periodsPerSession: number; // 1
  requiresFaculty: false; // Always false for non-faculty activities
}

export interface Room {
  id: string;
  name: string;
  code: string;
  type: RoomType;
  capacity: number;
  departmentId: string;
  building: string;
  isAvailable: boolean;
}

export interface TimetableEntry {
  id: string;
  day: DayOfWeek;
  period: PeriodNumber;
  sectionId: string;
  subjectId: string;
  facultyId?: string; // None for non-faculty activities
  roomId: string;
  isLab: boolean;
  labBlockId?: string; // groups consecutive lab periods together
  isTemporary?: boolean;
  overrideReason?: string;
  originalFacultyId?: string;
}

export interface Timetable {
  id: string;
  name: string;
  departmentId: string;
  academicYear: string;
  semester: number;
  version: string; // e.g. "CSE-S3-V1"
  status: 'Draft' | 'Validated' | 'Published' | 'Temporary' | 'Archived';
  entries: TimetableEntry[];
  qualityScore: number; // 0 - 100%
  hardConstraintViolations: number;
  softConstraintScore: number;
  workloadBalanceScore: number;
  roomUtilizationScore: number;
  updatedAt: string;
}

export interface AbsenceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  absentFacultyIds: string[];
  reason?: string;
  createdAt: string;
}

export interface CandidateScore {
  facultyId: string;
  facultyName: string;
  isExactPeriodFree: boolean;
  isQualified: boolean;
  currentWorkload: number;
  workloadLimit: number;
  preferenceMatch: boolean;
  totalScore: number; // 0-100
  scoreBreakdown: {
    exactPeriodFreeScore: number;
    subjectExpertiseScore: number;
    workloadScore: number;
    preferenceScore: number;
    conflictRiskScore: number;
  };
  explanation: string;
}

export interface AffectedClass {
  entryId: string;
  day: DayOfWeek;
  period: PeriodNumber;
  sectionId: string;
  sectionName: string;
  subjectId: string;
  subjectName: string;
  originalFacultyId: string;
  originalFacultyName: string;
  roomId: string;
  roomName: string;
  eligibleCandidates: CandidateScore[];
  selectedReplacementFacultyId?: string;
  selectedReplacementFacultyName?: string;
  isCovered: boolean;
  uncoveredReason?: string;
}

export interface MultiAbsenceSolution {
  date: string;
  absentFacultyIds: string[];
  totalAffectedClasses: number;
  coveredClassesCount: number;
  uncoveredClassesCount: number;
  coveragePercentage: number;
  status: 'FEASIBLE' | 'PARTIALLY_FEASIBLE' | 'INFEASIBLE';
  affectedClasses: AffectedClass[];
  globalExplanations: string[];
}

export interface SimulationScenario {
  id: string;
  name: string;
  description: string;
  type: 'FacultyAbsence' | 'RoomUnavailable' | 'NewSection' | 'FacultyPreferenceChange';
  payload: any;
  qualityDelta: number;
  beforeScore: number;
  afterScore: number;
  affectedEntriesCount: number;
  entries: TimetableEntry[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userName: string;
  role: UserRole;
  action: string;
  details: string;
  isTemporary: boolean;
}

export interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  type: 'Faculty' | 'Subject' | 'Section' | 'Room' | 'Timetable' | 'Absence';
  url: string;
}
