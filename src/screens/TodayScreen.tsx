import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import { Animated, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHabits } from '../HabitContext';
import { Habit, DOMAIN_CONFIG } from '../types';
import { XP_PER_COMPLETION } from '../xp';

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function todayLabel() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

/** Returns true if a habit is scheduled for the given weekday (0=Sun…6=Sat). */
function isScheduledToday(habit: Habit, weekday: number): boolean {
  return !habit.days || habit.days.length === 0 || habit.days.includes(weekday);
}

function HabitItem({ habit, onToggle }: { habit: Habit; onToggle: () => void }) {
  const today = todayStr();
  const done = habit.completedDates.includes(today);
  const scale = useRef(new Animated.Value(1)).current;
  const cfg = DOMAIN_CONFIG[habit.domain];

  function handlePress() {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.93, duration: 80, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    onToggle();
  }

  return (
    <Animated.View style={[styles.habitRow, { transform: [{ scale }] }]}>
      <Pressable style={styles.habitInner} onPress={handlePress}>
        <View style={[styles.domainDot, { backgroundColor: cfg.color + '25' }]}>
          <Text style={styles.domainIcon}>{cfg.icon}</Text>
        </View>
        <View style={styles.habitInfo}>
          <Text style={[styles.habitName, done && styles.habitNameDone]}>{habit.name}</Text>
          <Text style={[styles.habitMeta, { color: cfg.color }]}>{cfg.label} · +{XP_PER_COMPLETION} XP</Text>
        </View>
        <View style={[styles.checkbox, done && { backgroundColor: cfg.color, borderColor: cfg.color }]}>
          {done && <Ionicons name="checkmark" size={16} color="#fff" />}
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function TodayScreen() {
  const { habits, toggleHabit } = useHabits();
  const today = todayStr();
  const weekday = new Date().getDay();

  const todaysHabits = habits.filter(h => isScheduledToday(h, weekday));
  const doneCount = todaysHabits.filter(h => h.completedDates.includes(today)).length;
  const xpEarned = doneCount * XP_PER_COMPLETION;
  const progress = todaysHabits.length > 0 ? doneCount / todaysHabits.length : 0;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Today</Text>
        <Text style={styles.headerDate}>{todayLabel()}</Text>
        <View style={styles.xpRow}>
          <Text style={styles.xpLabel}>⚡ {xpEarned} XP earned</Text>
          <Text style={styles.countLabel}>{doneCount} / {todaysHabits.length}</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` as any }]} />
        </View>
      </View>

      <FlatList
        data={todaysHabits}
        keyExtractor={h => h.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {habits.length === 0
              ? 'No habits yet.\nAdd some in the Habits tab!'
              : 'No habits scheduled for today.'}
          </Text>
        }
        renderItem={({ item }) => (
          <HabitItem habit={item} onToggle={() => toggleHabit(item.id, today)} />
        )}
      />
    </SafeAreaView>
  );
}

const PURPLE = '#6C63FF';

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F4FB' },
  header: {
    backgroundColor: PURPLE,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 20,
  },
  headerTitle: { fontSize: 28, fontWeight: '700', color: '#fff' },
  headerDate: { fontSize: 14, color: 'rgba(255,255,255,0.75)', marginTop: 2, marginBottom: 12 },
  xpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  xpLabel: { fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: '600' },
  countLabel: { fontSize: 13, color: 'rgba(255,255,255,0.75)', fontWeight: '600' },
  progressTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#fff', borderRadius: 3 },
  list: { padding: 16, paddingBottom: 32 },
  emptyText: { textAlign: 'center', color: '#aaa', marginTop: 60, fontSize: 15, lineHeight: 24 },
  habitRow: {
    backgroundColor: '#fff', borderRadius: 14, marginBottom: 10,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  habitInner: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  domainDot: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  domainIcon: { fontSize: 20 },
  habitInfo: { flex: 1 },
  habitName: { fontSize: 16, color: '#222', fontWeight: '500' },
  habitNameDone: { color: '#bbb', textDecorationLine: 'line-through' },
  habitMeta: { fontSize: 12, marginTop: 2, fontWeight: '600' },
  checkbox: {
    width: 28, height: 28, borderRadius: 14,
    borderWidth: 2, borderColor: '#ddd',
    alignItems: 'center', justifyContent: 'center',
  },
});
