import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import FormInput from '../../components/FormInput';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getApiErrorMessage } from '../../utils/formatters';

export default function ManagementLoginPage() {
  const { loginManagement } = useAuth();
  const { success, error: showError } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!email.trim() || !password) {
      setFormError('Management email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      await loginManagement({
        email: email.trim(),
        password,
        rememberMe,
      });
      success('Signed in to Hostel Management Portal.');
      navigate('/management/dashboard', { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Invalid management credentials.');
      setFormError(msg);
      showError(msg);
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

        <div className="card border-primary/20 p-6 sm:p-8">
          <div className="mb-6 text-center">
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              <ShieldCheck size={14} /> Authorized Hostel Staff Only
            </span>
            <h1 className="text-2xl font-bold text-ink">Management Login</h1>
            <p className="mt-1 text-sm text-muted">
              Monitor meal ratings, manage menus, and resolve student complaints.
            </p>
          </div>

          {formError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-danger">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput
              label="Management Email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@messmate.edu"
              required
            />

            <FormInput
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter management password"
              required
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-muted hover:text-ink"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              }
            />

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                Keep me signed in
              </label>
              <Link to="/forgot-password" className="font-semibold text-primary hover:underline">
                Forgot password?
              </Link>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Verifying...' : 'Sign In as Management'}
            </button>
          </form>

          <div className="mt-6 border-t border-gray-100 pt-4 text-center text-xs text-muted">
            <p className="mb-2">
              Management accounts are provisioned by system administrators only.
            </p>
            <Link to="/login" className="font-semibold text-primary hover:underline">
              ← Switch to Student Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
