import AsyncStorage from '@react-native-async-storage/async-storage';
import { Habit } from './types';

const HABITS_KEY = 'habits_v2';
const NOTIF_KEY = 'notif_v1';

export async function loadHabits(): Promise<Habit[]> {
  const raw = await AsyncStorage.getItem(HABITS_KEY);
  return raw ? (JSON.parse(raw) as Habit[]) : [];
}

export async function saveHabits(habits: Habit[]): Promise<void> {
  await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(habits));
}

export type NotifSettings = { enabled: boolean; hour: number; minute: number };

export async function loadNotifSettings(): Promise<NotifSettings> {
  const raw = await AsyncStorage.getItem(NOTIF_KEY);
  return raw ? JSON.parse(raw) : { enabled: false, hour: 20, minute: 0 };
}

export async function saveNotifSettings(s: NotifSettings): Promise<void> {
  await AsyncStorage.setItem(NOTIF_KEY, JSON.stringify(s));
}
