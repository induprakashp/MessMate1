import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Star,
  AlertTriangle,
  MessageSquareHeart,
  ClipboardList,
  UserCircle,
  LogOut,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

export const STUDENT_NAV_ITEMS = [
  { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/student/menu', label: "Today's Menu", icon: UtensilsCrossed },
  { to: '/student/feedback/new', label: 'Meal Feedback', icon: Star },
  { to: '/student/complaint/new', label: 'Submit Complaint', icon: AlertTriangle },
  { to: '/student/feedback', label: 'My Feedback', icon: MessageSquareHeart, end: true },
  { to: '/student/complaints', label: 'My Complaints', icon: ClipboardList, end: false },
  { to: '/student/profile', label: 'Profile', icon: UserCircle },
];

export default function StudentSidebar({ onLogout, onItemClick }) {
  return (
    <aside className="flex h-full w-64 flex-col border-r border-gray-200/80 bg-white">
      <div className="flex h-16 items-center border-b border-gray-100 px-5">
        <BrandLogo to="/student/dashboard" />
      </div>

      <div className="px-4 py-3">
        <span className="inline-flex items-center rounded-full bg-primary-light px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-primary-dark">
          Student Portal
        </span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-1">
        {STUDENT_NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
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
