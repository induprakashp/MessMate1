import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, Save, UserCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { userService } from '../../services/userService';
import { formatDate, getApiErrorMessage } from '../../utils/formatters';
import { validatePasswordStrength } from '../../utils/validators';
import PageHeader from '../../components/PageHeader';
import FormInput from '../../components/FormInput';
import ConfirmationDialog from '../../components/ConfirmationDialog';

export default function StudentProfile() {
  const { user, setUser, logout } = useAuth();
  const { success, error: showError } = useToast();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    hostel: user?.hostel || '',
    roomNumber: user?.roomNumber || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [logoutConfirm, setLogoutConfirm] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (profileForm.name.trim().length < 2 || profileForm.hostel.trim().length < 2) {
      showError('Full name and hostel name are required.');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await userService.updateProfile(profileForm);
      setUser(res.data.user);
      success('Profile updated successfully.');
    } catch (err) {
      showError(getApiErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const pwdErr = validatePasswordStrength(passwordForm.newPassword);
    if (pwdErr) {
      showError(pwdErr);
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showError('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await userService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      success('Password updated successfully.');
    } catch (err) {
      showError(getApiErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Profile & Settings"
        subtitle="Manage your hostel contact details and account security."
        action={
          <button
            type="button"
            onClick={() => setLogoutConfirm(true)}
            className="btn-secondary text-danger border-red-200 hover:bg-red-50"
          >
            <LogOut size={16} /> Logout
          </button>
        }
      />

      <div className="card flex flex-wrap items-center justify-between gap-4 bg-primary-light/30">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white">
            <UserCircle size={26} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-ink">{user?.name}</h2>
            <p className="text-xs text-muted">
              Student ID: <span className="font-semibold text-ink">{user?.studentId || '—'}</span> •{' '}
              {user?.email}
            </p>
          </div>
        </div>
        <div className="text-xs text-muted">
          Member since <span className="font-semibold text-ink">{formatDate(user?.createdAt)}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Edit Profile */}
        <form onSubmit={handleProfileSave} className="card space-y-4">
          <h3 className="text-base font-bold text-ink">Student Information</h3>

          <FormInput
            label="Full Name"
            name="name"
            value={profileForm.name}
            onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
          <FormInput
            label="Student ID / Roll Number"
            name="studentId"
            value={user?.studentId || ''}
            disabled
            helperText="Student ID cannot be changed after registration."
          />
          <FormInput
            label="Email Address"
            name="email"
            value={user?.email || ''}
            disabled
          />
          <FormInput
            label="Phone Number"
            name="phone"
            value={profileForm.phone}
            onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
            placeholder="Optional contact number"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              label="Hostel Name"
              name="hostel"
              value={profileForm.hostel}
              onChange={(e) => setProfileForm((p) => ({ ...p, hostel: e.target.value }))}
              required
            />
            <FormInput
              label="Block / Room Number"
              name="roomNumber"
              value={profileForm.roomNumber}
              onChange={(e) => setProfileForm((p) => ({ ...p, roomNumber: e.target.value }))}
            />
          </div>

          <button type="submit" disabled={savingProfile} className="btn-primary w-full">
            <Save size={16} />
            {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
          </button>
        </form>

        {/* Change Password */}
        <form onSubmit={handlePasswordChange} className="card space-y-4 h-fit">
          <h3 className="text-base font-bold text-ink">Change Password</h3>
          <FormInput
            label="Current Password"
            name="currentPassword"
            type="password"
            value={passwordForm.currentPassword}
            onChange={(e) =>
              setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
            }
            required
          />
          <FormInput
            label="New Password"
            name="newPassword"
            type="password"
            value={passwordForm.newPassword}
            onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
            helperText="Min 8 chars with uppercase, lowercase, and a number."
            required
          />
          <FormInput
            label="Confirm New Password"
            name="confirmPassword"
            type="password"
            value={passwordForm.confirmPassword}
            onChange={(e) =>
              setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
            }
            required
          />
          <button type="submit" disabled={savingPassword} className="btn-secondary w-full">
            <KeyRound size={16} />
            {savingPassword ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>
      </div>

      <ConfirmationDialog
        isOpen={logoutConfirm}
        onClose={() => setLogoutConfirm(false)}
        onConfirm={handleLogout}
        title="Confirm Logout"
        message="Are you sure you want to log out of your MessMate student account?"
        confirmLabel="Logout"
        variant="danger"
      />
    </div>
  );
}
