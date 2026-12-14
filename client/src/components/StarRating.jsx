import { useState } from 'react';
import { Star } from 'lucide-react';
import { RATING_LABELS } from '../utils/constants';

export default function StarRating({
  value = 0,
  onChange,
  readOnly = false,
  size = 22,
  showLabel = false,
}) {
  const [hoverValue, setHoverValue] = useState(0);
  const displayValue = hoverValue || value;

  return (
    <div className="inline-flex items-center gap-2">
      <div
        className="inline-flex items-center gap-1"
        onMouseLeave={() => !readOnly && setHoverValue(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= displayValue;
          if (readOnly) {
            return (
              <Star
                key={star}
                size={size}
                className={active ? 'fill-accent text-accent' : 'text-gray-300'}
              />
            );
          }
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange && onChange(star)}
              onMouseEnter={() => setHoverValue(star)}
              aria-label={`Rate ${star} out of 5 (${RATING_LABELS[star]})`}
              className="rounded p-0.5 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <Star
                size={size}
                className={active ? 'fill-accent text-accent' : 'text-gray-300 hover:text-accent/60'}
              />
            </button>
          );
        })}
      </div>
      {showLabel && displayValue > 0 && (
        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
          {RATING_LABELS[displayValue] || `${displayValue}/5`}
        </span>
      )}
    </div>
  );
}
