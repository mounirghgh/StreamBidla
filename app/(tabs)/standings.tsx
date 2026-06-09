
// Powered by OnSpace.AI
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { StandingsTable } from '@/components';
import { useStandings } from '@/hooks/useStandings';
import { STANDINGS_LEAGUES, StandingsLeagueKey } from '@/services/standingsApi';

// Map each league to an icon
const LEAGUE_ICONS: Record<StandingsLeagueKey, string> = {
  'epl':      'shield-star',
  'laliga':   'shield-half-full',
  'seriea':   'shield-outline',
  'worldcup': 'earth',
  'nba-east': 'basketball',
  'nba-west': 'basketball',
};

// 365Scores widget config per football league
interface WidgetConfig {
  entityId: number;
  widgetId: string;
}

const WIDGET_CONFIGS: Partial<Record<StandingsLeagueKey, WidgetConfig>> = {
  'epl':      { entityId: 7,    widgetId: '25af02f2-10d7-4ba4-b7a0-0989962a17f7' },
  'laliga':   { entityId: 11,   widgetId: '25af02f2-10d7-4ba4-b7a0-0989962a17f7' },
  'seriea':   { entityId: 17,   widgetId: 'b8253cd5-d67f-4008-91e7-10e921f8f67b' },
  'worldcup': { entityId: 5930, widgetId: '10ccb7cd-cf64-463b-857e-747916e25546' },
};

function build365ScoresHTML(cfg: WidgetConfig): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    /* ── Reset ── */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      min-height: 100vh;
      background: #0d0e12 !important;
      color: #ffffff !important;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      -webkit-text-size-adjust: 100%;
      overflow-x: hidden;
    }
    /* ── Force dark on every element ── */
    div, section, article, aside, main, span, p, li, td, tr, th, table, ul, ol {
      background-color: transparent !important;
      color: #ffffff !important;
      border-color: rgba(255,255,255,0.07) !important;
      box-shadow: none !important;
      outline: none !important;
    }
    /* ── Hide branding / powered-by / external headers ── */
    [class*="powered"], [class*="brand"], [class*="attribution"],
    [class*="widget-title"], [class*="title-bar"], [class*="header-bar"],
    [class*="logo"], footer, [id*="powered"], [id*="branding"],
    [class*="ad"], [class*="banner"], [class*="promo"] {
      display: none !important;
    }
    /* ── Points & rank highlights → Neon Green ── */
    [class*="point"], [class*="pts"], [class*="rank"],
    [class*="position"], [class*="standing"] {
      color: #00ff66 !important;
      font-weight: 700 !important;
    }
    td:last-child, th:last-child { color: #00ff66 !important; font-weight: 800 !important; }
    /* ── Table structure ── */
    table { width: 100% !important; border-collapse: collapse !important; }
    tr { border-bottom: 1px solid rgba(255,255,255,0.06) !important; }
    th {
      color: rgba(255,255,255,0.4) !important;
      font-size: 11px !important;
      text-transform: uppercase !important;
      letter-spacing: 0.8px !important;
      padding: 8px 6px !important;
      background: rgba(255,255,255,0.04) !important;
    }
    td { padding: 8px 6px !important; }
    /* ── Team name ── */
    [class*="team-name"], [class*="teamName"], [class*="club-name"] {
      color: #ffffff !important;
      font-weight: 600 !important;
    }
    /* ── Links ── */
    a { color: #00ff66 !important; text-decoration: none !important; }
    /* ── Images (crests) ── */
    img { border-radius: 50%; }
    /* ── Widget wrapper ── */
    #widget-root { padding: 0 8px 16px; }
  </style>
</head>
<body>
  <div id="widget-root">
    <div
      data-widget-type="entityStandings"
      data-entity-type="league"
      data-entity-id="${cfg.entityId}"
      data-lang="en-us"
      data-widget-id="${cfg.widgetId}"
    ></div>
  </div>
  <script>
    // Ensure the page background stays dark after widget renders
    document.addEventListener('DOMContentLoaded', function() {
      document.body.style.backgroundColor = '#0d0e12';
    });
  </script>
  <script src="https://widgets.365scores.com/main.js" async defer></script>
  <script>
    // Periodic CSS enforcement in case widget rewrites styles
    var _enforceInterval = setInterval(function() {
      var els = document.querySelectorAll('*');
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        var bg = window.getComputedStyle(el).backgroundColor;
        if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
          el.style.setProperty('background-color', 'transparent', 'important');
        }
      }
      document.body.style.setProperty('background-color', '#0d0e12', 'important');
      document.documentElement.style.setProperty('background-color', '#0d0e12', 'important');
    }, 800);
    setTimeout(function() { clearInterval(_enforceInterval); }, 12000);
  </script>
