import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import Icon from '../components/Icon.jsx';
import { InlineError, Spinner } from '../components/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const DEMO_PASSWORD = 'CampusRide@123';

export default function Login() {
  const { user, login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const goNext = () => {
    const from = location.state?.from;
    navigate(from && typeof from === 'string' ? from : '/dashboard', { replace: true });
  };

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setBusy('form');
    try {
      const signedIn = await login(email.trim(), password, remember);
      toast(`Welcome back, ${signedIn.fullName.split(' ')[0]}!`);
      goNext();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy('');
    }
  };

  const demoLogin = async (demoEmail) => {
    setError('');
    setBusy(demoEmail);
    try {
      const signedIn = await login(demoEmail, DEMO_PASSWORD, true);
      toast(`Signed in as ${signedIn.fullName} (${signedIn.role} demo).`);
      navigate('/dashboard');
    } catch (demoError) {
      setError(demoError.message);
    } finally {
      setBusy('');
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage rides, bookings and cost calculations."
      footer={
        <span>
          New to CampusRide? <Link to="/register">Create a free account</Link>
        </span>
      }
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        <InlineError>{error}</InlineError>

        <label className="field">
          <span>Email address</span>
          <div className="input-icon">
            <Icon name="mail" size={17} />
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@university.edu"
            />
          </div>
        </label>

        <label className="field">
          <span>Password</span>
          <div className="input-icon">
            <Icon name="lock" size={17} />
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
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

        <div className="auth-row">
          <label className="check">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
            <span>Remember me</span>
          </label>
          <span className="auth-hint">Sessions last 7 days</span>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={Boolean(busy)}>
          {busy === 'form' ? <Spinner size={16} /> : <Icon name="logout" size={16} />}
          Sign in
        </button>
      </form>

      <div className="demo-block">
        <div className="demo-block-head">
          <span>Demo logins</span>
          <em>one click, real sign-in</em>
        </div>
        <div className="demo-block-actions">
          <button
            type="button"
            className="btn btn-demo-dark"
            onClick={() => demoLogin('demo.driver@campusride.test')}
            disabled={Boolean(busy)}
          >
            {busy === 'demo.driver@campusride.test' ? <Spinner size={14} /> : <Icon name="car" size={16} />}
            Demo Driver
          </button>
          <button
            type="button"
            className="btn btn-demo-dark"
            onClick={() => demoLogin('demo.passenger@campusride.test')}
            disabled={Boolean(busy)}
          >
            {busy === 'demo.passenger@campusride.test' ? <Spinner size={14} /> : <Icon name="ticket" size={16} />}
            Demo Passenger
          </button>
        </div>
        <p className="demo-credentials">Password for both: CampusRide@123</p>
      </div>

      <Link to="/" className="back-home">
        <Icon name="arrowRight" size={15} /> Back to homepage
      </Link>
    </AuthShell>
  );
}
