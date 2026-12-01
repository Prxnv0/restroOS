import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, fetchOrders, fetchWaiters } from '../api';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Tip } from '../components/Help';
import { StatusBadge, AgePill, Banner, EmptyState, SkeletonRows, useDebounced, useDocumentTitle } from '../components/ui';
import { statusLabel, timeAgo, fullDate, OPEN_STATUSES } from '../lib/format';

const STATUS_CHIPS = [
  { value: '', label: 'All' },
  { value: 'OPEN', label: 'Open' },
  { value: 'PLACED', label: 'Placed' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'PREPARING', label: 'Preparing' },
  { value: 'READY', label: 'Ready' },
  { value: 'SERVED', label: 'Served' },
  { value: 'CANCELLED', label: 'Cancelled' },
];
const LIMIT = 20;

export default function OrdersPage() {
  const navigate = useNavigate();
  const { user, isManager } = useAuth();
  useDocumentTitle(isManager ? 'All orders' : 'My orders');

  // Filters live in the URL so they survive refresh/back and can be linked
  // to from the dashboard (e.g. /orders?status=PREPARING).
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const waiter = params.get('waiter') || '';
  const date = params.get('date') || '';
  const sort = params.get('sort') || 'placed_at';
  const dir = params.get('dir') || 'desc';
  const page = Number(params.get('page') || 1);
  const [search, setSearch] = useState(params.get('q') || '');
  const debouncedSearch = useDebounced(search);

  const setParam = useCallback((patch) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
      if (!('page' in patch)) next.delete('page');
      return next;
    }, { replace: true });
  }, [setParams]);

  useEffect(() => { setParam({ q: debouncedSearch }); }, [debouncedSearch, setParam]);

  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [waiters, setWaiters] = useState([]);

  useEffect(() => {
    if (isManager) fetchWaiters().then((r) => setWaiters(r.waiters)).catch(() => {});
  }, [isManager]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const q = { page, limit: LIMIT, sort, order: dir };
      if (debouncedSearch.trim()) q.search = debouncedSearch.trim();
      if (status && status !== 'OPEN') q.status = status;
      if (waiter) q.waiter = waiter;
      if (date) q.date = date;
      if (isManager) q.include_archived = true;
      // "Open" = any status before Served/Cancelled. The API accepts one status per
      // request param, so we build the query string with repeated status values.
      let data;
      if (status === 'OPEN') {
        const sp = new URLSearchParams(Object.entries(q).map(([k, v]) => [k, String(v)]));
        OPEN_STATUSES.forEach((s) => sp.append('status', s));
        data = await api.get(`/api/orders?${sp.toString()}`);
      } else {
        data = await fetchOrders(q);
      }
      setOrders(data.orders || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.message || 'Could not load orders.');
    } finally {
      setLoading(false);
    }
  }, [page, sort, dir, debouncedSearch, status, waiter, date, isManager]);

  useEffect(() => { load(); }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  const hasFilters = !!(search || status || waiter || date);
  const from = total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const to = Math.min(page * LIMIT, total);

  const sortHeader = (key, label) => {
    const active = sort === key;
    return (
      <th aria-sort={active ? (dir === 'asc' ? 'ascending' : 'descending') : undefined}>
        <button className="sort-btn" onClick={() => setParam({ sort: key, dir: active && dir === 'desc' ? 'asc' : 'desc' })}>
          {label}
          {active && <Icon name={dir === 'asc' ? 'chevronUp' : 'chevronDown'} size={14} />}
        </button>
      </th>
    );
  };

  const waiterName = (o) => (o.primaryWaiterId === user?.id ? 'You' : o.primaryWaiter?.name || '—');

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{isManager ? 'All orders' : 'My orders'}</h1>
          <p className="sub">
            {isManager ? 'Every order across all tables.' : 'Orders you created or were added to.'}
          </p>
        </div>
        <Link to="/orders/new" className="btn btn-primary btn-lg"><Icon name="plus" /> New order</Link>
      </div>

      <Tip id="orders" title="Finding an order">
        Tap any row to open the order. Use the chips to show one stage. "Open" means not yet served.
        The coloured clock turns amber after 15 minutes and red after 30.
      </Tip>

      <div className="card">
        {/* Filters */}
        <div className="stack" style={{ gap: 12, marginBottom: 16 }}>
          <div className="row">
            <div className="input-icon" style={{ flex: '1 1 240px' }}>
              <Icon name="search" size={18} />
              <input
                className="input" type="search" placeholder="Search by table number"
                aria-label="Search by table number" value={search} onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {isManager && (
              <select className="select" style={{ flex: '0 1 200px' }} aria-label="Filter by waiter"
                value={waiter} onChange={(e) => setParam({ waiter: e.target.value })}>
                <option value="">All waiters</option>
                {waiters.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            )}
            <input className="input" type="date" style={{ flex: '0 1 170px' }} aria-label="Filter by date"
              value={date} onChange={(e) => setParam({ date: e.target.value })} />
          </div>
          <div className="chips chips-scroll" role="group" aria-label="Filter by status">
            {STATUS_CHIPS.map((c) => (
              <button key={c.value} className="chip" aria-pressed={status === c.value} onClick={() => setParam({ status: c.value })}>
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Result summary + clear */}
        <div className="row" style={{ marginBottom: 10, minHeight: 36 }}>
          <span className="muted" aria-live="polite">
            {loading ? 'Loading…' : total === 0 ? 'No matching orders' : `Showing ${from}–${to} of ${total} order${total !== 1 ? 's' : ''}`}
            {status && !loading && <> · status: <b>{status === 'OPEN' ? 'Open' : statusLabel(status)}</b></>}
          </span>
          <span className="spacer" />
          {hasFilters && (
            <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setParams({}, { replace: true }); }}>
              <Icon name="x" size={16} /> Clear filters
            </button>
          )}
        </div>

        {error && <Banner type="error">{error} <button className="linkish" onClick={load}>Try again</button></Banner>}

        {loading ? <SkeletonRows rows={6} /> : orders.length === 0 ? (
          hasFilters ? (
            <EmptyState icon="search" title="No orders match these filters"
              action={<button className="btn" onClick={() => { setSearch(''); setParams({}, { replace: true }); }}>Clear filters</button>}>
              Try a different table number, status or date.
            </EmptyState>
          ) : (
            <EmptyState icon="orders" title="No orders yet"
              action={<Link to="/orders/new" className="btn btn-primary"><Icon name="plus" /> Take the first order</Link>}>
              New orders you take will show up here.
            </EmptyState>
          )
        ) : (
          <>
            {/* Desktop table */}
            <div className="table-wrap orders-table">
              <table className="table">
                <thead>
                  <tr>
                    {sortHeader('table_number', 'Table')}
                    {sortHeader('status', 'Status')}
                    <th>Waiter</th>
                    <th className="right">Items</th>
                    {sortHeader('placed_at', 'Placed')}
                    <th><span className="sr-only">Open</span></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="clickable" onClick={() => navigate(`/orders/${o.id}`)}>
                      <td><span className="table-num">Table {o.tableNumber}</span>{o.archivedAt && <span className="hint"> · archived</span>}</td>
                      <td><StatusBadge status={o.status} /></td>
                      <td>{waiterName(o)}</td>
                      <td className="right num">{o._count?.lines ?? '—'}</td>
                      <td>
                        <div className="row" style={{ gap: 8 }}>
                          <span title={fullDate(o.createdAt)}>{timeAgo(o.createdAt)}</span>
                          {OPEN_STATUSES.includes(o.status) && !o.archivedAt && <AgePill since={o.createdAt} />}
                        </div>
                      </td>
                      <td className="right">
                        <Link to={`/orders/${o.id}`} className="icon-btn" aria-label={`Open order for table ${o.tableNumber}`} onClick={(e) => e.stopPropagation()}>
                          <Icon name="arrowRight" size={18} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Phone cards */}
            <div className="order-cards">
              {orders.map((o) => (
                <Link key={o.id} to={`/orders/${o.id}`} className="order-card">
                  <span className="table-tile">{o.tableNumber}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="row" style={{ gap: 8 }}>
                      <StatusBadge status={o.status} />
                      {OPEN_STATUSES.includes(o.status) && !o.archivedAt && <AgePill since={o.createdAt} />}
                    </div>
                    <div className="hint" style={{ marginTop: 4 }}>
                      {waiterName(o)} · {o._count?.lines ?? 0} item{(o._count?.lines ?? 0) !== 1 ? 's' : ''} · {timeAgo(o.createdAt)}
                    </div>
                  </div>
                  <Icon name="arrowRight" size={18} />
                </Link>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pager">
                <span className="muted">Page {page} of {totalPages}</span>
                <div className="row">
                  <button className="btn" disabled={page <= 1} onClick={() => setParam({ page: String(page - 1) })}>
                    <Icon name="arrowLeft" size={18} /> Previous
                  </button>
                  <button className="btn" disabled={page >= totalPages} onClick={() => setParam({ page: String(page + 1) })}>
                    Next <Icon name="arrowRight" size={18} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
