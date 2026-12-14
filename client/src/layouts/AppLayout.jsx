import { useCallback, useEffect, useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { notificationService } from '../services/notificationService';
import Navbar from './Navbar';
import MobileNavigation from './MobileNavigation';

export default function AppLayout({ SidebarComponent, notificationsPath, profilePath }) {
  const { logout } = useAuth();
  const { info } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadUnreadCount = useCallback(async () => {
    try {
      const data = await notificationService.getNotifications({ limit: 1 });
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // Ignore background poll error
    }
  }, []);

  useEffect(() => {
    loadUnreadCount();
    const interval = setInterval(loadUnreadCount, 60000);
    return () => clearInterval(interval);
  }, [loadUnreadCount, location.pathname]);

  const handleLogout = async () => {
    await logout();
    info('You have been logged out.');
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-surface text-ink">
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64">
        <SidebarComponent onLogout={handleLogout} />
      </div>

      <MobileNavigation isOpen={mobileOpen} onClose={() => setMobileOpen(false)}>
        <SidebarComponent
          onLogout={() => {
            setMobileOpen(false);
            handleLogout();
          }}
          onItemClick={() => setMobileOpen(false)}
        />
      </MobileNavigation>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <Navbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          unreadCount={unreadCount}
          notificationsPath={notificationsPath}
          profilePath={profilePath}
          onLogout={handleLogout}
        />
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet context={{ refreshUnreadCount: loadUnreadCount }} />
        </main>
      </div>
    </div>
  );
}
