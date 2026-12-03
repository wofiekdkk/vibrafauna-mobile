import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '@/constants';
import { useConnectionStore, useSettingsStore } from '@/store';

export default function RootLayout() {
  const hydrateSettings = useSettingsStore((s) => s.hydrateSettings);
  const demoMode = useSettingsStore((s) => s.demoMode);
  const syncWithDemoMode = useConnectionStore((s) => s.syncWithDemoMode);

  useEffect(() => {
    hydrateSettings();
  }, [hydrateSettings]);

  useEffect(() => {
    syncWithDemoMode(demoMode);
  }, [demoMode, syncWithDemoMode]);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background.primary },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="notifications" options={{ headerShown: false }} />
        <Stack.Screen name="incident/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="camera/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" options={{ title: 'Route Not Found' }} />
      </Stack>
    </SafeAreaProvider>
  );
}