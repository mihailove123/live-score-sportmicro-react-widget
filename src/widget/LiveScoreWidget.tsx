import { useEffect, useMemo, useState } from 'react';
import { createSportmicroClient, type EventStatus, type SportKey, type WidgetEvent } from './SportmicroClient';

export interface LiveScoreWidgetProps {
  sport: SportKey;
  league?: string;
  limit?: number;
  refreshIntervalMs?: number;
  apiKey?: string;
  title?: string;
}

type LoadState =
  | { kind: 'loading' }
  | { kind: 'ready'; events: WidgetEvent[] }
  | { kind: 'error'; message: string };

const DEFAULT_LIMIT = 5;
const DEFAULT_REFRESH_INTERVAL_MS = 30_000;
const DEFAULT_BASE_URL = 'https://football.sportmicro.com';

function statusLabel(status: EventStatus) {
  return status === 'live' ? 'Live' : status === 'finished' ? 'Finished' : 'Scheduled';
}

function formatKickoff(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export function LiveScoreWidget({
  sport,
  league = '',
  limit = DEFAULT_LIMIT,
  refreshIntervalMs = DEFAULT_REFRESH_INTERVAL_MS,
  apiKey = import.meta.env.SPORTMICRO_API_KEY as string | undefined,
  title = 'Live scores'
}: LiveScoreWidgetProps) {
  const client = useMemo(() => createSportmicroClient({ baseUrl: DEFAULT_BASE_URL, apiKey }), [apiKey]);
  const [state, setState] = useState<LoadState>({ kind: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setState({ kind: 'loading' });
      try {
        const events = await client.getEvents({ sport, league, limit }, controller.signal);
        if (!active) return;
        setState({ kind: 'ready', events });
      } catch (error) {
        if (!active || controller.signal.aborted) return;
        setState({ kind: 'error', message: error instanceof Error ? error.message : 'Unknown error while loading Sportmicro data.' });
      }
    }

    void load();
    const timer = window.setInterval(() => void load(), refreshIntervalMs);

    return () => {
      active = false;
      controller.abort();
      window.clearInterval(timer);
    };
  }, [client, league, limit, refreshIntervalMs, sport]);

  return (
    <section className="widget" aria-label={title}>
      <div className="widget__controls">
        <div className="widget__control">
          <label htmlFor="widget-sport">Sport</label>
          <input id="widget-sport" value={sport} readOnly />
        </div>
        <div className="widget__control">
          <label htmlFor="widget-league">League</label>
          <input id="widget-league" value={league || 'Any league'} readOnly />
        </div>
        <div className="widget__control">
          <label htmlFor="widget-limit">Events</label>
          <input id="widget-limit" value={String(limit)} readOnly />
        </div>
      </div>

      <div className="widget__toolbar">
        <div>
          <h3>{title}</h3>
          <p className="widget__meta">Refreshes every {Math.round(refreshIntervalMs / 1000)} seconds when the widget stays mounted.</p>
        </div>
        <span className="badge">Powered by Sportmicro</span>
      </div>

      {state.kind === 'loading' ? (
        <div className="widget__state" role="status" aria-live="polite">
          Loading events from Sportmicro…
        </div>
      ) : state.kind === 'error' ? (
        <div className="widget__state" role="alert">
          <strong>Unable to load events.</strong>
          <p>{state.message}</p>
          <p>Check your configuration, then try again.</p>
        </div>
      ) : state.events.length === 0 ? (
        <div className="widget__state">
          <strong>No events found.</strong>
          <p>Try a different sport or league configuration.</p>
        </div>
      ) : (
        <ul className="widget__list">
          {state.events.map((event) => (
            <li key={event.id} className="event-card">
              <div className="event-card__top">
                <span className="badge">{statusLabel(event.status)}</span>
                <span>{formatKickoff(event.kickoffTime)}</span>
              </div>
              <div className="event-card__teams">
                <span>{event.homeTeam}</span>
                <span className="event-card__score">
                  {event.homeScore ?? '—'} : {event.awayScore ?? '—'}
                </span>
                <span>{event.awayTeam}</span>
              </div>
              <div className="event-card__footer">
                <span>{event.league || 'League not specified'}</span>
                <span>{event.sport}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
