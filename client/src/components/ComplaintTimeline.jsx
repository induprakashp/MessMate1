import { CheckCircle2, Clock, XCircle, SearchCheck, Wrench } from 'lucide-react';
import { formatDateTime } from '../utils/formatters';

const STAGES = [
  { key: 'Pending', label: 'Submitted', icon: Clock },
  { key: 'Under Review', label: 'Under Review', icon: SearchCheck },
  { key: 'In Progress', label: 'In Progress', icon: Wrench },
  { key: 'Final', label: 'Resolved / Closed', icon: CheckCircle2 },
];

function getStageIndex(status) {
  if (status === 'Pending') return 0;
  if (status === 'Under Review') return 1;
  if (status === 'In Progress') return 2;
  if (status === 'Resolved' || status === 'Rejected') return 3;
  return 0;
}

export default function ComplaintTimeline({ status, statusHistory = [] }) {
  const activeStage = getStageIndex(status);
  const isRejected = status === 'Rejected';

  return (
    <div className="space-y-6">
      {/* Visual 4-stage horizontal stepper */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STAGES.map((stage, idx) => {
          const completed = idx <= activeStage;
          const isFinalRejected = idx === 3 && isRejected;
          const Icon = isFinalRejected ? XCircle : stage.icon;
          const label =
            idx === 3 ? (isRejected ? 'Rejected' : 'Resolved') : stage.label;

          return (
            <div
              key={stage.key}
              className={`flex flex-col items-center rounded-xl border p-3 text-center transition ${
                isFinalRejected
                  ? 'border-red-200 bg-red-50 text-danger'
                  : completed
                  ? 'border-primary/30 bg-primary-light/60 text-primary-dark'
                  : 'border-gray-200 bg-surface text-muted'
              }`}
            >
              <Icon size={20} className="mb-1.5" />
              <span className="text-xs font-semibold">{label}</span>
            </div>
          );
        })}
      </div>

      {/* Chronological Audit Log */}
      {statusHistory.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Status Update History
          </h4>
          <ol className="relative space-y-4 border-l-2 border-primary-light pl-5">
            {statusHistory.map((item, idx) => (
              <li key={item._id || idx} className="relative">
                <span className="absolute -left-[27px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-primary ring-4 ring-white" />
                <div className="rounded-xl border border-gray-100 bg-surface p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-ink">
                      {item.previousStatus
                        ? `${item.previousStatus} → ${item.newStatus}`
                        : `Status: ${item.newStatus}`}
                    </p>
                    <span className="text-xs text-muted">{formatDateTime(item.changedAt)}</span>
                  </div>
                  {item.note && <p className="mt-1 text-xs text-ink">{item.note}</p>}
                  <p className="mt-1 text-[11px] text-muted">Updated by: {item.changedByName}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
