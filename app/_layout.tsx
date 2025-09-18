import { Stack } from "expo-router";
import React from "react";
import { Provider as PaperProvider } from "react-native-paper";
import { theme } from "@/src/theme";
import { ScheduleProvider } from "@/src/context/ScheduleContext";
import { TaskProvider } from "@/src/context/TaskContext";
import { DeviceProvider } from "@/src/context/DeviceContext";
import { TelemetryProvider } from "@/src/context/TelemetryContext";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <ScheduleProvider>
          <TaskProvider>
            <DeviceProvider>
                <TelemetryProvider>
              <Stack initialRouteName="(tabs)" screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" options={{ headerShown: false, title: '' }} />
                <Stack.Screen name="device-connection" options={{ headerShown: false, title: '' }} />
                <Stack.Screen name="add-edit-schedule" options={{ headerShown: false, title: '' }} />
                <Stack.Screen name="schedule-detail" options={{ headerShown: false, title: '' }} />
                <Stack.Screen name="login" options={{ headerShown: false, title: '' }} />
              </Stack>
                            </TelemetryProvider>
            </DeviceProvider>
          </TaskProvider>
        </ScheduleProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

