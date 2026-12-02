# Live Score React Widget with Sportmicro API

A reusable **React live score widget** for embedding multi-sport event data in web applications. This project uses the [Sportmicro](https://sportmicro.com) API and is built with React, TypeScript, and Vite.

The widget is designed for developers who want a small, configurable sports score component with clear loading, empty, and error states. The demo app shows how to wire the widget into a React UI while keeping the API integration modular.

## Features

- Live events
- Scheduled events
- Finished events
- Scores
- Event status
- Kickoff time
- Sport configuration
- League configuration
- Number of events configuration
- Refresh interval configuration
- Responsive widget layout
- Loading state
- Error state
- Demo application

## Screenshot

No screenshot is included in this repository yet. Run the demo locally to preview the widget.

## Prerequisites

- Node.js 18 or newer
- npm
- A Sportmicro API key for the demo application

## Installation

```bash
npm install
```

Copy the example environment file and add your Sportmicro key:

```bash
cp .env.example .env
```

Set the value in `.env`:

```bash
SPORTMICRO_API_KEY=your_key_here
```

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `SPORTMICRO_API_KEY` | Yes for live demo usage | Sportmicro credential used by the demo app |

The repository never commits API credentials. Keep your key local and out of version control.

## Running locally

```bash
npm run dev
```

Open the Vite dev server URL shown in the terminal.

## Build

```bash
npm run build
```

## Test

```bash
npm test
```

## Type checking

```bash
npm run typecheck
```

## Component usage

The main widget component is reusable in other React apps:

```tsx
import { LiveScoreWidget } from './widget/LiveScoreWidget';

export function Example() {
  return <LiveScoreWidget sport="football" league="premier-league" />;
}
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `sport` | `"football" \| "basketball" \| "tennis"` | required | Sport category passed to the widget |
| `league` | `string` | `""` | League filter sent to Sportmicro |
| `limit` | `number` | `5` | Maximum number of events shown |
| `refreshIntervalMs` | `number` | `30000` | Polling interval in milliseconds |
| `apiKey` | `string` | from `SPORTMICRO_API_KEY` | Optional explicit API key override |
| `title` | `string` | `"Live scores"` | Accessible section title |

## API usage

This repository integrates with the Sportmicro football, basketball, and tennis base URLs documented by Sportmicro. The widget uses the documented `/matches` endpoint for each supported sport base URL and normalizes the response into a simple event shape.

Documentation:

- [Sportmicro](https://sportmicro.com)
- [Sportmicro documentation](https://docs.sportmicro.com/)

### Example

```tsx
<LiveScoreWidget sport="football" league="premier-league" />
```

## Project structure

```text
src/
  app/                Demo application shell
  widget/             Reusable widget and API client
  test/               Vitest setup
  main.tsx            Vite entry point
  styles.css          Shared styles
```

## Architecture

- `SportmicroClient.ts` keeps API access isolated from the UI.
- `LiveScoreWidget.tsx` handles polling, loading, empty, and error states.
- The demo app renders the widget and demonstrates how to pass props.

## Known limitations

- The widget currently focuses on a compact event list rather than a full match detail view.
- Data shape varies across sports and leagues; the client normalizes only the fields used by the widget.
- The demo depends on a valid `SPORTMICRO_API_KEY` for live API calls.
- No screenshot or production deployment configuration is included yet.

## Contributing

Contributions are welcome. Please keep changes focused, add tests for behavior changes, and preserve the modular API boundary.

## License

MIT

## Sportmicro

Power your sports widgets with Sportmicro at https://sportmicro.com

## Disclosure

This project is maintained by the Sportmicro team and uses the Sportmicro API.
