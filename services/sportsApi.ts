// Powered by OnSpace.AI
// Live sports data service. Attempts real API fetch, falls back to rich mock data.

import { Category, Match, MatchStatus, StreamServer } from './types';
import { FALLBACK_CATEGORIES, FALLBACK_MATCHES } from './mockData';

const BASE = 'https://backend.streamcenter.live/api';
const TIMEOUT_MS = 7000;

async function timedFetch(url: string): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

function pick<T = any>(obj: any, keys: string[], fallback?: T): T {
  for (const k of keys) {
    if (obj && obj[k] !== undefined && obj[k] !== null && obj[k] !== '') return obj[k];
  }
  return fallback as T;
}

function computeStatus(iso: string, durationMin = 120): MatchStatus {
  if (!iso) return 'upcoming';
  const start = new Date(iso).getTime();
  if (isNaN(start)) return 'upcoming';
  const now = Date.now();
  if (now < start) return 'upcoming';
  if (now <= start + durationMin * 60 * 1000) return 'live';
  return 'finished';
}

const ICON_MAP: Record<string, string> = {
  football: 'soccer',
  soccer: 'soccer',
  basketball: 'basketball',
  nba: 'basketball',
  tennis: 'tennis',
  mma: 'boxing-glove',
  ufc: 'boxing-glove',
  boxing: 'boxing-glove',
  motorsport: 'racing-helmet',
  'formula 1': 'racing-helmet',
  f1: 'racing-helmet',
};

function iconFor(name: string): string {
  const key = (name || '').toLowerCase();
  for (const k of Object.keys(ICON_MAP)) {
    if (key.includes(k)) return ICON_MAP[k];
  }
  return 'trophy';
}

// Parses raw videoUrl strings where url and label are separated by "<".
// Supports multiple servers separated by newlines, commas or pipes.
export function parseServers(raw: unknown): StreamServer[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw
      .map((item, i) => {
        if (typeof item === 'string') return parseSingleServer(item, i);
        const url = pick<string>(item, ['url', 'videoUrl', 'link', 'src'], '');
        const label = pick<string>(item, ['label', 'name', 'title'], `Server ${i + 1}`);
        const language = pick<string>(item, ['language', 'lang'], 'EN');
        return url ? { id: `srv-${i + 1}`, url: cleanUrl(url), label, language } : null;
      })
      .filter(Boolean) as StreamServer[];
  }
  if (typeof raw === 'string') {
    return raw
      .split(/[\n,|]/)
      .map((part, i) => parseSingleServer(part, i))
      .filter(Boolean) as StreamServer[];
  }
  return [];
}

function parseSingleServer(part: string, index: number): StreamServer | null {
  const trimmed = part.trim();
  if (!trimmed) return null;
  const [rawUrl, rawLabel] = trimmed.split('<');
  const url = cleanUrl(rawUrl || '');
  if (!url) return null;
  const label = (rawLabel || `Server ${index + 1}`).trim();
  const langMatch = label.match(/\[([A-Za-z]{2,3})\]/);
  return {
    id: `srv-${index + 1}`,
    url,
    label,
    language: langMatch ? langMatch[1].toUpperCase() : 'EN',
  };
}

