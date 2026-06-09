// Powered by OnSpace.AI
// Isolated ad slot wired for a Monetag Banner Smart Tag (mocked placeholder).
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { adService } from '@/services/adService';

interface AdBannerProps {
  placement: 'home-top' | 'streams-bottom' | 'match-detail';
}

function AdBannerBase({ placement }: AdBannerProps) {
  return (
    <View style={styles.wrap} testID={adService.bannerSlotId(placement)}>
      <View style={styles.inner}>
        <MaterialCommunityIcons name="bullhorn-outline" size={18} color={colors.textMuted} />
        <View style={styles.textCol}>
          <Text style={styles.label}>ADVERTISEMENT</Text>
          <Text style={styles.sub}>Monetag banner slot · {placement}</Text>
        </View>
        <View style={styles.tag}>
          <Text style={styles.tagText}>AD</Text>
        </View>
      </View>
    </View>
  );
}

export const AdBanner = memo(AdBannerBase);

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    minHeight: 64,
    justifyContent: 'center',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  textCol: { flex: 1 },
  label: { ...typography.caption, color: colors.textSubtle, letterSpacing: 1 },
  sub: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagText: { ...typography.micro, color: colors.textMuted },
});
