import React from 'react';
import HomeScreen from '@/src/screens/HomeScreen';
import { Stack } from 'expo-router';

export default function HomeRoute() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false, title: '' }} />
      <HomeScreen />
    </>
  );
}
