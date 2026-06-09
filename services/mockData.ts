// Powered by OnSpace.AI
// Rich fallback data used when the live API is unreachable.
// Times are generated relative to "now" so statuses stay realistic in preview.

import { Category, LeagueTable, Match, StreamServer } from './types';

export const FALLBACK_CATEGORIES: Category[] = [
  { id: 'football', name: 'Football', icon: 'soccer' },
  { id: 'basketball', name: 'Basketball', icon: 'basketball' },
  { id: 'tennis', name: 'Tennis', icon: 'tennis' },
  { id: 'mma', name: 'MMA / Boxing', icon: 'boxing-glove' },
  { id: 'motorsport', name: 'Motorsports', icon: 'racing-helmet' },
];

const minutes = (m: number) => new Date(Date.now() + m * 60 * 1000).toISOString();

const servers = (langs: Array<[string, string]>): StreamServer[] =>
  langs.map(([lang, label], i) => ({
    id: `srv-${i + 1}`,
    label,
    language: lang,
    url: `https://stream.streamcenter.live/play?token=demo${i + 1}`,
  }));

export const FALLBACK_MATCHES: Match[] = [
  {
    id: 'm1',
    title: 'Manchester City vs Real Madrid',
    homeTeam: 'Manchester City',
    awayTeam: 'Real Madrid',
    league: 'UEFA Champions League',
    categoryId: 'football',
    startTime: minutes(-32),
    status: 'live',
    scoreHome: 2,
    scoreAway: 1,
    image: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=900&q=80',
    description: 'Semi-final second leg from the Etihad Stadium. Winner advances to the final in Wembley.',
    servers: servers([['EN', 'Server 1 [EN]'], ['ES', 'Server 2 [ES]'], ['HD', 'Server 3 [HD]']]),
  },
  {
    id: 'm2',
    title: 'Lakers vs Celtics',
    homeTeam: 'LA Lakers',
    awayTeam: 'Boston Celtics',
    league: 'NBA Finals',
    categoryId: 'basketball',
    startTime: minutes(-12),
    status: 'live',
    scoreHome: 58,
    scoreAway: 61,
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=900&q=80',
    description: 'Game 5 of the NBA Finals series, tied 2-2. A must-win clash at Crypto.com Arena.',
    servers: servers([['EN', 'Server 1 [EN]'], ['HD', 'Server 2 [HD]']]),
  },
  {
    id: 'm3',
    title: 'Djokovic vs Alcaraz',
    homeTeam: 'N. Djokovic',
    awayTeam: 'C. Alcaraz',
    league: 'Wimbledon Final',
    categoryId: 'tennis',
    startTime: minutes(14),
    status: 'upcoming',
    image: 'https://images.unsplash.com/photo-1554068865-24cdecd221db?w=900&q=80',
    description: 'The Centre Court showdown for the Wimbledon crown.',
    servers: servers([['EN', 'Server 1 [EN]'], ['ES', 'Server 2 [ES]']]),
  },
  {
    id: 'm4',
    title: 'Arsenal vs Liverpool',
    homeTeam: 'Arsenal',
    awayTeam: 'Liverpool',
    league: 'Premier League',
    categoryId: 'football',
    startTime: minutes(48),
    status: 'upcoming',
    image: 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=900&q=80',
    description: 'A title-deciding clash at the Emirates Stadium.',
    servers: servers([['EN', 'Server 1 [EN]'], ['FR', 'Server 2 [FR]'], ['HD', 'Server 3 [HD]']]),
  },
  {
    id: 'm5',
    title: 'Jon Jones vs Tom Aspinall',
    homeTeam: 'Jon Jones',
    awayTeam: 'Tom Aspinall',
    league: 'UFC 312',
    categoryId: 'mma',
    startTime: minutes(95),
    status: 'upcoming',
    image: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=900&q=80',
    description: 'Heavyweight title unification bout headlining UFC 312 in Las Vegas.',
    servers: servers([['EN', 'Server 1 [EN]'], ['HD', 'Server 2 [HD]']]),
  },
  {
    id: 'm6',
    title: 'Monaco Grand Prix',
    homeTeam: 'Formula 1',
    awayTeam: 'Monaco GP',
    league: 'Formula 1',
    categoryId: 'motorsport',
    startTime: minutes(180),
    status: 'upcoming',
    image: 'https://images.unsplash.com/photo-1504707748692-419802cf939d?w=900&q=80',
    description: 'Round 8 of the F1 season on the iconic streets of Monte Carlo.',
    servers: servers([['EN', 'Server 1 [EN]'], ['ES', 'Server 2 [ES]']]),
  },
  {
    id: 'm7',
    title: 'Warriors vs Nuggets',
    homeTeam: 'GS Warriors',
    awayTeam: 'Denver Nuggets',
    league: 'NBA',
    categoryId: 'basketball',
    startTime: minutes(-150),
    status: 'finished',
    scoreHome: 112,
    scoreAway: 104,
    image: 'https://images.unsplash.com/photo-1504450758481-7338eba7524a?w=900&q=80',
    description: 'Regular season Western Conference matchup.',
    servers: servers([['EN', 'Server 1 [EN]']]),
  },
  {
    id: 'm8',
    title: 'Bayern vs PSG',
    homeTeam: 'Bayern Munich',
    awayTeam: 'PSG',
    league: 'UEFA Champions League',
    categoryId: 'football',
    startTime: minutes(-210),
    status: 'finished',
    scoreHome: 1,
    scoreAway: 1,
    image: 'https://images.unsplash.com/photo-1459865264687-595d652de67e?w=900&q=80',
    description: 'Group stage clash at the Allianz Arena.',
    servers: servers([['EN', 'Server 1 [EN]'], ['FR', 'Server 2 [FR]']]),
  },
];

