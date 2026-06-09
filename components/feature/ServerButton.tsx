// Powered by OnSpace.AI
import { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadow } from '@/constants/theme';
import { StreamServer } from '@/services/types';

interface ServerButtonProps {
  server: StreamServer;
  busy?: boolean;
  onPress: (server: StreamServer) => void;
}

function ServerButtonBase({ server, busy, onPress }: ServerButtonProps) {
  return (
    <Pressable
      disabled={busy}
      onPress={() => onPress(server)}
      style={({ pressed }) => [styles.btn, pressed && styles.pressed, busy && styles.busy]}
    >
      <View style={styles.left}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons name="play" size={18} color={colors.textOnPrimary} />
        </View>
        <View>
          <Text style={styles.label}>{server.label}</Text>
          <Text style={styles.sub}>HD Stream · {server.language}</Text>
        </View>
      </View>
      {busy ? (
        <ActivityIndicator color={colors.primary} size="small" />
      ) : (
        <MaterialCommunityIcons name="open-in-new" size={18} color={colors.primary} />
      )}
    </Pressable>
  );
}

export const ServerButton = memo(ServerButtonBase);

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.sm,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }], borderColor: colors.primary },
  busy: { opacity: 0.6 },
  left: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.glow,
  },
  label: { ...typography.bodyStrong, color: colors.text },
  sub: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
});
