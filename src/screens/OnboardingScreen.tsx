import { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewToken,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    key: '1',
    emoji: '🎮',
    title: 'Your Life,\nRPG Style',
    body: 'Build habits across 5 domains — Health, Strength, Intelligence, Wisdom, and Vitality. Every good habit earns XP.',
    accent: '#6C63FF',
    bg: '#F0EEFF',
  },
  {
    key: '2',
    emoji: '⬆️',
    title: 'Level Up\nfor Real',
    body: 'Complete habits daily to earn XP. Fill your bar, level up your stats, and watch your character evolve through 5 tiers.',
    accent: '#FF9F43',
    bg: '#FFF5E6',
  },
  {
    key: '3',
    emoji: '🔥',
    title: 'Build Lasting\nHabits',
    body: 'Track streaks, visualise your progress over time, and get daily reminders so you never miss a day.',
    accent: '#FF6B6B',
    bg: '#FFE8E8',
  },
];

type Props = { onDone: () => void };

export default function OnboardingScreen({ onDone }: Props) {
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList>(null);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems[0]) setIndex(viewableItems[0].index ?? 0);
  });
  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 });

  function goNext() {
    if (index < SLIDES.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    } else {
      onDone();
    }
  }

  const slide = SLIDES[index];

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={s => s.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged.current}
        viewabilityConfig={viewabilityConfig.current}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={[styles.emojiWrap, { backgroundColor: item.bg }]}>
              <Text style={styles.emoji}>{item.emoji}</Text>
            </View>
            <Text style={[styles.title, { color: item.accent }]}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
          </View>
        )}
      />

      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i === index && [styles.dotActive, { backgroundColor: slide.accent }],
            ]}
          />
        ))}
      </View>

      <View style={styles.btnWrap}>
        <Pressable style={[styles.btn, { backgroundColor: slide.accent }]} onPress={goNext}>
          <Text style={styles.btnText}>
            {index < SLIDES.length - 1 ? 'Next →' : 'Get Started'}
          </Text>
        </Pressable>
        {index < SLIDES.length - 1 && (
          <Pressable onPress={onDone} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingBottom: 20,
  },
  emojiWrap: {
    width: 156, height: 156, borderRadius: 78,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 44,
  },
  emoji: { fontSize: 72 },
  title: {
    fontSize: 32, fontWeight: '800', textAlign: 'center',
    lineHeight: 40, marginBottom: 20,
  },
  body: { fontSize: 16, color: '#666', textAlign: 'center', lineHeight: 26 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingBottom: 20 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E0E0E0' },
  dotActive: { width: 28 },
  btnWrap: { paddingHorizontal: 32, paddingBottom: 28 },
  btn: {
    height: 56, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  skipBtn: { alignItems: 'center', paddingVertical: 8 },
  skipText: { color: '#bbb', fontSize: 15 },
});
