import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHabits } from '../HabitContext';
import { DOMAIN_CONFIG, DOMAINS, Domain, Habit } from '../types';

function getLast14Days(): string[] {
  return Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return d.toISOString().split('T')[0];
  });
}

function currentStreak(habit: Habit): number {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const s = d.toISOString().split('T')[0];
    if (habit.completedDates.includes(s)) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}

// ─── Day grid ────────────────────────────────────────────────────────────────

function DayGrid() {
  const { habits } = useHabits();
  const days = getLast14Days();
  const total = habits.length;

  return (
    <View>
      <Text style={styles.sectionLabel}>LAST 14 DAYS</Text>
      <View style={styles.dayGrid}>
        {days.map(date => {
          const done = habits.filter(h => h.completedDates.includes(date)).length;
          const pct = total > 0 ? done / total : 0;
          const opacity = 0.08 + pct * 0.92;
          const day = new Date(date + 'T12:00:00').getDate();
          return (
            <View key={date} style={styles.dayCell}>
              <View style={[styles.dayDot, { backgroundColor: `rgba(108,99,255,${opacity})` }]} />
              <Text style={styles.dayNum}>{day}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

// ─── Domain bars ─────────────────────────────────────────────────────────────

function DomainBars() {
  const { habits } = useHabits();
  const days = getLast14Days();

  const rows = DOMAINS.map(domain => {
    const domainHabits = habits.filter(h => h.domain === domain);
    if (domainHabits.length === 0) return null;
    const possible = domainHabits.length * days.length;
    const done = domainHabits.reduce((s, h) => s + h.completedDates.filter(d => days.includes(d)).length, 0);
    return { domain, pct: possible > 0 ? done / possible : 0 };
  }).filter(Boolean) as { domain: Domain; pct: number }[];

  if (rows.length === 0) return null;

  return (
    <View style={{ marginTop: 28 }}>
      <Text style={styles.sectionLabel}>DOMAIN COMPLETION (14 DAYS)</Text>
      {rows.map(({ domain, pct }) => {
        const cfg = DOMAIN_CONFIG[domain];
        return (
          <View key={domain} style={styles.barRow}>
            <Text style={styles.barIcon}>{cfg.icon}</Text>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${pct * 100}%` as any, backgroundColor: cfg.color }]} />
            </View>
            <Text style={styles.barPct}>{Math.round(pct * 100)}%</Text>
          </View>
        );
      })}
    </View>
  );
}

// ─── Streaks ─────────────────────────────────────────────────────────────────

function Streaks() {
  const { habits } = useHabits();
  const withStreaks = habits
    .map(h => ({ ...h, streak: currentStreak(h) }))
    .filter(h => h.streak > 0)
    .sort((a, b) => b.streak - a.streak)
    .slice(0, 5);

  if (withStreaks.length === 0) return null;

  return (
    <View style={{ marginTop: 28 }}>
      <Text style={styles.sectionLabel}>CURRENT STREAKS 🔥</Text>
      {withStreaks.map(h => {
        const cfg = DOMAIN_CONFIG[h.domain as Domain];
        return (
          <View key={h.id} style={styles.streakRow}>
            <Text style={styles.streakIcon}>{cfg.icon}</Text>
            <Text style={styles.streakName}>{h.name}</Text>
            <Text style={[styles.streakDays, { color: cfg.color }]}>{h.streak} days</Text>
          </View>
        );
      })}
    </View>
  );
}

// ─── Dev tools ───────────────────────────────────────────────────────────────

function DevTools() {
  const { habits, simulateDays, clearAllCompletions } = useHabits();
  const [open, setOpen] = useState(false);
  const noHabits = habits.length === 0;

  return (
    <View style={devStyles.wrap}>
      <Pressable style={devStyles.toggle} onPress={() => setOpen(o => !o)}>
        <View style={devStyles.badge}><Text style={devStyles.badgeText}>DEV</Text></View>
        <Text style={devStyles.toggleLabel}>Developer Tools</Text>
        <Text style={devStyles.chevron}>{open ? '▲' : '▼'}</Text>
      </Pressable>

      {open && (
        <View style={devStyles.panel}>
          <Text style={devStyles.hint}>
            {noHabits
              ? 'Add habits first, then simulate activity to test leveling.'
              : 'Randomly completes ~75% of habits for each simulated day.'}
          </Text>
          <Pressable
            style={[devStyles.btn, noHabits && devStyles.btnDisabled]}
            onPress={() => simulateDays(7)}
            disabled={noHabits}
          >
            <Text style={devStyles.btnText}>⏩  Simulate 7 days</Text>
          </Pressable>
          <Pressable
            style={[devStyles.btn, noHabits && devStyles.btnDisabled]}
            onPress={() => simulateDays(30)}
            disabled={noHabits}
          >
            <Text style={devStyles.btnText}>⏩  Simulate 30 days</Text>
          </Pressable>
          <Pressable
            style={[devStyles.btn, noHabits && devStyles.btnDisabled]}
            onPress={() => simulateDays(90)}
            disabled={noHabits}
          >
            <Text style={devStyles.btnText}>⏩  Simulate 90 days</Text>
          </Pressable>
          <Pressable
            style={[devStyles.btn, devStyles.dangerBtn]}
            onPress={() =>
              Alert.alert('Clear all completions?', 'This removes all habit history but keeps your habits.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear', style: 'destructive', onPress: clearAllCompletions },
              ])
            }
          >
            <Text style={[devStyles.btnText, devStyles.dangerText]}>🗑  Clear all completions</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const devStyles = StyleSheet.create({
  wrap: { marginTop: 36 },
  toggle: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 10,
  },
  badge: {
    backgroundColor: '#FF9F43', borderRadius: 6,
    paddingHorizontal: 7, paddingVertical: 2,
  },
  badgeText: { fontSize: 10, fontWeight: '800', color: '#fff', letterSpacing: 1 },
  toggleLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: '#666' },
  chevron: { color: '#aaa', fontSize: 12 },
  panel: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16, marginTop: 8,
    borderWidth: 1, borderColor: '#F0F0F5',
  },
  hint: { fontSize: 12, color: '#aaa', marginBottom: 14, lineHeight: 18 },
  btn: {
    backgroundColor: '#F4F4FB', borderRadius: 10,
    paddingVertical: 12, paddingHorizontal: 16, marginBottom: 8,
  },
  btnDisabled: { opacity: 0.4 },
  btnText: { fontSize: 14, fontWeight: '600', color: '#444' },
  dangerBtn: { backgroundColor: '#FFF0F0', marginTop: 4 },
  dangerText: { color: '#FF6B6B' },
});

// ─── Screen ──────────────────────────────────────────────────────────────────

export default function ProgressScreen() {
  const { habits } = useHabits();

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.pageTitle}>Progress</Text>
        {habits.length === 0 ? (
          <Text style={styles.emptyText}>Add habits to see your progress here.</Text>
        ) : (
          <>
            <DayGrid />
            <DomainBars />
            <Streaks />
          </>
        )}
        <DevTools />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F4FB' },
  scroll: { padding: 20, paddingBottom: 40 },
  pageTitle: { fontSize: 28, fontWeight: '700', color: '#1a1a2e', marginBottom: 24 },
  emptyText: { textAlign: 'center', color: '#aaa', marginTop: 60, fontSize: 15 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: '#aaa', letterSpacing: 1.5, marginBottom: 12 },
  dayGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dayCell: { alignItems: 'center', width: 36 },
  dayDot: { width: 30, height: 30, borderRadius: 8, marginBottom: 4 },
  dayNum: { fontSize: 10, color: '#aaa' },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  barIcon: { fontSize: 18, marginRight: 10, width: 28 },
  barTrack: { flex: 1, height: 12, backgroundColor: '#E8E8F0', borderRadius: 6, overflow: 'hidden', marginRight: 10 },
  barFill: { height: '100%', borderRadius: 6 },
  barPct: { fontSize: 13, fontWeight: '700', color: '#555', width: 38, textAlign: 'right' },
  streakRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 8,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  streakIcon: { fontSize: 18, marginRight: 10 },
  streakName: { flex: 1, fontSize: 15, color: '#222', fontWeight: '500' },
  streakDays: { fontSize: 14, fontWeight: '700' },
});
