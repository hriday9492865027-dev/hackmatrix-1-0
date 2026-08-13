import {
  Department,
  Section,
  Faculty,
  Subject,
  Activity,
  Room,
  Timetable,
  TimetableEntry,
  DayOfWeek,
  PeriodNumber,
} from '../types';

export const INITIAL_DEPARTMENTS: Department[] = [
  { id: 'dept-cse', name: 'Computer Science & Engineering', code: 'CSE', building: 'Tech Block A' },
  { id: 'dept-ai', name: 'Artificial Intelligence', code: 'AI', building: 'Tech Block A' },
  { id: 'dept-aids', name: 'AI & Data Science', code: 'AIDS', building: 'Tech Block A' },
  { id: 'dept-ds', name: 'Data Science', code: 'DS', building: 'Tech Block A' },
  { id: 'dept-it', name: 'Information Technology', code: 'IT', building: 'Tech Block B' },
  { id: 'dept-cs', name: 'Computer Science', code: 'CS', building: 'Tech Block B' },
  { id: 'dept-ece', name: 'Electronics & Communication Engg', code: 'ECE', building: 'Tech Block C' },
  { id: 'dept-ecm', name: 'Electronics & Computer Engg', code: 'ECM', building: 'Tech Block C' },
  { id: 'dept-mech', name: 'Mechanical Engineering', code: 'MECH', building: 'Engg Block D' },
  { id: 'dept-civil', name: 'Civil Engineering', code: 'CIVIL', building: 'Engg Block D' },
  { id: 'dept-eee', name: 'Electrical & Electronics Engg', code: 'EEE', building: 'Tech Block C' },
  { id: 'dept-bsh', name: 'Basic Science & Humanities', code: 'BS&H', building: 'Science Block B' },
];

export const INITIAL_SECTIONS: Section[] = [
  { id: 'sec-3a', departmentId: 'dept-cse', academicYear: '2026-2027', year: 2, semester: 3, name: 'CSE-3A', studentCount: 65, assignedRoomId: 'room-101' },
  { id: 'sec-3b', departmentId: 'dept-cse', academicYear: '2026-2027', year: 2, semester: 3, name: 'CSE-3B', studentCount: 64, assignedRoomId: 'room-102' },
  { id: 'sec-3c', departmentId: 'dept-cse', academicYear: '2026-2027', year: 2, semester: 3, name: 'CSE-3C', studentCount: 66, assignedRoomId: 'room-103' },
  { id: 'sec-3d', departmentId: 'dept-cse', academicYear: '2026-2027', year: 2, semester: 3, name: 'CSE-3D', studentCount: 62, assignedRoomId: 'room-104' },
  { id: 'sec-3e', departmentId: 'dept-cse', academicYear: '2026-2027', year: 2, semester: 3, name: 'CSE-3E', studentCount: 65, assignedRoomId: 'room-105' },
  { id: 'sec-3f', departmentId: 'dept-cse', academicYear: '2026-2027', year: 2, semester: 3, name: 'CSE-3F', studentCount: 63, assignedRoomId: 'room-106' },
  { id: 'sec-3g', departmentId: 'dept-cse', academicYear: '2026-2027', year: 2, semester: 3, name: 'CSE-3G', studentCount: 64, assignedRoomId: 'room-107' },
  { id: 'sec-3h', departmentId: 'dept-cse', academicYear: '2026-2027', year: 2, semester: 3, name: 'CSE-3H', studentCount: 65, assignedRoomId: 'room-108' },
];

