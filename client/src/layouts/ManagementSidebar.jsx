import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Utensils,
  MessageSquareText,
  ShieldAlert,
  BarChart3,
  Bell,
  UserCog,
  LogOut,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

export const MANAGEMENT_NAV_ITEMS = [
  { to: '/management/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/management/meals', label: 'Meal Management', icon: Utensils },
  { to: '/management/feedback', label: 'Student Feedback', icon: MessageSquareText },
  { to: '/management/complaints', label: 'Complaint Management', icon: ShieldAlert },
  { to: '/management/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/management/notifications', label: 'Notifications', icon: Bell },
  { to: '/management/profile', label: 'Profile', icon: UserCog },
];

export default function ManagementSidebar({ onLogout, onItemClick }) {
  return (
    <aside className="flex h-full w-64 flex-col border-r border-gray-200/80 bg-white">
      <div className="flex h-16 items-center border-b border-gray-100 px-5">
        <BrandLogo to="/management/dashboard" />
      </div>

      <div className="px-4 py-3">
        <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-800">
          Hostel Management
        </span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-1">
        {MANAGEMENT_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onItemClick}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-muted hover:bg-primary-light/60 hover:text-primary-dark'
              }`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-gray-100 p-3">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-danger transition hover:bg-red-50"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
