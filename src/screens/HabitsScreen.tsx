import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHabits } from '../HabitContext';
import { DOMAIN_CONFIG, DOMAINS, Domain, Habit } from '../types';

// ─── Day picker ───────────────────────────────────────────────────────────────

const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function isAllDays(days: number[]): boolean {
  return days.length === 0 || days.length === 7;
}

function DayPicker({ selected, onSelect, color = '#6C63FF' }: {
  selected: number[];
  onSelect: (days: number[]) => void;
  color?: string;
}) {
  const effectiveDays = isAllDays(selected) ? ALL_DAYS : selected;

  function toggle(day: number) {
    const base = isAllDays(selected) ? ALL_DAYS : [...selected];
    if (base.includes(day)) {
      const next = base.filter(d => d !== day);
      if (next.length === 0) return; // can't deselect all
      onSelect(next.length === 7 ? [] : next);
    } else {
      const next = [...base, day].sort();
      onSelect(next.length === 7 ? [] : next);
    }
  }

  return (
    <View style={dpStyles.row}>
      {ALL_DAYS.map(day => {
        const active = effectiveDays.includes(day);
        return (
          <Pressable
            key={day}
            style={[dpStyles.day, active && { backgroundColor: color }]}
            onPress={() => toggle(day)}
          >
            <Text style={[dpStyles.label, active && dpStyles.labelActive]}>{DAY_LABELS[day]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function daysSummary(days: number[] | undefined): string {
  if (!days || isAllDays(days)) return '';
  if (days.length <= 4) return days.map(d => WEEKDAY_NAMES[d]).join(' · ');
  const off = ALL_DAYS.filter(d => !days.includes(d));
  return `Except ${off.map(d => WEEKDAY_NAMES[d]).join(' · ')}`;
}

const dpStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6, marginBottom: 4 },
  day: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: '#F0F0F5',
    alignItems: 'center', justifyContent: 'center',
  },
  label: { fontSize: 12, fontWeight: '700', color: '#888' },
  labelActive: { color: '#fff' },
});

// ─── Pre-loaded suggestions ──────────────────────────────────────────────────

const SUGGESTIONS: { name: string; domain: Domain }[] = [
  { name: 'Drink 8 glasses of water', domain: 'health' },
  { name: 'Eat vegetables',           domain: 'health' },
  { name: 'No processed food',        domain: 'health' },
  { name: 'Morning stretch',          domain: 'health' },
  { name: '30 min workout',           domain: 'strength' },
  { name: 'Morning run',              domain: 'strength' },
  { name: '50 push-ups',              domain: 'strength' },
  { name: 'Evening walk',             domain: 'strength' },
  { name: 'Read for 30 min',          domain: 'intelligence' },
  { name: 'Learn something new',      domain: 'intelligence' },
  { name: 'No social media',          domain: 'intelligence' },
  { name: 'Write / take notes',       domain: 'intelligence' },
  { name: '10 min meditation',        domain: 'wisdom' },
  { name: 'Journaling',               domain: 'wisdom' },
  { name: 'Gratitude practice',       domain: 'wisdom' },
  { name: 'Digital detox hour',       domain: 'wisdom' },
  { name: 'Morning sunlight',         domain: 'vitality' },
  { name: 'Cold shower',              domain: 'vitality' },
  { name: 'In bed by 10 pm',          domain: 'vitality' },
  { name: '7+ hours sleep',           domain: 'vitality' },
];

function SuggestionsPanel({ onClose }: { onClose: () => void }) {
  const { habits, addHabit } = useHabits();
  const addedNames = new Set(habits.map(h => h.name));

  return (
    <View style={sStyles.panel}>
      <View style={sStyles.header}>
        <Text style={sStyles.title}>Quick Start</Text>
        <Pressable onPress={onClose} hitSlop={12}>
          <Ionicons name="close" size={22} color="#aaa" />
        </Pressable>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} style={sStyles.scroll}>
        {DOMAINS.map(domain => {
          const cfg = DOMAIN_CONFIG[domain];
          return (
            <View key={domain} style={sStyles.group}>
              <View style={sStyles.groupHeader}>
                <Text style={sStyles.groupIcon}>{cfg.icon}</Text>
                <Text style={[sStyles.groupLabel, { color: cfg.color }]}>{cfg.label}</Text>
              </View>
              {SUGGESTIONS.filter(s => s.domain === domain).map(s => {
                const added = addedNames.has(s.name);
                return (
                  <Pressable
                    key={s.name}
                    style={[sStyles.row, added && sStyles.rowAdded]}
                    onPress={() => { if (!added) addHabit({ name: s.name, domain: s.domain }); }}
                    disabled={added}
                  >
                    <Text style={[sStyles.rowName, added && sStyles.rowNameAdded]}>{s.name}</Text>
                    <Ionicons
                      name={added ? 'checkmark-circle' : 'add-circle-outline'}
                      size={18} color={cfg.color}
                    />
                  </Pressable>
                );
              })}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const sStyles = StyleSheet.create({
  panel: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingTop: 20, maxHeight: '75%',
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 20, shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, marginBottom: 12 },
  title: { fontSize: 18, fontWeight: '700', color: '#1a1a2e' },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  group: { marginBottom: 20 },
  groupHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  groupIcon: { fontSize: 16 },
  groupLabel: { fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 10, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: '#F4F4FB',
  },
  rowAdded: { opacity: 0.45 },
  rowName: { fontSize: 14, color: '#333', flex: 1, marginRight: 8 },
  rowNameAdded: { textDecorationLine: 'line-through', color: '#aaa' },
});

// ─── Notification helpers ────────────────────────────────────────────────────

async function cancelHabitNotifications(id: string) {
  await Notifications.cancelScheduledNotificationAsync(`habit_${id}`).catch(() => {});
  for (const d of ALL_DAYS) {
    await Notifications.cancelScheduledNotificationAsync(`habit_${id}_day_${d}`).catch(() => {});
  }
}

async function scheduleHabitNotifications(
  habit: Habit,
  hour: number,
  minute: number,
  days: number[],
): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert('Permission required', 'Enable notifications in your device settings.');
    return false;
  }
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('habit-reminders', {
      name: 'Habit Reminders',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  await cancelHabitNotifications(habit.id);
  const content = {
    title: `${DOMAIN_CONFIG[habit.domain].icon} ${habit.name}`,
    body: 'Time to complete your habit and earn XP!',
  };
  if (isAllDays(days)) {
    await Notifications.scheduleNotificationAsync({
      identifier: `habit_${habit.id}`,
      content,
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
    });
  } else {
    for (const jsDay of days) {
      await Notifications.scheduleNotificationAsync({
        identifier: `habit_${habit.id}_day_${jsDay}`,
        content,
        // expo weekday: 1=Sun, 2=Mon, ..., 7=Sat
        trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: jsDay + 1, hour, minute },
      });
    }
  }
  return true;
}

// ─── Habit settings panel (days + reminder) ───────────────────────────────────

function HabitSettingsPanel({
  habit,
  onClose,
  onSave,
}: {
  habit: Habit;
  onClose: () => void;
  onSave: (days: number[], reminder: { hour: number; minute: number } | undefined) => void;
}) {
  const cfg = DOMAIN_CONFIG[habit.domain];
  const [days, setDays] = useState<number[]>(habit.days ?? []);
  const [reminderOn, setReminderOn] = useState(!!habit.reminder);
  const [hour, setHour]     = useState(habit.reminder?.hour   ?? 20);
  const [minute, setMinute] = useState(habit.reminder?.minute ?? 0);
  const [saving, setSaving] = useState(false);

  function adjustHour(d: number)   { setHour(h   => ((h + d) + 24) % 24); }
  function adjustMinute(d: number) { setMinute(m  => ((m + d * 5) % 60 + 60) % 60); }

  async function handleSave() {
    setSaving(true);
    if (reminderOn) {
      const ok = await scheduleHabitNotifications(habit, hour, minute, days);
      if (!ok) { setSaving(false); return; }
      onSave(days, { hour, minute });
    } else {
      await cancelHabitNotifications(habit.id);
      onSave(days, undefined);
    }
    setSaving(false);
  }

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <View style={hsStyles.panel}>
      <View style={hsStyles.panelHeader}>
        <View style={[hsStyles.domainDot, { backgroundColor: cfg.color + '22' }]}>
          <Text style={hsStyles.domainDotIcon}>{cfg.icon}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={hsStyles.panelLabel}>SCHEDULE</Text>
          <Text style={hsStyles.habitName} numberOfLines={1}>{habit.name}</Text>
        </View>
        <Pressable onPress={onClose} hitSlop={12}>
          <Ionicons name="close" size={22} color="#aaa" />
        </Pressable>
      </View>

      <Text style={hsStyles.sectionLabel}>ACTIVE DAYS</Text>
      <DayPicker selected={days} onSelect={setDays} color={cfg.color} />
      {!isAllDays(days) && (
        <Pressable onPress={() => setDays([])} style={hsStyles.resetDays}>
          <Text style={[hsStyles.resetDaysText, { color: cfg.color }]}>Reset to every day</Text>
        </Pressable>
      )}

      <View style={hsStyles.divider} />

      <View style={hsStyles.reminderRow}>
        <Text style={hsStyles.sectionLabel}>DAILY REMINDER</Text>
        <Pressable
          style={[hsStyles.toggle, reminderOn && { backgroundColor: cfg.color }]}
          onPress={() => setReminderOn(r => !r)}
        >
          <View style={[hsStyles.thumb, reminderOn && hsStyles.thumbOn]} />
        </Pressable>
      </View>

      {reminderOn && (
        <View style={[hsStyles.timePicker, { backgroundColor: cfg.color + '10' }]}>
          <View style={hsStyles.timeUnit}>
            <Pressable style={hsStyles.arrow} onPress={() => adjustHour(1)}>
              <Text style={[hsStyles.arrowText, { color: cfg.color }]}>▲</Text>
            </Pressable>
            <Text style={hsStyles.timeNum}>{pad(hour)}</Text>
            <Pressable style={hsStyles.arrow} onPress={() => adjustHour(-1)}>
              <Text style={[hsStyles.arrowText, { color: cfg.color }]}>▼</Text>
            </Pressable>
          </View>
          <Text style={hsStyles.colon}>:</Text>
          <View style={hsStyles.timeUnit}>
            <Pressable style={hsStyles.arrow} onPress={() => adjustMinute(1)}>
              <Text style={[hsStyles.arrowText, { color: cfg.color }]}>▲</Text>
            </Pressable>
            <Text style={hsStyles.timeNum}>{pad(minute)}</Text>
            <Pressable style={hsStyles.arrow} onPress={() => adjustMinute(-1)}>
              <Text style={[hsStyles.arrowText, { color: cfg.color }]}>▼</Text>
            </Pressable>
          </View>
        </View>
      )}

      <View style={hsStyles.actions}>
        <Pressable style={hsStyles.cancelBtn} onPress={onClose}>
          <Text style={hsStyles.cancelText}>Cancel</Text>
        </Pressable>
        <Pressable
          style={[hsStyles.saveBtn, { backgroundColor: cfg.color }, saving && { opacity: 0.5 }]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={hsStyles.saveText}>Save</Text>
        </Pressable>
      </View>
    </View>
  );
}

const hsStyles = StyleSheet.create({
  panel: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 20, shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  panelHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  domainDot: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  domainDotIcon: { fontSize: 18 },
  panelLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 1.2, marginBottom: 2 },
  habitName: { fontSize: 16, fontWeight: '700', color: '#1a1a2e' },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 1.2, marginBottom: 10 },
  resetDays: { marginTop: 8, marginBottom: 4 },
  resetDaysText: { fontSize: 12, fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#F0F0F5', marginVertical: 16 },
  reminderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  toggle: { width: 50, height: 28, borderRadius: 14, backgroundColor: '#E0E0EA', justifyContent: 'center', padding: 2 },
  thumb: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
  thumbOn: { transform: [{ translateX: 22 }] },
  timePicker: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 12, marginBottom: 20, borderRadius: 14, padding: 14,
  },
  timeUnit: { alignItems: 'center', gap: 6 },
  arrow: { padding: 6 },
  arrowText: { fontSize: 18, fontWeight: '700' },
  timeNum: { fontSize: 36, fontWeight: '800', color: '#1a1a2e', minWidth: 56, textAlign: 'center' },
  colon: { fontSize: 32, fontWeight: '700', color: '#ccc', marginTop: -4 },
  actions: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, height: 48, borderRadius: 12, backgroundColor: '#F4F4FB', alignItems: 'center', justifyContent: 'center' },
  cancelText: { color: '#888', fontWeight: '600', fontSize: 15 },
  saveBtn: { flex: 2, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  saveText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});

// ─── Domain picker (add panel) ───────────────────────────────────────────────

function DomainPicker({ selected, onSelect }: { selected: Domain; onSelect: (d: Domain) => void }) {
  return (
    <View style={styles.domainPicker}>
      {DOMAINS.map(d => {
        const cfg = DOMAIN_CONFIG[d];
        const active = d === selected;
        return (
          <Pressable
            key={d}
            style={[styles.chip, active && { backgroundColor: cfg.color }]}
            onPress={() => onSelect(d)}
          >
            <Text style={styles.chipIcon}>{cfg.icon}</Text>
            <Text style={[styles.chipLabel, active && { color: '#fff' }]}>{cfg.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ─── Screen ──────────────────────────────────────────────────────────────────

export default function HabitsScreen() {
  const { habits, addHabit, deleteHabit, updateHabit } = useHabits();
  const [showAdd, setShowAdd] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [settingsHabit, setSettingsHabit] = useState<Habit | null>(null);
  const [name, setName] = useState('');
  const [domain, setDomain] = useState<Domain>('health');
  const [days, setDays] = useState<number[]>([]);
  const inputRef = useRef<TextInput>(null);

  function openAdd() {
    setShowSuggestions(false);
    setSettingsHabit(null);
    setShowAdd(true);
    setTimeout(() => inputRef.current?.focus(), 100);
  }

  function handleAdd() {
    const trimmed = name.trim();
    if (!trimmed) return;
    addHabit({ name: trimmed, domain, days: isAllDays(days) ? undefined : days });
    setName('');
    setDomain('health');
    setDays([]);
    setShowAdd(false);
  }

  function confirmDelete(id: string) {
    Alert.alert('Delete habit?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => {
        cancelHabitNotifications(id);
        deleteHabit(id);
      }},
    ]);
  }

  function handleSettingsSave(id: string, newDays: number[], reminder: { hour: number; minute: number } | undefined) {
    updateHabit(id, {
      days: isAllDays(newDays) ? undefined : newDays,
      reminder,
    });
    setSettingsHabit(null);
  }

  const activePanel =
    settingsHabit ? 'settings' :
    showAdd ? 'add' :
    showSuggestions ? 'suggestions' : null;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.header}>
          <Text style={styles.pageTitle}>Habits</Text>
          <View style={styles.headerBtns}>
            <Pressable
              style={styles.suggBtn}
              onPress={() => { setShowAdd(false); setSettingsHabit(null); setShowSuggestions(s => !s); }}
            >
              <Ionicons name="bulb-outline" size={20} color="#6C63FF" />
            </Pressable>
            <Pressable style={styles.fab} onPress={openAdd}>
              <Ionicons name="add" size={24} color="#fff" />
            </Pressable>
          </View>
        </View>

        <FlatList
          data={habits}
          keyExtractor={h => h.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyText}>No habits yet.</Text>
              <Pressable style={styles.quickStartBtn} onPress={() => setShowSuggestions(true)}>
                <Text style={styles.quickStartText}>💡 Browse popular habits</Text>
              </Pressable>
            </View>
          }
          renderItem={({ item }) => {
            const cfg = DOMAIN_CONFIG[item.domain];
            const hasReminder = !!item.reminder;
            const summary = daysSummary(item.days);
            return (
              <View style={styles.row}>
                <View style={[styles.rowIcon, { backgroundColor: cfg.color + '22' }]}>
                  <Text style={styles.rowIconText}>{cfg.icon}</Text>
                </View>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowName}>{item.name}</Text>
                  <View style={styles.rowMeta}>
                    <Text style={[styles.rowDomain, { color: cfg.color }]}>{cfg.label}</Text>
                    {!!summary && <Text style={styles.rowDays}>{summary}</Text>}
                    {hasReminder && (
                      <Text style={[styles.reminderBadge, { color: cfg.color }]}>
                        🔔 {String(item.reminder!.hour).padStart(2,'0')}:{String(item.reminder!.minute).padStart(2,'0')}
                      </Text>
                    )}
                  </View>
                </View>
                <Pressable
                  onPress={() => { setShowAdd(false); setShowSuggestions(false); setSettingsHabit(item); }}
                  hitSlop={12} style={styles.iconBtn}
                >
                  <Ionicons
                    name={hasReminder || !!summary ? 'settings' : 'settings-outline'}
                    size={18}
                    color={hasReminder || !!summary ? cfg.color : '#ccc'}
                  />
                </Pressable>
                <Pressable onPress={() => confirmDelete(item.id)} hitSlop={12} style={styles.iconBtn}>
                  <Ionicons name="trash-outline" size={18} color="#ccc" />
                </Pressable>
              </View>
            );
          }}
        />

        {activePanel === 'suggestions' && (
          <SuggestionsPanel onClose={() => setShowSuggestions(false)} />
        )}

        {activePanel === 'settings' && settingsHabit && (
          <HabitSettingsPanel
            habit={settingsHabit}
            onClose={() => setSettingsHabit(null)}
            onSave={(d, r) => handleSettingsSave(settingsHabit.id, d, r)}
          />
        )}

        {activePanel === 'add' && (
          <View style={styles.addPanel}>
            <Text style={styles.addTitle}>New Habit</Text>
            <TextInput
              ref={inputRef}
              style={styles.input}
              placeholder="Habit name…"
              placeholderTextColor="#aaa"
              value={name}
              onChangeText={setName}
              maxLength={60}
              returnKeyType="done"
              onSubmitEditing={handleAdd}
            />
            <DomainPicker selected={domain} onSelect={setDomain} />
            <Text style={styles.addSubLabel}>ACTIVE DAYS</Text>
            <DayPicker selected={days} onSelect={setDays} color={DOMAIN_CONFIG[domain].color} />
            <View style={styles.actions}>
              <Pressable style={styles.cancelBtn} onPress={() => { setShowAdd(false); setName(''); setDays([]); }}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.saveBtn, !name.trim() && styles.saveBtnDisabled]}
                onPress={handleAdd}
                disabled={!name.trim()}
              >
                <Text style={styles.saveText}>Add Habit</Text>
              </Pressable>
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const PURPLE = '#6C63FF';

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F4FB' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8,
  },
  pageTitle: { fontSize: 28, fontWeight: '700', color: '#1a1a2e' },
  headerBtns: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  suggBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: PURPLE + '18', alignItems: 'center', justifyContent: 'center' },
  fab: { width: 44, height: 44, borderRadius: 22, backgroundColor: PURPLE, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: 16, paddingBottom: 32 },
  emptyWrap: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: '#aaa', fontSize: 15, marginBottom: 20 },
  quickStartBtn: { backgroundColor: PURPLE + '15', borderRadius: 14, paddingHorizontal: 20, paddingVertical: 12 },
  quickStartText: { color: PURPLE, fontWeight: '700', fontSize: 15 },
  row: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  rowIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  rowIconText: { fontSize: 20 },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 15, fontWeight: '500', color: '#222' },
  rowMeta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 3 },
  rowDomain: { fontSize: 12, fontWeight: '600' },
  rowDays: { fontSize: 11, color: '#aaa' },
  reminderBadge: { fontSize: 11, fontWeight: '600' },
  iconBtn: { padding: 6 },
  addPanel: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 20, shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  addTitle: { fontSize: 18, fontWeight: '700', color: '#1a1a2e', marginBottom: 16 },
  input: { height: 48, backgroundColor: '#F4F4FB', borderRadius: 12, paddingHorizontal: 16, fontSize: 15, color: '#222', marginBottom: 16 },
  domainPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#F4F4FB', borderRadius: 20 },
  chipIcon: { fontSize: 14 },
  chipLabel: { fontSize: 13, fontWeight: '600', color: '#555' },
  addSubLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 1.2, marginBottom: 10 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 20 },
  cancelBtn: { flex: 1, height: 48, borderRadius: 12, backgroundColor: '#F4F4FB', alignItems: 'center', justifyContent: 'center' },
  cancelText: { color: '#888', fontWeight: '600', fontSize: 15 },
  saveBtn: { flex: 2, height: 48, borderRadius: 12, backgroundColor: PURPLE, alignItems: 'center', justifyContent: 'center' },
  saveBtnDisabled: { opacity: 0.4 },
  saveText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