export const INITIAL_FACULTY: Faculty[] = [
  // Professors (Limit: 10h)
  {
    id: 'fac-sharma',
    name: 'Dr. A. K. Sharma',
    email: 'aksharma@univ.edu',
    homeDepartmentId: 'dept-cse',
    teachingDepartmentIds: ['dept-cse'],
    designation: 'Professor',
    workloadLimit: 10,
    subjectsExpertise: ['subj-ds', 'subj-algo'],
    preferredSectionIds: ['sec-3a', 'sec-3b'],
    preferenceLevel: 'Preferred',
    unavailability: [],
    status: 'Overloaded',
    currentWorkload: 20,
  },
  {
    id: 'fac-ramesh',
    name: 'Dr. V. Ramesh',
    email: 'vramesh@univ.edu',
    homeDepartmentId: 'dept-cse',
    teachingDepartmentIds: ['dept-cse'],
    designation: 'Professor',
    workloadLimit: 10,
    subjectsExpertise: ['subj-dbms'],
    preferredSectionIds: ['sec-3c', 'sec-3d'],
    preferenceLevel: 'Preferred',
    unavailability: [],
    status: 'Underloaded',
    currentWorkload: 0,
  },
  // Associate Professors (Limit: 16h)
  {
    id: 'fac-kumar',
    name: 'Dr. R. Kumar',
    email: 'rkumar@univ.edu',
    homeDepartmentId: 'dept-cse',
    teachingDepartmentIds: ['dept-cse'],
    designation: 'Associate Professor',
    workloadLimit: 16,
    subjectsExpertise: ['subj-dbms', 'subj-dbms-lab'],
    preferredSectionIds: ['sec-3e', 'sec-3f'],
    preferenceLevel: 'Strong Preference',
    unavailability: [],
    status: 'Overloaded',
    currentWorkload: 28,
  },
  {
    id: 'fac-ananya',
    name: 'Dr. P. Ananya',
    email: 'pananya@univ.edu',
    homeDepartmentId: 'dept-cse',
    teachingDepartmentIds: ['dept-cse'],
    designation: 'Associate Professor',
    workloadLimit: 16,
    subjectsExpertise: ['subj-ds', 'subj-ds-lab'],
    preferredSectionIds: ['sec-3a', 'sec-3e'],
    preferenceLevel: 'Preferred',
    unavailability: [],
    status: 'Overloaded',
    currentWorkload: 32,
  },
  {
    id: 'fac-gupta',
    name: 'Dr. M. K. Gupta',
    email: 'mkgupta@univ.edu',
    homeDepartmentId: 'dept-cse',
    teachingDepartmentIds: ['dept-cse'],
    designation: 'Associate Professor',
    workloadLimit: 16,
    subjectsExpertise: ['subj-os'],
    preferredSectionIds: ['sec-3g', 'sec-3h'],
    preferenceLevel: 'Preferred',
    unavailability: [],
    status: 'Balanced',
    currentWorkload: 12,
  },
  {
    id: 'fac-rao',
    name: 'Dr. S. Rao',
    email: 'srao@univ.edu',
    homeDepartmentId: 'dept-cse',
    teachingDepartmentIds: ['dept-cse'],
    designation: 'Associate Professor',
    workloadLimit: 16,
    subjectsExpertise: ['subj-cn'],
    preferredSectionIds: ['sec-3b', 'sec-3d'],
    preferenceLevel: 'Preferred',
    unavailability: [],
    status: 'Balanced',
    currentWorkload: 16,
  },
  // Assistant Professors (Limit: 20h)
  {
    id: 'fac-verma',
    name: 'Prof. A. Verma',
    email: 'averma@univ.edu',
    homeDepartmentId: 'dept-cse',
    teachingDepartmentIds: ['dept-cse'],
    designation: 'Assistant Professor',
    workloadLimit: 20,
    subjectsExpertise: ['subj-ds', 'subj-ds-lab'],
    preferredSectionIds: ['sec-3b', 'sec-3c'],
    preferenceLevel: 'Preferred',
    unavailability: [],
    status: 'Underloaded',
    currentWorkload: 12,
  },
  {
    id: 'fac-swathi',
    name: 'Prof. K. Swathi',
    email: 'kswathi@univ.edu',
    homeDepartmentId: 'dept-cse',
    teachingDepartmentIds: ['dept-cse'],
    designation: 'Assistant Professor',
    workloadLimit: 20,
    subjectsExpertise: ['subj-dbms', 'subj-dbms-lab'],
    preferredSectionIds: ['sec-3a', 'sec-3d'],
    preferenceLevel: 'Preferred',
    unavailability: [],
    status: 'Balanced',
    currentWorkload: 16,
  },
  {
    id: 'fac-rajesh',
    name: 'Prof. N. Rajesh',
    email: 'nrajesh@univ.edu',
    homeDepartmentId: 'dept-cse',
    teachingDepartmentIds: ['dept-cse'],
    designation: 'Assistant Professor',
    workloadLimit: 20,
    subjectsExpertise: ['subj-os', 'subj-cn'],
    preferredSectionIds: ['sec-3e', 'sec-3h'],
    preferenceLevel: 'Preferred',
    unavailability: [],
    status: 'Underloaded',
    currentWorkload: 0,
  },
  {
    id: 'fac-sneha',
    name: 'Prof. T. Sneha',
    email: 'tsneha@univ.edu',
    homeDepartmentId: 'dept-cse',
    teachingDepartmentIds: ['dept-cse'],
    designation: 'Assistant Professor',
    workloadLimit: 20,
    subjectsExpertise: ['subj-cn', 'subj-ds-lab'],
    preferredSectionIds: ['sec-3f', 'sec-3g'],
    preferenceLevel: 'Preferred',
    unavailability: [],
    status: 'Balanced',
    currentWorkload: 16,
  },
  {
    id: 'fac-arjun',
    name: 'Prof. D. Arjun',
    email: 'darjun@univ.edu',
    homeDepartmentId: 'dept-cse',
    teachingDepartmentIds: ['dept-cse'],
    designation: 'Assistant Professor',
    workloadLimit: 20,
    subjectsExpertise: ['subj-dbms-lab', 'subj-ds-lab'],
    preferredSectionIds: [],
    preferenceLevel: 'Preferred',
    unavailability: [],
    status: 'Underloaded',
    currentWorkload: 12,
  },
  {
    id: 'fac-meera',
    name: 'Prof. G. Meera',
    email: 'gmeera@univ.edu',
    homeDepartmentId: 'dept-cse',
    teachingDepartmentIds: ['dept-cse'],
    designation: 'Assistant Professor',
    workloadLimit: 20,
    subjectsExpertise: ['subj-os', 'subj-dbms'],
    preferredSectionIds: ['sec-3e'],
    preferenceLevel: 'Preferred',
    unavailability: [],
    status: 'Underloaded',
    currentWorkload: 12,
  },

  // Cross-dept faculty for BS&H, ECE, AI, AIDS
  {
    id: 'fac-math-prof',
    name: 'Dr. S. Ramanujan',
    email: 'sramanujan@univ.edu',
    homeDepartmentId: 'dept-bsh',
    teachingDepartmentIds: ['dept-bsh', 'dept-cse', 'dept-ai', 'dept-aids'],
    designation: 'Professor',
    workloadLimit: 10,
    subjectsExpertise: ['subj-math3'],
    preferredSectionIds: ['sec-3a', 'sec-3b', 'sec-3c', 'sec-3d'],
    preferenceLevel: 'Mandatory',
    unavailability: [],
    status: 'Overloaded',
    currentWorkload: 20,
  },
  {
    id: 'fac-math-assoc',
    name: 'Dr. K. Newton',
    email: 'knewton@univ.edu',
    homeDepartmentId: 'dept-bsh',
    teachingDepartmentIds: ['dept-bsh', 'dept-cse', 'dept-ds'],
    designation: 'Associate Professor',
    workloadLimit: 16,
    subjectsExpertise: ['subj-math3'],
    preferredSectionIds: ['sec-3e', 'sec-3f', 'sec-3g', 'sec-3h'],
    preferenceLevel: 'Preferred',
    unavailability: [],
    status: 'Overloaded',
    currentWorkload: 20,
  },
  {
    id: 'fac-ece-prof',
    name: 'Dr. C. Shannon',
    email: 'cshannon@univ.edu',
    homeDepartmentId: 'dept-ece',
    teachingDepartmentIds: ['dept-ece', 'dept-ecm', 'dept-eee'],
    designation: 'Associate Professor',
    workloadLimit: 16,
    subjectsExpertise: ['subj-cn'],
    preferredSectionIds: [],
    preferenceLevel: 'Preferred',
    unavailability: [],
    status: 'Underloaded',
    currentWorkload: 4,
  },
  {
    id: 'fac-uhv-prof',
    name: 'Dr. V. Ethics',
    email: 'vethics@univ.edu',
    homeDepartmentId: 'dept-bsh',
    teachingDepartmentIds: ['dept-bsh', 'dept-cse'],
    designation: 'Associate Professor',
    workloadLimit: 16,
    subjectsExpertise: ['subj-uhv'],
    preferredSectionIds: [],
    preferenceLevel: 'Preferred',
    unavailability: [],
    status: 'Balanced',
    currentWorkload: 16,
  },
];

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'subj-ds',
    code: 'CS301',
    name: 'Data Structures & Algorithms',
    departmentId: 'dept-cse',
    type: 'Theory',
    weeklySessions: 4,
    periodsPerSession: 1,
    qualifiedFacultyIds: ['fac-sharma', 'fac-ananya', 'fac-verma'],
    requiredRoomType: 'Classroom',
  },
  {
    id: 'subj-dbms',
    code: 'CS302',
    name: 'Database Management Systems',
    departmentId: 'dept-cse',
    type: 'Theory',
    weeklySessions: 4,
    periodsPerSession: 1,
    qualifiedFacultyIds: ['fac-ramesh', 'fac-kumar', 'fac-swathi', 'fac-meera'],
    requiredRoomType: 'Classroom',
  },
  {
    id: 'subj-os',
    code: 'CS303',
    name: 'Operating Systems',
    departmentId: 'dept-cse',
    type: 'Theory',
    weeklySessions: 3,
    periodsPerSession: 1,
    qualifiedFacultyIds: ['fac-gupta', 'fac-rajesh', 'fac-meera'],
    requiredRoomType: 'Classroom',
  },
  {
    id: 'subj-cn',
    code: 'CS304',
    name: 'Computer Networks',
    departmentId: 'dept-cse',
    type: 'Theory',
    weeklySessions: 3,
    periodsPerSession: 1,
    qualifiedFacultyIds: ['fac-rao', 'fac-rajesh', 'fac-sneha', 'fac-ece-prof'],
    requiredRoomType: 'Classroom',
  },
  {
    id: 'subj-math3',
    code: 'MA301',
    name: 'Discrete Mathematics',
    departmentId: 'dept-bsh',
    type: 'Theory',
    weeklySessions: 4,
    periodsPerSession: 1,
    qualifiedFacultyIds: ['fac-math-prof', 'fac-math-assoc'],
    requiredRoomType: 'Classroom',
  },
  {
    id: 'subj-uhv',
    code: 'HS301',
    name: 'Universal Human Values',
    departmentId: 'dept-bsh',
    type: 'Theory',
    weeklySessions: 2,
    periodsPerSession: 1,
    qualifiedFacultyIds: ['fac-uhv-prof'],
    requiredRoomType: 'Classroom',
  },
  {
    id: 'subj-ds-lab',
    code: 'CS301L',
    name: 'Data Structures Laboratory',
    departmentId: 'dept-cse',
    type: 'Lab',
    weeklySessions: 1,
    periodsPerSession: 3,
    qualifiedFacultyIds: ['fac-ananya', 'fac-verma', 'fac-sneha', 'fac-arjun'],
    requiredRoomType: 'Laboratory',
  },
  {
    id: 'subj-dbms-lab',
    code: 'CS302L',
    name: 'DBMS Laboratory',
    departmentId: 'dept-cse',
    type: 'Lab',
    weeklySessions: 1,
    periodsPerSession: 3,
    qualifiedFacultyIds: ['fac-kumar', 'fac-swathi', 'fac-arjun'],
    requiredRoomType: 'Laboratory',
  },
];

