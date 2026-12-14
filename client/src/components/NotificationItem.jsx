import { Bell, Check, MessageSquare, AlertTriangle, Star } from 'lucide-react';
import { formatDateTime } from '../utils/formatters';

const ICON_BY_TYPE = {
  complaint_submitted: { icon: AlertTriangle, tone: 'bg-amber-50 text-accent' },
  complaint_status: { icon: Bell, tone: 'bg-primary-light text-primary' },
  complaint_response: { icon: MessageSquare, tone: 'bg-blue-50 text-blue-600' },
  feedback_submitted: { icon: Star, tone: 'bg-amber-50 text-accent' },
  system: { icon: Bell, tone: 'bg-gray-100 text-muted' },
};

export default function NotificationItem({ notification, onMarkRead, onNavigate }) {
  const cfg = ICON_BY_TYPE[notification.type] || ICON_BY_TYPE.system;
  const Icon = cfg.icon;

  return (
    <div
      className={`card flex flex-col justify-between gap-3 sm:flex-row sm:items-center ${
        !notification.isRead ? 'border-primary/30 bg-primary-light/20' : ''
      }`}
    >
      <div className="flex items-start gap-3.5">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cfg.tone}`}>
          <Icon size={18} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-ink">{notification.title}</h3>
            {!notification.isRead && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                New
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted">{notification.message}</p>
          <p className="mt-1 text-xs text-muted">{formatDateTime(notification.createdAt)}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {notification.relatedComplaintId && onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate(notification)}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            View Complaint
          </button>
        )}
        {!notification.isRead && onMarkRead && (
          <button
            type="button"
            onClick={() => onMarkRead(notification._id)}
            className="btn-primary px-3 py-1.5 text-xs"
          >
            <Check size={14} /> Mark Read
          </button>
        )}
      </div>
    </div>
  );
}
