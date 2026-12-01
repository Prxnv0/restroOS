// Manager dashboard.
// v1: four plain number tiles, then three plain tables (status, waiters,
// 14 days as rows of numbers) and a browser alert() if export failed.
// v2: KPI cards that link to the matching orders, bar charts you can read at
// a glance, clickable status bars, a late-orders callout and toast feedback.
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchDashboard, fetchTodaysOrdersCsv, fetchAlerts } from '../api';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Banner, Button, Skeleton, useToast, useDocumentTitle } from '../components/ui';
import { money, statusLabel } from '../lib/format';

const STATUS_ORDER = ['PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'];

export default function DashboardPage() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [late, setLate] = useState(0);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [showTable, setShowTable] = useState(false);

  useEffect(() => {
    fetchDashboard().then(setData).catch((e) => setError(e.message || 'Could not load the dashboard.'));
    fetchAlerts().then((r) => setLate(r.count)).catch(() => {});
  }, []);

  const exportCsv = async () => {
    setExporting(true);
    try {
      const csv = await fetchTodaysOrdersCsv();
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast("Today's orders downloaded as CSV");
    } catch (err) {
      toast(`Export failed: ${err.message}. Please try again.`, { type: 'error', duration: 7000 });
    } finally {
      setExporting(false);
    }
  };

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  if (error) return <Banner type="error">{error}</Banner>;

  const head = (
    <div className="page-head">
      <div>
        <h1>{greet}, {user?.name?.split(' ')[0]}</h1>
        <p className="sub">Here's how service is going today.</p>
      </div>
      <Button className="btn" loading={exporting} onClick={exportCsv}><Icon name="download" size={18} /> Export today (CSV)</Button>
    </div>
  );

  if (!data) {
    return (
      <>
        {head}
        <div className="kpis">{[1, 2, 3, 4].map((i) => <Skeleton key={i} h={92} />)}</div>
        <Skeleton h={260} />
      </>
    );
  }

  const { open_orders, placed_today, served_today, revenue_today, status_breakdown, waiter_breakdown, chart_14d } = data;
  const statusMax = Math.max(1, ...Object.values(status_breakdown));
  const waiters = Object.entries(waiter_breakdown).sort((a, b) => b[1] - a[1]);
  const waiterMax = Math.max(1, ...waiters.map(([, n]) => n));
  const chartMax = Math.max(1, ...chart_14d.map((d) => d.served));
  const rev14 = chart_14d.reduce((s, d) => s + Number(d.revenue), 0);

  const kpis = [
    { label: 'Open orders', value: open_orders, icon: 'fire', to: '/board' },
    { label: 'Placed today', value: placed_today, icon: 'orders', to: '/orders' },
    { label: 'Served today', value: served_today, icon: 'checkCircle', to: '/orders?status=SERVED' },
    { label: 'Revenue today', value: money(revenue_today), icon: 'money' },
  ];

  return (
    <>
      {head}

      {late > 0 && (
        <Banner type="error">
          <b>{late} order{late > 1 ? 's are' : ' is'} running late</b> (waiting over 30 minutes).{' '}
          <Link to="/alerts">See late orders</Link> or <Link to="/board">open the kitchen board</Link>.
        </Banner>
      )}

      <div className="kpis">
        {kpis.map((k) => {
          const inner = (
            <>
              <span className="kpi-icon"><Icon name={k.icon} size={24} /></span>
              <div>
                <div className="kpi-value num">{k.value}</div>
                <div className="kpi-label">{k.label}{k.to && ' →'}</div>
              </div>
            </>
          );
          return k.to
            ? <Link key={k.label} to={k.to} className="card kpi">{inner}</Link>
            : <div key={k.label} className="card kpi">{inner}</div>;
        })}
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-head"><h2>Orders by status</h2><span className="hint">Click a bar to see those orders</span></div>
          {STATUS_ORDER.filter((s) => s in status_breakdown).map((s) => (
            <Link key={s} to={`/orders?status=${s}`} className="bar-row" aria-label={`${status_breakdown[s]} ${statusLabel(s)} orders`}>
              <span className={`status st-${s.toLowerCase()}`} style={{ justifySelf: 'start' }}>{statusLabel(s)}</span>
              <span className="bar-track"><span className="bar-fill" style={{ width: `${(status_breakdown[s] / statusMax) * 100}%`, background: `var(--st-${s.toLowerCase()})` }} /></span>
              <b className="num" style={{ textAlign: 'right' }}>{status_breakdown[s]}</b>
            </Link>
          ))}
        </div>

        <div className="card">
          <div className="card-head"><h2>Orders per waiter today</h2></div>
          {waiters.length === 0 ? <p className="muted">No orders yet today.</p> : waiters.map(([name, n]) => (
            <div key={name} className="bar-row">
              <span className="nowrap" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</span>
              <span className="bar-track"><span className="bar-fill" style={{ width: `${(n / waiterMax) * 100}%` }} /></span>
              <b className="num" style={{ textAlign: 'right' }}>{n}</b>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head">
          <div>
            <h2>Orders served, last 14 days</h2>
            <p className="hint">{chart_14d.reduce((s, d) => s + d.served, 0)} orders · {money(rev14)} revenue</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowTable((s) => !s)} aria-pressed={showTable}>
            {showTable ? 'Show chart' : 'Show as table'}
          </button>
        </div>
        {showTable ? (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Date</th><th className="right">Orders</th><th className="right">Revenue</th></tr></thead>
              <tbody>
                {chart_14d.map((d) => (
                  <tr key={d.date}><td>{d.date}</td><td className="right num">{d.served}</td><td className="right num">{money(d.revenue)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <>
            <div className="chart" role="img" aria-label="Bar chart of orders served per day for the last 14 days">
              {chart_14d.map((d) => (
                <div key={d.date} className="col" title={`${d.date}: ${d.served} orders, ${money(d.revenue)}`}>
                  {d.served > 0 && <span className="v">{d.served}</span>}
                  <span className={`b${d.served === 0 ? ' zero' : ''}`} style={{ height: `${(d.served / chartMax) * 85}%` }} />
                </div>
              ))}
            </div>
            <div className="chart-labels" aria-hidden="true">
              {chart_14d.map((d) => (
                <span key={d.date}>{new Date(`${d.date}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</span>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
