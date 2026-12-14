import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function UnauthorizedPage() {
  const { user, isAuthenticated } = useAuth();
  const homePath = isAuthenticated
    ? user?.role === 'management'
      ? '/management/dashboard'
      : '/student/dashboard'
    : '/';

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-6">
      <div className="card max-w-md text-center space-y-4 p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-danger">
          <ShieldAlert size={28} />
        </div>
        <h1 className="text-2xl font-bold text-ink">Access Denied</h1>
        <p className="text-sm text-muted">
          You do not have permission to view this page with your current account role.
        </p>
        <Link to={homePath} className="btn-primary w-full">
          <ArrowLeft size={16} /> Go Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
