import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import FormInput from '../../components/FormInput';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getApiErrorMessage } from '../../utils/formatters';
import {
  getPasswordStrengthScore,
  validateEmail,
  validatePasswordStrength,
} from '../../utils/validators';

export default function RegisterPage() {
  const { registerStudent } = useAuth();
  const { success, error: showError } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    studentId: '',
    email: '',
    phone: '',
    hostel: '',
    roomNumber: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const strengthScore = getPasswordStrengthScore(form.password);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (form.name.trim().length < 2) nextErrors.name = 'Please enter your full name';
    if (form.studentId.trim().length < 2) {
      nextErrors.studentId = 'Student ID / Roll number is required';
    }
    if (!validateEmail(form.email)) nextErrors.email = 'Please enter a valid email address';
    if (form.hostel.trim().length < 2) nextErrors.hostel = 'Hostel name is required';
    const pwdErr = validatePasswordStrength(form.password);
    if (pwdErr) nextErrors.password = pwdErr;
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }
    if (!form.agreeTerms) {
      nextErrors.agreeTerms = 'Please accept the terms and hostel feedback guidelines';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await registerStudent({
        name: form.name.trim(),
        studentId: form.studentId.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        hostel: form.hostel.trim(),
        roomNumber: form.roomNumber.trim(),
        password: form.password,
      });
      success('Welcome to MessMate! Your student account is ready.');
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      showError(getApiErrorMessage(err, 'Registration failed. Please check your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-xl">
        <div className="mb-6 flex items-center justify-between">
          <BrandLogo to="/" />
          <Link to="/login" className="text-sm font-semibold text-primary hover:underline">
            Already registered? Log in
          </Link>
        </div>

        <div className="card p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-ink">Student Registration</h1>
            <p className="mt-1 text-sm text-muted">
              Create your MessMate student account to rate meals and track food complaints.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                label="Full Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Ananya Sharma"
                error={errors.name}
                required
              />
              <FormInput
                label="Student ID / Roll Number"
                name="studentId"
                value={form.studentId}
                onChange={handleChange}
                placeholder="e.g. 22CS104"
                error={errors.studentId}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                label="Email Address"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="student@college.edu"
                error={errors.email}
                required
              />
              <FormInput
                label="Phone Number (Optional)"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="e.g. 9876543210"
                error={errors.phone}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                label="Hostel Name"
                name="hostel"
                value={form.hostel}
                onChange={handleChange}
                placeholder="e.g. Emerald Hostel"
                error={errors.hostel}
                required
              />
              <FormInput
                label="Block / Room Number (Optional)"
                name="roomNumber"
                value={form.roomNumber}
                onChange={handleChange}
                placeholder="e.g. B-204"
                error={errors.roomNumber}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FormInput
                  label="Password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min 8 chars, A-Z, a-z, 0-9"
                  error={errors.password}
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
                {form.password && (
                  <div className="mt-2 flex items-center gap-1.5">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1.5 flex-1 rounded-full ${
                          strengthScore >= level
                            ? strengthScore >= 4
                              ? 'bg-primary'
                              : 'bg-accent'
                            : 'bg-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <FormInput
                label="Confirm Password"
                name="confirmPassword"
                type={showConfirm ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                error={errors.confirmPassword}
                required
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowConfirm((p) => !p)}
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                    className="text-muted hover:text-ink"
                  >
                    {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                }
              />
            </div>

            <div>
              <label className="flex items-start gap-2.5 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  name="agreeTerms"
                  checked={form.agreeTerms}
                  onChange={handleChange}
                  className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="text-xs leading-relaxed text-muted">
                  I confirm that I am a hostel student and agree to submit honest, constructive meal
                  feedback and genuine food-quality complaints.
                </span>
              </label>
              {errors.agreeTerms && (
                <p className="mt-1 text-xs font-medium text-danger">{errors.agreeTerms}</p>
              )}
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Creating Account...' : 'Create Student Account'}
              {!submitting && <ArrowRight size={16} />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
