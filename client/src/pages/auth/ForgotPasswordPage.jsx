import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck, ArrowLeft } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import FormInput from '../../components/FormInput';
import { authService } from '../../services/authService';
import { useToast } from '../../hooks/useToast';
import { getApiErrorMessage } from '../../utils/formatters';
import { validateEmail } from '../../utils/validators';

export default function ForgotPasswordPage() {
  const { success, error: showError } = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.forgotPassword(email.trim());
      setSubmittedInfo(res);
      success('Password reset instructions processed.');
    } catch (err) {
      showError(getApiErrorMessage(err));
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
          <h1 className="text-2xl font-bold text-ink">Forgot Password</h1>
          <p className="mt-1 text-sm text-muted">
            Enter your registered email address and we&apos;ll send a reset link.
          </p>

          {submittedInfo ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-primary/25 bg-primary-light/50 p-4 text-sm text-ink">
                <div className="flex items-center gap-2 font-semibold text-primary-dark">
                  <MailCheck size={18} /> Request Received
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink">
                  {submittedInfo.message}
                </p>
                {submittedInfo.devInfo?.note && (
                  <p className="mt-2 rounded-lg bg-white/80 p-2 text-xs text-muted">
                    {submittedInfo.devInfo.note}
                  </p>
                )}
              </div>
              <Link to="/login" className="btn-secondary w-full">
                <ArrowLeft size={16} /> Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <FormInput
                label="Email Address"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                error={error}
                required
              />
              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                {submitting ? 'Sending...' : 'Send Reset Link'}
              </button>
              <div className="text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <ArrowLeft size={13} /> Back to Login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
