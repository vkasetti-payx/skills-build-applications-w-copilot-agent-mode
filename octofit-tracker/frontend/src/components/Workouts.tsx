import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = {
  title: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
  reason?: string;
};

const userEmail = 'mona@example.com';

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    getJson<{ suggestions: WorkoutSuggestion[] }>(`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`)
      .then(({ suggestions: result }) => {
        if (active) setSuggestions(result);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns.">
      {failed ? (
        <p role="alert">Unable to load workout suggestions.</p>
      ) : suggestions === null ? (
        <p role="status">Loading workout suggestions...</p>
      ) : suggestions.length === 0 ? (
        <p>No workout suggestions available.</p>
      ) : (
        <ul className="list-group">
          {suggestions.map((suggestion) => (
            <li className="list-group-item" key={suggestion.title}>
              <strong>{suggestion.title}</strong>
              {suggestion.focus ? ` — ${suggestion.focus}` : ''}
              {suggestion.minutes ? `, ${suggestion.minutes} minutes` : ''}
              {suggestion.reason ? <div>{suggestion.reason}</div> : null}
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
