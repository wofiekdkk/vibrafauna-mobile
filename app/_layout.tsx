import React, { useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import type { NotificationResponse } from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Colors } from '@/constants';
import { useConnectionStore, useSettingsStore } from '@/store';
import {
  addNotificationReceivedListener,
  addNotificationResponseListener,
  addPushTokenRefreshListener,
  configureNotificationChannels,
  getLastNotificationResponse,
  shouldDeliverNotification,
} from '@/notifications';

export default function RootLayout() {
  const router = useRouter();

  const hydrateSettings = useSettingsStore((s) => s.hydrateSettings);
  const demoMode = useSettingsStore((s) => s.demoMode);
  const syncWithDemoMode = useConnectionStore((s) => s.syncWithDemoMode);

  useEffect(() => {
    void hydrateSettings();
    void configureNotificationChannels();
  }, [hydrateSettings]);

  useEffect(() => {
    syncWithDemoMode(demoMode);
  }, [demoMode, syncWithDemoMode]);

  useEffect(() => {
    let active = true;

    const openIncidentFromResponse = (response: NotificationResponse) => {
      const data = response.notification.request.content.data ?? {};
      const incidentId = data?.incidentId;

      if (typeof incidentId === 'string' && incidentId.length > 0) {
        router.push({
          pathname: '/incident/[id]',
          params: { id: incidentId },
        });
      }
    };

    const receivedSubscription = addNotificationReceivedListener((notification) => {
      const settings = useSettingsStore.getState();
      const data = notification.request.content.data ?? {};

      if (
        active &&
        shouldDeliverNotification(settings, data) &&
        settings.hapticsEnabled &&
        settings.notificationHaptics
      ) {
        void Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Warning,
        );
      }
    });

    const responseSubscription = addNotificationResponseListener(
      openIncidentFromResponse,
    );

    const tokenSubscription = addPushTokenRefreshListener(() => {
      // Token refresh is observed, but no registration endpoint exists yet.
      // Never log or persist the token in plain text.
    });

    void getLastNotificationResponse().then((response) => {
      if (active && response) openIncidentFromResponse(response);
    }).catch(() => {
      // A missing launch notification is a normal state.
    });

    return () => {
      active = false;
      receivedSubscription.remove();
      responseSubscription.remove();
      tokenSubscription.remove();
    };
  }, [router]);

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