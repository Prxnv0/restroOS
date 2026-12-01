// v1: a single free-text "Table Number" box (typos like "4 " or "t4" created
// orders for tables that don't exist, and nothing warned about a table that
// already had an open order).
// v2: tap a table on a floor grid that shows which tables are busy; "Other"
// still allows custom names like Bar-3.
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createOrder, fetchBoard } from '../api';
import Icon from '../components/Icon';
import { Tip } from '../components/Help';
import { Banner, Button, StatusBadge, useToast, useDocumentTitle } from '../components/ui';
import { timeAgo } from '../lib/format';

const TABLES = Array.from({ length: 12 }, (_, i) => String(i + 1));

export default function NewOrderPage() {
  useDocumentTitle('New order');
  const navigate = useNavigate();
  const toast = useToast();
  const [openOrders, setOpenOrders] = useState([]);
  const [selected, setSelected] = useState('');
  const [custom, setCustom] = useState('');
  const [useCustom, setUseCustom] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchBoard().then((r) => setOpenOrders(r.orders || [])).catch(() => {});
  }, []);

  const busy = useMemo(() => {
    const m = {};
    openOrders.forEach((o) => { if (!m[o.tableNumber]) m[o.tableNumber] = o; });
    return m;
  }, [openOrders]);

  const table = (useCustom ? custom : selected).trim();
  const existing = table ? busy[table] : null;

  const handleCreate = async () => {
    if (!table) { setError('Choose a table first.'); return; }
    setError('');
    setLoading(true);
    try {
      const { order } = await createOrder({ table_number: table });
      toast(`Order started for table ${table}. Now add the dishes.`);
      navigate(`/orders/${order.id}`, { state: { justCreated: true } });
    } catch (err) {
      setError(err.message || 'Could not create the order. Please try again.');
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <Link to="/orders" className="crumb"><Icon name="arrowLeft" size={16} /> Orders</Link>
          <h1>New order</h1>
          <p className="sub">Step 1 of 2: choose the table. Next you'll add the dishes.</p>
        </div>
      </div>

      <Tip id="new-order" title="Pick the table, then the dishes">
        Tap the table where the guests are sitting. Tables marked "Open order" already have one running,
        so you can add to that instead of starting a second order.
      </Tip>

      <div className="card">
        <div className="card-head">
          <h2>Which table?</h2>
          <div className="legend" aria-hidden="true">
            <span><i style={{ background: 'var(--success)' }} />Free</span>
            <span><i style={{ background: 'var(--warning)' }} />Has an open order</span>
          </div>
        </div>

        <div className="tables-grid" role="group" aria-label="Tables">
          {TABLES.map((t) => {
            const b = busy[t];
            return (
              <button
                key={t}
                type="button"
                className={`table-btn${b ? ' busy' : ''}`}
                aria-pressed={!useCustom && selected === t}
                onClick={() => { setSelected(t); setUseCustom(false); setError(''); }}
              >
                <span className="hint" style={{ fontSize: '0.72rem' }}>TABLE</span>
                <span className="t-num">{t}</span>
                <span className="t-state">{b ? 'Open order' : 'Free'}</span>
              </button>
            );
          })}
          <button
            type="button" className="table-btn" aria-pressed={useCustom}
            onClick={() => { setUseCustom(true); setError(''); }}
          >
            <Icon name="plus" size={26} />
            <span className="t-state" style={{ color: 'var(--ink-2)' }}>Other</span>
          </button>
        </div>

        {useCustom && (
          <div className="field" style={{ marginTop: 18, maxWidth: 320 }}>
            <label htmlFor="customTable">Table name</label>
            <input
              id="customTable" className="input" autoFocus maxLength={20}
              placeholder="e.g. Bar-3, Patio-2" value={custom}
              onChange={(e) => setCustom(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleCreate(); }}
            />
          </div>
        )}

        {existing && (
          <div style={{ marginTop: 18 }}>
            <Banner type="warn">
              <b>Table {table} already has an open order</b> ({existing.lines.length} item{existing.lines.length !== 1 ? 's' : ''}, started {timeAgo(existing.createdAt)}){' '}
              <StatusBadge status={existing.status} />
              <div className="row" style={{ marginTop: 10 }}>
                <Link className="btn btn-sm" to={`/orders/${existing.id}`}>Add to that order instead</Link>
                <span className="hint">or continue to start a separate order.</span>
              </div>
            </Banner>
          </div>
        )}

        {error && <div style={{ marginTop: 16 }}><Banner type="error">{error}</Banner></div>}

        <div className="row" style={{ marginTop: 22, justifyContent: 'flex-end' }}>
          <Link to="/orders" className="btn btn-ghost">Cancel</Link>
          <Button className="btn-primary btn-lg" loading={loading} disabled={!table} onClick={handleCreate}>
            {table ? `Start order for table ${table}` : 'Choose a table'} <Icon name="arrowRight" size={18} />
          </Button>
        </div>
      </div>
    </>
  );
}
