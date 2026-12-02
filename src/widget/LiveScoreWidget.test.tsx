import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LiveScoreWidget } from './LiveScoreWidget';

const mockGetEvents = vi.fn();

vi.mock('./SportmicroClient', () => ({
  createSportmicroClient: () => ({
    getEvents: mockGetEvents
  })
}));

afterEach(() => {
  mockGetEvents.mockReset();
});

describe('LiveScoreWidget', () => {
  it('renders loaded matches', async () => {
    mockGetEvents.mockResolvedValueOnce([
      {
        id: '1',
        sport: 'football',
        league: 'Premier League',
        homeTeam: 'Arsenal',
        awayTeam: 'Chelsea',
        status: 'live',
        kickoffTime: '2024-01-01T18:00:00.000Z',
        homeScore: 2,
        awayScore: 1
      }
    ]);

    render(<LiveScoreWidget sport="football" league="premier-league" refreshIntervalMs={60_000} />);

    expect(await screen.findByText('Arsenal')).toBeInTheDocument();
    expect(screen.getByText('2 : 1')).toBeInTheDocument();
    expect(screen.getByText('Live')).toBeInTheDocument();
  });

  it('shows an empty state when no events are returned', async () => {
    mockGetEvents.mockResolvedValueOnce([]);

    render(<LiveScoreWidget sport="basketball" league="nba" refreshIntervalMs={60_000} />);

    expect(await screen.findByText('No events found.')).toBeInTheDocument();
  });

  it('shows an error state when the request fails', async () => {
    mockGetEvents.mockRejectedValueOnce(new Error('boom'));

    render(<LiveScoreWidget sport="tennis" league="wimbledon" refreshIntervalMs={60_000} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load events.');
    expect(screen.getByText('boom')).toBeInTheDocument();
  });
});
