import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NotifSettings, loadNotifSettings, saveNotifSettings } from '../storage';

async function applyNotifSettings(s: NotifSettings): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert('Permission required', 'Enable notifications in your device settings to use reminders.');
    return false;
  }
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (s.enabled) {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('daily', {
        name: 'Daily Reminder',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Time to track your habits! 📋",
        body: "Don't break your streak. Log your habits now.",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: s.hour,
        minute: s.minute,
      },
    });
  }
  return true;
}

export default function SettingsScreen() {
  const [settings, setSettings] = useState<NotifSettings>({ enabled: false, hour: 20, minute: 0 });

  useEffect(() => { loadNotifSettings().then(setSettings); }, []);

  async function toggle() {
    const next = { ...settings, enabled: !settings.enabled };
    if (!settings.enabled) {
      const ok = await applyNotifSettings(next);
      if (!ok) return;
    } else {
      await Notifications.cancelAllScheduledNotificationsAsync();
    }
    setSettings(next);
    saveNotifSettings(next);
  }

  async function adjustHour(delta: number) {
    const next = { ...settings, hour: (settings.hour + delta + 24) % 24 };
    setSettings(next);
    saveNotifSettings(next);
    if (next.enabled) await applyNotifSettings(next);
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.content}>
        <Text style={styles.pageTitle}>Settings</Text>

        <Text style={styles.sectionLabel}>NOTIFICATIONS</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View>
              <Text style={styles.rowLabel}>Daily Reminder</Text>
              <Text style={styles.rowDesc}>Get reminded to log your habits</Text>
            </View>
            <Pressable style={[styles.toggle, settings.enabled && styles.toggleOn]} onPress={toggle}>
              <View style={[styles.thumb, settings.enabled && styles.thumbOn]} />
            </Pressable>
          </View>

          {settings.enabled && (
            <View style={styles.timeRow}>
              <Text style={styles.rowLabel}>Reminder time</Text>
              <View style={styles.timePicker}>
                <Pressable style={styles.arrowBtn} onPress={() => adjustHour(-1)}>
                  <Text style={styles.arrow}>‹</Text>
                </Pressable>
                <Text style={styles.timeDisplay}>
                  {String(settings.hour).padStart(2, '0')}:{String(settings.minute).padStart(2, '0')}
                </Text>
                <Pressable style={styles.arrowBtn} onPress={() => adjustHour(1)}>
                  <Text style={styles.arrow}>›</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>

        <Text style={styles.version}>Habit RPG v1.0</Text>
      </View>
    </SafeAreaView>
  );
}

const PURPLE = '#6C63FF';

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F4FB' },
  content: { padding: 20 },
  pageTitle: { fontSize: 28, fontWeight: '700', color: '#1a1a2e', marginBottom: 24 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: '#aaa', letterSpacing: 1.5, marginBottom: 12 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowLabel: { fontSize: 15, fontWeight: '600', color: '#1a1a2e' },
  rowDesc: { fontSize: 12, color: '#aaa', marginTop: 2 },
  toggle: { width: 50, height: 28, borderRadius: 14, backgroundColor: '#E0E0EA', justifyContent: 'center', padding: 2 },
  toggleOn: { backgroundColor: PURPLE },
  thumb: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
  thumbOn: { transform: [{ translateX: 22 }] },
  timeRow: { marginTop: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  timePicker: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  arrowBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  arrow: { fontSize: 24, color: PURPLE, fontWeight: '300', lineHeight: 28 },
  timeDisplay: { fontSize: 20, fontWeight: '700', color: '#1a1a2e', minWidth: 64, textAlign: 'center' },
  version: { textAlign: 'center', color: '#ccc', fontSize: 13, marginTop: 40 },
});
