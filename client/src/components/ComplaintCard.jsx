import { ArrowRight, MessageSquare } from 'lucide-react';
import { formatDate } from '../utils/formatters';
import ComplaintStatusBadge from './ComplaintStatusBadge';

export default function ComplaintTimeline({ complaint, onView }) {
  return (
    <div className="card flex flex-col justify-between gap-3 transition hover:border-primary/25">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-primary">
            {complaint.complaintNumber}
          </span>
          <ComplaintStatusBadge status={complaint.status} />
        </div>

        <h3 className="text-base font-bold text-ink">{complaint.title}</h3>

        <div className="flex flex-wrap gap-2 text-xs text-muted">
          <span className="rounded-lg bg-surface px-2.5 py-1 font-medium text-ink">
            {complaint.category}
          </span>
          <span className="rounded-lg bg-surface px-2.5 py-1 font-medium text-ink">
            {complaint.mealType}
          </span>
          {complaint.isAnonymous && (
            <span className="rounded-lg bg-gray-100 px-2.5 py-1 font-medium text-muted">
              Anonymous
            </span>
          )}
        </div>

        <p className="text-sm text-muted line-clamp-2">{complaint.description}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-xs text-muted">
        <div className="flex items-center gap-3">
          <span>Submitted: {formatDate(complaint.createdAt)}</span>
          {Array.isArray(complaint.responses) && complaint.responses.length > 0 && (
            <span className="inline-flex items-center gap-1 font-semibold text-primary">
              <MessageSquare size={13} /> {complaint.responses.length} response
              {complaint.responses.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
        {onView && (
          <button
            type="button"
            onClick={() => onView(complaint)}
            className="inline-flex items-center gap-1 font-semibold text-primary hover:text-primary-dark hover:underline"
          >
            Track Details <ArrowRight size={13} />
          </button>
        )}
      </div>
    </div>
  );
}
