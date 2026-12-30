import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };
const loadLeaderboard = async () => {
  const response = await getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard');
  return response.leaderboard;
};

export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      emptyText="No leaderboard rankings yet."
      loadItems={loadLeaderboard}
      renderItems={(entries) => (
        <ol aria-label="Team rankings" className="list-group list-group-flush rounded-3 border overflow-hidden">
          {entries.map((entry) => {
            const rankColor = entry.rank === 1
              ? 'text-bg-warning'
              : entry.rank === 2
                ? 'text-bg-secondary'
                : entry.rank === 3
                  ? 'text-bg-info'
                  : 'text-bg-light text-dark';

            return (
              <li key={entry.teamName} className="list-group-item d-flex align-items-center justify-content-between gap-3 py-3">
                <span className="d-flex align-items-center gap-3">
                  <span className={`badge rounded-pill ${rankColor}`}>#{entry.rank}</span>
                  <span className="fw-semibold">{entry.teamName}</span>
                </span>
                <span className="badge rounded-pill text-bg-primary">{entry.totalPoints} points</span>
              </li>
            );
          })}
        </ol>
      )}
    />
  );
}