function cleanUrl(u: string): string {
  return (u || '').trim().replace(/^["']|["']$/g, '');
}

function mapCategory(raw: any, index: number): Category {
  const name = pick<string>(raw, ['name', 'title', 'categoryName'], `Category ${index + 1}`);
  return {
    id: String(pick(raw, ['id', '_id', 'categoryId'], name.toLowerCase())),
    name,
    icon: iconFor(name),
  };
}

function mapMatch(raw: any, index: number): Match {
  const home = pick<string>(raw, ['homeTeam', 'home', 'team1', 'teamA', 'homeTeamName', 'homePartieName'], '');
  const away = pick<string>(raw, ['awayTeam', 'away', 'team2', 'teamB', 'awayTeamName', 'awayPartieName'], '');
  const title = pick<string>(raw, ['title', 'name', 'event', 'partieName'], home && away ? `${home} vs ${away}` : `Event ${index + 1}`);

  // Support multiple possible date field names the backend may use
  const rawStart = pick<string>(
    raw,
    ['beginPartie', 'startTime', 'startDate', 'date', 'time', 'kickoff', 'matchDate', 'dateTime'],
    '',
  );
  // Normalise unix timestamps (seconds) to ISO
  const start = rawStart
    ? /^\d{10,13}$/.test(String(rawStart))
      ? new Date(Number(rawStart) * (String(rawStart).length === 10 ? 1000 : 1)).toISOString()
      : rawStart
    : new Date().toISOString();

  // Always recompute status from clock — never trust a stale string from the API
  const status: MatchStatus = computeStatus(start);

  const homeTeamLogo = pick<string>(
    raw,
    ['homeTeamLogo', 'homeLogo', 'homeTeamImage', 'homeImage', 'team1Logo', 'homeTeamIcon'],
    undefined,
  );
  const awayTeamLogo = pick<string>(
    raw,
    ['awayTeamLogo', 'awayLogo', 'awayTeamImage', 'awayImage', 'team2Logo', 'awayTeamIcon'],
    undefined,
  );

  return {
    id: String(pick(raw, ['id', '_id', 'partyId', 'matchId'], index)),
    title,
    homeTeam: home || title,
    awayTeam: away || '',
    homeTeamLogo: homeTeamLogo || undefined,
    awayTeamLogo: awayTeamLogo || undefined,
    league: pick<string>(raw, ['league', 'competition', 'tournament', 'leagueName', 'championshipName'], ''),
    categoryId: String(pick(raw, ['categoryId', 'category', 'sport', 'sportId'], 'football')),
    startTime: start,
    status,
    image: pick<string>(raw, ['image', 'thumbnail', 'poster', 'banner', 'matchImage'], undefined),
    description: pick<string>(raw, ['description', 'info', 'summary', 'details'], undefined),
    servers: parseServers(pick(raw, ['servers', 'videoUrl', 'streams', 'links', 'streamLinks'], [])),
  };
}

export const sportsApi = {
  async getCategories(): Promise<Category[]> {
    try {
      const res = await timedFetch(`${BASE}/Categories`);
      if (!res.ok) throw new Error('bad status');
      const data = await res.json();
      const arr = Array.isArray(data) ? data : data?.items || data?.data || [];
      const mapped = arr.map(mapCategory);
      return mapped.length ? mapped : FALLBACK_CATEGORIES;
    } catch {
      return FALLBACK_CATEGORIES;
    }
  },

  async getMatches(): Promise<Match[]> {
    try {
      const res = await timedFetch(`${BASE}/Parties?pageNumber=1&pageSize=500`);
      if (!res.ok) throw new Error('bad status');
      const data = await res.json();
      const arr = Array.isArray(data) ? data : data?.items || data?.data || [];
      const mapped: Match[] = arr.map(mapMatch);
      return mapped.length ? sortByStart(mapped) : sortByStart(FALLBACK_MATCHES);
    } catch {
      return sortByStart(FALLBACK_MATCHES);
    }
  },

  async getServers(matchId: string, fallback: StreamServer[] = []): Promise<StreamServer[]> {
    try {
      const res = await timedFetch(`${BASE}/Parties/${matchId}/Servers`);
      if (!res.ok) throw new Error('bad status');
      const data = await res.json();
      const parsed = parseServers(Array.isArray(data) ? data : data?.items || data);
      return parsed.length ? parsed : fallback;
    } catch {
      return fallback;
    }
  },
};

function statusRank(s: MatchStatus): number {
  return s === 'live' ? 0 : s === 'upcoming' ? 1 : 2;
}

export function sortByStart(matches: Match[]): Match[] {
  return [...matches].sort((a, b) => {
    const r = statusRank(a.status) - statusRank(b.status);
    if (r !== 0) return r;
    return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
  });
}
