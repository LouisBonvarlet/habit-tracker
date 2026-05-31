import { useEffect, useRef } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHabits } from '../HabitContext';
import { DOMAIN_CONFIG, DOMAIN_TIERS, DOMAINS, Domain, StatLevel, getDomainTier } from '../types';
import { computeDomainXP, xpToStatLevel } from '../xp';

// ─── Global character tier (based on total level) ────────────────────────────

type GlobalTier = { min: number; name: string; emoji: string; flavor: string; accent: string; bg: string };

const GLOBAL_TIERS: GlobalTier[] = [
  { min: 5,  name: 'Initiate',   emoji: '🌱', flavor: 'The journey begins…',         accent: '#9E9E9E', bg: '#F5F5F5' },
  { min: 8,  name: 'Apprentice', emoji: '🧙', flavor: 'The path reveals itself',      accent: '#6C63FF', bg: '#F0EEFF' },
  { min: 14, name: 'Adventurer', emoji: '🧝', flavor: 'Growing stronger each day',    accent: '#FF9F43', bg: '#FFF5E6' },
  { min: 22, name: 'Warrior',    emoji: '🦸', flavor: 'A force to be reckoned with',  accent: '#FF6B6B', bg: '#FFE8E8' },
  { min: 32, name: 'Legend',     emoji: '👑', flavor: 'Few achieve what you have',    accent: '#FFD700', bg: '#FFFBE6' },
];

function getGlobalTier(totalLevel: number): GlobalTier {
  return [...GLOBAL_TIERS].reverse().find(t => totalLevel >= t.min) ?? GLOBAL_TIERS[0];
}

function getGlobalTierIndex(totalLevel: number): number {
  let idx = 0;
  for (let i = 0; i < GLOBAL_TIERS.length; i++) {
    if (totalLevel >= GLOBAL_TIERS[i].min) idx = i;
  }
  return idx;
}

// ─── Global avatar ───────────────────────────────────────────────────────────

function CharacterAvatar({ totalLevel }: { totalLevel: number }) {
  const tier = getGlobalTier(totalLevel);
  const tierIdx = getGlobalTierIndex(totalLevel);
  const nextTier = GLOBAL_TIERS[tierIdx + 1];
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const prevIdxRef = useRef(tierIdx);

  useEffect(() => {
    if (tierIdx !== prevIdxRef.current) {
      prevIdxRef.current = tierIdx;
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.18, duration: 200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.9,  duration: 140, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1.06, duration: 130, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,    duration: 100, useNativeDriver: true }),
      ]).start();
    }
  }, [tierIdx]);

  return (
    <View style={[avatarStyles.card, { backgroundColor: tier.bg }]}>
      <Animated.View
        style={[avatarStyles.circle, { borderColor: tier.accent + '55', shadowColor: tier.accent, transform: [{ scale: pulseAnim }] }]}
      >
        <Text style={avatarStyles.charEmoji}>{tier.emoji}</Text>
      </Animated.View>
      <Text style={[avatarStyles.tierName, { color: tier.accent }]}>{tier.name}</Text>
      <Text style={avatarStyles.flavor}>{tier.flavor}</Text>
      <Text style={avatarStyles.totalLevel}>Total Level {totalLevel}</Text>
      <View style={[avatarStyles.nextWrap, { backgroundColor: tier.accent + '18' }]}>
        {nextTier ? (
          <Text style={[avatarStyles.nextText, { color: tier.accent }]}>
            Next: {nextTier.emoji} {nextTier.name} at level {nextTier.min}
          </Text>
        ) : (
          <Text style={[avatarStyles.nextText, { color: tier.accent }]}>✨ Maximum evolution reached</Text>
        )}
      </View>
    </View>
  );
}

const avatarStyles = StyleSheet.create({
  card: {
    borderRadius: 24, padding: 24, alignItems: 'center', marginBottom: 28,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  circle: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.7)', borderWidth: 3,
    alignItems: 'center', justifyContent: 'center', marginBottom: 18,
    shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  charEmoji: { fontSize: 60 },
  tierName: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  flavor: { fontSize: 13, color: '#999', marginBottom: 8, fontStyle: 'italic' },
  totalLevel: { fontSize: 15, fontWeight: '700', color: '#444', marginBottom: 14 },
  nextWrap: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6 },
  nextText: { fontSize: 13, fontWeight: '600' },
});

