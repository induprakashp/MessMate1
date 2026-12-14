import { Menu, Bell, ChevronDown, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';

export default function Navbar({
  onOpenMobileMenu,
  unreadCount = 0,
  notificationsPath,
  profilePath,
  onLogout,
}) {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200/80 bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-xl p-2 text-ink hover:bg-gray-100 lg:hidden"
        >
          <Menu size={22} />
        </button>
        <div className="hidden sm:block">
          <p className="text-xs font-medium text-muted">{todayFormatted}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to={notificationsPath}
          aria-label="Notifications"
          className="relative rounded-xl border border-gray-200 bg-surface p-2 text-ink transition hover:border-primary/40 hover:bg-primary-light/40"
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </Link>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-left transition hover:bg-surface"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-light text-primary-dark">
              <User size={15} />
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-ink leading-tight">{user?.name}</p>
              <p className="text-[11px] text-muted leading-tight">
                {user?.role === 'management' ? 'Management' : user?.studentId || 'Student'}
              </p>
            </div>
            <ChevronDown size={14} className="text-muted" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-gray-100 bg-white p-1.5 shadow-lg">
              <Link
                to={profilePath}
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-surface"
              >
                Profile & Settings
              </Link>
              <Link
                to={notificationsPath}
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-surface"
              >
                Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onLogout();
                }}
                className="mt-1 block w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-danger hover:bg-red-50"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
