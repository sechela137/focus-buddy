import React from 'react';
import TasksScreen from '@/src/screens/TasksScreen';
import { Stack } from 'expo-router';

export default function TasksRoute() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false, title: '' }} />
      <TasksScreen />
    </>
  );
}
