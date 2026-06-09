// Powered by OnSpace.AI
// Fetches real-time standings from 365Scores (football leagues) and the NBA Stats API.
// Falls back gracefully to rich local data when any network call fails.

import { LeagueTable, StandingRow } from './types';
import { FALLBACK_STANDINGS } from './mockData';

const TIMEOUT_MS = 8000;

async function timedFetch(url: string, headers?: Record<string, string>): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        ...headers,
      },
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// 365Scores — standings endpoint
// Endpoint: https://webws.365scores.com/web/standings/
//   ?appTypeId=5        (mobile-web product)
//   &langId=1           (English)
//   &timezoneName=UTC
//   &userCountryId=200  (neutral / global)
//   &competitors=
//   &leagueId=<id>
// ---------------------------------------------------------------------------

interface Scores365Team {
  id: number;
  name: string;
  shortName?: string;
}

interface Scores365Row {
  team: Scores365Team;
  position: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
  form?: string;           // e.g. "WWDLW"
}

interface Scores365StandingsGroup {
  rows?: Scores365Row[];
  standings?: Scores365Row[];
}

interface Scores365Response {
  standings?: Scores365StandingsGroup[] | Scores365StandingsGroup;
  tables?: Scores365StandingsGroup[];
}

function parseFormArray(raw?: string): string[] | undefined {
  if (!raw) return undefined;
  return raw
    .toUpperCase()
    .split('')
    .filter((c) => ['W', 'D', 'L'].includes(c))
    .slice(-5);
}

function mapScores365Rows(raw: Scores365Row[]): StandingRow[] {
  return raw
    .slice(0, 20)
    .map((r) => ({
      rank: r.position ?? 0,
      team: r.team?.name ?? r.team?.shortName ?? 'Unknown',
      played: r.played ?? 0,
      won: r.wins ?? 0,
      drawn: r.draws ?? 0,
      lost: r.losses ?? 0,
      points: r.points ?? 0,
      form: parseFormArray(r.form),
    }))
    .sort((a, b) => a.rank - b.rank);
}

async function fetchScores365League(
  leagueId: number,
  tableId: string,
  tableName: string,
  categoryId: string,
  fallbackId: string,
): Promise<LeagueTable> {
  const url =
    `https://webws.365scores.com/web/standings/?appTypeId=5&langId=1` +
    `&timezoneName=UTC&userCountryId=200&competitors=&leagueId=${leagueId}`;

  try {
    const res = await timedFetch(url);
    if (!res.ok) throw new Error(`365Scores HTTP ${res.status}`);
    const data: Scores365Response = await res.json();

    // The API can return standings as an array of groups or a single object
    let rawRows: Scores365Row[] = [];

    const standingsData = data.standings ?? data.tables;

    if (Array.isArray(standingsData)) {
      const firstGroup = standingsData[0] as Scores365StandingsGroup;
      rawRows = (firstGroup?.rows ?? firstGroup?.standings ?? []) as Scores365Row[];
    } else if (standingsData && typeof standingsData === 'object') {
      const group = standingsData as Scores365StandingsGroup;
      rawRows = (group.rows ?? group.standings ?? []) as Scores365Row[];
    }

    const rows = mapScores365Rows(rawRows);
    if (!rows.length) throw new Error('empty response');

    return { id: tableId, name: tableName, categoryId, rows };
  } catch {
    // Return matching fallback entry
    const fallback = FALLBACK_STANDINGS.find((t) => t.id === fallbackId);
    return fallback ?? { id: tableId, name: tableName, categoryId, rows: [] };
  }
}

// ---------------------------------------------------------------------------
// NBA Stats — conference standings
// CDN-hosted JSON, no auth required, CORS-open in RN environments.
// ---------------------------------------------------------------------------

interface NBATeamStanding {
  TeamCity: string;
  TeamName: string;
  Conference: string;
  PlayoffRank: number;
  WINS: number;
  LOSSES: number;
  WinPCT: number;
}

interface NBAStandingsResponse {
  resultSets?: Array<{
    name: string;
    headers: string[];
    rowSet: Array<Array<string | number>>;
  }>;
}

function rowToObj(headers: string[], row: Array<string | number>): Record<string, string | number> {
  const obj: Record<string, string | number> = {};
  headers.forEach((h, i) => { obj[h] = row[i]; });
  return obj;
}

