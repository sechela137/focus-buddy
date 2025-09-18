import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import SessionScreen from '../src/screens/SessionScreen';

export default function SessionRoute() {
  const { minutes, type } = useLocalSearchParams<{ minutes?: string; type?: 'focus' | 'break' }>();
  const initialMinutes = minutes ? parseInt(minutes, 10) : undefined;
  return (
    <>
      <Stack.Screen options={{ headerShown: false, title: '' }} />
      <SessionScreen initialMinutes={initialMinutes} type={(type as any) || 'focus'} />
    </>
  );
}
