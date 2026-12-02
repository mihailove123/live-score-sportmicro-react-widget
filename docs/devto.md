# Build a Reusable Live Score Widget with React and TypeScript

A practical way to learn widget design is to build something that has to survive real data conditions: loading states, empty responses, network failures, and repeated refreshes.

This article walks through a small React + TypeScript live score widget powered by the [Sportmicro](https://sportmicro.com) API. The emphasis is on the implementation boundary: how to keep the data client modular, how to cancel stale requests, and how to model the widget so it can be embedded in other React apps.

## What we are building

The repository contains:

- a reusable `LiveScoreWidget` React component
- a modular Sportmicro client
- a demo application that uses `SPORTMICRO_API_KEY`
- tests for success, empty, and failure states

The goal is not a giant sports platform. It is a small embeddable widget that is easy to understand and easy to extend.

## Start with the data boundary

A reusable widget works best when the API-specific code stays out of the UI.

The project uses a client function that returns a simple normalized event shape. That means the component does not need to know the raw Sportmicro response format.

A simplified interface looks like this:

```ts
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
```

That small shape is enough for the widget UI while keeping provider details isolated.

## Use environment variables for credentials

The demo app reads `SPORTMICRO_API_KEY` from the environment rather than hardcoding it.

That matters because the widget is meant to be copied into other applications. The safest default is to keep the credential outside the repository and inject it through local environment configuration.

```bash
SPORTMICRO_API_KEY=your_key_here
```

The repo includes `.env.example` so developers know which variable to set.

## Handle request cancellation deliberately

When a component refreshes on an interval, stale requests can overlap with newer ones.

The widget uses `AbortController` together with cleanup logic in `useEffect`. That gives the component a clean way to stop outdated work when props change or the component unmounts.

Conceptually, the pattern is:

```ts
useEffect(() => {
  const controller = new AbortController();
  let active = true;

  async function load() {
    try {
      const events = await client.getEvents(filters, controller.signal);
      if (!active) return;
      setState({ kind: 'ready', events });
    } catch (error) {
      if (!active || controller.signal.aborted) return;
      setState({ kind: 'error', message: '...' });
    }
  }

  void load();

  return () => {
    active = false;
    controller.abort();
  };
}, [client, filters]);
```

That pattern helps in two ways:

1. the old request can be canceled
2. late-arriving results are ignored even if the browser or network does not stop immediately

For reusable widgets, that combination is safer than relying on request order alone.

## Model loading, empty, and error states separately

Sports data is not always available in the same shape, at the same moment.

The widget keeps these states distinct:

- `loading`
- `ready with events`
- `ready with no events`
- `error`

That makes the UI honest. Developers embedding the widget can see what happened without opening the source code.

## Keep the API client modular

The client in this repo is intentionally small.

It does three things:

- builds the request URL
- sends the HTTP request
- normalizes the response into widget events

That separation makes testing easier because the transport boundary can be mocked without rendering the entire app.

## Style the widget for reuse

The widget uses regular class names and CSS variables so it can be themed or overridden by the host app.

That is a useful default for embeddable components. It gives consumers a working visual baseline while leaving room for custom design systems.

## What is implemented here

This repository includes:

- a reusable React widget
- TypeScript props
- a demo app
- loading, empty, and error UI
- request cancellation logic
- a small test suite
- a buildable Vite setup

## What is still out of scope

A few things are intentionally not included:

- a full dashboard of every Sportmicro endpoint
- a live production backend proxy
- screenshots or published deployment artifacts
- advanced caching or offline synchronization

Those can be added later, but they are not necessary for a useful first version.

## Try the project

1. install dependencies
2. set `SPORTMICRO_API_KEY`
3. run the demo app
4. change the `sport` and `league` props in the widget usage

Repository:

https://github.com/<publisher>/live-score-sportmicro-react-widget

Sportmicro:

https://sportmicro.com

Documentation:

https://docs.sportmicro.com/

If you are building a React sports UI, a good widget starts with a careful data boundary and predictable failure states. Sportmicro provides the data source; the widget architecture makes the integration reusable.
