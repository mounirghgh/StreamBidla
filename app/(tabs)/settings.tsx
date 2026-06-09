// Powered by OnSpace.AI
import { useState } from 'react';
import { Linking, Pressable, ScrollView, Share, StyleSheet, Switch, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAlert } from '@/template';
import { useMatches } from '@/hooks/useMatches';
import { notificationService } from '@/services/notificationService';
import { SectionHeader } from '@/components';

export default function SettingsScreen() {
  const { showAlert } = useAlert();
  const { matches } = useMatches();
  const [notifs, setNotifs] = useState(notificationService.isEnabled());
  const [notifLoading, setNotifLoading] = useState(false);

  const toggleNotifs = async (value: boolean) => {
    setNotifLoading(true);
    try {
      await notificationService.setEnabled(value);
      setNotifs(value);

      if (value) {
        // Request permissions first
        const granted = await notificationService.requestPermissions();
        if (!granted) {
          await notificationService.setEnabled(false);
          setNotifs(false);
          showAlert(
            'Permission Required',
            'Please enable notifications in your device settings to receive match reminders.'
          );
          return;
        }
        const scheduled = await notificationService.scheduleReminders(matches);
        showAlert(
          'Reminders Activated',
          scheduled.length > 0
            ? `You will be alerted 15 minutes before ${scheduled.length} upcoming match${scheduled.length !== 1 ? 'es' : ''}.`
            : 'Notifications are on. You will be alerted 15 minutes before upcoming matches.'
        );
      } else {
        showAlert('Reminders Disabled', 'Match kickoff alerts have been turned off.');
      }
    } finally {
      setNotifLoading(false);
    }
  };

  const shareApp = async () => {
    try {
      await Share.share({
        message: 'Watch every live match in HD on Stream Center — football, NBA, tennis, UFC and F1! Watch now!',
      });
    } catch {
      showAlert('Unable to share', 'Please try again later.');
    }
  };

  const contactSupport = () => {
    Linking.openURL('mailto:contact@onspace.ai?subject=Stream%20Center%20Support').catch(() =>
      showAlert('Contact Support', 'Reach us anytime at contact@onspace.ai')
    );
  };

  const showLegal = (title: string) => {
    showAlert(
      title,
      'Stream Center aggregates publicly available match listings and third-party stream links. We do not host any content. By continuing you agree to use the service responsibly and comply with local broadcasting laws.'
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Manage your experience and preferences</Text>
        </View>

        {/* Profile */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <MaterialCommunityIcons name="account" size={30} color={colors.textOnPrimary} />
          </View>
          <View style={styles.profileText}>
            <Text style={styles.profileName}>Sports Fan</Text>
            <Text style={styles.profileMeta}>Free Plan · HD Streaming</Text>
          </View>
          <View style={styles.proBadge}>
            <MaterialCommunityIcons name="crown" size={14} color={colors.textOnPrimary} />
            <Text style={styles.proText}>GO PRO</Text>
          </View>
        </View>

        <SectionHeader title="Notifications" subtitle="Never miss a big kickoff" />
        <View style={styles.group}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrap, notifs && styles.iconWrapActive]}>
                <MaterialCommunityIcons
                  name={notifs ? 'bell-ring' : 'bell-ring-outline'}
                  size={20}
                  color={colors.primary}
                />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={styles.rowLabel}>Match Reminders</Text>
                <Text style={styles.rowSub}>
                  {notifs ? 'Alert 15 min before kickoff — ON' : 'Tap to enable pre-match alerts'}
                </Text>
              </View>
            </View>
            <Switch
              value={notifs}
              onValueChange={notifLoading ? undefined : toggleNotifs}
              disabled={notifLoading}
              trackColor={{ false: colors.surfaceElevated, true: colors.primaryDim }}
              thumbColor={notifs ? colors.primary : colors.textMuted}
            />
          </View>

          {/* Active reminders count */}
          {notifs && (
            <View style={styles.reminderCount}>
              <MaterialCommunityIcons name="calendar-check" size={14} color={colors.primary} />
              <Text style={styles.reminderCountText}>
                {notificationService.getScheduled().length} match reminder{notificationService.getScheduled().length !== 1 ? 's' : ''} scheduled
              </Text>
            </View>
          )}
        </View>

        <SectionHeader title="General" />
        <View style={styles.group}>
          <SettingsRow icon="share-variant" label="Share App" sub="Invite friends to watch" onPress={shareApp} />
          <SettingsRow icon="lifebuoy" label="Contact Support" sub="We reply within 24h" onPress={contactSupport} />
        </View>

        <SectionHeader title="Legal & Compliance" />
        <View style={styles.group}>
          <SettingsRow icon="shield-lock-outline" label="Privacy Policy" onPress={() => showLegal('Privacy Policy')} />
          <SettingsRow icon="file-document-outline" label="Terms of Service" onPress={() => showLegal('Terms of Service')} />
          <SettingsRow icon="information-outline" label="Disclaimer" onPress={() => showLegal('Disclaimer')} />
        </View>

        <Text style={styles.version}>Stream Center · v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingsRow({
  icon,
  label,
  sub,
  onPress,
}: {
  icon: string;
  label: string;
  sub?: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.rowLeft}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons name={icon as any} size={20} color={colors.primary} />
        </View>
        <View style={styles.rowTextCol}>
          <Text style={styles.rowLabel}>{label}</Text>
          {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
        </View>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { paddingBottom: spacing.xxl },
  header: { paddingHorizontal: spacing.md, paddingTop: spacing.sm, marginBottom: spacing.md },
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.caption, color: colors.textMuted, marginTop: 4 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: { flex: 1 },
  profileName: { ...typography.bodyStrong, color: colors.text, fontSize: 17 },
  profileMeta: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  proBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  proText: { ...typography.micro, color: colors.textOnPrimary },
  group: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: { opacity: 0.7, backgroundColor: colors.surfaceAlt },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primaryDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: `${colors.primary}30`,
    borderWidth: 1,
    borderColor: `${colors.primary}50`,
  },
  rowTextCol: { flex: 1 },
  rowLabel: { ...typography.bodyStrong, color: colors.text },
  rowSub: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  reminderCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    backgroundColor: colors.primaryDim,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  reminderCountText: { ...typography.caption, color: colors.primary },
  version: { ...typography.caption, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },
});
