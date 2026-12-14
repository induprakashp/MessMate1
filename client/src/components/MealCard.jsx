import { Clock, Star, CheckCircle2, UtensilsCrossed, AlertTriangle } from 'lucide-react';
import { formatDate, resolveImageUrl } from '../utils/formatters';

export default function MealCard({ meal, onRate, onReport, actions }) {
  const imageSrc = resolveImageUrl(meal.imageUrl);

  return (
    <div className="card flex flex-col justify-between gap-4 transition hover:border-primary/25">
      <div>
        <div className="mb-3 flex items-start justify-between gap-3">
          <span className="inline-flex items-center rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary-dark">
            {meal.mealType}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
            <Star size={13} className="fill-accent text-accent" />
            {meal.avgRating > 0 ? `${meal.avgRating} (${meal.reviewCount})` : 'No ratings yet'}
          </span>
        </div>

        {imageSrc && (
          <div className="mb-3 overflow-hidden rounded-xl border border-gray-100">
            <img
              src={imageSrc}
              alt={meal.name}
              className="h-40 w-full object-cover"
              loading="lazy"
            />
          </div>
        )}

        <h3 className="text-lg font-bold text-ink">{meal.name}</h3>

        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Clock size={13} className="text-primary" /> {meal.servingTime}
          </span>
          <span>• {formatDate(meal.date)}</span>
        </div>

        {meal.description && (
          <p className="mt-2.5 text-sm leading-relaxed text-muted">{meal.description}</p>
        )}

        <div className="mt-3">
          <p className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-muted">
            <UtensilsCrossed size={12} /> Menu Items
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(meal.foodItems || []).map((item, idx) => (
              <span
                key={idx}
                className="rounded-lg border border-gray-200 bg-surface px-2.5 py-1 text-xs font-medium text-ink"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {actions ? (
        <div className="border-t border-gray-100 pt-3">{actions}</div>
      ) : (
        <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
          {meal.hasSubmittedFeedback ? (
            <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary-light px-3 py-2 text-xs font-semibold text-primary-dark">
              <CheckCircle2 size={15} /> Rated {meal.myRating}/5
            </span>
          ) : (
            onRate && (
              <button
                type="button"
                onClick={() => onRate(meal)}
                className="btn-primary flex-1 py-2 text-xs"
              >
                <Star size={14} /> Rate This Meal
              </button>
            )
          )}
          {onReport && (
            <button
              type="button"
              onClick={() => onReport(meal)}
              className="btn-secondary py-2 text-xs"
              title="Report an issue with this meal"
            >
              <AlertTriangle size={14} className="text-accent" /> Report Issue
            </button>
          )}
        </div>
      )}
    </div>
  );
}
