import React from 'react';
import DeviceConnectionScreen from '@/src/screens/DeviceConnectionScreen';
import { Stack } from 'expo-router';

export default function DeviceConnectionRoute() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false, title: '' }} />
      <DeviceConnectionScreen />
    </>
  );
}
