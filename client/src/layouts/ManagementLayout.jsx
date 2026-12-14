import AppLayout from './AppLayout';
import ManagementSidebar from './ManagementSidebar';

export default function ManagementLayout() {
  return (
    <AppLayout
      SidebarComponent={ManagementSidebar}
      notificationsPath="/management/notifications"
      profilePath="/management/profile"
    />
  );
}
