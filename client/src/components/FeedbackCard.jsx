import { Eye, EyeOff } from 'lucide-react';
import { formatDate, resolveImageUrl } from '../utils/formatters';
import StarRating from './StarRating';

export default function FeedbackCard({ feedback, onView }) {
  const mealName = feedback.mealId?.name || 'Hostel Meal';
  const imageSrc = resolveImageUrl(feedback.imageUrl);

  return (
    <div className="card flex flex-col justify-between gap-3">
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-semibold text-primary-dark">
              {feedback.mealType}
            </span>
            <h3 className="mt-1.5 text-base font-bold text-ink">{mealName}</h3>
            <p className="text-xs text-muted">Meal Date: {formatDate(feedback.mealDate)}</p>
          </div>
          <div className="text-right">
            <StarRating value={feedback.overallRating} readOnly size={15} />
            <p className="mt-1 text-xs font-semibold text-ink">{feedback.overallRating}/5 Overall</p>
          </div>
        </div>

        {feedback.comment && (
          <p className="rounded-xl bg-surface p-3 text-sm text-ink line-clamp-3">
            &ldquo;{feedback.comment}&rdquo;
          </p>
        )}

        {imageSrc && (
          <img
            src={imageSrc}
            alt="Feedback attachment"
            className="h-32 w-full rounded-xl border border-gray-100 object-cover"
          />
        )}
      </div>

      <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-muted">
        <span className="inline-flex items-center gap-1">
          {feedback.isAnonymous ? (
            <>
              <EyeOff size={13} className="text-muted" /> Anonymous
            </>
          ) : (
            <>
              <Eye size={13} className="text-primary" /> Identified
            </>
          )}
          <span>• {formatDate(feedback.createdAt)}</span>
        </span>
        {onView && (
          <button
            type="button"
            onClick={() => onView(feedback)}
            className="font-semibold text-primary hover:text-primary-dark hover:underline"
          >
            View Details
          </button>
        )}
      </div>
    </div>
  );
}
