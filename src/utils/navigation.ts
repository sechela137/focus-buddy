import { useRouter } from 'expo-router';

type TabRoutes = 
  | '/(tabs)/index'    // Home
  | '/(tabs)/tasks'    // Tasks
  | '/(tabs)/stats'    // Statistics
  | '/(tabs)/profile'; // Profile

type AppRoutes = 
  | TabRoutes
  | '/modal'
  | '/scan'
  | '/device-control';

/**
 * Custom hook for type-safe navigation
 */
export const useAppNavigation = () => {
  const router = useRouter();
  
  /**
   * Navigate to a route with type safety
   */
  const navigate = (route: AppRoutes) => {
    router.push(route as any);
  };

  /**
   * Navigate back in the navigation stack
   */
  const goBack = () => {
    router.back();
  };

  return { 
    navigate, 
    goBack 
  };
};
