import React from 'react';
import StatsScreen from '@/src/screens/StatsScreen';
import { Stack } from 'expo-router';

export default function StatsRoute() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false, title: '' }} />
      <StatsScreen />
    </>
  );
}
