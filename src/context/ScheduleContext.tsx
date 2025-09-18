import React, { createContext, useContext, useState, useEffect } from 'react';
import { Schedule } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ScheduleContextType {
  schedules: Schedule[];
  addSchedule: (schedule: Omit<Schedule, 'id'>) => Promise<void>;
  updateSchedule: (id: string, updates: Partial<Schedule>) => Promise<void>;
  deleteSchedule: (id: string) => Promise<void>;
  getSchedule: (id: string) => Schedule | undefined;
  loading: boolean;
}

const ScheduleContext = createContext<ScheduleContextType | undefined>(undefined);

const STORAGE_KEY = '@FocusBuddy/schedules';

export const ScheduleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);

  // Load schedules from storage on mount
  useEffect(() => {
    const loadSchedules = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
        if (jsonValue) {
          const storedSchedules = JSON.parse(jsonValue).map((s: any) => ({
            ...s,
            startTime: new Date(s.startTime),
            endTime: new Date(s.endTime),
          }));
          setSchedules(storedSchedules);
        }
      } catch (error) {
        console.error('Failed to load schedules', error);
      } finally {
        setLoading(false);
      }
    };

    loadSchedules();
  }, []);

  // Save schedules to storage whenever they change
  useEffect(() => {
    const saveSchedules = async () => {
      if (loading) return; // Don't save on initial load
      
      try {
        const jsonValue = JSON.stringify(schedules);
        await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
      } catch (error) {
        console.error('Failed to save schedules', error);
      }
    };

    saveSchedules();
  }, [schedules, loading]);

  const addSchedule = async (schedule: Omit<Schedule, 'id'>) => {
    const newSchedule: Schedule = {
      ...schedule,
      id: Date.now().toString(),
    };
    setSchedules(prev => [...prev, newSchedule]);
  };

  const updateSchedule = async (id: string, updates: Partial<Schedule>) => {
    setSchedules(prev =>
      prev.map(schedule =>
        schedule.id === id ? { ...schedule, ...updates } : schedule
      )
    );
  };

  const deleteSchedule = async (id: string) => {
    setSchedules(prev => prev.filter(schedule => schedule.id !== id));
  };

  const getSchedule = (id: string) => {
    return schedules.find(schedule => schedule.id === id);
  };

  return (
    <ScheduleContext.Provider
      value={{
        schedules,
        addSchedule,
        updateSchedule,
        deleteSchedule,
        getSchedule,
        loading,
      }}
    >
      {children}
    </ScheduleContext.Provider>
  );
};

export const useSchedules = () => {
  const context = useContext(ScheduleContext);
  if (context === undefined) {
    throw new Error('useSchedules must be used within a ScheduleProvider');
  }
  return context;
};
