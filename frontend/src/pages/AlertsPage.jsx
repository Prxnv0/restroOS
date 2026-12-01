// Late orders (slow-order alerts).
// v1: titled "Alerts", identified each order by a truncated UUID
// ("Order 3f9a2c1d"), had no link to the order, and a red "Dismiss" button
// with no explanation of what dismissing does.
// v2: plain-language title, table number first, waiting time, a direct
// "Open order" action and a clear note on when a dismissed alert comes back.
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchAlerts, dismissAlert } from '../api';
import Icon from '../components/Icon';
import { AgePill, Banner, Button, EmptyState, SkeletonRows, StatusBadge, useToast, useDocumentTitle } from '../components/ui';
import { timeAgo, LATE_MINUTES } from '../lib/format';

export default function AlertsPage() {
  useDocumentTitle('Late orders');
  const toast = useToast();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dismissing, setDismissing] = useState('');

  const load = () => fetchAlerts()
    .then((r) => { setAlerts(r.alerts.sort((a, b) => b.age_minutes - a.age_minutes)); setError(''); })
    .catch((e) => setError(e.message || 'Could not load late orders.'))
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const dismiss = async (a) => {
    setDismissing(a.id);
    try {
      await dismissAlert(a.id);
      setAlerts((list) => list.filter((x) => x.id !== a.id));
      toast(`Hidden for now. Table ${a.table_number} will show again if it's still waiting in ${LATE_MINUTES} min.`);
    } catch (err) {
      toast(err.message || 'Could not dismiss', { type: 'error' });
    } finally {
      setDismissing('');
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Late orders</h1>
          <p className="sub">Orders still not ready after {LATE_MINUTES} minutes, longest wait first.</p>
        </div>
        <Link to="/board" className="btn"><Icon name="board" size={18} /> Kitchen board</Link>
      </div>

      {error && <Banner type="error">{error}</Banner>}

      <div className="card">
        {loading ? <SkeletonRows rows={3} /> : alerts.length === 0 ? (
          <EmptyState icon="checkCircle" title="Nothing is running late">
            Every open order has been waiting less than {LATE_MINUTES} minutes.
          </EmptyState>
        ) : (
          <>
            <p className="hint" style={{ marginBottom: 12 }}>
              <Icon name="info" size={14} /> "Not now" hides an alert for {LATE_MINUTES} minutes. If the order is still waiting after that, it comes back.
            </p>
            {alerts.map((a) => (
              <div key={a.id} className="alert-card">
                <span className="table-tile" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>{a.table_number}</span>
                <div style={{ flex: '1 1 220px' }}>
                  <div className="row" style={{ gap: 8 }}>
                    <b style={{ fontSize: '1.05rem' }}>Table {a.table_number}</b>
                    <StatusBadge status={a.status} />
                    <AgePill minutes={a.age_minutes} />
                  </div>
                  <div className="hint" style={{ marginTop: 4 }}>
                    Flagged {timeAgo(a.triggered_at)}
                    {a.last_dismissed_at && <> · last hidden {timeAgo(a.last_dismissed_at)}</>}
                  </div>
                </div>
                <div className="row">
                  <Button className="btn-ghost btn-sm" loading={dismissing === a.id} onClick={() => dismiss(a)}>Not now</Button>
                  <Link to={`/orders/${a.order_id}`} className="btn btn-primary btn-sm">Open order <Icon name="arrowRight" size={16} /></Link>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </>
  );
}