// ─── Per-domain card with evolution tier ─────────────────────────────────────

function XPBar({ current, total, color }: { current: number; total: number; color: string }) {
  const pct = total > 0 ? current / total : 0;
  return (
    <View style={styles.xpTrack}>
      <View style={[styles.xpFill, { width: `${Math.min(pct, 1) * 100}%` as any, backgroundColor: color }]} />
    </View>
  );
}

function DomainCard({ domain, stat }: { domain: Domain; stat: StatLevel }) {
  const cfg = DOMAIN_CONFIG[domain];
  const domainTier = getDomainTier(domain, stat.level);
  const nextDomainTier = DOMAIN_TIERS[domain].find(t => t.minLevel > stat.level);

  const prevLevelRef = useRef(stat.level);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (stat.level !== prevLevelRef.current) {
      prevLevelRef.current = stat.level;
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.08, duration: 160, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1,    duration: 120, useNativeDriver: true }),
      ]).start();
    }
  }, [stat.level]);

  return (
    <Animated.View style={[styles.card, { borderLeftColor: cfg.color, borderLeftWidth: 4, transform: [{ scale: scaleAnim }] }]}>
      <View style={styles.cardHeader}>
        <View style={[styles.iconBadge, { backgroundColor: cfg.color + '22' }]}>
          <Text style={styles.tierEmoji}>{domainTier.emoji}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.domainName}>{cfg.label}</Text>
          <Text style={[styles.tierTitle, { color: cfg.color }]}>{domainTier.title}</Text>
        </View>
        <View style={[styles.levelChip, { backgroundColor: cfg.color + '22' }]}>
          <Text style={[styles.levelNum, { color: cfg.color }]}>{stat.level}</Text>
        </View>
      </View>
      <XPBar current={stat.currentXp} total={stat.xpToNext} color={cfg.color} />
      <View style={styles.xpRow}>
        <Text style={styles.xpText}>{stat.currentXp} / {stat.xpToNext} XP</Text>
        {nextDomainTier && (
          <Text style={[styles.nextTierHint, { color: cfg.color }]}>
            {nextDomainTier.emoji} {nextDomainTier.title} at Lv.{nextDomainTier.minLevel}
          </Text>
        )}
      </View>
    </Animated.View>
  );
}

// ─── Screen ──────────────────────────────────────────────────────────────────

export default function CharacterScreen() {
  const { habits } = useHabits();
  const xpMap = computeDomainXP(habits);
  const stats = Object.fromEntries(DOMAINS.map(d => [d, xpToStatLevel(xpMap[d])])) as Record<Domain, StatLevel>;
  const totalLevel = DOMAINS.reduce((sum, d) => sum + stats[d].level, 0);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.pageTitle}>Character</Text>
        <CharacterAvatar totalLevel={totalLevel} />
        <Text style={styles.sectionLabel}>ATTRIBUTES</Text>
        {DOMAINS.map(d => <DomainCard key={d} domain={d} stat={stats[d]} />)}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F4FB' },
  scroll: { padding: 20, paddingBottom: 40 },
  pageTitle: { fontSize: 28, fontWeight: '700', color: '#1a1a2e', marginBottom: 20 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: '#aaa', letterSpacing: 1.5, marginBottom: 12 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconBadge: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  tierEmoji: { fontSize: 24 },
  cardInfo: { flex: 1 },
  domainName: { fontSize: 16, fontWeight: '600', color: '#1a1a2e' },
  tierTitle: { fontSize: 13, fontWeight: '700', marginTop: 2 },
  levelChip: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 4, minWidth: 40, alignItems: 'center' },
  levelNum: { fontSize: 20, fontWeight: '800' },
  xpTrack: { height: 8, backgroundColor: '#F0F0F5', borderRadius: 4, overflow: 'hidden' },
  xpFill: { height: '100%', borderRadius: 4 },
  xpRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  xpText: { fontSize: 11, color: '#bbb' },
  nextTierHint: { fontSize: 11, fontWeight: '600', opacity: 0.7 },
});
