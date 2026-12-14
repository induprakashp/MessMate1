import AppLayout from './AppLayout';
import StudentSidebar from './StudentSidebar';

export default function StudentLayout() {
  return (
    <AppLayout
      SidebarComponent={StudentSidebar}
      notificationsPath="/student/notifications"
      profilePath="/student/profile"
    />
  );
}
