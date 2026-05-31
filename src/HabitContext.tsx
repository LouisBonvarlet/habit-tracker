import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Habit } from './types';
import { loadHabits, saveHabits } from './storage';

type HabitContextType = {
  habits: Habit[];
  loading: boolean;
  addHabit: (data: Pick<Habit, 'name' | 'domain' | 'days'>) => void;
  toggleHabit: (id: string, date: string) => void;
  deleteHabit: (id: string) => void;
  updateHabit: (id: string, changes: Partial<Pick<Habit, 'days' | 'reminder'>>) => void;
  simulateDays: (days: number) => void;
  clearAllCompletions: () => void;
};

const HabitContext = createContext<HabitContextType | null>(null);

export function HabitProvider({ children }: { children: React.ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHabits().then(h => { setHabits(h); setLoading(false); });
  }, []);

  const addHabit = useCallback((data: Pick<Habit, 'name' | 'domain' | 'days'>) => {
    setHabits(prev => {
      const next = [...prev, { ...data, id: Date.now().toString(), completedDates: [] }];
      saveHabits(next);
      return next;
    });
  }, []);

  const toggleHabit = useCallback((id: string, date: string) => {
    setHabits(prev => {
      const next = prev.map(h => {
        if (h.id !== id) return h;
        const has = h.completedDates.includes(date);
        return {
          ...h,
          completedDates: has
            ? h.completedDates.filter(d => d !== date)
            : [...h.completedDates, date],
        };
      });
      saveHabits(next);
      return next;
    });
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setHabits(prev => {
      const next = prev.filter(h => h.id !== id);
      saveHabits(next);
      return next;
    });
  }, []);

  /** Update reminder and/or days for a habit. Pass undefined to remove a field. */
  const updateHabit = useCallback((id: string, changes: Partial<Pick<Habit, 'days' | 'reminder'>>) => {
    setHabits(prev => {
      const next = prev.map(h => {
        if (h.id !== id) return h;
        const updated = { ...h };
        if ('reminder' in changes) {
          if (changes.reminder) updated.reminder = changes.reminder;
          else delete updated.reminder;
        }
        if ('days' in changes) {
          const d = changes.days;
          if (d && d.length > 0 && d.length < 7) updated.days = d;
          else delete updated.days;
        }
        return updated;
      });
      saveHabits(next);
      return next;
    });
  }, []);

  const simulateDays = useCallback((days: number) => {
    setHabits(prev => {
      if (prev.length === 0) return prev;
      const next = prev.map(h => {
        const dates = new Set(h.completedDates);
        for (let i = 1; i <= days; i++) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const s = d.toISOString().split('T')[0];
          if (Math.random() > 0.25) dates.add(s);
        }
        return { ...h, completedDates: Array.from(dates).sort() };
      });
      saveHabits(next);
      return next;
    });
  }, []);

  const clearAllCompletions = useCallback(() => {
    setHabits(prev => {
      const next = prev.map(h => ({ ...h, completedDates: [] }));
      saveHabits(next);
      return next;
    });
  }, []);

  return (
    <HabitContext.Provider value={{
      habits, loading,
      addHabit, toggleHabit, deleteHabit,
      updateHabit, simulateDays, clearAllCompletions,
    }}>
      {children}
    </HabitContext.Provider>
  );
}

export function useHabits() {
  const ctx = useContext(HabitContext);
  if (!ctx) throw new Error('useHabits outside HabitProvider');
  return ctx;
}
