export type Assignee = 'mattia' | 'alessia' | 'both';

export type ActivityCategory = 
  | 'work' 
  | 'health' 
  | 'home' 
  | 'shopping' 
  | 'leisure' 
  | 'travel' 
  | 'finance' 
  | 'family'
  | 'other';

export type ActivityStatus = 'todo' | 'in_progress' | 'completed';

export type ActivityPriority = 'low' | 'medium' | 'high';

export type RecurrenceFrequency = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Activity {
  id: string;
  title: string;
  description?: string;
  date: string; // Formato YYYY-MM-DD
  time?: string; // Formato HH:mm
  endTime?: string; // Formato HH:mm
  isAllDay: boolean;
  assignee: Assignee;
  category?: ActivityCategory;
  status: ActivityStatus;
  priority: ActivityPriority;
  recurrence: RecurrenceFrequency;
  subtasks: SubTask[];
  reminderMinutes?: number; // Es. 0, 15, 60, 1440 (1 giorno)
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface CategoryInfo {
  id: ActivityCategory;
  label: string;
  iconName: string;
  color: string;
  bgLight: string;
  darkBg: string;
}

export interface CoupleSettings {
  coupleName: string;
  partner1Name: string;
  partner2Name: string;
  coupleCode: string;
  currentUser: Assignee;
  isDarkMode: boolean;
  notificationsEnabled: boolean;
  firebaseConfig?: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    appId: string;
  };
}

export interface DailyTodo {
  id: string;
  text: string;
  assignee: Assignee;
  completed: boolean;
  date: string; // Formato YYYY-MM-DD
  createdAt: string;
  completedAt?: string;
}

export type ViewTab = 'home' | 'calendar' | 'todos' | 'settings' | 'stats';
export type CalendarMode = 'month' | 'week' | 'day';
