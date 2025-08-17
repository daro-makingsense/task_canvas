// User roles
export type UserRole = 'owner' | 'admin' | 'user';

// User work modality
export type WorkModality = 'onsite' | 'remote';

// Task priority levels
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

// Task status
export type TaskStatus = 'todo' | 'in-progress' | 'completed' | 'cancelled';

// Case status
export type CaseStatus = 'open' | 'in-progress' | 'resolved' | 'closed';

// Case types
export type CaseType = 'incident' | 'support' | 'request' | 'bug';

// Day of week
export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

// Work schedule for a specific day
export interface DaySchedule {
  isActive: boolean;
  isRemote: boolean;
  startTime: string; // Format: "HH:mm"
  endTime: string;   // Format: "HH:mm"
}

// User's weekly work schedule
export interface WorkSchedule {
  monday: DaySchedule;
  tuesday: DaySchedule;
  wednesday: DaySchedule;
  thursday: DaySchedule;
  friday: DaySchedule;
  saturday: DaySchedule;
  sunday: DaySchedule;
}

// Job position
export interface JobPosition {
  id: string;
  title: string;
  department?: string;
}

// User type
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  jobPositions: JobPosition[];
  workSchedule: WorkSchedule;
  frequentTasks: string[];
  identifierColor: string; // Hex color code
  createdAt: string;
  updatedAt: string;
}

// Task schedule - can be recurring or specific
export interface TaskSchedule {
  type: 'recurring' | 'specific';
  // For recurring tasks
  recurringDays?: DayOfWeek[];
  // For specific date tasks
  specificDate?: string; // ISO date string
  // Optional time constraints
  startTime?: string; // Format: "HH:mm"
  duration?: number; // Duration in minutes
}

// Task type
export interface Task {
  id: string;
  title: string;
  description?: string;
  assignedUserId: string;
  priority: TaskPriority;
  status: TaskStatus;
  schedule: TaskSchedule;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

// Calendar event type
export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: string; // ISO date string
  endDate: string;   // ISO date string
  allDay: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Case/Incident type
export interface Case {
  id: string;
  title: string;
  description: string;
  type: CaseType;
  status: CaseStatus;
  assignedUserId?: string;
  reportedBy: string;
  priority: TaskPriority;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

// Novelty/Announcement type
export interface Novelty {
  id: string;
  title: string;
  description?: string;
  startDate: string; // ISO date string
  endDate: string;   // ISO date string
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Authentication context
export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

// Form types for creation/editing
export interface CreateUserForm {
  email: string;
  name: string;
  role: UserRole;
  identifierColor: string;
}

export interface CreateTaskForm {
  title: string;
  description?: string;
  assignedUserId: string;
  priority: TaskPriority;
  scheduleType: 'recurring' | 'specific';
  recurringDays?: DayOfWeek[];
  specificDate?: string;
  startTime?: string;
  duration?: number;
}

export interface CreateNoveltyForm {
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
}

export interface CreateCalendarEventForm {
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  allDay: boolean;
}

export interface CreateCaseForm {
  title: string;
  description: string;
  type: CaseType;
  priority: TaskPriority;
  assignedUserId?: string;
}