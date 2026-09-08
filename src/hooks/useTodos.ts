import { useState, useEffect, useCallback, useMemo } from 'react';
import type { DailyTodo, Assignee } from '../types';
import { storageService } from '../services/storageService';
import confetti from 'canvas-confetti';
import { format } from 'date-fns';

export function useTodos() {
  const [todos, setTodos] = useState<DailyTodo[]>(() => storageService.getTodos());

  useEffect(() => {
    const unsubscribe = storageService.subscribe(() => {
      setTodos(storageService.getTodos());
    });
    return () => unsubscribe();
  }, []);

  const triggerCelebration = useCallback(() => {
    try {
      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.8 },
        colors: ['#3b82f6', '#f43f5e', '#8b5cf6', '#10b981']
      });
    } catch {
      // Ignora se canvas non disponibile
    }
  }, []);

  const addTodo = useCallback(async (text: string, assignee: Assignee = 'both') => {
    if (!text.trim()) return;
    const newTodo: DailyTodo = {
      id: `todo-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      text: text.trim(),
      assignee,
      completed: false,
      date: format(new Date(), 'yyyy-MM-dd'),
      createdAt: new Date().toISOString(),
    };
    await storageService.saveTodo(newTodo);
  }, []);

  const toggleTodo = useCallback(async (id: string) => {
    const updated = await storageService.toggleTodo(id);
    if (updated && updated.completed) {
      triggerCelebration();
    }
  }, [triggerCelebration]);

  const deleteTodo = useCallback(async (id: string) => {
    await storageService.deleteTodo(id);
  }, []);

  const clearCompleted = useCallback(async (assignee?: Assignee) => {
    await storageService.clearCompletedTodos(assignee);
  }, []);

  const mattiaTodos = useMemo(() => todos.filter(t => t.assignee === 'mattia'), [todos]);
  const alessiaTodos = useMemo(() => todos.filter(t => t.assignee === 'alessia'), [todos]);
  const coupleTodos = useMemo(() => todos.filter(t => t.assignee === 'both'), [todos]);

  const counts = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const pending = total - completed;
    return {
      total,
      completed,
      pending,
      mattiaPending: mattiaTodos.filter(t => !t.completed).length,
      alessiaPending: alessiaTodos.filter(t => !t.completed).length,
      couplePending: coupleTodos.filter(t => !t.completed).length,
    };
  }, [todos, mattiaTodos, alessiaTodos, coupleTodos]);

  return {
    todos,
    mattiaTodos,
    alessiaTodos,
    coupleTodos,
    counts,
    addTodo,
    toggleTodo,
    deleteTodo,
    clearCompleted,
  };
}
