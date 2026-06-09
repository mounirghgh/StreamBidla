// Powered by OnSpace.AI
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useMatches } from '@/hooks/useMatches';
import { useGreeting } from '@/hooks/useGreeting';
import { AdBanner, FeaturedCarousel, MatchCard, SectionHeader } from '@/components';

const BRAND_LOGO_URI = 'https://f.top4top.io/p_3811j3zne1.png';
const BRAND_LOGO_FALLBACK = require('@/assets/images/logo.png');

function BrandLogo({ style }: { style: any }) {
  const [failed, setFailed] = useState(false);
  return (
    <Image
      source={failed ? BRAND_LOGO_FALLBACK : { uri: BRAND_LOGO_URI }}
      style={style}
      contentFit="contain"
      transition={300}
      onError={() => setFailed(true)}
    />
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const greeting = useGreeting();
  const { loading, refreshing, refresh, featuredMatches, liveMatches, matches, categories } = useMatches();

  const liveCount = liveMatches.length;
  const previewLive = liveMatches.slice(0, 3);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
      >
        {/* Welcome banner */}
        <LinearGradient
          colors={['#0a1a0a', '#111612', colors.background]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.banner}
        >
          {/* Brand logo row */}
          <View style={styles.logoRow}>
            <BrandLogo style={styles.logo} />
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.livePillText}>{liveCount} Live</Text>
            </View>
          </View>

          {/* Greeting */}
          <View style={styles.greetRow}>
            <MaterialCommunityIcons name={greeting.icon as any} size={22} color={colors.primary} />
            <Text style={styles.greeting}>{greeting.text}</Text>
          </View>
          <Text style={styles.subtitle}>Catch every match in HD — football, NBA, tennis, UFC and F1.</Text>
        </LinearGradient>

        {/* Monetag top banner slot */}
        <AdBanner placement="home-top" />

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.loadingText}>Loading today's fixtures…</Text>
          </View>
        ) : (
          <>
            <SectionHeader title="Featured Today" subtitle="The biggest matches of the day" />
            <FeaturedCarousel matches={featuredMatches} />

            <SectionHeader
              title="Live Now"
              subtitle={liveCount ? `${liveCount} matches streaming` : 'No live matches right now'}
              right={
                <Pressable onPress={() => router.push('/streams')} hitSlop={8}>
                  <Text style={styles.seeAll}>See all</Text>
                </Pressable>
              }
            />
            {previewLive.length ? (
              previewLive.map((m) => <MatchCard key={m.id} match={m} />)
            ) : (
              <View style={styles.empty}>
                <MaterialCommunityIcons name="television-off" size={36} color={colors.textMuted} />
                <Text style={styles.emptyText}>No live games. Check the schedule for upcoming fixtures.</Text>
              </View>
            )}

            <SectionHeader
              title="Browse Sports"
              subtitle="Jump straight into your favorite category"
            />
            <View style={styles.sportsGrid}>
              {categories.map((c) => (
                <Pressable
                  key={c.id}
                  onPress={() => router.push('/streams')}
                  style={({ pressed }) => [styles.sportTile, pressed && styles.pressed]}
                >
                  <MaterialCommunityIcons name={c.icon as any} size={24} color={colors.primary} />
                  <Text style={styles.sportLabel} numberOfLines={1}>
                    {c.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { paddingBottom: spacing.xxl },
  banner: {
    margin: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  logo: {
    width: 160,
    height: 52,
  },
  greetRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  greeting: { ...typography.display, color: colors.text },
  subtitle: { ...typography.body, color: colors.textSubtle, marginTop: 6, lineHeight: 22 },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,45,45,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,45,45,0.4)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.live },
  livePillText: { ...typography.caption, color: colors.live, fontWeight: '700' },
  loading: { paddingVertical: spacing.xxl, alignItems: 'center', gap: spacing.md },
  loadingText: { ...typography.caption, color: colors.textMuted },
  seeAll: { ...typography.label, color: colors.primary },
  empty: { alignItems: 'center', paddingVertical: spacing.xl, paddingHorizontal: spacing.lg, gap: spacing.sm },
  emptyText: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
  sportsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  sportTile: {
    width: '31%',
    aspectRatio: 1.1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
  },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  sportLabel: { ...typography.caption, color: colors.textSubtle, textAlign: 'center' },
});
