import { FEEDBACK_CATEGORIES } from '../utils/constants';
import StarRating from './StarRating';

export default function RatingBreakdown({ feedback }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {FEEDBACK_CATEGORIES.map(({ key, label }) => {
        const score = Number(feedback?.[key] || 0);
        return (
          <div
            key={key}
            className="flex items-center justify-between rounded-xl border border-gray-100 bg-surface px-3.5 py-2.5"
          >
            <span className="text-xs font-semibold text-ink">{label}</span>
            <div className="flex items-center gap-2">
              <StarRating value={score} readOnly size={14} />
              <span className="text-xs font-bold text-ink">{score}/5</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
