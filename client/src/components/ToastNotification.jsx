import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

const styles = {
  success: {
    box: 'border-primary/30 bg-white text-ink',
    icon: CheckCircle2,
    iconColor: 'text-primary',
  },
  error: {
    box: 'border-danger/30 bg-white text-ink',
    icon: AlertCircle,
    iconColor: 'text-danger',
  },
  warning: {
    box: 'border-accent/40 bg-white text-ink',
    icon: AlertTriangle,
    iconColor: 'text-accent',
  },
  info: {
    box: 'border-blue-200 bg-white text-ink',
    icon: Info,
    iconColor: 'text-blue-600',
  },
};

export default function ToastNotification({ toast, onClose }) {
  const cfg = styles[toast.type] || styles.info;
  const Icon = cfg.icon;

  return (
    <div
      role="alert"
      className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg ${cfg.box}`}
    >
      <Icon size={18} className={`mt-0.5 shrink-0 ${cfg.iconColor}`} />
      <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="rounded-lg p-1 text-muted transition hover:bg-gray-100 hover:text-ink"
      >
        <X size={15} />
      </button>
    </div>
  );
}
