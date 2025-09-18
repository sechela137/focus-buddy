export interface Schedule {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  activityType: 'focus' | 'break' | 'meeting' | 'other';
  description?: string;
  isActive: boolean;
  daysOfWeek: number[]; // 0-6 for Sunday-Saturday
}

export interface Device {
  id: string;
  name: string;
  isConnected: boolean;
  lastConnected?: Date;
}

export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  ScheduleDetail: { scheduleId: string };
  AddEditSchedule: { scheduleId?: string };
  DeviceConnection: undefined;
  Profile: undefined;
  Settings: undefined;
};

export type BottomTabParamList = {
  Home: undefined;
  Tasks: undefined;
  Stats: undefined;
  Profile: undefined;
};
