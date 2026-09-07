import { 
  format, 
  parseISO, 
  isToday, 
  isTomorrow, 
  isYesterday, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  addDays,
  subDays,
  isPast
} from 'date-fns';
import { it } from 'date-fns/locale';
import type { Activity } from '../types';

export const formatDateFriendly = (dateStr: string, timeStr?: string): string => {
  try {
    const date = parseISO(dateStr);
    let dayText = '';
    
    if (isToday(date)) {
      dayText = 'Oggi';
    } else if (isTomorrow(date)) {
      dayText = 'Domani';
    } else if (isYesterday(date)) {
      dayText = 'Ieri';
    } else {
      dayText = format(date, 'EEEE d MMMM', { locale: it });
    }

    if (timeStr) {
      return `${dayText} alle ${timeStr}`;
    }
    return dayText;
  } catch {
    return dateStr;
  }
};

export const formatShortDate = (dateStr: string): string => {
  try {
    const date = parseISO(dateStr);
    return format(date, 'd MMM', { locale: it });
  } catch {
    return dateStr;
  }
};

export const getMonthDaysMatrix = (currentDate: Date) => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }); // Lunedì come primo giorno
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  return eachDayOfInterval({ start: startDate, end: endDate });
};

export const getWeekDays = (currentDate: Date) => {
  const startDate = startOfWeek(currentDate, { weekStartsOn: 1 });
  const endDate = endOfWeek(currentDate, { weekStartsOn: 1 });
  return eachDayOfInterval({ start: startDate, end: endDate });
};

export const isActivityPastDue = (activity: Activity): boolean => {
  if (activity.status === 'completed') return false;
  try {
    const dateStr = activity.time ? `${activity.date}T${activity.time}:00` : `${activity.date}T23:59:59`;
    const eventDate = parseISO(dateStr);
    return isPast(eventDate);
  } catch {
    return false;
  }
};

export const sortActivitiesByDateTime = (activities: Activity[]): Activity[] => {
  return [...activities].sort((a, b) => {
    const dateTimeA = `${a.date}T${a.time || '00:00'}`;
    const dateTimeB = `${b.date}T${b.time || '00:00'}`;
    return dateTimeA.localeCompare(dateTimeB);
  });
};

export { 
  format, 
  parseISO, 
  isToday, 
  isTomorrow, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  addDays,
  subDays,
  it 
};
