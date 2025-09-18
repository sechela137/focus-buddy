import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import AddEditScheduleScreen from '@/src/screens/AddEditScheduleScreen';

export default function AddEditScheduleRoute() {
  const { scheduleId } = useLocalSearchParams<{ scheduleId?: string }>();
  // Provide expected props shape using a minimal shim
  const props = {
    route: { params: { scheduleId } },
    navigation: {},
  } as any;
  return <AddEditScheduleScreen {...props} />;
}
