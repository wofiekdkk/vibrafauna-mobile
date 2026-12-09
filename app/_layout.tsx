import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '@/constants';
import { useConnectionStore, useSettingsStore } from '@/store';
import { HardwareMonitor } from '@/components/HardwareMonitor';
import { hydrateSensorPositions, useSensorPlacementStore } from '@/store/useSensorPlacementStore';

export default function RootLayout() {
  const hydrateSettings = useSettingsStore((s) => s.hydrateSettings);
  const demoMode = useSettingsStore((s) => s.demoMode);
  const syncWithDemoMode = useConnectionStore((s) => s.syncWithDemoMode);

  useEffect(() => {
    hydrateSettings();
    void hydrateSensorPositions();
    return useSensorPlacementStore.subscribe((state, previous) => {
      if (state.positions !== previous.positions) {
        // Position changes are persisted by the store; subscription keeps hydration isolated here.
      }
    });
  }, [hydrateSettings]);

  useEffect(() => {
    syncWithDemoMode(demoMode);
  }, [demoMode, syncWithDemoMode]);

  return (
    <SafeAreaProvider>
      <HardwareMonitor />
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background.primary },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" options={{ title: 'Route Not Found' }} />
      </Stack>
    </SafeAreaProvider>
  );
}