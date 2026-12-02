import { LiveScoreWidget } from '../widget/LiveScoreWidget';

export function App() {
  return (
    <main className="page-shell">
      <section className="hero">
        <p className="eyebrow">Powered by Sportmicro</p>
        <h1>Live Score React Widget</h1>
        <p>
          A reusable multi-sport widget for live, scheduled, and finished events.
        </p>
      </section>

      <section className="demo-card" aria-labelledby="demo-heading">
        <div className="demo-card__header">
          <h2 id="demo-heading">Demo widget</h2>
          <p>Change the props below to preview different sports or leagues.</p>
        </div>
        <LiveScoreWidget sport="football" league="premier-league" />
      </section>
    </main>
  );
}
