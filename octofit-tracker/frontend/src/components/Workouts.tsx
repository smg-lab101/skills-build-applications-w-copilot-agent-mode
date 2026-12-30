import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = { title: string; reason: string };
const loadSuggestions = async () => {
  const response = await getJson<{ suggestions: WorkoutSuggestion[] }>(
    `/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`,
  );
  return response.suggestions;
};

export default function Workouts() {
  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      emptyText="No workout suggestions available."
      loadItems={loadSuggestions}
      renderItems={(suggestions) => (
        <ul>
          {suggestions.map((suggestion) => (
            <li key={suggestion.title}>{suggestion.title} - {suggestion.reason}</li>
          ))}
        </ul>
      )}
    />
  );
}
