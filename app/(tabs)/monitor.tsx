import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Activity, Radio, Waves, Thermometer } from 'lucide-react-native';
import { Colors, Radii, Spacing } from '@/constants';
import { useHardwareTelemetryStore } from '@/store/useHardwareTelemetryStore';

function SignalBars({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(0.01, ...values.map((v) => Math.abs(v)));
  return <View style={styles.chart}>{values.map((value, index) => <View key={index} style={styles.barTrack}><View style={[styles.bar, { height: Math.max(3, Math.min(100, Math.abs(value) / max * 100)) + '%', backgroundColor: color }]} /></View>)}</View>;
}

function ReadingCard({ title, label, values, unit, color }: { title: string; label: string; values: string[]; unit: string; color: string }) {
  return <View style={styles.card}><View style={styles.cardHeader}><Text style={styles.cardTitle}>{title}</Text><Text style={styles.live}>● LIVE DATA</Text></View><Text style={styles.label}>{label}</Text><View style={styles.valueRow}>{values.map((v, i) => <View key={i} style={styles.valueCell}><Text style={styles.axis}>{['X','Y','Z'][i]}</Text><Text style={styles.value}>{v}<Text style={styles.unit}> {unit}</Text></Text></View>)}</View><SignalBars values={values.map(Number)} color={color} /></View>;
}

export default function MonitorScreen() {
  const { connected, sensor1, sensor2, vibration, updatedAt } = useHardwareTelemetryStore();
  const updated = updatedAt === new Date(0).toISOString() ? 'Waiting for first packet' : new Date(updatedAt).toLocaleTimeString();
  const readings = useMemo(() => [sensor1, sensor2], [sensor1, sensor2]);
  return <SafeAreaView style={styles.safe} edges={['top']}><ScrollView contentContainerStyle={styles.content}>
    <Text style={styles.brand}>VIBRAFAUNA · ERI</Text><Text style={styles.title}>Live monitor</Text><Text style={styles.subtitle}>Actual values received from the Arduino gateway. No generated waveforms.</Text>
    <View style={styles.status}><View style={[styles.dot, { backgroundColor: connected ? '#34D399' : '#F87171' }]} /><Text style={styles.statusText}>{connected ? 'GATEWAY CONNECTED' : 'WAITING FOR HARDWARE'}</Text><Text style={styles.time}>{updated}</Text></View>
    {readings.map((reading, index) => reading ? <ReadingCard key={index} title={'MPU6050 · MODULE 0' + (index + 1)} label="Acceleration (g)" values={[reading.ax.toFixed(3), reading.ay.toFixed(3), reading.az.toFixed(3)]} unit="g" color="#5EEAD4" /> : <View key={index} style={styles.card}><View style={styles.cardHeader}><Text style={styles.cardTitle}>MPU6050 · MODULE 0{index+1}</Text><Text style={styles.offline}>OFFLINE</Text></View><Text style={styles.muted}>No valid IMU packet received yet.</Text></View>)}
    <View style={styles.card}><View style={styles.cardHeader}><Text style={styles.cardTitle}>SW-420 vibration module</Text><Waves size={17} color="#5EEAD4" /></View><Text style={[styles.vibration, { color: vibration === 1 ? '#F87171' : vibration === 0 ? '#34D399' : Colors.text.muted }]}>{vibration === 1 ? 'VIBRATION DETECTED' : vibration === 0 ? 'NO VIBRATION' : 'NO SENSOR DATA'}</Text><Text style={styles.muted}>Digital threshold output from Arduino. This is a binary trigger, not a calibrated vibration measurement.</Text></View>
    <View style={styles.info}><Radio size={17} color="#5EEAD4" /><Text style={styles.infoText}>Live values refresh while the app is open. For a graph of movement over time, keep this screen open while moving the sensor.</Text></View>
  </ScrollView></SafeAreaView>;
}

const styles=StyleSheet.create({
 safe:{flex:1,backgroundColor:Colors.background.primary},content:{padding:Spacing.lg,paddingBottom:48,gap:13},
 brand:{color:'#5EEAD4',fontSize:10,fontWeight:'900',letterSpacing:2},title:{color:Colors.text.primary,fontSize:27,fontWeight:'900',marginTop:-8},subtitle:{color:Colors.text.secondary,fontSize:12,lineHeight:18,marginTop:-6},
 status:{backgroundColor:Colors.background.card,borderWidth:1,borderColor:Colors.border.default,borderRadius:12,padding:12,flexDirection:'row',alignItems:'center',gap:8},
 dot:{width:8,height:8,borderRadius:4},statusText:{color:Colors.text.primary,fontSize:10,fontWeight:'900',flex:1,letterSpacing:.5},time:{color:Colors.text.muted,fontSize:10},
 card:{backgroundColor:Colors.background.card,borderWidth:1,borderColor:Colors.border.default,borderRadius:17,padding:14,gap:10},
 cardHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},cardTitle:{color:Colors.text.primary,fontSize:13,fontWeight:'800'},live:{color:'#34D399',fontSize:9,fontWeight:'900'},offline:{color:'#F87171',fontSize:9,fontWeight:'900'},
 label:{color:Colors.text.secondary,fontSize:11},valueRow:{flexDirection:'row',justifyContent:'space-between'},valueCell:{flex:1,gap:2},axis:{color:'#5EEAD4',fontSize:10,fontWeight:'900'},value:{color:Colors.text.primary,fontSize:17,fontWeight:'800',fontVariant:['tabular-nums']},unit:{color:Colors.text.muted,fontSize:10,fontWeight:'500'},
 chart:{height:38,flexDirection:'row',alignItems:'flex-end',gap:4,paddingTop:4},barTrack:{flex:1,height:'100%',justifyContent:'flex-end',backgroundColor:'#0B1324',borderRadius:3,overflow:'hidden'},bar:{width:'100%',borderTopLeftRadius:3,borderTopRightRadius:3},
 vibration:{fontSize:15,fontWeight:'900',letterSpacing:.5},muted:{color:Colors.text.muted,fontSize:11,lineHeight:17},info:{flexDirection:'row',gap:9,backgroundColor:'#0B211B',borderColor:'#245344',borderWidth:1,borderRadius:14,padding:12},infoText:{color:Colors.text.secondary,fontSize:11,lineHeight:17,flex:1}
});