export const INITIAL_ACTIVITIES: Activity[] = [
  { id: 'act-sports', code: 'ACT01', name: 'Sports & Athletics', type: 'Sports', weeklySessions: 2, periodsPerSession: 1, requiresFaculty: false },
  { id: 'act-library', code: 'ACT02', name: 'Library & Reading', type: 'Library', weeklySessions: 2, periodsPerSession: 1, requiresFaculty: false },
  { id: 'act-counsel', code: 'ACT03', name: 'Counseling & Mentoring', type: 'Counseling', weeklySessions: 1, periodsPerSession: 1, requiresFaculty: false },
];

export const INITIAL_ROOMS: Room[] = [
  { id: 'room-101', name: 'Lecture Hall 101', code: 'CSE-101', type: 'Classroom', capacity: 70, departmentId: 'dept-cse', building: 'Tech Block A', isAvailable: true },
  { id: 'room-102', name: 'Lecture Hall 102', code: 'CSE-102', type: 'Classroom', capacity: 70, departmentId: 'dept-cse', building: 'Tech Block A', isAvailable: true },
  { id: 'room-103', name: 'Lecture Hall 103', code: 'CSE-103', type: 'Classroom', capacity: 70, departmentId: 'dept-cse', building: 'Tech Block A', isAvailable: true },
  { id: 'room-104', name: 'Lecture Hall 104', code: 'CSE-104', type: 'Classroom', capacity: 70, departmentId: 'dept-cse', building: 'Tech Block A', isAvailable: true },
  { id: 'room-105', name: 'Lecture Hall 105', code: 'CSE-105', type: 'Classroom', capacity: 70, departmentId: 'dept-cse', building: 'Tech Block A', isAvailable: true },
  { id: 'room-106', name: 'Lecture Hall 106', code: 'CSE-106', type: 'Classroom', capacity: 70, departmentId: 'dept-cse', building: 'Tech Block A', isAvailable: true },
  { id: 'room-107', name: 'Lecture Hall 107', code: 'CSE-107', type: 'Classroom', capacity: 70, departmentId: 'dept-cse', building: 'Tech Block A', isAvailable: true },
  { id: 'room-108', name: 'Lecture Hall 108', code: 'CSE-108', type: 'Classroom', capacity: 70, departmentId: 'dept-cse', building: 'Tech Block A', isAvailable: true },
  
  { id: 'room-ds-lab', name: 'Advanced DS Lab', code: 'LAB-DS', type: 'Laboratory', capacity: 75, departmentId: 'dept-cse', building: 'Tech Block A', isAvailable: true },
  { id: 'room-dbms-lab', name: 'Database Systems Lab', code: 'LAB-DBMS', type: 'Laboratory', capacity: 75, departmentId: 'dept-cse', building: 'Tech Block A', isAvailable: true },
  { id: 'room-net-lab', name: 'Networks & Security Lab', code: 'LAB-NET', type: 'Laboratory', capacity: 75, departmentId: 'dept-cse', building: 'Tech Block A', isAvailable: true },
];

