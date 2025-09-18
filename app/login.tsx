import React from 'react';
import { useRouter } from 'expo-router';
import LoginScreen from '@/src/screens/LoginScreen';

export default function LoginRoute() {
  const router = useRouter();
  const props = {
    navigation: {
      replace: (_: string) => router.replace('/(tabs)'),
    },
  } as any;
  return <LoginScreen {...props} />;
}