const formArr = (s: string) => s.split('');

export const FALLBACK_STANDINGS: LeagueTable[] = [
  {
    id: 'epl',
    name: 'Premier League',
    categoryId: 'football',
    rows: [
      { rank: 1, team: 'Manchester City', played: 28, won: 21, drawn: 4, lost: 3, points: 67, form: formArr('WWWDW') },
      { rank: 2, team: 'Arsenal', played: 28, won: 20, drawn: 5, lost: 3, points: 65, form: formArr('WWDWW') },
      { rank: 3, team: 'Liverpool', played: 28, won: 19, drawn: 6, lost: 3, points: 63, form: formArr('WDWWL') },
      { rank: 4, team: 'Aston Villa', played: 28, won: 17, drawn: 4, lost: 7, points: 55, form: formArr('LWWDW') },
      { rank: 5, team: 'Tottenham', played: 28, won: 16, drawn: 5, lost: 7, points: 53, form: formArr('WLWDW') },
      { rank: 6, team: 'Manchester United', played: 28, won: 15, drawn: 3, lost: 10, points: 48, form: formArr('WLWLW') },
    ],
  },
  {
    id: 'ucl',
    name: 'Champions League',
    categoryId: 'football',
    rows: [
      { rank: 1, team: 'Real Madrid', played: 6, won: 5, drawn: 1, lost: 0, points: 16, form: formArr('WWDWW') },
      { rank: 2, team: 'Bayern Munich', played: 6, won: 4, drawn: 1, lost: 1, points: 13, form: formArr('WWLDW') },
      { rank: 3, team: 'Manchester City', played: 6, won: 4, drawn: 0, lost: 2, points: 12, form: formArr('WLWLW') },
      { rank: 4, team: 'PSG', played: 6, won: 3, drawn: 2, lost: 1, points: 11, form: formArr('DWDWL') },
      { rank: 5, team: 'Inter Milan', played: 6, won: 3, drawn: 1, lost: 2, points: 10, form: formArr('WLWDL') },
    ],
  },
  {
    id: 'nba',
    name: 'NBA East',
    categoryId: 'basketball',
    rows: [
      { rank: 1, team: 'Boston Celtics', played: 70, won: 55, drawn: 0, lost: 15, points: 55, form: formArr('WWWLW') },
      { rank: 2, team: 'Milwaukee Bucks', played: 70, won: 46, drawn: 0, lost: 24, points: 46, form: formArr('WLWWL') },
      { rank: 3, team: 'New York Knicks', played: 70, won: 44, drawn: 0, lost: 26, points: 44, form: formArr('WWLWL') },
      { rank: 4, team: 'Cleveland Cavaliers', played: 70, won: 43, drawn: 0, lost: 27, points: 43, form: formArr('LWWLW') },
      { rank: 5, team: 'Orlando Magic', played: 70, won: 40, drawn: 0, lost: 30, points: 40, form: formArr('WLWLW') },
    ],
  },
];
