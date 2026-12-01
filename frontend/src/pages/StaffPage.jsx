// Staff (manager only): add waiters, hand over sign-in details,
// reset a forgotten password, and deactivate someone who has left.
// In v1 there was no way to do any of this from the app; accounts only
// came from the database seed script.
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchStaff, createStaff, resetStaffPassword, setStaffActive } from '../api';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Tip } from '../components/Help';
import {
  Banner, Button, ConfirmDialog, EmptyState, Modal, SkeletonRows, useToast, useDocumentTitle,
} from '../components/ui';
import { initials, timeAgo, fullDate } from '../lib/format';

export default function StaffPage() {
  useDocumentTitle('Staff');
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [adding, setAdding] = useState(false);
  const [credentials, setCredentials] = useState(null); // { name, email, password, isReset }
  const [confirm, setConfirm] = useState(null);         // { kind, user }
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await fetchStaff();
      setUsers(r.users);
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load staff.');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const active = users.filter((u) => u.isActive);
  const inactive = users.filter((u) => !u.isActive);
  const shown = showInactive ? users : active;

  const doReset = async () => {
    setBusy(true);
    try {
      const r = await resetStaffPassword(confirm.user.id);
      setCredentials({ name: confirm.user.name, email: confirm.user.email, password: r.temporary_password, isReset: true });
      setConfirm(null);
      load();
    } catch (err) {
      toast(err.message || 'Could not reset the password', { type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const doSetActive = async (u, value) => {
    setBusy(true);
    try {
      await setStaffActive(u.id, value);
      setConfirm(null);
      await load();
      toast(value ? `${u.name} can sign in again` : `${u.name} has been deactivated and signed out`, {
        action: value ? undefined : { label: 'Undo', onClick: () => setStaffActive(u.id, true).then(load) },
      });
    } catch (err) {
      toast(err.message || 'Could not update the account', { type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Staff</h1>
          <p className="sub">
            {active.length} active{inactive.length > 0 && <> · {inactive.length} deactivated</>}.
            Add waiters here and give them their sign-in details.
          </p>
        </div>
        <button className="btn btn-primary btn-lg" onClick={() => setAdding(true)}><Icon name="plus" /> Add waiter</button>
      </div>

      <Tip id="staff" title="Adding and removing staff">
        "Add waiter" gives you a temporary password to hand over. The waiter picks their own when they first sign in.
        When someone leaves, deactivate them instead of deleting: their past orders are kept.
      </Tip>

      {error && <Banner type="error">{error}</Banner>}

      <div className="card">
        <div className="row" style={{ marginBottom: 8 }}>
          <span className="spacer" />
          {inactive.length > 0 && (
            <label className="row" style={{ gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" className="check" checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} />
              <span className="muted">Show deactivated ({inactive.length})</span>
            </label>
          )}
        </div>

        {loading ? <SkeletonRows rows={4} /> : shown.length === 0 ? (
          <EmptyState icon="users" title="No staff yet" action={<button className="btn btn-primary" onClick={() => setAdding(true)}>Add the first waiter</button>} />
        ) : shown.map((u) => {
          const isMe = u.id === me?.id;
          const isWaiter = u.role === 'WAITER';
          return (
            <div key={u.id} className="person" style={{ flexWrap: 'wrap', opacity: u.isActive ? 1 : 0.65 }}>
              <span className="avatar">{initials(u.name)}</span>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <div className="row" style={{ gap: 8 }}>
                  <b>{u.name}{isMe && ' (you)'}</b>
                  <span className="role-chip" style={{ background: isWaiter ? 'var(--info-soft)' : 'var(--brand-soft)', color: isWaiter ? 'var(--info)' : 'var(--brand)' }}>
                    {isWaiter ? 'Waiter' : 'Manager'}
                  </span>
                  {!u.isActive && <span className="status st-cancelled">Deactivated</span>}
                  {u.isActive && u.mustChangePassword && (
                    <span className="status st-preparing" title="They haven't signed in and set their own password yet">Waiting for first sign-in</span>
                  )}
                </div>
                <div className="hint">
                  {u.email} · added <span title={fullDate(u.createdAt)}>{timeAgo(u.createdAt)}</span>
                  {u.openOrders > 0 && <> · <Link to={`/orders?waiter=${u.id}&status=OPEN`}>{u.openOrders} open order{u.openOrders > 1 ? 's' : ''}</Link></>}
                </div>
              </div>
              {isWaiter && !isMe && (
                <div className="row">
                  {u.isActive ? (
                    <>
                      <button className="btn btn-ghost btn-sm" onClick={() => setConfirm({ kind: 'reset', user: u })}>
                        <Icon name="refresh" size={16} /> Reset password
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => setConfirm({ kind: 'deactivate', user: u })}>
                        Deactivate
                      </button>
                    </>
                  ) : (
                    <Button className="btn-sm" loading={busy} onClick={() => doSetActive(u, true)}>
                      <Icon name="restore" size={16} /> Reactivate
                    </Button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {adding && (
        <AddWaiterDialog
          onClose={() => setAdding(false)}
          onCreated={(r) => {
            setAdding(false);
            setCredentials({ name: r.user.name, email: r.user.email, password: r.temporary_password });
            load();
          }}
        />
      )}

      {credentials && <CredentialsDialog {...credentials} onClose={() => setCredentials(null)} />}

      {confirm?.kind === 'reset' && (
        <ConfirmDialog
          title={`Reset ${confirm.user.name}'s password?`}
          body="Their current password stops working right away. You'll get a new temporary password to give them, and they'll choose their own when they next sign in."
          confirmLabel="Reset password" loading={busy}
          onConfirm={doReset} onCancel={() => setConfirm(null)}
        />
      )}
      {confirm?.kind === 'deactivate' && (
        <ConfirmDialog
          danger
          title={`Deactivate ${confirm.user.name}?`}
          confirmLabel="Deactivate" loading={busy}
          onConfirm={() => doSetActive(confirm.user, false)} onCancel={() => setConfirm(null)}
          body={(
            <>
              <p>They will be signed out and won't be able to sign in. Their past orders, notes and history are kept. You can reactivate them later.</p>
              {confirm.user.openOrders > 0 && (
                <div style={{ marginTop: 12 }}>
                  <Banner type="warn">
                    <b>{confirm.user.name} still has {confirm.user.openOrders} open order{confirm.user.openOrders > 1 ? 's' : ''}.</b>{' '}
                    Managers can still see and update them. You may want to <Link to={`/orders?waiter=${confirm.user.id}&status=OPEN`}>review them</Link> and add another waiter first.
                  </Banner>
                </div>
              )}
            </>
          )}
        />
      )}
    </>
  );
}

function AddWaiterDialog({ onClose, onCreated }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const nameErr = name.trim().length < 2 ? 'Enter their full name' : '';
  const emailErr = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? 'Enter a valid email, e.g. sam@restaurant.com' : '';

  const submit = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (nameErr || emailErr) return;
    setSaving(true);
    setError('');
    try {
      onCreated(await createStaff({ name: name.trim(), email: email.trim() }));
    } catch (err) {
      setError(err.message || 'Could not add the waiter.');
      setSaving(false);
    }
  };

  return (
    <Modal title="Add a waiter" onClose={onClose}>
      <p className="muted">We'll create a temporary password for you to give them. They choose their own the first time they sign in.</p>
      <form onSubmit={submit} noValidate style={{ marginTop: 16 }}>
        {error && <Banner type="error">{error}</Banner>}
        <div className="field">
          <label htmlFor="s-name">Full name</label>
          <input id="s-name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80}
            placeholder="e.g. Sam Patel" autoComplete="off" aria-invalid={touched && !!nameErr} />
          {touched && nameErr && <span className="field-error"><Icon name="alert" size={14} />{nameErr}</span>}
        </div>
        <div className="field">
          <label htmlFor="s-email">Email (used to sign in)</label>
          <input id="s-email" className="input" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="sam@restaurant.com" autoComplete="off" aria-invalid={touched && !!emailErr} />
          {touched && emailErr && <span className="field-error"><Icon name="alert" size={14} />{emailErr}</span>}
        </div>
        <div className="dialog-actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <Button type="submit" className="btn-primary" loading={saving}>Add waiter</Button>
        </div>
      </form>
    </Modal>
  );
}

// Shown once: the temporary password is not stored anywhere readable.
function CredentialsDialog({ name, email, password, isReset, onClose }) {
  const toast = useToast();
  const text = `Restaurant Orders sign-in\nEmail: ${email}\nTemporary password: ${password}\nYou'll be asked to choose your own password when you sign in.`;
  const copy = async (value, what) => {
    try {
      await navigator.clipboard.writeText(value);
      toast(`${what} copied`);
    } catch {
      toast('Copy failed. Select the text and copy it instead.', { type: 'error' });
    }
  };
  return (
    <Modal title={isReset ? `New password for ${name}` : `${name} has been added`} onClose={onClose}>
      <Banner type="success">Give these sign-in details to {name.split(' ')[0]}. They'll choose their own password when they sign in.</Banner>
      <div className="card" style={{ background: '#fafaf9', padding: 14 }}>
        <div className="label">Email</div>
        <div className="row" style={{ marginBottom: 10 }}>
          <code style={{ fontSize: '1rem', flex: 1 }}>{email}</code>
          <button className="btn btn-ghost btn-sm" onClick={() => copy(email, 'Email')}>Copy</button>
        </div>
        <div className="label">Temporary password</div>
        <div className="row">
          <code style={{ fontSize: '1.15rem', fontWeight: 700, letterSpacing: '0.04em', flex: 1 }}>{password}</code>
          <button className="btn btn-ghost btn-sm" onClick={() => copy(password, 'Password')}>Copy</button>
        </div>
      </div>
      <p className="hint" style={{ marginTop: 10 }}>
        <Icon name="info" size={14} /> This password is shown only once. If it's lost, use "Reset password" to make a new one.
      </p>
      <div className="dialog-actions">
        <button className="btn" onClick={() => copy(text, 'Sign-in details')}><Icon name="note" size={16} /> Copy all</button>
        <button className="btn btn-primary" onClick={onClose}>Done</button>
      </div>
    </Modal>
  );
}
