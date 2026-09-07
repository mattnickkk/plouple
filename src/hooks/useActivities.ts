import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Activity, Assignee, ActivityCategory, ActivityStatus } from '../types';
import { storageService } from '../services/storageService';
import confetti from 'canvas-confetti';

export interface ActivityFilterOptions {
  searchQuery?: string;
  assignee?: Assignee | 'all';
  category?: ActivityCategory | 'all';
  status?: ActivityStatus | 'all';
  startDate?: string;
  endDate?: string;
}

export function useActivities() {
  const [activities, setActivities] = useState<Activity[]>(() => storageService.getActivities());
  const [filters, setFilters] = useState<ActivityFilterOptions>({
    searchQuery: '',
    assignee: 'all',
    category: 'all',
    status: 'all',
  });

  useEffect(() => {
    const unsubscribe = storageService.subscribe(() => {
      setActivities(storageService.getActivities());
    });
    return () => unsubscribe();
  }, []);

  const triggerCelebration = useCallback(() => {
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#3b82f6', '#f43f5e', '#8b5cf6', '#10b981', '#f59e0b']
      });
    } catch {
      // Ignora se canvas non supportato
    }
  }, []);

  const addOrUpdateActivity = useCallback(async (activity: Activity) => {
    await storageService.saveActivity(activity);
  }, []);

  const removeActivity = useCallback(async (id: string) => {
    await storageService.deleteActivity(id);
  }, []);

  const toggleStatus = useCallback(async (id: string) => {
    const act = await storageService.toggleActivityStatus(id);
    if (act && act.status === 'completed') {
      triggerCelebration();
    }
  }, [triggerCelebration]);

  const toggleSubtask = useCallback(async (activityId: string, subtaskId: string) => {
    await storageService.toggleSubtask(activityId, subtaskId);
  }, []);

  const mattiaActivities = useMemo(() => 
    activities.filter(a => a.assignee === 'mattia'),
    [activities]
  );

  const alessiaActivities = useMemo(() => 
    activities.filter(a => a.assignee === 'alessia'),
    [activities]
  );

  const coupleActivities = useMemo(() => 
    activities.filter(a => a.assignee === 'both'),
    [activities]
  );

  const stats = useMemo(() => {
    const calcSection = (list: Activity[]) => {
      const total = list.length;
      const completed = list.filter(a => a.status === 'completed').length;
      const pending = total - completed;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      return { total, completed, pending, percent };
    };

    return {
      mattia: calcSection(mattiaActivities),
      alessia: calcSection(alessiaActivities),
      couple: calcSection(coupleActivities),
      overall: calcSection(activities),
    };
  }, [activities, mattiaActivities, alessiaActivities, coupleActivities]);

  const filteredActivities = useMemo(() => {
    return activities.filter(act => {
      if (filters.assignee && filters.assignee !== 'all' && act.assignee !== filters.assignee) {
        return false;
      }
      if (filters.category && filters.category !== 'all' && act.category !== filters.category) {
        return false;
      }
      if (filters.status && filters.status !== 'all' && act.status !== filters.status) {
        return false;
      }
      if (filters.startDate && act.date < filters.startDate) {
        return false;
      }
      if (filters.endDate && act.date > filters.endDate) {
        return false;
      }
      if (filters.searchQuery && filters.searchQuery.trim() !== '') {
        const q = filters.searchQuery.toLowerCase();
        const matchTitle = act.title.toLowerCase().includes(q);
        const matchDesc = act.description?.toLowerCase().includes(q) || false;
        if (!matchTitle && !matchDesc) return false;
      }
      return true;
    });
  }, [activities, filters]);

  return {
    activities,
    filteredActivities,
    mattiaActivities,
    alessiaActivities,
    coupleActivities,
    stats,
    filters,
    setFilters,
    addOrUpdateActivity,
    removeActivity,
    toggleStatus,
    toggleSubtask,
  };
}
