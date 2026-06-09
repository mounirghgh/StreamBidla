// Powered by OnSpace.AI
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, radius, spacing, typography, shadow } from '@/constants/theme';
import { Match } from '@/services/types';
import { formatMatchTime, formatMatchDate, formatCountdown } from '@/utils/datetime';
import { StatusBadge } from '@/components/ui/StatusBadge';

interface MatchCardProps {
  match: Match;
}

interface TeamCrestProps {
  logoUrl?: string;
  teamName?: string;
}

function TeamCrest({ logoUrl, teamName }: TeamCrestProps) {
  if (logoUrl) {
    return (
      <View style={crestStyles.wrap}>
        <Image
          source={{ uri: logoUrl }}
          style={crestStyles.logo}
          contentFit="contain"
          transition={200}
        />
      </View>
    );
  }
  const initial = (teamName ?? '?').trim().charAt(0).toUpperCase();
  return (
    <View style={[crestStyles.wrap, crestStyles.avatar]}>
      <Text style={crestStyles.initial}>{initial}</Text>
    </View>
  );
}

const crestStyles = StyleSheet.create({
  wrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logo: {
    width: 40,
    height: 40,
  },
  avatar: {
    backgroundColor: '#1f2937',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  initial: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.5,
    lineHeight: 22,
  },
});

function MatchCardBase({ match }: MatchCardProps) {
  const router = useRouter();
  const isLive = match.status === 'live';
  const showScore = match.scoreHome !== undefined && match.scoreAway !== undefined;

  return (
    <Pressable
      onPress={() => router.push(`/match/${match.id}`)}
      style={({ pressed }) => [styles.card, isLive && styles.cardLive, pressed && styles.pressed]}
    >
      <View style={styles.topRow}>
        <View style={styles.leagueRow}>
          <MaterialCommunityIcons name="trophy-variant-outline" size={14} color={colors.primary} />
          <Text style={styles.league} numberOfLines={1}>
            {match.league || 'Featured Event'}
          </Text>
        </View>
        <StatusBadge status={match.status} />
      </View>

      {/* Teams + Score */}
      <View style={styles.teamsRow}>
        {/* Home */}
        <View style={styles.teamCol}>
          <TeamCrest logoUrl={match.homeTeamLogo} teamName={match.homeTeam} />
          <Text style={styles.team} numberOfLines={2}>
            {match.homeTeam}
          </Text>
        </View>

        {/* Score / VS */}
        {showScore ? (
          <View style={styles.scoreBox}>
            <Text style={styles.score}>
              {match.scoreHome} - {match.scoreAway}
            </Text>
          </View>
        ) : (
          <View style={styles.vsBox}>
            <Text style={styles.vs}>VS</Text>
          </View>
        )}

        {/* Away */}
        <View style={[styles.teamCol, styles.teamColRight]}>
          <TeamCrest logoUrl={match.awayTeamLogo} teamName={match.awayTeam || match.title} />
          <Text style={[styles.team, styles.teamRight]} numberOfLines={2}>
            {match.awayTeam || match.title}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.bottomRow}>
        <View style={styles.timeRow}>
          <MaterialCommunityIcons
            name={isLive ? 'access-point' : 'clock-outline'}
            size={14}
            color={isLive ? colors.live : colors.textMuted}
          />
          <Text style={[styles.time, isLive && styles.timeLive]}>
            {isLive
              ? 'Live Now'
              : match.status === 'finished'
              ? `${formatMatchDate(match.startTime)} · Full Time`
              : `${formatMatchDate(match.startTime)} · ${formatMatchTime(match.startTime)}`}
          </Text>
        </View>

        <View style={styles.watchRow}>
          <Text style={styles.watch}>
            {match.status === 'upcoming' ? formatCountdown(match.startTime) : 'Watch'}
          </Text>
          <MaterialCommunityIcons name="chevron-right" size={18} color={colors.primary} />
        </View>
      </View>
    </Pressable>
  );
}

export const MatchCard = memo(MatchCardBase);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  cardLive: {
    borderColor: 'rgba(255, 45, 45, 0.35)',
    ...shadow.liveGlow,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  leagueRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, marginRight: spacing.sm },
  league: { ...typography.caption, color: colors.textSubtle, flex: 1 },
  teamsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  teamCol: { flex: 1, alignItems: 'center', gap: spacing.xs },
  teamColRight: { alignItems: 'center' },
  team: { ...typography.bodyStrong, color: colors.text, textAlign: 'center', fontSize: 13 },
  teamRight: { textAlign: 'center' },
  vsBox: { paddingHorizontal: spacing.md },
  vs: { ...typography.caption, color: colors.textMuted, fontWeight: '700' },
  scoreBox: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    marginHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
  },
  score: { ...typography.title, color: colors.primary },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  bottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  time: { ...typography.caption, color: colors.textMuted },
  timeLive: { color: colors.live, fontWeight: '700' },
  watchRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  watch: { ...typography.label, color: colors.primary },
});
