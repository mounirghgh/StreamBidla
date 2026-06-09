// Powered by OnSpace.AI
// Global matches/categories state with real-time refresh. Provider only.

import { createContext, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Category, Match, MatchStatus } from '@/services/types';
import { sportsApi, sortByStart } from '@/services/sportsApi';

// ---------------------------------------------------------------------------
// Re-compute every match's status against the current clock.
// Called both on initial load and every TICK_INTERVAL.
// ---------------------------------------------------------------------------
const TICK_INTERVAL = 60_000; // 1 minute
const MATCH_DURATION_MS = 120 * 60 * 1000; // 120 minutes

function recomputeStatuses(matches: Match[]): Match[] {
  const now = Date.now();
  let changed = false;
  const updated = matches.map((m) => {
    const start = new Date(m.startTime).getTime();
    let status: MatchStatus;
    if (isNaN(start) || now < start) {
      status = 'upcoming';
    } else if (now <= start + MATCH_DURATION_MS) {
      status = 'live';
    } else {
      status = 'finished';
    }
    if (status !== m.status) {
      changed = true;
      return { ...m, status };
    }
    return m;
  });
  return changed ? sortByStart(updated) : matches;
}

export interface MatchesContextType {
  categories: Category[];
  matches: Match[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  getMatchById: (id: string) => Match | undefined;
  getMatchesByCategory: (categoryId: string | 'all') => Match[];
  liveMatches: Match[];
  featuredMatches: Match[];
}

export const MatchesContext = createContext<MatchesContextType | undefined>(undefined);

export function MatchesProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const [cats, parties] = await Promise.all([sportsApi.getCategories(), sportsApi.getMatches()]);
      setCategories(cats);
      // Recompute statuses immediately after fetch
      setMatches(recomputeStatuses(sortByStart(parties)));
    } catch (e) {
      setError('Unable to load matches. Showing cached data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  // Tick every minute to re-evaluate live/upcoming/finished without a full reload
  const matchesRef = useRef(matches);
  matchesRef.current = matches;
  useEffect(() => {
    const id = setInterval(() => {
      setMatches((prev) => recomputeStatuses(prev));
    }, TICK_INTERVAL);
    return () => clearInterval(id);
  }, []);

  const refresh = useCallback(() => load(true), [load]);

  const getMatchById = useCallback((id: string) => matches.find((m) => m.id === id), [matches]);

  const getMatchesByCategory = useCallback(
    (categoryId: string | 'all') =>
      categoryId === 'all' ? matches : matches.filter((m) => m.categoryId === categoryId),
    [matches]
  );

  const liveMatches = useMemo(() => matches.filter((m) => m.status === 'live'), [matches]);

  const featuredMatches = useMemo(() => {
    const live = matches.filter((m) => m.status === 'live');
    const upcoming = matches.filter((m) => m.status === 'upcoming');
    return [...live, ...upcoming].slice(0, 6);
  }, [matches]);

  const value = useMemo(
    () => ({
      categories,
      matches,
      loading,
      refreshing,
      error,
      refresh,
      getMatchById,
      getMatchesByCategory,
      liveMatches,
      featuredMatches,
    }),
    [categories, matches, loading, refreshing, error, refresh, getMatchById, getMatchesByCategory, liveMatches, featuredMatches]
  );

  return <MatchesContext.Provider value={value}>{children}</MatchesContext.Provider>;
}
