export type Domain = 'health' | 'strength' | 'intelligence' | 'wisdom' | 'vitality';

export type Habit = {
  id: string;
  name: string;
  domain: Domain;
  completedDates: string[]; // YYYY-MM-DD
  /** 0=Sun,1=Mon,...,6=Sat. undefined or [] means every day. */
  days?: number[];
  reminder?: { hour: number; minute: number };
};

export type StatLevel = {
  level: number;
  currentXp: number;
  xpToNext: number;
  totalXp: number;
};

export const DOMAIN_CONFIG: Record<Domain, { label: string; icon: string; color: string }> = {
  health:       { label: 'Health',       icon: '❤️',  color: '#FF6B6B' },
  strength:     { label: 'Strength',     icon: '💪',  color: '#FF9F43' },
  intelligence: { label: 'Intelligence', icon: '🧠',  color: '#48DBFB' },
  wisdom:       { label: 'Wisdom',       icon: '🔮',  color: '#A29BFE' },
  vitality:     { label: 'Vitality',     icon: '⚡',  color: '#55EFC4' },
};

export const DOMAINS: Domain[] = ['health', 'strength', 'intelligence', 'wisdom', 'vitality'];

// ─── Per-domain evolution tiers ──────────────────────────────────────────────

export type DomainTier = { minLevel: number; title: string; emoji: string };

export const DOMAIN_TIERS: Record<Domain, DomainTier[]> = {
  health: [
    { minLevel: 1,  title: 'Fragile',    emoji: '🤒' },
    { minLevel: 3,  title: 'Stable',     emoji: '🙂' },
    { minLevel: 5,  title: 'Healthy',    emoji: '💚' },
    { minLevel: 8,  title: 'Thriving',   emoji: '🌿' },
    { minLevel: 12, title: 'Radiant',    emoji: '✨' },
  ],
  strength: [
    { minLevel: 1,  title: 'Untrained',  emoji: '🧍' },
    { minLevel: 3,  title: 'Active',     emoji: '🏃' },
    { minLevel: 5,  title: 'Athletic',   emoji: '💪' },
    { minLevel: 8,  title: 'Powerful',   emoji: '🦾' },
    { minLevel: 12, title: 'Titan',      emoji: '🦁' },
  ],
  intelligence: [
    { minLevel: 1,  title: 'Curious',    emoji: '📚' },
    { minLevel: 3,  title: 'Student',    emoji: '🔍' },
    { minLevel: 5,  title: 'Scholar',    emoji: '🎓' },
    { minLevel: 8,  title: 'Sage',       emoji: '🧠' },
    { minLevel: 12, title: 'Oracle',     emoji: '🦉' },
  ],
  wisdom: [
    { minLevel: 1,  title: 'Scattered',   emoji: '🌀' },
    { minLevel: 3,  title: 'Grounded',    emoji: '🌱' },
    { minLevel: 5,  title: 'Centered',    emoji: '🧘' },
    { minLevel: 8,  title: 'Balanced',    emoji: '☯️' },
    { minLevel: 12, title: 'Enlightened', emoji: '🌟' },
  ],
  vitality: [
    { minLevel: 1,  title: 'Drained',       emoji: '😴' },
    { minLevel: 3,  title: 'Awake',         emoji: '⚡' },
    { minLevel: 5,  title: 'Energized',     emoji: '🔥' },
    { minLevel: 8,  title: 'Flowing',       emoji: '🌊' },
    { minLevel: 12, title: 'Transcendent',  emoji: '🌅' },
  ],
};

export function getDomainTier(domain: Domain, level: number): DomainTier {
  const tiers = DOMAIN_TIERS[domain];
  return [...tiers].reverse().find(t => level >= t.minLevel) ?? tiers[0];
}
