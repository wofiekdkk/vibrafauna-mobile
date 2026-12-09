import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettingsStore } from '@/store';
import { useConnectionStore } from '@/store/useConnectionStore';

export default function SettingsScreen() {
  const endpoint = useSettingsStore((s) => s.backendEndpoint);
  const setEndpoint = useSettingsStore((s) => s.setBackendEndpoint);
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const toggleNotifications = useSettingsStore((s) => s.toggleNotifications);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const toggleHaptics = useSettingsStore((s) => s.toggleHaptics);
  const connectionStatus = useConnectionStore((s) => s.connectionStatus);
  const latencyMs = useConnectionStore((s) => s.latencyMs);
  const backendError = useConnectionStore((s) => s.backendError);
  const [testing, setTesting] = useState(false);
  const [testMessage, setTestMessage] = useState('');

  const testConnection = async () => {
    const base = endpoint.trim().replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(base)) {
      setTestMessage('Enter a complete URL beginning with http:// or https://');
      return;
    }
    setTesting(true);
    setTestMessage('');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    try {
      const response = await fetch(base + '/api/sensors', {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('Server responded with HTTP ' + response.status);
      const data = await response.json();
      const sensorCount = [data?.sensor1, data?.sensor2].filter(Boolean).length;
      setTestMessage('Backend reachable. Sensor records in response: ' + sensorCount + '.');
    } catch (error) {
      setTestMessage(error instanceof Error
        ? (error.name === 'AbortError' ? 'Request timed out. Check the laptop IP, Wi-Fi, and firewall.' : error.message)
        : 'Connection failed.');
    } finally {
      clearTimeout(timeout);
      setTesting(false);
    }
  };

  const statusColor = connectionStatus === 'connected' ? '#34D399' : connectionStatus === 'connecting' ? '#FBBF24' : '#F87171';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.brand}>VIBRAFAUNA · ERI</Text>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Connect this phone to the FastAPI gateway running on your laptop.</Text>

        <View style={styles.card}>
          <Text style={styles.heading}>BACKEND CONNECTION</Text>
          <View style={styles.statusRow}>
            <View style={[styles.dot, { backgroundColor: statusColor }]} />
            <Text style={styles.statusText}>{connectionStatus.toUpperCase()}</Text>
            {latencyMs !== null && <Text style={styles.latency}>{latencyMs} ms</Text>}
          </View>
          <Text style={styles.label}>Laptop backend URL</Text>
          <TextInput
            value={endpoint}
            onChangeText={setEndpoint}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            placeholder="http://192.168.1.10:8000"
            placeholderTextColor="#82939A"
            style={styles.input}
          />
          <Pressable onPress={testConnection} disabled={testing} style={[styles.button, testing && styles.buttonDisabled]}>
            {testing ? <ActivityIndicator color="#061510" /> : <Text style={styles.buttonText}>Test backend connection</Text>}
          </Pressable>
          {!!testMessage && <Text style={styles.result}>{testMessage}</Text>}
          {!!backendError && <Text style={styles.error}>{backendError}</Text>}
          <Text style={styles.help}>Use the laptop's current Wi-Fi IPv4 address followed by :8000. The phone and laptop must be on the same Wi-Fi or phone hotspot. Keep the FastAPI backend and Arduino connection running.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>ALERT PREFERENCES</Text>
          <View style={styles.row}>
            <View style={styles.copy}><Text style={styles.label}>Local notifications</Text><Text style={styles.help}>Show movement alerts while VibraFauna is open. OS permission is also required.</Text></View>
            <Switch value={notificationsEnabled} onValueChange={toggleNotifications} />
          </View>
          <View style={styles.separator} />
          <View style={styles.row}>
            <View style={styles.copy}><Text style={styles.label}>Haptic feedback</Text><Text style={styles.help}>Enable tactile feedback for supported controls.</Text></View>
            <Switch value={hapticsEnabled} onValueChange={toggleHaptics} />
          </View>
        </View>

        <View style={styles.info}>
          <Text style={styles.infoTitle}>Actual hardware data path</Text>
          <Text style={styles.help}>MPU6050 × 2 + SW-420 → Arduino Uno over USB → FastAPI on laptop → local Wi-Fi → this app.</Text>
          <Text style={styles.help}>The app polls live data while it is open. Background push notifications are not configured.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#070D19' },
  content: { padding: 22, paddingBottom: 48, gap: 16 },
  brand: { color: '#5EEAD4', fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  title: { color: '#F1F5F4', fontSize: 28, fontWeight: '800', marginTop: 4 },
  subtitle: { color: '#9AACA7', fontSize: 13, lineHeight: 19 },
  card: { backgroundColor: '#141C2B', borderColor: '#263449', borderWidth: 1, borderRadius: 18, padding: 16, gap: 12 },
  heading: { color: '#5EEAD4', fontSize: 10, fontWeight: '900', letterSpacing: 1.3 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { color: '#F1F5F4', fontSize: 11, fontWeight: '900', flex: 1 },
  latency: { color: '#5EEAD4', fontSize: 11, fontWeight: '700' },
  label: { color: '#F1F5F4', fontSize: 14, fontWeight: '700' },
  input: { backgroundColor: '#071A15', borderColor: '#31564A', borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, color: '#F1F5F4', fontSize: 14 },
  button: { minHeight: 44, backgroundColor: '#5EEAD4', borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  buttonDisabled: { opacity: 0.65 },
  buttonText: { color: '#061510', fontSize: 12, fontWeight: '900' },
  result: { color: '#5EEAD4', fontSize: 12, lineHeight: 18 },
  error: { color: '#FCA5A5', fontSize: 12, lineHeight: 18 },
  help: { color: '#9AACA7', fontSize: 11, lineHeight: 17, flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  copy: { flex: 1, gap: 4 },
  separator: { height: 1, backgroundColor: '#263449' },
  info: { backgroundColor: '#0C211B', borderColor: '#245344', borderWidth: 1, borderRadius: 16, padding: 15, gap: 8 },
  infoTitle: { color: '#5EEAD4', fontSize: 13, fontWeight: '800' },
});