export const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const PERIODS: PeriodNumber[] = [1, 2, 3, 4, 5, 6, 7];

export function generateSeedEntries(): TimetableEntry[] {
  const entries: TimetableEntry[] = [];
  const sections = INITIAL_SECTIONS;
  
  sections.forEach((sec, idx) => {
    const defaultRoom = sec.assignedRoomId || 'room-101';
    
    const dbmsFac = idx % 2 === 0 ? 'fac-kumar' : 'fac-swathi';
    const dsFac = idx < 4 ? 'fac-sharma' : 'fac-ananya';
    const osFac = idx % 2 === 0 ? 'fac-gupta' : 'fac-meera';
    const cnFac = idx < 4 ? 'fac-rao' : 'fac-sneha';
    const mathFac = idx < 4 ? 'fac-math-prof' : 'fac-math-assoc';
    const dsLabFac = idx % 2 === 0 ? 'fac-ananya' : 'fac-verma';
    const dbmsLabFac = idx % 2 === 0 ? 'fac-kumar' : 'fac-arjun';

    // Day 1: Monday
    entries.push({ id: `e-${sec.id}-mon-1`, day: 'Monday', period: 1, sectionId: sec.id, subjectId: 'subj-ds', facultyId: dsFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-mon-2`, day: 'Monday', period: 2, sectionId: sec.id, subjectId: 'subj-dbms', facultyId: dbmsFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-mon-3`, day: 'Monday', period: 3, sectionId: sec.id, subjectId: 'subj-math3', facultyId: mathFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-mon-4`, day: 'Monday', period: 4, sectionId: sec.id, subjectId: 'subj-os', facultyId: osFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-mon-5`, day: 'Monday', period: 5, sectionId: sec.id, subjectId: 'subj-ds-lab', facultyId: dsLabFac, roomId: 'room-ds-lab', isLab: true, labBlockId: `block-ds-${sec.id}` });
    entries.push({ id: `e-${sec.id}-mon-6`, day: 'Monday', period: 6, sectionId: sec.id, subjectId: 'subj-ds-lab', facultyId: dsLabFac, roomId: 'room-ds-lab', isLab: true, labBlockId: `block-ds-${sec.id}` });
    entries.push({ id: `e-${sec.id}-mon-7`, day: 'Monday', period: 7, sectionId: sec.id, subjectId: 'subj-ds-lab', facultyId: dsLabFac, roomId: 'room-ds-lab', isLab: true, labBlockId: `block-ds-${sec.id}` });

    // Day 2: Tuesday
    entries.push({ id: `e-${sec.id}-tue-1`, day: 'Tuesday', period: 1, sectionId: sec.id, subjectId: 'subj-math3', facultyId: mathFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-tue-2`, day: 'Tuesday', period: 2, sectionId: sec.id, subjectId: 'subj-cn', facultyId: cnFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-tue-3`, day: 'Tuesday', period: 3, sectionId: sec.id, subjectId: 'subj-ds', facultyId: dsFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-tue-4`, day: 'Tuesday', period: 4, sectionId: sec.id, subjectId: 'subj-uhv', facultyId: 'fac-uhv-prof', roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-tue-5`, day: 'Tuesday', period: 5, sectionId: sec.id, subjectId: 'subj-dbms-lab', facultyId: dbmsLabFac, roomId: 'room-dbms-lab', isLab: true, labBlockId: `block-dbms-${sec.id}` });
    entries.push({ id: `e-${sec.id}-tue-6`, day: 'Tuesday', period: 6, sectionId: sec.id, subjectId: 'subj-dbms-lab', facultyId: dbmsLabFac, roomId: 'room-dbms-lab', isLab: true, labBlockId: `block-dbms-${sec.id}` });
    entries.push({ id: `e-${sec.id}-tue-7`, day: 'Tuesday', period: 7, sectionId: sec.id, subjectId: 'subj-dbms-lab', facultyId: dbmsLabFac, roomId: 'room-dbms-lab', isLab: true, labBlockId: `block-dbms-${sec.id}` });

    // Day 3: Wednesday
    entries.push({ id: `e-${sec.id}-wed-1`, day: 'Wednesday', period: 1, sectionId: sec.id, subjectId: 'subj-ds', facultyId: dsFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-wed-2`, day: 'Wednesday', period: 2, sectionId: sec.id, subjectId: 'subj-os', facultyId: osFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-wed-3`, day: 'Wednesday', period: 3, sectionId: sec.id, subjectId: 'subj-dbms', facultyId: dbmsFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-wed-4`, day: 'Wednesday', period: 4, sectionId: sec.id, subjectId: 'subj-math3', facultyId: mathFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-wed-5`, day: 'Wednesday', period: 5, sectionId: sec.id, subjectId: 'act-sports', facultyId: undefined, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-wed-6`, day: 'Wednesday', period: 6, sectionId: sec.id, subjectId: 'subj-cn', facultyId: cnFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-wed-7`, day: 'Wednesday', period: 7, sectionId: sec.id, subjectId: 'act-library', facultyId: undefined, roomId: defaultRoom, isLab: false });

    // Day 4: Thursday
    entries.push({ id: `e-${sec.id}-thu-1`, day: 'Thursday', period: 1, sectionId: sec.id, subjectId: 'subj-dbms', facultyId: dbmsFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-thu-2`, day: 'Thursday', period: 2, sectionId: sec.id, subjectId: 'subj-ds', facultyId: dsFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-thu-3`, day: 'Thursday', period: 3, sectionId: sec.id, subjectId: 'subj-cn', facultyId: cnFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-thu-4`, day: 'Thursday', period: 4, sectionId: sec.id, subjectId: 'subj-math3', facultyId: mathFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-thu-5`, day: 'Thursday', period: 5, sectionId: sec.id, subjectId: 'subj-uhv', facultyId: 'fac-uhv-prof', roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-thu-6`, day: 'Thursday', period: 6, sectionId: sec.id, subjectId: 'act-sports', facultyId: undefined, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-thu-7`, day: 'Thursday', period: 7, sectionId: sec.id, subjectId: 'act-counsel', facultyId: undefined, roomId: defaultRoom, isLab: false });

    // Day 5: Friday
    entries.push({ id: `e-${sec.id}-fri-1`, day: 'Friday', period: 1, sectionId: sec.id, subjectId: 'subj-os', facultyId: osFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-fri-2`, day: 'Friday', period: 2, sectionId: sec.id, subjectId: 'subj-dbms', facultyId: dbmsFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-fri-3`, day: 'Friday', period: 3, sectionId: sec.id, subjectId: 'act-library', facultyId: undefined, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-fri-4`, day: 'Friday', period: 4, sectionId: sec.id, subjectId: 'subj-ds', facultyId: dsFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-fri-5`, day: 'Friday', period: 5, sectionId: sec.id, subjectId: 'subj-math3', facultyId: mathFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-fri-6`, day: 'Friday', period: 6, sectionId: sec.id, subjectId: 'subj-cn', facultyId: cnFac, roomId: defaultRoom, isLab: false });
    entries.push({ id: `e-${sec.id}-fri-7`, day: 'Friday', period: 7, sectionId: sec.id, subjectId: 'act-counsel', facultyId: undefined, roomId: defaultRoom, isLab: false });
  });

  return entries;
}

export const INITIAL_TIMETABLE: Timetable = {
  id: 'tt-cse-s3-v1',
  name: 'CSE Semester III Master Timetable',
  departmentId: 'dept-cse',
  academicYear: '2026-2027',
  semester: 3,
  version: 'CSE-S3-V1',
  status: 'Published',
  entries: generateSeedEntries(),
  qualityScore: 92.4,
  hardConstraintViolations: 0,
  softConstraintScore: 91.0,
  workloadBalanceScore: 89.5,
  roomUtilizationScore: 94.2,
  updatedAt: new Date().toISOString(),
};
