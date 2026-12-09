import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { LayoutDashboard, ShieldAlert, Settings, Activity } from 'lucide-react-native';
import { Colors, Typography } from '@/constants';
import { useSettingsStore } from '@/store';
import { triggerLightHaptic } from '@/utils/haptics';

export default function TabsLayout() {
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  return (
    <Tabs screenListeners={{ tabPress: () => triggerLightHaptic(hapticsEnabled) }} screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: Colors.brand.emeraldBright,
      tabBarInactiveTintColor: Colors.text.muted,
      tabBarStyle: styles.tabBar,
      tabBarLabelStyle: styles.tabBarLabel,
    }}>
      <Tabs.Screen name="index" options={{ title: 'Hardware', tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} /> }} />
      <Tabs.Screen name="monitor" options={{ title: 'Monitor', tabBarIcon: ({ color, size }) => <Activity size={size} color={color} /> }} />
      <Tabs.Screen name="incidents" options={{ title: 'Alerts', tabBarIcon: ({ color, size }) => <ShieldAlert size={size} color={color} /> }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: ({ color, size }) => <Settings size={size} color={color} /> }} />
      <Tabs.Screen name="cameras" options={{ href: null }} />
    </Tabs>
  );
}
const styles = StyleSheet.create({
  tabBar: { backgroundColor: Colors.background.secondary, borderTopWidth: 1, borderTopColor: Colors.border.default, height: Platform.OS === 'ios' ? 88 : 68, paddingTop: 8, paddingBottom: Platform.OS === 'ios' ? 28 : 10 },
  tabBarLabel: { fontSize: 11, fontWeight: Typography.weight.semibold, marginTop: 2 },
});
