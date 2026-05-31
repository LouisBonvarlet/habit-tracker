import { Domain, Habit, StatLevel } from './types';

export const XP_PER_COMPLETION = 10;

/** XP required to go from level N to N+1. Scales: 100, 150, 200, 250, ... */
export function xpRequired(level: number): number {
  return 100 + (level - 1) * 50;
}

export function xpToStatLevel(totalXp: number): StatLevel {
  let level = 1;
  let remaining = totalXp;
  while (remaining >= xpRequired(level)) {
    remaining -= xpRequired(level);
    level++;
  }
  return { level, currentXp: remaining, xpToNext: xpRequired(level), totalXp };
}

export function computeDomainXP(habits: Habit[]): Record<Domain, number> {
  const xp: Record<Domain, number> = {
    health: 0, strength: 0, intelligence: 0, wisdom: 0, vitality: 0,
  };
  for (const h of habits) {
    xp[h.domain] += h.completedDates.length * XP_PER_COMPLETION;
  }
  return xp;
}
