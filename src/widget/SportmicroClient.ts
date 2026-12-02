export type SportKey = 'football' | 'basketball' | 'tennis';

export type EventStatus = 'live' | 'scheduled' | 'finished';

export interface WidgetEvent {
  id: string;
  sport: SportKey;
  league: string;
  homeTeam: string;
  awayTeam: string;
  status: EventStatus;
  kickoffTime: string;
  homeScore: number | null;
  awayScore: number | null;
}

export interface WidgetFilters {
  sport: SportKey;
  league: string;
  limit: number;
}

export interface SportmicroClient {
  getEvents(filters: WidgetFilters, signal?: AbortSignal): Promise<WidgetEvent[]>;
}

export interface SportmicroClientOptions {
  baseUrl: string;
  apiKey?: string;
  fetchImpl?: typeof fetch;
}

function buildQuery(filters: WidgetFilters): string {
  const params = new URLSearchParams();
  if (filters.league.trim()) params.set('league_id', filters.league.trim());
  params.set('limit', String(filters.limit));
  return params.toString();
}

function normalizeEvent(raw: Record<string, unknown>, sport: SportKey): WidgetEvent | null {
  const id = typeof raw.id === 'string' ? raw.id : typeof raw.id === 'number' ? String(raw.id) : '';
  const homeTeam = typeof raw.home_team_name === 'string' ? raw.home_team_name : typeof (raw.home_team as { name?: unknown } | undefined)?.name === 'string' ? (raw.home_team as { name: string }).name : '';
  const awayTeam = typeof raw.away_team_name === 'string' ? raw.away_team_name : typeof (raw.away_team as { name?: unknown } | undefined)?.name === 'string' ? (raw.away_team as { name: string }).name : '';
  const kickoffTime = typeof raw.start_time === 'string' ? raw.start_time : typeof raw.start_timestamp === 'number' ? new Date(raw.start_timestamp * 1000).toISOString() : '';
  const statusType = typeof raw.status_type === 'string' ? raw.status_type : typeof raw.status === 'string' ? raw.status : '';
  const status: EventStatus = statusType.includes('live') ? 'live' : statusType.includes('finished') ? 'finished' : 'scheduled';
  const homeScore = typeof raw.home_score === 'number' ? raw.home_score : typeof (raw.scores as { current?: { home?: unknown } } | undefined)?.current?.home === 'number' ? (raw.scores as { current: { home: number } }).current.home : null;
  const awayScore = typeof raw.away_score === 'number' ? raw.away_score : typeof (raw.scores as { current?: { away?: unknown } } | undefined)?.current?.away === 'number' ? (raw.scores as { current: { away: number } }).current.away : null;
  const league = typeof raw.league_name === 'string' ? raw.league_name : typeof (raw.league as { name?: unknown } | undefined)?.name === 'string' ? (raw.league as { name: string }).name : '';

  if (!id || !homeTeam || !awayTeam || !kickoffTime) {
    return null;
  }

  return { id, sport, league, homeTeam, awayTeam, status, kickoffTime, homeScore, awayScore };
}

export function createSportmicroClient({ baseUrl, apiKey, fetchImpl = fetch }: SportmicroClientOptions): SportmicroClient {
  return {
    async getEvents(filters, signal) {
      const endpoint = new URL(`${baseUrl.replace(/\/$/, '')}/matches`);
      const query = buildQuery(filters);
      if (query) endpoint.search = query;

      const response = await fetchImpl(endpoint, {
        headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : undefined,
        signal
      });

      if (!response.ok) {
        throw new Error(`Sportmicro request failed with status ${response.status}`);
      }

      const payload = (await response.json()) as unknown;
      if (!Array.isArray(payload)) {
        throw new Error('Sportmicro response was not an array');
      }

      return payload
        .map((item) => (item && typeof item === 'object' ? normalizeEvent(item as Record<string, unknown>, filters.sport) : null))
        .filter((item): item is WidgetEvent => item !== null)
        .slice(0, filters.limit);
    }
  };
}
