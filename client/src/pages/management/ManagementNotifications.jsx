import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import { useToast } from '../../hooks/useToast';
import { getApiErrorMessage } from '../../utils/formatters';
import PageHeader from '../../components/PageHeader';
import NotificationItem from '../../components/NotificationItem';
import Pagination from '../../components/Pagination';
import SkeletonLoader from '../../components/SkeletonLoader';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';

export default function ManagementNotifications() {
  const navigate = useNavigate();
  const { refreshUnreadCount } = useOutletContext() || {};
  const { success, error: showError } = useToast();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await notificationService.getNotifications({ page, limit: 15 });
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
      if (refreshUnreadCount) refreshUnreadCount();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load management notifications.'));
    } finally {
      setLoading(false);
    }
  }, [page, refreshUnreadCount]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      loadNotifications();
    } catch (err) {
      showError(getApiErrorMessage(err));
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      success('All notifications marked as read.');
      loadNotifications();
    } catch (err) {
      showError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Management Notifications"
        subtitle={`New student complaints, meal feedback alerts, and activity updates (${unreadCount} unread).`}
        action={
          unreadCount > 0 && (
            <button type="button" onClick={handleMarkAllRead} className="btn-secondary">
              <CheckCheck size={16} /> Mark All Read
            </button>
          )
        }
      />

      {loading ? (
        <SkeletonLoader rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadNotifications} />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="All caught up"
          description="New complaints and feedback submissions from students will appear here."
        />
      ) : (
        <>
          <div className="space-y-3">
            {notifications.map((n) => (
              <NotificationItem
                key={n._id}
                notification={n}
                onMarkRead={handleMarkRead}
                onNavigate={(notif) => {
                  if (notif.relatedComplaintId) {
                    navigate(`/management/complaints/${notif.relatedComplaintId}`);
                  }
                }}
              />
            ))}
          </div>
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
