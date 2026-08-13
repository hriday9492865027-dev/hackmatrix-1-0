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

export const INITIAL_SECTIONS: Section[] = [];

export const INITIAL_FACULTY: Faculty[] = [];

export const INITIAL_SUBJECTS: Subject[] = [];

export const INITIAL_ACTIVITIES: Activity[] = [];

export const INITIAL_ROOMS: Room[] = [];

export const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const PERIODS: PeriodNumber[] = [1, 2, 3, 4, 5, 6, 7];

export function generateSeedEntries(): TimetableEntry[] {
  return [];
}

// Ensure the initial timetables array is empty instead of having a single default timetable
export const INITIAL_TIMETABLES: Timetable[] = [];
