import React, { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import type { NotificationResponse } from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Colors } from '@/constants';
import { useConnectionStore, useSettingsStore } from '@/store';
import { applySimulatorSnapshot } from '@/api/simulatorSync';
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
  const localBackendUrl = useSettingsStore((s) => s.localBackendUrl);
  const remoteBackendUrl = useSettingsStore((s) => s.remoteBackendUrl);
  const connectionMode = useSettingsStore((s) => s.connectionMode);
  const refreshIntervalSec = useSettingsStore((s) => s.refreshIntervalSec);
  const syncWithDemoMode = useConnectionStore((s) => s.syncWithDemoMode);

  const [settingsHydrated, setSettingsHydrated] = useState(false);

  useEffect(() => {
    let active = true;

    void hydrateSettings().finally(() => {
      if (active) setSettingsHydrated(true);
    });

    void configureNotificationChannels();

    return () => {
      active = false;
    };
  }, [hydrateSettings]);

  useEffect(() => {
    if (!settingsHydrated) return;
    syncWithDemoMode(demoMode);
  }, [demoMode, settingsHydrated, syncWithDemoMode]);

  useEffect(() => {
    if (!settingsHydrated || demoMode) return;

    const selectedUrl = connectionMode === 'local'
      ? localBackendUrl
      : connectionMode === 'remote'
        ? remoteBackendUrl
        : localBackendUrl.trim() || remoteBackendUrl;

    const baseUrl = selectedUrl.trim().replace(/\/+$/, '');

    if (!baseUrl) {
      useConnectionStore.setState({
        connectionStatus: 'disconnected',
        backendReachable: false,
        gatewayVersion: 'No simulator URL configured',
      });
      return;
    }

    let active = true;
    let inFlight = false;
    let controller: AbortController | null = null;

    const poll = async () => {
      if (!active || AppState.currentState !== 'active' || inFlight) return;

      inFlight = true;
      controller = new AbortController();
      const startedAt = Date.now();
      const timeout = setTimeout(() => controller?.abort(), 10000);

      try {
        const response = await fetch(`${baseUrl}/api/mobile/snapshot`, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          cache: 'no-store',
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            response.status === 503
              ? 'Simulator dashboard has not published data yet.'
              : `Simulator snapshot returned HTTP ${response.status}.`,
          );
        }

        const payload: unknown = await response.json();

        if (active) {
          applySimulatorSnapshot(payload, Date.now() - startedAt);
        }
      } catch (error) {
        if (active) {
          const message = error instanceof Error
            ? error.name === 'AbortError'
              ? 'Simulator request timed out.'
              : error.message
            : 'Unable to reach simulator.';

          useConnectionStore.setState({
            connectionStatus: 'disconnected',
            backendReachable: false,
            gatewayVersion: message,
          });
        }
      } finally {
        clearTimeout(timeout);
        controller = null;
        inFlight = false;
      }
    };

    void poll();

    const interval = setInterval(() => {
      void poll();
    }, 1000);

    const appStateSubscription = AppState.addEventListener(
      'change',
      (nextState) => {
        if (nextState === 'active') {
          void poll();
        } else {
          controller?.abort();
        }
      },
    );

    return () => {
      active = false;
      clearInterval(interval);
      appStateSubscription.remove();
      controller?.abort();
    };
  }, [
    settingsHydrated,
    demoMode,
    localBackendUrl,
    remoteBackendUrl,
    connectionMode,
    refreshIntervalSec,
  ]);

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
