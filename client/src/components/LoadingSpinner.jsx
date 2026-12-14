import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ fullScreen = false, label = 'Loading...' }) {
  if (fullScreen) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-surface">
        <Loader2 size={36} className="animate-spin text-primary" />
        <p className="text-sm font-medium text-muted">{label}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2 py-8 text-muted">
      <Loader2 size={22} className="animate-spin text-primary" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
