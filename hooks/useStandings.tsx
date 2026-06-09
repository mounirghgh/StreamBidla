// Powered by OnSpace.AI
// Manages live standings state with per-tab lazy loading, caching, and refresh.

import { useCallback, useRef, useState } from 'react';
import { LeagueTable } from '@/services/types';
import { standingsApi, StandingsLeagueKey } from '@/services/standingsApi';

interface TabState {
  table: LeagueTable | null;
  loading: boolean;
  error: boolean;
  lastFetched: number;
}

const CACHE_TTL = 3 * 60 * 1000; // 3 minutes

function emptyTab(): TabState {
  return { table: null, loading: false, error: false, lastFetched: 0 };
}

export function useStandings() {
  const [tabs, setTabs] = useState<Record<StandingsLeagueKey, TabState>>({
    'epl':       emptyTab(),
    'laliga':    emptyTab(),
    'seriea':    emptyTab(),
    'worldcup':  emptyTab(),
    'nba-east':  emptyTab(),
    'nba-west':  emptyTab(),
  });

  // Track in-flight requests to prevent duplicate calls
  const inflight = useRef<Set<StandingsLeagueKey>>(new Set());

  const patchTab = useCallback((key: StandingsLeagueKey, patch: Partial<TabState>) => {
    setTabs((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  }, []);

  const loadTab = useCallback(
    async (key: StandingsLeagueKey, force = false) => {
      const current = tabs[key];
      const now = Date.now();

      // Skip if fresh cache exists and no force-refresh
      if (!force && current.table && now - current.lastFetched < CACHE_TTL) return;
      // Skip if already loading
      if (inflight.current.has(key)) return;

      inflight.current.add(key);
      patchTab(key, { loading: true, error: false });

      try {
        const table = await standingsApi.fetchLeague(key);
        patchTab(key, { table, loading: false, error: false, lastFetched: Date.now() });
      } catch {
        patchTab(key, { loading: false, error: true });
      } finally {
        inflight.current.delete(key);
      }
    },
    [tabs, patchTab],
  );

  const refreshTab = useCallback(
    (key: StandingsLeagueKey) => loadTab(key, true),
    [loadTab],
  );

  return { tabs, loadTab, refreshTab };
}
