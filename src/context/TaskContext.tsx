import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Task = {
  id: string;
  title: string;
  notes?: string;
  dueAt?: string; // ISO string
  durationMinutes?: number;
  completed: boolean;
  createdAt: string; // ISO
  updatedAt: string; // ISO
};

export type TaskState = {
  tasks: Task[];
  addTask: (input: { title: string; notes?: string; dueAt?: string; durationMinutes?: number }) => void;
  updateTask: (id: string, patch: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  toggleTask: (id: string) => void;
  removeTask: (id: string) => void;
  clearAll: () => void;
  exportJSON: () => string;
  importJSON: (json: string) => boolean;
};

const STORAGE_KEY = 'focusbuddy:tasks:v1';

const TaskContext = createContext<TaskState | undefined>(undefined);

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);

  // load
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: Task[] = JSON.parse(raw);
          setTasks(parsed);
        }
      } catch (e) {
        console.warn('Failed to load tasks', e);
      }
    })();
  }, []);

  // persist
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)).catch((e) => console.warn('Persist error', e));
  }, [tasks]);

  const addTask: TaskState['addTask'] = useCallback((input) => {
    const now = new Date().toISOString();
    setTasks((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: input.title.trim(),
        notes: input.notes?.trim() || undefined,
        dueAt: input.dueAt,
        durationMinutes: input.durationMinutes,
        completed: false,
        createdAt: now,
        updatedAt: now,
      },
    ]);
  }, []);

  const updateTask: TaskState['updateTask'] = useCallback((id, patch) => {
    const now = new Date().toISOString();
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: now } : t)));
  }, []);

  const toggleTask: TaskState['toggleTask'] = useCallback((id) => {
    const now = new Date().toISOString();
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed, updatedAt: now } : t)));
  }, []);

  const removeTask: TaskState['removeTask'] = useCallback((id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearAll: TaskState['clearAll'] = useCallback(() => {
    setTasks([]);
  }, []);

  const exportJSON = useCallback(() => {
    return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), tasks }, null, 2);
  }, [tasks]);

  const importJSON: TaskState['importJSON'] = useCallback((json) => {
    try {
      const parsed = JSON.parse(json);
      if (Array.isArray(parsed)) {
        setTasks(parsed);
        return true;
      }
      if (parsed && Array.isArray(parsed.tasks)) {
        setTasks(parsed.tasks);
        return true;
      }
      return false;
    } catch (e) {
      console.warn('Failed to import JSON', e);
      return false;
    }
  }, []);

  const value = useMemo(
    () => ({ tasks, addTask, updateTask, toggleTask, removeTask, clearAll, exportJSON, importJSON }),
    [tasks, addTask, updateTask, toggleTask, removeTask, clearAll, exportJSON, importJSON]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};

export const useTasks = (): TaskState => {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used within TaskProvider');
  return ctx;
};
