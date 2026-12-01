// Change password. Forced on first sign-in with a manager-issued temporary
// password; also reachable any time from the sidebar.
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { changePassword } from '../api';
import { homeFor } from '../components/ProtectedRoute';
import { Banner, Button, useToast, useDocumentTitle } from '../components/ui';
import Icon from '../components/Icon';

function strength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

export default function ChangePasswordPage() {
  useDocumentTitle('Change password');
  const { user, loading, isAuthenticated, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);

  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  const forced = !!user.mustChangePassword;

  const tooShort = next.length > 0 && next.length < 8;
  const mismatch = confirm.length > 0 && confirm !== next;
  const s = strength(next);
  const label = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong'][s];
  const color = s <= 1 ? 'var(--danger)' : s <= 2 ? 'var(--warning)' : 'var(--success)';
  const valid = current && next.length >= 8 && next === confirm;

  const submit = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) return;
    setSaving(true);
    setError('');
    try {
      await changePassword(current, next);
      updateUser({ mustChangePassword: false });
      toast('Password updated');
      navigate(homeFor(user), { replace: true });
    } catch (err) {
      setError(err.message || 'Could not change the password.');
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20 }}>
      <div className="card" style={{ width: '100%', maxWidth: 440, padding: 28 }}>
        <div className="brand" style={{ padding: 0, color: 'var(--ink)', marginBottom: 20 }}>
          <span className="brand-mark"><Icon name="utensils" size={18} /></span>
          Restaurant Orders
        </div>
        <h1 style={{ fontSize: '1.4rem' }}>{forced ? `Welcome, ${user.name.split(' ')[0]}!` : 'Change password'}</h1>
        <p className="muted" style={{ margin: '6px 0 20px' }}>
          {forced
            ? 'Your manager gave you a temporary password. Choose your own password to continue. Only you will know it.'
            : 'Choose a new password for your account.'}
        </p>

        {error && <Banner type="error">{error}</Banner>}

        <form onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="cur">{forced ? 'Temporary password' : 'Current password'}</label>
            <input id="cur" className="input" type={show ? 'text' : 'password'} autoComplete="current-password"
              value={current} onChange={(e) => setCurrent(e.target.value)} autoFocus
              aria-invalid={touched && !current} />
            {touched && !current && <span className="field-error"><Icon name="alert" size={14} />Enter your {forced ? 'temporary' : 'current'} password</span>}
          </div>
          <div className="field">
            <label htmlFor="new">New password</label>
            <input id="new" className="input" type={show ? 'text' : 'password'} autoComplete="new-password"
              value={next} onChange={(e) => setNext(e.target.value)} aria-describedby="new-help" aria-invalid={tooShort} />
            {next && (
              <div className="row" style={{ gap: 8 }} id="new-help">
                <span className="bar-track" style={{ flex: 1, height: 6 }}>
                  <span className="bar-fill" style={{ width: `${(s / 5) * 100}%`, background: color }} />
                </span>
                <span className="hint" style={{ color, fontWeight: 600 }}>{label}</span>
              </div>
            )}
            <span className="hint">At least 8 characters. A short sentence is easy to remember.</span>
          </div>
          <div className="field">
            <label htmlFor="conf">Type it again</label>
            <input id="conf" className="input" type={show ? 'text' : 'password'} autoComplete="new-password"
              value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-invalid={mismatch} />
            {mismatch && <span className="field-error"><Icon name="alert" size={14} />The two passwords don't match</span>}
          </div>
          <label className="row" style={{ gap: 8, marginBottom: 18, cursor: 'pointer' }}>
            <input type="checkbox" className="check" checked={show} onChange={(e) => setShow(e.target.checked)} />
            <span className="muted">Show passwords</span>
          </label>
          <Button type="submit" className="btn-primary btn-lg btn-block" loading={saving} disabled={!valid}>
            {forced ? 'Save and continue' : 'Update password'}
          </Button>
        </form>

        <div className="row" style={{ justifyContent: 'center', marginTop: 16 }}>
          {forced ? (
            <button className="linkish" onClick={async () => { await logout(); navigate('/login'); }}>Sign out</button>
          ) : (
            <Link to={homeFor(user)} className="linkish">Cancel</Link>
          )}
        </div>
      </div>
    </div>
  );
}
