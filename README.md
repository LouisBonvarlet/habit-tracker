# Habit Tracker

A mobile habit tracker with RPG-style domain leveling, built with Expo and React Native.

## Features

- **Daily habit checklist** — check off habits each day and earn XP
- **5 RPG domains** — Health, Strength, Intelligence, Wisdom, Vitality
- **Character progression** — each domain levels up independently based on completions
- **Domain evolution tiers** — titles and emojis unlock at levels 1, 3, 5, 8, 12
- **Progress view** — 14-day grid, domain completion bars, and streaks
- **Notifications** — per-habit reminders via expo-notifications
- **Onboarding** — 3-slide intro shown on first launch

## Stack

| Layer | Package |
|-------|---------|
| Framework | Expo ~54.0.0 |
| Runtime | React Native 0.81.5 / React 19.1.0 |
| Language | TypeScript ~5.9 (strict) |
| Navigation | @react-navigation/native + bottom-tabs |
| Storage | @react-native-async-storage/async-storage |
| Notifications | expo-notifications |
| Safe area | react-native-safe-area-context |

## Getting started

```bash
npm install
npm start          # Start Expo dev server
npm run android    # Run on Android emulator or device
npm run ios        # Run on iOS simulator or device
npm run web        # Run in browser
```

## Project structure

```
App.tsx                 — Navigation root (SafeAreaProvider + HabitProvider + onboarding gate)
src/
  types.ts             — Habit, Domain, StatLevel, DomainTier types + DOMAIN_CONFIG + DOMAIN_TIERS
  xp.ts                — XP computation helpers
  storage.ts           — AsyncStorage helpers
  HabitContext.tsx     — React context (habits, add, toggle, delete, update)
  screens/
    OnboardingScreen.tsx
    TodayScreen.tsx
    CharacterScreen.tsx
    HabitsScreen.tsx
    ProgressScreen.tsx
    SettingsScreen.tsx
```

## XP & leveling

- Each habit completion = **10 XP** to its domain
- XP to reach level N+1: `100 + (N−1) × 50` (L1→L2: 100 XP, L2→L3: 150 XP, …)
- Total character level = sum of all 5 domain levels
