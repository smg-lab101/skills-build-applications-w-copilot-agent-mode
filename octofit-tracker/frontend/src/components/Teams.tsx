import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; members: string[] };
const loadTeams = async () => {
  const response = await getJson<{ teams: Team[] }>('/api/teams');
  return response.teams;
};

export default function Teams() {
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      emptyText="No teams yet."
      loadItems={loadTeams}
      renderItems={(teams) => (
        <ul>
          {teams.map((team) => (
            <li key={team.name}>{team.name} - {team.members.join(', ')}</li>
          ))}
        </ul>
      )}
    />
  );
}
