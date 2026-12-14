import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Eye, EyeOff, KeyRound } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import FormInput from '../../components/FormInput';
import { authService } from '../../services/authService';
import { useToast } from '../../hooks/useToast';
import { getApiErrorMessage } from '../../utils/formatters';
import { validatePasswordStrength } from '../../utils/validators';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { success, error: showError } = useToast();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    const pwdErr = validatePasswordStrength(password);
    if (pwdErr) nextErrors.password = pwdErr;
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await authService.resetPassword({ token, password });
      success('Password reset successful! Please sign in with your new password.');
      navigate('/login', { replace: true });
    } catch (err) {
      showError(getApiErrorMessage(err, 'Unable to reset password. Link may be expired.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <BrandLogo to="/" />
        </div>

        <div className="card p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-ink">Set New Password</h1>
            <p className="mt-1 text-sm text-muted">
              Choose a strong password for your MessMate account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput
              label="New Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 chars, uppercase, lowercase, number"
              error={errors.password}
              required
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="text-muted hover:text-ink"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              }
            />
            <FormInput
              label="Confirm New Password"
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              error={errors.confirmPassword}
              required
            />
            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              <KeyRound size={16} />
              {submitting ? 'Updating Password...' : 'Reset Password'}
            </button>
          </form>

          <div className="mt-4 text-center text-xs">
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
