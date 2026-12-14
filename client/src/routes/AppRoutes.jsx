import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import StudentLayout from '../layouts/StudentLayout';
import ManagementLayout from '../layouts/ManagementLayout';

import LandingPage from '../pages/auth/LandingPage';
import RegisterPage from '../pages/auth/RegisterPage';
import LoginPage from '../pages/auth/LoginPage';
import ManagementLoginPage from '../pages/auth/ManagementLoginPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';
import UnauthorizedPage from '../pages/auth/UnauthorizedPage';
import NotFoundPage from '../pages/auth/NotFoundPage';

import StudentDashboard from '../pages/student/StudentDashboard';
import TodaysMenu from '../pages/student/TodaysMenu';
import SubmitFeedback from '../pages/student/SubmitFeedback';
import SubmitComplaint from '../pages/student/SubmitComplaint';
import MyFeedback from '../pages/student/MyFeedback';
import MyComplaints from '../pages/student/MyComplaints';
import ComplaintDetails from '../pages/student/ComplaintDetails';
import StudentNotifications from '../pages/student/StudentNotifications';
import StudentProfile from '../pages/student/StudentProfile';

import ManagementDashboard from '../pages/management/ManagementDashboard';
import MealManagement from '../pages/management/MealManagement';
import ManagementFeedback from '../pages/management/ManagementFeedback';
import FeedbackDetails from '../pages/management/FeedbackDetails';
import ComplaintManagement from '../pages/management/ComplaintManagement';
import ManagementComplaintDetails from '../pages/management/ManagementComplaintDetails';
import ReportsAnalytics from '../pages/management/ReportsAnalytics';
import ManagementNotifications from '../pages/management/ManagementNotifications';
import ManagementProfile from '../pages/management/ManagementProfile';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public & Authentication Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/management/login" element={<ManagementLoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Student Module Routes */}
        <Route
          path="/student"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute allowedRoles={['student']}>
                <StudentLayout />
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/student/dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="menu" element={<TodaysMenu />} />
          <Route path="feedback/new" element={<SubmitFeedback />} />
          <Route path="complaint/new" element={<SubmitComplaint />} />
          <Route path="feedback" element={<MyFeedback />} />
          <Route path="complaints" element={<MyComplaints />} />
          <Route path="complaints/:id" element={<ComplaintDetails />} />
          <Route path="notifications" element={<StudentNotifications />} />
          <Route path="profile" element={<StudentProfile />} />
        </Route>

        {/* Management Module Routes */}
        <Route
          path="/management"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute allowedRoles={['management']}>
                <ManagementLayout />
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/management/dashboard" replace />} />
          <Route path="dashboard" element={<ManagementDashboard />} />
          <Route path="meals" element={<MealManagement />} />
          <Route path="feedback" element={<ManagementFeedback />} />
          <Route path="feedback/:id" element={<FeedbackDetails />} />
          <Route path="complaints" element={<ComplaintManagement />} />
          <Route path="complaints/:id" element={<ManagementComplaintDetails />} />
          <Route path="reports" element={<ReportsAnalytics />} />
          <Route path="notifications" element={<ManagementNotifications />} />
          <Route path="profile" element={<ManagementProfile />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
