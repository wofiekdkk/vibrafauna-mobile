import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettingsStore } from '@/store';

export default function SettingsScreen() {
  const endpoint = useSettingsStore((s) => s.backendEndpoint);
  const setEndpoint = useSettingsStore((s) => s.setBackendEndpoint);
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const toggleNotifications = useSettingsStore((s) => s.toggleNotifications);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const toggleHaptics = useSettingsStore((s) => s.toggleHaptics);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.brand}>VIBRAFAUNA · ERI</Text>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Connect this app to the Arduino gateway running on your laptop.</Text>
        <View style={styles.card}>
          <Text style={styles.heading}>BACKEND CONNECTION</Text>
          <Text style={styles.label}>Laptop backend URL</Text>
          <TextInput value={endpoint} onChangeText={setEndpoint} autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="http://172.20.10.5:8000" placeholderTextColor="#82939A" style={styles.input} />
          <Text style={styles.help}>Use the laptop's current Wi-Fi IPv4 address followed by :8000. The iPhone and laptop must be on the same Wi-Fi or hotspot. Changes save automatically.</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.heading}>ALERT PREFERENCES</Text>
          <View style={styles.row}>
            <View style={styles.copy}><Text style={styles.label}>Local notifications</Text><Text style={styles.help}>Show sensor movement alerts while VibraFauna is open.</Text></View>
            <Switch value={notificationsEnabled} onValueChange={toggleNotifications} />
          </View>
          <View style={styles.separator} />
          <View style={styles.row}>
            <View style={styles.copy}><Text style={styles.label}>Haptic feedback</Text><Text style={styles.help}>Enable supported tactile feedback.</Text></View>
            <Switch value={hapticsEnabled} onValueChange={toggleHaptics} />
          </View>
        </View>
        <View style={styles.info}>
          <Text style={styles.infoTitle}>Hardware connected through laptop</Text>
          <Text style={styles.help}>Arduino Uno over USB → FastAPI backend → Wi-Fi → iPhone. Keep the backend terminal running while testing.</Text>
          <Text style={styles.help}>Live polling and local alerts work while the app is in the foreground. Background push alerts are not configured yet.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#071411' },
  content: { padding: 22, paddingBottom: 48, gap: 16 },
  brand: { color: '#5EEAD4', fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  title: { color: '#F1F5F4', fontSize: 28, fontWeight: '800', marginTop: 4 },
  subtitle: { color: '#9AACA7', fontSize: 13, lineHeight: 19 },
  card: { backgroundColor: '#10221D', borderColor: '#244239', borderWidth: 1, borderRadius: 18, padding: 16, gap: 12 },
  heading: { color: '#5EEAD4', fontSize: 10, fontWeight: '900', letterSpacing: 1.3 },
  label: { color: '#F1F5F4', fontSize: 14, fontWeight: '700' },
  input: { backgroundColor: '#071A15', borderColor: '#31564A', borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, color: '#F1F5F4', fontSize: 14 },
  help: { color: '#9AACA7', fontSize: 11, lineHeight: 17, flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  copy: { flex: 1, gap: 4 },
  separator: { height: 1, backgroundColor: '#244239' },
  info: { backgroundColor: '#0C211B', borderColor: '#245344', borderWidth: 1, borderRadius: 16, padding: 15, gap: 8 },
  infoTitle: { color: '#5EEAD4', fontSize: 13, fontWeight: '800' },
});
