// Powered by OnSpace.AI
// Shared domain types for the sports streaming app.

export type MatchStatus = 'live' | 'upcoming' | 'finished';

export interface Category {
  id: string;
  name: string;
  icon: string; // MaterialCommunityIcons name
}

export interface StreamServer {
  id: string;
  label: string;
  language: string;
  url: string;
}

export interface Match {
  id: string;
  title: string;
  homeTeam: string;
  awayTeam: string;
  homeTeamLogo?: string;
  awayTeamLogo?: string;
  league: string;
  categoryId: string;
  startTime: string; // ISO string
  status: MatchStatus;
  image?: string;
  description?: string;
  scoreHome?: number;
  scoreAway?: number;
  servers: StreamServer[];
}

export interface StandingRow {
  rank: number;
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  points: number;
  form?: string[]; // ['W','L','D']
}

export interface LeagueTable {
  id: string;
  name: string;
  categoryId: string;
  rows: StandingRow[];
}
