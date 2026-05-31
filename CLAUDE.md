# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> **Important**: Always consult the exact versioned Expo docs at https://docs.expo.dev/versions/v54.0.0/ before writing any Expo-specific code.

## Commands

```bash
npm start          # Start Expo dev server
npm run android    # Run on Android emulator or device
npm run ios        # Run on iOS simulator or device
npm run web        # Run in browser
npx tsc --noEmit   # Type check (no test runner configured)
```

## Architecture

**Habit RPG** — a habit tracker with RPG-style domain leveling.

### App entry flow

`App.tsx` checks AsyncStorage key `onboarded_v1`. On first launch it renders `OnboardingScreen` (3-slide horizontal FlatList); on completion it shows the tab navigator.

### Navigation (5 bottom tabs)

| Tab | Screen | Purpose |
|-----|--------|---------|
| Today | `TodayScreen` | Daily habit checklist + XP earned |
| Character | `CharacterScreen` | RPG stat sheet with XP bars per domain |
| Progress | `ProgressScreen` | 14-day grid + domain completion bars + streaks |
| Habits | `HabitsScreen` | Add/delete habits, assign domain |
| Settings | `SettingsScreen` | Notification toggle + time picker |

### File structure

```
App.tsx                 — Navigation root (SafeAreaProvider + HabitProvider + onboarding gate)
src/
  types.ts             — Habit, Domain, StatLevel, DomainTier types + DOMAIN_CONFIG + DOMAIN_TIERS
  xp.ts                — XP computation: xpRequired(level), xpToStatLevel(xp), computeDomainXP(habits)
  storage.ts           — AsyncStorage helpers: habits (key: habits_v2), notif settings (key: notif_v1)
  HabitContext.tsx     — React context: habits[], loading, addHabit, toggleHabit, deleteHabit, updateHabit, simulateDays, clearAllCompletions
  screens/
    OnboardingScreen.tsx
    TodayScreen.tsx
    CharacterScreen.tsx
    HabitsScreen.tsx
    ProgressScreen.tsx
    SettingsScreen.tsx
```

### Data model

```ts
type Domain = 'health' | 'strength' | 'intelligence' | 'wisdom' | 'vitality';

type Habit = {
  id: string;              // Date.now().toString()
  name: string;
  domain: Domain;
  completedDates: string[]; // YYYY-MM-DD strings
  days?: number[];          // 0=Sun…6=Sat; undefined or [] means every day
  reminder?: { hour: number; minute: number };
};
```

### HabitContext API

| Method | Signature | Notes |
|--------|-----------|-------|
| `addHabit` | `(data: Pick<Habit, 'name' \| 'domain' \| 'days'>) => void` | |
| `toggleHabit` | `(id, date) => void` | Adds/removes a YYYY-MM-DD from `completedDates` |
| `deleteHabit` | `(id) => void` | |
| `updateHabit` | `(id, changes: Partial<Pick<Habit, 'days' \| 'reminder'>>) => void` | Pass `reminder: undefined` to remove it |
| `simulateDays` | `(days: number) => void` | Dev utility — back-fills random completions |
| `clearAllCompletions` | `() => void` | Dev utility — wipes all `completedDates` |

### XP / Leveling

- Each habit completion = **10 XP** to its domain
- XP required to go from level N to N+1: `100 + (N-1) * 50`  
  (L1→L2: 100, L2→L3: 150, L3→L4: 200 …)
- Character stats are **derived** from habit data — not stored separately
- Total character level = sum of all 5 domain levels

### Domain tiers

Each domain has 5 evolution tiers defined in `DOMAIN_TIERS` (minLevel: 1, 3, 5, 8, 12). Use `getDomainTier(domain, level)` to get the current tier title and emoji for a given level.

### Domain → Stat mapping

| Domain | Icon | Color |
|--------|------|-------|
| Health | ❤️ | #FF6B6B |
| Strength | 💪 | #FF9F43 |
| Intelligence | 🧠 | #48DBFB |
| Wisdom | 🔮 | #A29BFE |
| Vitality | ⚡ | #55EFC4 |

### Stack

| Layer | Package |
|-------|---------|
| Framework | Expo ~54.0.0 |
| Runtime | React Native 0.81.5 / React 19.1.0 |
| Language | TypeScript ~5.9 (strict) |
| Navigation | @react-navigation/native + bottom-tabs |
| Storage | @react-native-async-storage/async-storage |
| Notifications | expo-notifications |
| Safe area | react-native-safe-area-context |
