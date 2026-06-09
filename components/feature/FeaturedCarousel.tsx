// Powered by OnSpace.AI
import { memo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, radius, spacing, typography, shadow } from '@/constants/theme';
import { Match } from '@/services/types';
import { formatMatchTime, formatCountdown } from '@/utils/datetime';
import { StatusBadge } from '@/components/ui/StatusBadge';

interface FeaturedCarouselProps {
  matches: Match[];
}

const CARD_W = 290;

function FeaturedCarouselBase({ matches }: FeaturedCarouselProps) {
  const router = useRouter();
  if (!matches.length) return null;

  return (
    <View style={styles.outer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.content}
        decelerationRate="fast"
        snapToInterval={CARD_W + spacing.md}
      >
        {matches.map((m) => (
          <Pressable
            key={m.id}
            onPress={() => router.push(`/match/${m.id}`)}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <Image
              source={{ uri: m.image || 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=900&q=80' }}
              style={styles.image}
              contentFit="cover"
              transition={250}
            />
            <LinearGradient
              colors={['transparent', 'rgba(13,14,18,0.55)', 'rgba(13,14,18,0.97)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.badgeRow}>
              <StatusBadge status={m.status} />
            </View>
            <View style={styles.info}>
              <Text style={styles.league} numberOfLines={1}>
                {m.league || 'Featured'}
              </Text>
              <Text style={styles.title} numberOfLines={2}>
                {m.title}
              </Text>
              <View style={styles.metaRow}>
                <MaterialCommunityIcons
                  name={m.status === 'live' ? 'access-point' : 'clock-outline'}
                  size={14}
                  color={m.status === 'live' ? colors.live : colors.primary}
                />
                <Text style={styles.meta}>
                  {m.status === 'live'
                    ? 'Live Now'
                    : m.status === 'upcoming'
                    ? `${formatMatchTime(m.startTime)} · ${formatCountdown(m.startTime)}`
                    : 'Full Time'}
                </Text>
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

export const FeaturedCarousel = memo(FeaturedCarouselBase);

const styles = StyleSheet.create({
  outer: { minHeight: 196 },
  content: { paddingHorizontal: spacing.md, gap: spacing.md, paddingVertical: spacing.xs },
  card: {
    width: CARD_W,
    height: 184,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    ...shadow.card,
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  image: { width: '100%', height: '100%' },
  badgeRow: { position: 'absolute', top: spacing.md, left: spacing.md },
  info: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md },
  league: { ...typography.caption, color: colors.primary, marginBottom: 4 },
  title: { ...typography.bodyStrong, color: colors.text, fontSize: 18 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  meta: { ...typography.caption, color: colors.textSubtle },
});
