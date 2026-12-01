import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../components/ProtectedRoute';
import { Banner, Button, useDocumentTitle } from '../components/ui';
import Icon from '../components/Icon';

const DEMO = [
  { label: 'Manager', email: 'manager@busy-demo.com', note: 'Menu, dashboard, all orders' },
  { label: 'Waiter', email: 'waiter1@busy-demo.com', note: 'Take and track orders' },
];

// Turn raw server errors into plain language that says what to do next.
function friendly(msg = '') {
  if (/deactivated/i.test(msg)) return 'This account has been deactivated. Please speak to your manager.';
  if (/expired/i.test(msg)) return 'Your session has expired. Please sign in again.';
  if (/invalid|credential|password|unauthor/i.test(msg)) return "That email and password don't match. Check for typos and try again.";
  if (/fetch|network|failed to/i.test(msg)) return "Can't reach the server. Check your connection and try again in a moment.";
  return msg || 'Sign in failed. Please try again.';
}

export default function LoginPage() {
  useDocumentTitle('Sign in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Why we were sent here (session expired / account deactivated), if anything.
  const reason = new URLSearchParams(location.search).get('reason');
  const [error, setError] = useState(reason ? friendly(reason) : '');

  if (isAuthenticated) return <Navigate to={homeFor(user)} replace />;

  const doLogin = async (em, pw) => {
    setError('');
    setSubmitting(true);
    const res = await login(em.trim(), pw);
    setSubmitting(false);
    if (res.ok) {
      // Return to the page the user originally asked for, else their role's home.
      const from = location.state?.from?.pathname;
      navigate(from && from !== '/login' ? from : '/', { replace: true });
    } else {
      setError(friendly(res.message));
    }
  };

  return (
    <div className="login">
      <section className="login-art">
        <div className="brand" style={{ padding: 0 }}>
          <span className="brand-mark"><Icon name="utensils" size={18} /></span>
          Restaurant Orders
        </div>
        <div>
          <h1>From table to kitchen, without the paper ticket.</h1>
          <p>Take orders in a few taps, see what the kitchen is working on, and spot late tables before guests have to ask.</p>
          <ul>
            <li><Icon name="table" /> Pick a table, tap the dishes, send</li>
            <li><Icon name="board" /> Live kitchen board for every open order</li>
            <li><Icon name="bell" /> Late orders flagged automatically</li>
          </ul>
        </div>
        <p className="art-foot hint" style={{ color: '#a8a29e' }}>v2 · usability redesign</p>
      </section>

      <section className="login-form">
        <div className="login-box">
          <h2>Welcome back</h2>
          <p className="muted" style={{ margin: '6px 0 24px' }}>Sign in with your staff account.</p>

          {error && <Banner type="error">{error}</Banner>}

          <form onSubmit={(e) => { e.preventDefault(); doLogin(email, password); }} noValidate>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email" className="input" type="email" inputMode="email"
                value={email} onChange={(e) => setEmail(e.target.value)}
                autoComplete="username" placeholder="you@restaurant.com" required autoFocus
              />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <div className="pw-wrap">
                <input
                  id="password" className="input" type={showPw ? 'text' : 'password'}
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password" required
                />
                <button type="button" className="linkish" onClick={() => setShowPw((s) => !s)} aria-pressed={showPw}>
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            <Button type="submit" className="btn-primary btn-lg btn-block" loading={submitting} disabled={!email || !password}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <div className="demo">
            <div className="label">Demo accounts</div>
            <p className="hint">One tap signs you in (password: password123).</p>
            <div className="demo-btns">
              {DEMO.map((d) => (
                <button
                  key={d.email} type="button" className="btn demo-btn" disabled={submitting}
                  onClick={() => { setEmail(d.email); setPassword('password123'); doLogin(d.email, 'password123'); }}
                >
                  {d.label}
                  <small>{d.note}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
