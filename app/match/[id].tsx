// Powered by OnSpace.AI
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAlert } from '@/template';
import { useMatches } from '@/hooks/useMatches';
import { sportsApi } from '@/services/sportsApi';
import { adService } from '@/services/adService';
import { StreamServer } from '@/services/types';
import { formatMatchTime, formatMatchDate, formatCountdown } from '@/utils/datetime';
import { AdBanner, ServerButton, StatusBadge } from '@/components';

// Text-avatar fallback: parses "Team A vs Team B" or uses name directly
function resolveInitial(nameOrTitle?: string, side: 'home' | 'away' = 'home'): string {
  if (!nameOrTitle) return '?';
  if (nameOrTitle.toLowerCase().includes(' vs ')) {
    const parts = nameOrTitle.split(/ vs /i);
    const raw = side === 'home' ? parts[0] : parts[1];
    return (raw ?? nameOrTitle).trim().charAt(0).toUpperCase();
  }
  return nameOrTitle.trim().charAt(0).toUpperCase();
}

function TeamAvatar({ name, size = 56, side = 'home' }: { name?: string; size?: number; side?: 'home' | 'away' }) {
  const initial = resolveInitial(name, side);
  return (
    <View
      style={[
        styles.teamAvatar,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Text style={[styles.teamAvatarText, { fontSize: size * 0.42, lineHeight: size * 0.5 }]}>{initial}</Text>
    </View>
  );
}

export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getMatchById } = useMatches();
  const { showAlert } = useAlert();
  const match = getMatchById(String(id));

  const [servers, setServers] = useState<StreamServer[]>(match?.servers ?? []);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (match) {
      sportsApi.getServers(match.id, match.servers).then((s) => {
        if (active && s.length) setServers(s);
      });
    }
    return () => {
      active = false;
    };
  }, [match]);

  if (!match) {
    return (
      <View style={styles.missing}>
        <MaterialCommunityIcons name="alert-circle-outline" size={40} color={colors.textMuted} />
        <Text style={styles.missingText}>Match not found.</Text>
      </View>
    );
  }

  const isLive = match.status === 'live';
  const showScore = match.scoreHome !== undefined && match.scoreAway !== undefined;

  const openStream = async (server: StreamServer) => {
    setBusyId(server.id);
    try {
      await adService.triggerStreamAd();
      await WebBrowser.openBrowserAsync(server.url, {
        toolbarColor: colors.background,
        controlsColor: colors.primary,
      });
    } catch {
      showAlert('Stream Unavailable', 'This server could not be opened. Please try another server.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          <Image
            source={{ uri: match.image || 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=1000&q=80' }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={250}
          />
          <LinearGradient colors={['rgba(13,14,18,0.2)', colors.background]} style={StyleSheet.absoluteFill} />
          <View style={styles.heroContent}>
            <StatusBadge status={match.status} />
            <Text style={styles.league}>{match.league || 'Featured Event'}</Text>
          </View>
        </View>

        {/* Scoreboard */}
        <View style={styles.scoreboard}>
          {/* Home team */}
          <View style={styles.teamBox}>
            {match.homeTeamLogo ? (
              <Image
                source={{ uri: match.homeTeamLogo }}
                style={styles.teamLogo}
                contentFit="contain"
                transition={200}
              />
            ) : (
              <TeamAvatar name={match.homeTeam || match.title} size={56} side="home" />
            )}
            <Text style={styles.teamName} numberOfLines={2}>
              {match.homeTeam}
            </Text>
          </View>

          <View style={styles.center}>
            {showScore ? (
              <Text style={styles.score}>
                {match.scoreHome} - {match.scoreAway}
              </Text>
            ) : (
              <Text style={styles.vs}>VS</Text>
            )}
            <Text style={[styles.kickoff, isLive && styles.kickoffLive]}>
              {isLive
                ? 'Live Now'
                : match.status === 'finished'
                ? 'Full Time'
                : `${formatMatchDate(match.startTime)} · ${formatMatchTime(match.startTime)}`}
            </Text>
            {match.status === 'upcoming' ? (
              <View style={styles.countdownPill}>
                <MaterialCommunityIcons name="timer-sand" size={12} color={colors.primary} />
                <Text style={styles.countdown}>{formatCountdown(match.startTime)}</Text>
              </View>
            ) : null}
          </View>

          {/* Away team */}
          <View style={styles.teamBox}>
            {match.awayTeamLogo ? (
              <Image
                source={{ uri: match.awayTeamLogo }}
                style={styles.teamLogo}
                contentFit="contain"
                transition={200}
              />
            ) : (
              <TeamAvatar name={match.awayTeam || match.title} size={56} side="away" />
            )}
            <Text style={styles.teamName} numberOfLines={2}>
              {match.awayTeam || 'TBD'}
            </Text>
          </View>
        </View>

        {match.description ? (
          <View style={styles.metaCard}>
            <Text style={styles.metaTitle}>Match Info</Text>
            <Text style={styles.metaText}>{match.description}</Text>
          </View>
        ) : null}

        {/* Servers */}
        <View style={styles.serversHeader}>
          <View style={styles.accent} />
          <Text style={styles.serversTitle}>Available Servers</Text>
          <Text style={styles.serversCount}>{servers.length}</Text>
        </View>

        <View style={styles.serversWrap}>
          {servers.length ? (
            servers.map((s) => <ServerButton key={s.id} server={s} busy={busyId === s.id} onPress={openStream} />)
          ) : (
            <View style={styles.noServers}>
              <MaterialCommunityIcons name="server-off" size={28} color={colors.textMuted} />
              <Text style={styles.noServersText}>
                {match.status === 'upcoming'
                  ? 'Streams go live shortly before kickoff. Check back soon.'
                  : 'No servers available for this match.'}
              </Text>
            </View>
          )}
        </View>

        <AdBanner placement="match-detail" />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xxl },
  missing: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  missingText: { ...typography.body, color: colors.textMuted },
  hero: { height: 180, justifyContent: 'flex-end' },
  heroContent: { padding: spacing.md, gap: spacing.sm },
  league: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  scoreboard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.md,
    marginTop: -spacing.sm,
  },
  teamBox: { flex: 1, alignItems: 'center', gap: spacing.sm },
  // Text-avatar fallback
  teamAvatar: {
    backgroundColor: '#1f2937',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.13)',
  },
  teamAvatarText: {
    color: '#ffffff',
    fontWeight: '800',
    letterSpacing: 1,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  teamLogo: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  teamName: { ...typography.bodyStrong, color: colors.text, textAlign: 'center' },
  center: { alignItems: 'center', paddingHorizontal: spacing.sm, gap: 6, minWidth: 96 },
  score: { ...typography.display, color: colors.primary, fontSize: 32 },
  vs: { ...typography.title, color: colors.textMuted },
  kickoff: { ...typography.caption, color: colors.textSubtle, textAlign: 'center' },
  kickoffLive: { color: colors.live, fontWeight: '700' },
  countdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primaryDim,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  countdown: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  metaCard: {
    margin: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metaTitle: { ...typography.label, color: colors.text, marginBottom: 6 },
  metaText: { ...typography.body, color: colors.textSubtle, lineHeight: 22 },
  serversHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  accent: { width: 4, height: 22, borderRadius: 2, backgroundColor: colors.primary },
  serversTitle: { ...typography.section, color: colors.text, flex: 1 },
  serversCount: {
    ...typography.caption,
    color: colors.primary,
    backgroundColor: colors.primaryDim,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  serversWrap: { paddingHorizontal: spacing.md },
  noServers: { alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.sm },
  noServersText: { ...typography.body, color: colors.textMuted, textAlign: 'center', paddingHorizontal: spacing.lg },
});
