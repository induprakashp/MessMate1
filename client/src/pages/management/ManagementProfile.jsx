import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, Save, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { userService } from '../../services/userService';
import { formatDate, getApiErrorMessage } from '../../utils/formatters';
import { validatePasswordStrength } from '../../utils/validators';
import PageHeader from '../../components/PageHeader';
import FormInput from '../../components/FormInput';
import ConfirmationDialog from '../../components/ConfirmationDialog';

export default function ManagementProfile() {
  const { user, setUser, logout } = useAuth();
  const { success, error: showError } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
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
    if (name.trim().length < 2) {
      showError('Name must be at least 2 characters.');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await userService.updateProfile({ name: name.trim(), phone: phone.trim() });
      setUser(res.data.user);
      success('Management profile updated.');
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
      success('Password changed successfully.');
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
        title="Management Profile"
        subtitle="Manage your hostel administration account details and security."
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

      <div className="card flex flex-wrap items-center justify-between gap-4 bg-amber-50/50 border-amber-200/70">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-ink">{user?.name}</h2>
            <p className="text-xs text-muted">
              Role: <span className="font-semibold uppercase text-primary-dark">{user?.role}</span> •{' '}
              {user?.email}
            </p>
          </div>
        </div>
        <div className="text-xs text-muted">
          Account created: <span className="font-semibold text-ink">{formatDate(user?.createdAt)}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleProfileSave} className="card space-y-4">
          <h3 className="text-base font-bold text-ink">Account Details</h3>
          <FormInput
            label="Full Name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <FormInput label="Email Address" name="email" value={user?.email || ''} disabled />
          <FormInput
            label="Role"
            name="role"
            value="Hostel Management"
            disabled
            helperText="Account role cannot be modified through profile settings."
          />
          <FormInput
            label="Contact Phone"
            name="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Optional phone number"
          />
          <button type="submit" disabled={savingProfile} className="btn-primary w-full">
            <Save size={16} />
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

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
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      <ConfirmationDialog
        isOpen={logoutConfirm}
        onClose={() => setLogoutConfirm(false)}
        onConfirm={handleLogout}
        title="Confirm Logout"
        message="Are you sure you want to log out of the Hostel Management Portal?"
        confirmLabel="Logout"
        variant="danger"
      />
    </div>
  );
}
