import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import Icon from '../components/Icon.jsx';
import { InlineError, Spinner } from '../components/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Register() {
  const { user, register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole = searchParams.get('role') === 'driver' ? 'driver' : 'passenger';

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    university: '',
    studentId: '',
    department: '',
    role: initialRole,
    terms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const update = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');

    if (
      !form.fullName.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.confirmPassword ||
      !form.phone.trim() ||
      !form.university.trim() ||
      !form.studentId.trim() ||
      !form.department.trim()
    ) {
      setError('Please fill in every field before creating your account.');
      return;
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match. Please re-enter them.');
      return;
    }
    if (!form.terms) {
      setError('Please accept the campus community guidelines to continue.');
      return;
    }

    setBusy(true);
    try {
      const created = await register(
        {
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone.trim(),
          university: form.university.trim(),
          studentId: form.studentId.trim(),
          department: form.department.trim(),
          role: form.role,
        },
        true
      );
      toast(`Welcome to CampusRide, ${created.fullName.split(' ')[0]}!`);
      navigate('/dashboard', { replace: true });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join your campus carpool network in under a minute."
      footer={
        <span>
          Already have an account? <Link to="/login">Sign in</Link>
        </span>
      }
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        <InlineError>{error}</InlineError>

        <fieldset className="role-picker">
          <legend>I want to join as</legend>
          <div className="role-options">
            <label className={`role-option${form.role === 'passenger' ? ' selected' : ''}`}>
              <input
                type="radio"
                name="role"
                value="passenger"
                checked={form.role === 'passenger'}
                onChange={update('role')}
              />
              <span className="role-icon">
                <Icon name="ticket" size={20} />
              </span>
              <strong>Passenger</strong>
              <span>Find rides and book seats</span>
            </label>
            <label className={`role-option${form.role === 'driver' ? ' selected' : ''}`}>
              <input
                type="radio"
                name="role"
                value="driver"
                checked={form.role === 'driver'}
                onChange={update('role')}
              />
              <span className="role-icon">
                <Icon name="car" size={20} />
              </span>
              <strong>Driver</strong>
              <span>Offer seats and manage rides</span>
            </label>
          </div>
        </fieldset>

        <div className="form-grid">
          <label className="field field-full">
            <span>Full name</span>
            <input
              type="text"
              autoComplete="name"
              value={form.fullName}
              onChange={update('fullName')}
              placeholder="Meera Patel"
            />
          </label>

          <label className="field">
            <span>Email address</span>
            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={update('email')}
              placeholder="you@university.edu"
            />
          </label>

          <label className="field">
            <span>Phone number</span>
            <input
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={update('phone')}
              placeholder="+91 98765 43210"
            />
          </label>

          <label className="field">
            <span>Password</span>
            <div className="input-icon">
              <Icon name="lock" size={17} />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={form.password}
                onChange={update('password')}
                placeholder="At least 6 characters"
              />
              <button
                type="button"
                className="input-action"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
              </button>
            </div>
          </label>

          <label className="field">
            <span>Confirm password</span>
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={update('confirmPassword')}
              placeholder="Repeat your password"
            />
          </label>

          <label className="field">
            <span>University</span>
            <input
              type="text"
              value={form.university}
              onChange={update('university')}
              placeholder="Greenfield University"
            />
          </label>

          <label className="field">
            <span>Student ID</span>
            <input
              type="text"
              value={form.studentId}
              onChange={update('studentId')}
              placeholder="CR-2026-001"
            />
          </label>

          <label className="field field-full">
            <span>Department</span>
            <input
              type="text"
              value={form.department}
              onChange={update('department')}
              placeholder="Computer Science"
            />
          </label>
        </div>

        <label className="check">
          <input type="checkbox" checked={form.terms} onChange={update('terms')} />
          <span>I agree to the campus community guidelines and to share ride costs fairly.</span>
        </label>

        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? <Spinner size={16} /> : <Icon name="user" size={16} />}
          Create free account
        </button>
      </form>

      <Link to="/" className="back-home">
        <Icon name="arrowRight" size={15} /> Back to homepage
      </Link>
    </AuthShell>
  );
}
