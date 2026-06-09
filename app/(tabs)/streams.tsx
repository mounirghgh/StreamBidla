// Powered by OnSpace.AI
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, typography } from '@/constants/theme';
import { useMatches } from '@/hooks/useMatches';
import { Match } from '@/services/types';
import { timezoneLabel } from '@/utils/datetime';
import { AdBanner, CategoryFilter, MatchCard } from '@/components';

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

export default function StreamsScreen() {
  const { loading, refreshing, refresh, categories, getMatchesByCategory } = useMatches();
  const [selected, setSelected] = useState('all');

  const data = useMemo(() => getMatchesByCategory(selected), [getMatchesByCategory, selected]);
  const liveCount = data.filter((m) => m.status === 'live').length;

  const renderItem = ({ item }: { item: Match }) => <MatchCard match={item} />;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      {/* Header with brand logo */}
      <View style={styles.header}>
        <BrandLogo style={styles.logo} />
        <View style={styles.headerRight}>
          <View style={styles.tzRow}>
            <MaterialCommunityIcons name="map-clock-outline" size={13} color={colors.textMuted} />
            <Text style={styles.tz}>{timezoneLabel()}</Text>
          </View>
          {liveCount > 0 ? (
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveBadgeText}>{liveCount} Live</Text>
            </View>
          ) : null}
        </View>
      </View>

      <CategoryFilter categories={categories} selectedId={selected} onSelect={setSelected} />

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={styles.loadingText}>Fetching the schedule…</Text>
        </View>
      ) : (
        <FlatList
          style={styles.flex}
          data={data}
          keyExtractor={(m) => m.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
          ListHeaderComponent={<AdBanner placement="streams-bottom" />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MaterialCommunityIcons name="calendar-remove" size={40} color={colors.textMuted} />
              <Text style={styles.emptyText}>No matches in this category yet. Pull to refresh.</Text>
            </View>
          }
          ListFooterComponent={data.length ? <AdBanner placement="streams-bottom" /> : null}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  logo: {
    width: 140,
    height: 44,
  },
  headerRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  tzRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  tz: { ...typography.caption, color: colors.textMuted },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,45,45,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,45,45,0.4)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.live },
  liveBadgeText: { ...typography.caption, color: colors.live, fontWeight: '700', fontSize: 11 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  loadingText: { ...typography.caption, color: colors.textMuted },
  listContent: { paddingTop: spacing.sm, paddingBottom: spacing.xxl },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl, paddingHorizontal: spacing.lg, gap: spacing.md },
  emptyText: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
});
