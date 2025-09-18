import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import ScheduleDetailScreen from '@/src/screens/ScheduleDetailScreen';

export default function ScheduleDetailRoute() {
  const { scheduleId } = useLocalSearchParams<{ scheduleId: string }>();
  // Provide expected props shape and a back action
  const router = useRouter();
  const props = {
    route: { params: { scheduleId } },
    navigation: { goBack: () => router.back() },
  } as any;
  return <ScheduleDetailScreen {...props} />;
}
