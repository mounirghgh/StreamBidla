// Powered by OnSpace.AI
import { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { MatchStatus } from '@/services/types';

function LiveDot() {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.8);

  useEffect(() => {
    scale.value = withRepeat(withTiming(1.9, { duration: 1100, easing: Easing.out(Easing.ease) }), -1, false);
    opacity.value = withRepeat(withTiming(0, { duration: 1100, easing: Easing.out(Easing.ease) }), -1, false);
  }, [scale, opacity]);

  const ring = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <View style={dotStyles.wrap}>
      <Animated.View style={[dotStyles.ring, ring]} />
      <View style={dotStyles.core} />
    </View>
  );
}

interface StatusBadgeProps {
  status: MatchStatus;
}

function StatusBadgeBase({ status }: StatusBadgeProps) {
  if (status === 'live') {
    return (
      <View style={[styles.badge, styles.liveBadge]}>
        <LiveDot />
        <Text style={[styles.text, styles.liveText]}>LIVE</Text>
      </View>
    );
  }
  if (status === 'upcoming') {
    return (
      <View style={[styles.badge, styles.upcomingBadge]}>
        <MaterialCommunityIcons name="timer-sand" size={9} color={colors.upcoming} />
        <Text style={[styles.text, styles.upcomingText]}>UPCOMING</Text>
      </View>
    );
  }
  return (
    <View style={[styles.badge, styles.finishedBadge]}>
      <Text style={[styles.text, styles.finishedText]}>FINISHED</Text>
    </View>
  );
}

export const StatusBadge = memo(StatusBadgeBase);

const dotStyles = StyleSheet.create({
  wrap: { width: 10, height: 10, alignItems: 'center', justifyContent: 'center' },
  ring: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.live,
  },
  core: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.live },
});

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  text: { ...typography.micro },
  liveBadge: {
    backgroundColor: 'rgba(255, 45, 45, 0.14)',
    borderColor: 'rgba(255, 45, 45, 0.5)',
  },
  liveText: { color: colors.live },
  upcomingBadge: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
  },
  upcomingText: { color: colors.upcoming },
  finishedBadge: {
    backgroundColor: 'transparent',
    borderColor: colors.border,
  },
  finishedText: { color: colors.finished },
});
