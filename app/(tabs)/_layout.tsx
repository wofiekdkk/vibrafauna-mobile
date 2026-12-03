import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import {
  Activity,
  Camera,
  LayoutDashboard,
  Settings,
  ShieldAlert,
} from 'lucide-react-native';
import { Colors, Typography } from '@/constants';
import { useIncidentStore, useSettingsStore } from '@/store';
import { triggerLightHaptic } from '@/utils/haptics';

export default function TabsLayout() {
  const incidents = useIncidentStore((s) => s.incidents);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const activeIntrusionCount = incidents.filter((i) => i.status === 'active').length;

  return (
    <Tabs
      screenListeners={{
        tabPress: () => {
          triggerLightHaptic(hapticsEnabled);
        },
      }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.brand.emeraldBright,
        tabBarInactiveTintColor: Colors.text.muted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarItemStyle: styles.tabBarItem,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <LayoutDashboard size={size} color={color} strokeWidth={2.2} />
          ),
        }}
      />
      <Tabs.Screen
        name="monitor"
        options={{
          title: 'Monitor',
          tabBarIcon: ({ color, size }) => (
            <Activity size={size} color={color} strokeWidth={2.2} />
          ),
        }}
      />
      <Tabs.Screen
        name="incidents"
        options={{
          title: 'Incidents',
          tabBarBadge: activeIntrusionCount > 0 ? activeIntrusionCount : undefined,
          tabBarBadgeStyle: styles.badge,
          tabBarIcon: ({ color, size }) => (
            <ShieldAlert size={size} color={color} strokeWidth={2.2} />
          ),
        }}
      />
      <Tabs.Screen
        name="cameras"
        options={{
          title: 'Cameras',
          tabBarIcon: ({ color, size }) => (
            <Camera size={size} color={color} strokeWidth={2.2} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <Settings size={size} color={color} strokeWidth={2.2} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.background.secondary,
    borderTopWidth: 1,
    borderTopColor: Colors.border.default,
    height: Platform.OS === 'ios' ? 88 : 68,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 28 : 10,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: Typography.weight.semibold,
    marginTop: 2,
  },
  tabBarItem: {
    paddingVertical: 2,
  },
  badge: {
    backgroundColor: Colors.status.highRisk,
    color: Colors.text.primary,
    fontSize: 10,
    fontWeight: Typography.weight.heavy,
  },
});