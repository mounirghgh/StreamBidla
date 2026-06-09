// Powered by OnSpace.AI
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { LeagueTable } from '@/services/types';

interface StandingsTableProps {
  table: LeagueTable;
  /** Pass true for NBA tables — replaces D column with Win% column header */
  isBasketball?: boolean;
}

const formColor = (r: string) =>
  r === 'W' ? colors.primary : r === 'L' ? colors.live : colors.textMuted;

function StandingsTableBase({ table, isBasketball = false }: StandingsTableProps) {
  return (
    <View style={styles.card}>
      {/* Column header */}
      <View style={styles.headerRow}>
        <Text style={styles.hRank}>#</Text>
        <Text style={styles.hTeam}>Team</Text>
        <Text style={styles.hStat}>P</Text>
        <Text style={styles.hStat}>W</Text>
        {!isBasketball && <Text style={styles.hStat}>D</Text>}
        <Text style={styles.hStat}>L</Text>
        <Text style={[styles.hStat, styles.hPts]}>{isBasketball ? 'W' : 'Pts'}</Text>
        {table.rows.some((r) => r.form?.length) && (
          <Text style={styles.hForm}>Form</Text>
        )}
      </View>

      {table.rows.map((row, idx) => {
        const isTop = isBasketball ? row.rank <= 8 : row.rank <= 4;
        const isLast = idx === table.rows.length - 1;

        return (
          <View
            key={`${row.team}-${row.rank}`}
            style={[styles.row, isLast && styles.lastRow, isTop && styles.rowTop]}
          >
            {/* Rank */}
            <View style={styles.rankWrap}>
              <View style={[styles.rankPill, isTop && styles.rankPillTop]}>
                <Text style={[styles.rankText, isTop && styles.rankTextTop]}>{row.rank}</Text>
              </View>
            </View>

            {/* Team name */}
            <Text style={styles.team} numberOfLines={1}>
              {row.team}
            </Text>

            {/* Stats */}
            <Text style={styles.stat}>{row.played}</Text>
            <Text style={styles.stat}>{row.won}</Text>
            {!isBasketball && <Text style={styles.stat}>{row.drawn}</Text>}
            <Text style={styles.stat}>{row.lost}</Text>
            <Text style={[styles.stat, styles.pts]}>{row.points}</Text>

            {/* Form pills */}
            {table.rows.some((r) => r.form?.length) && (
              <View style={styles.formRow}>
                {(row.form ?? []).map((f, fi) => (
                  <View
                    key={fi}
                    style={[styles.formPill, { backgroundColor: `${formColor(f)}22`, borderColor: `${formColor(f)}55` }]}
                  >
                    <Text style={[styles.formText, { color: formColor(f) }]}>{f}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

export const StandingsTable = memo(StandingsTableBase);

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  hRank: { width: 34, ...typography.micro, color: colors.textMuted },
  hTeam: { flex: 1, ...typography.micro, color: colors.textMuted },
  hStat: { width: 26, textAlign: 'center', ...typography.micro, color: colors.textMuted },
  hPts: { width: 34, color: colors.primary },
  hForm: { width: 70, textAlign: 'center', ...typography.micro, color: colors.textMuted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  rowTop: { borderLeftWidth: 2, borderLeftColor: colors.primary },
  lastRow: { borderBottomWidth: 0 },
  rankWrap: { width: 34 },
  rankPill: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
  },
  rankPillTop: { backgroundColor: colors.primaryDim },
  rankText: { ...typography.caption, color: colors.textSubtle, fontWeight: '700' },
  rankTextTop: { color: colors.primary },
  team: { flex: 1, ...typography.bodyStrong, color: colors.text, fontSize: 13 },
  stat: { width: 26, textAlign: 'center', ...typography.caption, color: colors.textSubtle },
  pts: { width: 34, color: colors.primary, fontWeight: '800', fontSize: 13 },
  formRow: { width: 70, flexDirection: 'row', justifyContent: 'flex-end', gap: 2 },
  formPill: {
    width: 14,
    height: 14,
    borderRadius: 3,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formText: { fontSize: 8, fontWeight: '800' },
});