async function fetchNBAConference(conference: 'East' | 'West'): Promise<LeagueTable> {
  const season = '2024-25';
  const url =
    `https://stats.nba.com/stats/leaguestandingsv3?LeagueID=00&Season=${season}` +
    `&SeasonType=Regular%20Season&Section=overall`;

  const nbaHeaders = {
    'Referer': 'https://www.nba.com/',
    'Origin': 'https://www.nba.com',
    'x-nba-stats-origin': 'stats',
    'x-nba-stats-token': 'true',
    'User-Agent': 'Mozilla/5.0 (compatible; StreamCenter/1.0)',
  };

  const tableId = conference === 'East' ? 'nba-east' : 'nba-west';
  const tableName = conference === 'East' ? 'NBA Eastern Conference' : 'NBA Western Conference';
  const fallbackId = conference === 'East' ? 'nba' : 'nba';

  try {
    const res = await timedFetch(url, nbaHeaders);
    if (!res.ok) throw new Error(`NBA API HTTP ${res.status}`);
    const data: NBAStandingsResponse = await res.json();

    const resultSet = data.resultSets?.find((r) => r.name === 'Standings');
    if (!resultSet) throw new Error('no standings result set');

    const { headers, rowSet } = resultSet;

    const rows: StandingRow[] = rowSet
      .map((row) => rowToObj(headers, row) as unknown as NBATeamStanding)
      .filter((t) => t.Conference === conference)
      .sort((a, b) => (a.PlayoffRank ?? 99) - (b.PlayoffRank ?? 99))
      .slice(0, 15)
      .map((t, idx) => ({
        rank: (t.PlayoffRank ?? idx + 1) as number,
        team: `${t.TeamCity} ${t.TeamName}`,
        played: ((t.WINS as number) + (t.LOSSES as number)),
        won: t.WINS as number,
        drawn: 0,
        lost: t.LOSSES as number,
        points: t.WINS as number,   // NBA uses wins as "points"
        form: undefined,
      }));

    if (!rows.length) throw new Error('empty NBA rows');

    return { id: tableId, name: tableName, categoryId: 'basketball', rows };
  } catch {
    const fallback = FALLBACK_STANDINGS.find((t) => t.id === fallbackId);
    const conf = conference === 'East' ? 'NBA East' : 'NBA West';
    return fallback
      ? { ...fallback, id: tableId, name: conf }
      : { id: tableId, name: conf, categoryId: 'basketball', rows: [] };
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export type StandingsLeagueKey = 'epl' | 'laliga' | 'seriea' | 'worldcup' | 'nba-east' | 'nba-west';

export interface StandingsLeagueMeta {
  key: StandingsLeagueKey;
  label: string;
  shortLabel: string;
  categoryId: string;
}

export const STANDINGS_LEAGUES: StandingsLeagueMeta[] = [
  { key: 'epl',       label: 'Premier League',      shortLabel: 'EPL',       categoryId: 'football' },
  { key: 'laliga',    label: 'La Liga',              shortLabel: 'La Liga',   categoryId: 'football' },
  { key: 'seriea',    label: 'Serie A',              shortLabel: 'Serie A',   categoryId: 'football' },
  { key: 'worldcup',  label: 'FIFA World Cup 2026',  shortLabel: 'WC 2026',   categoryId: 'football' },
  { key: 'nba-east',  label: 'NBA Eastern Conf.',    shortLabel: 'NBA East',  categoryId: 'basketball' },
  { key: 'nba-west',  label: 'NBA Western Conf.',    shortLabel: 'NBA West',  categoryId: 'basketball' },
];

export const standingsApi = {
  async fetchLeague(key: StandingsLeagueKey): Promise<LeagueTable> {
    switch (key) {
      case 'epl':
        return fetchScores365League(7,     'epl',      'Premier League',     'football',    'epl');
      case 'laliga':
        return fetchScores365League(11,    'laliga',   'La Liga',            'football',    'epl');
      case 'seriea':
        return fetchScores365League(17,    'seriea',   'Serie A',            'football',    'epl');
      case 'worldcup':
        return fetchScores365League(5930,  'worldcup', 'FIFA World Cup 2026','football',    'epl');
      case 'nba-east':
        return fetchNBAConference('East');
      case 'nba-west':
        return fetchNBAConference('West');
    }
  },

  async fetchAll(): Promise<Record<StandingsLeagueKey, LeagueTable>> {
    const keys = STANDINGS_LEAGUES.map((l) => l.key);
    const results = await Promise.allSettled(keys.map((k) => standingsApi.fetchLeague(k)));
    const map = {} as Record<StandingsLeagueKey, LeagueTable>;
    results.forEach((r, i) => {
      const key = keys[i];
      if (r.status === 'fulfilled') {
        map[key] = r.value;
      } else {
        const meta = STANDINGS_LEAGUES[i];
        const fallback = FALLBACK_STANDINGS.find((t) => t.categoryId === meta.categoryId);
        map[key] = fallback ?? { id: key, name: meta.label, categoryId: meta.categoryId, rows: [] };
      }
    });
    return map;
  },
};