</body>
</html>`;
}

// Qualification zone legend entries per league type
const FOOTBALL_LEGEND = [
  { color: colors.primary,   label: 'Top 4 / Champions League' },
  { color: colors.warning,   label: 'Europa League' },
  { color: colors.live,      label: 'Relegation zone' },
];
const NBA_LEGEND = [
  { color: colors.primary,   label: 'Play-In / Playoffs (Top 8)' },
];
const WORLDCUP_LEGEND = [
  { color: colors.primary,   label: 'Advance from group' },
];

function getLegend(key: StandingsLeagueKey) {
  if (key.startsWith('nba')) return NBA_LEGEND;
  if (key === 'worldcup') return WORLDCUP_LEGEND;
  return FOOTBALL_LEGEND;
}

function isBasketball(key: StandingsLeagueKey) {
  return key.startsWith('nba');
}

function isWidget(key: StandingsLeagueKey) {
  return key in WIDGET_CONFIGS;
}

export default function StandingsScreen() {
  const [selectedKey, setSelectedKey] = useState<StandingsLeagueKey>('epl');
  const { tabs, loadTab, refreshTab } = useStandings();
  const [webviewLoading, setWebviewLoading] = useState(true);
  const [webviewKey, setWebviewKey] = useState(0);

  // Fade animation on tab switch
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Load the initial tab on mount (for NBA tabs which use native table)
  useEffect(() => {
    if (!isWidget('epl')) loadTab('epl');
  }, [loadTab]); // Fixed: Added loadTab to dependency array

  const switchTab = useCallback(
    (key: StandingsLeagueKey) => {
      if (key === selectedKey) return;
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0, duration: 110, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
      ]).start();
      setSelectedKey(key);
      setWebviewLoading(true);
      setWebviewKey((k) => k + 1);
      // Only fetch native data for NBA tabs
      if (!isWidget(key)) {
        loadTab(key);
      }
    },
    [selectedKey, fadeAnim, loadTab],
  );

  const currentTab = tabs[selectedKey];
  const isNBA = isBasketball(selectedKey);
  const showWidget = isWidget(selectedKey);
  const legend = getLegend(selectedKey);
  const widgetCfg = WIDGET_CONFIGS[selectedKey];

  const handleRefresh = useCallback(() => {
    if (showWidget) {
      setWebviewLoading(true);
      setWebviewKey((k) => k + 1);
    } else {
      refreshTab(selectedKey);
    }
  }, [refreshTab, selectedKey, showWidget]);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      {/* Page header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Standings</Text>
          <Text style={styles.subtitle}>Real-time league tables</Text>
        </View>
        <View style={styles.liveChip}>
          <View style={styles.liveDot} />
          <Text style={styles.liveChipText}>Live</Text>
        </View>
      </View>

      {/* League tab strip */}
      <View style={styles.tabOuter}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabContent}
        >
          {STANDINGS_LEAGUES.map((league) => {
            const isSel = league.key === selectedKey;
            const tabState = tabs[league.key];
            return (
              <Pressable
                key={league.key}
                onPress={() => switchTab(league.key)}
                style={({ pressed }) => [
                  styles.tab,
                  isSel && styles.tabSel,
                  pressed && styles.tabPressed,
                ]}
              >
                <MaterialCommunityIcons
                  name={LEAGUE_ICONS[league.key] as any}
                  size={14}
                  color={isSel ? colors.textOnPrimary : colors.textMuted}
                />
                <Text style={[styles.tabText, isSel && styles.tabTextSel]} numberOfLines={1}>
                  {league.shortLabel}
                </Text>
                {!isWidget(league.key) && tabState.loading && (
                  <View style={styles.tabLoadingDot} />
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* League title strip */}
      <View style={styles.leagueTitle}>
        <View style={styles.accent} />
        <Text style={styles.leagueName}>
          {STANDINGS_LEAGUES.find((l) => l.key === selectedKey)?.label}
        </Text>
        {showWidget ? (
          <View style={styles.widgetBadge}>
            <MaterialCommunityIcons name="web" size={12} color={colors.primary} />
            <Text style={styles.widgetBadgeText}>365Scores</Text>
          </View>
        ) : currentTab.table ? (
          <Text style={styles.teamCount}>{currentTab.table.rows.length} teams</Text>
        ) : null}
      </View>

      {/* Main content */}
      <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>
        {/* ── 365Scores WebView for football leagues ── */}
        {showWidget && widgetCfg ? (
          <View style={styles.flex}>
            {webviewLoading ? (
              <View style={styles.webviewLoadingOverlay}>
                <ActivityIndicator color={colors.primary} size="large" />
                <Text style={styles.loadingText}>Loading standings…</Text>
              </View>
            ) : null}
            <WebView
              key={webviewKey}
              source={{
                html: build365ScoresHTML(widgetCfg),
                baseUrl: 'https://widgets.365scores.com',
              }}
              style={styles.webview}
              originWhitelist={['*', 'https://*', 'http://*']}
              javaScriptEnabled
              domStorageEnabled
              allowsInlineMediaPlayback
              mediaPlaybackRequiresUserAction={false}
              mixedContentMode="always"
              allowsFullscreenVideo={false}
              allowFileAccess
              allowUniversalAccessFromFileURLs
              onLoadStart={() => setWebviewLoading(true)}
              onLoadEnd={() => setWebviewLoading(false)}
              onError={() => setWebviewLoading(false)}
              scrollEnabled
              showsVerticalScrollIndicator={false}
              backgroundColor="#0d0e12"
              onHttpError={() => setWebviewLoading(false)}
            />
          </View>
        ) : (
          /* ── Native table for NBA ── */
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={currentTab.loading && !!currentTab.table}
                onRefresh={handleRefresh}
                tintColor={colors.primary}
              />
            }
          >
            {/* Loading skeleton */}
            {currentTab.loading && !currentTab.table && (
              <View style={styles.loading}>
                <ActivityIndicator color={colors.primary} size="large" />
                <Text style={styles.loadingText}>Fetching live data…</Text>
              </View>
            )}

            {/* Error state */}
            {currentTab.error && !currentTab.table && (
              <View style={styles.errorBox}>
                <MaterialCommunityIcons name="wifi-off" size={32} color={colors.textMuted} />
                <Text style={styles.errorTitle}>Could not load standings</Text>
                <Text style={styles.errorSub}>Check your connection and pull down to retry.</Text>
                <Pressable
                  onPress={handleRefresh}
                  style={({ pressed }) => [styles.retryBtn, pressed && styles.pressed]}
                >
                  <MaterialCommunityIcons name="refresh" size={16} color={colors.textOnPrimary} />
                  <Text style={styles.retryText}>Retry</Text>
                </Pressable>
              </View>
            )}

            {/* Native standings table */}
            {currentTab.table && (
              <StandingsTable table={currentTab.table} isBasketball={isNBA} />
            )}

            {/* Legend */}
            {currentTab.table && (
              <View style={styles.legend}>
                {legend.map((l) => (
                  <View key={l.label} style={styles.legendItem}>
                    <View style={[styles.legendBar, { backgroundColor: l.color }]} />
                    <Text style={styles.legendText}>{l.label}</Text>
                  </View>
                ))}
                {!isNBA && (
                  <View style={styles.legendItem}>
                    <View style={styles.formPillW}><Text style={styles.formLetter}>W</Text></View>
                    <View style={styles.formPillD}><Text style={styles.formLetter}>D</Text></View>
                    <View style={styles.formPillL}><Text style={styles.formLetter}>L</Text></View>
                    <Text style={styles.legendText}>Recent form (last 5)</Text>
                  </View>
                )}
                {currentTab.lastFetched > 0 && (
                  <Text style={styles.lastUpdated}>
                    Updated {new Date(currentTab.lastFetched).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                )}
              </View>
            )}
          </ScrollView>
        )}
      </Animated.View>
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
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.caption, color: colors.textMuted, marginTop: 3 },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0,255,102,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0,255,102,0.3)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary },
  liveChipText: { ...typography.micro, color: colors.primary },

  // Tab strip
  tabOuter: { minHeight: 52, justifyContent: 'center' },
  tabContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabSel: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabPressed: { opacity: 0.8 },
  tabText: { ...typography.label, color: colors.textMuted, fontSize: 12 },
  tabTextSel: { color: colors.textOnPrimary },
  tabLoadingDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.warning,
    marginLeft: 2,
  },

  // League title
  leagueTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  accent: { width: 4, height: 20, borderRadius: 2, backgroundColor: colors.primary },
  leagueName: { ...typography.section, color: colors.text, flex: 1 },
  teamCount: {
    ...typography.caption,
    color: colors.primary,
    backgroundColor: colors.primaryDim,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  widgetBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primaryDim,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  widgetBadgeText: { ...typography.caption, color: colors.primary, fontSize: 11 },

  // WebView
  webview: {
    flex: 1,
    backgroundColor: '#0d0e12',
  },
  webviewLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    zIndex: 10,
  },

  content: { paddingBottom: spacing.xxl },

  // Loading
  loading: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: { ...typography.caption, color: colors.textMuted },

  // Error
  errorBox: {
    marginHorizontal: spacing.md,
    padding: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: spacing.sm,
  },
  errorTitle: { ...typography.bodyStrong, color: colors.text },
  errorSub: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  pressed: { opacity: 0.8 },
  retryText: { ...typography.label, color: colors.textOnPrimary },

  // Legend
  legend: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  legendBar: { width: 3, height: 16, borderRadius: 2 },
  legendText: { ...typography.caption, color: colors.textMuted },
  formPillW: { width: 14, height: 14, borderRadius: 3, backgroundColor: `${colors.primary}22`, borderWidth: 1, borderColor: `${colors.primary}55`, alignItems: 'center', justifyContent: 'center' },
  formPillD: { width: 14, height: 14, borderRadius: 3, backgroundColor: `${colors.textMuted}22`, borderWidth: 1, borderColor: `${colors.textMuted}55`, alignItems: 'center', justifyContent: 'center' },
  formPillL: { width: 14, height: 14, borderRadius: 3, backgroundColor: `${colors.live}22`, borderWidth: 1, borderColor: `${colors.live}55`, alignItems: 'center', justifyContent: 'center' },
  formLetter: { fontSize: 8, fontWeight: '800', color: colors.textSubtle },
  lastUpdated: { ...typography.micro, color: colors.textMuted, marginTop: spacing.xs, letterSpacing: 0.4 },
});
