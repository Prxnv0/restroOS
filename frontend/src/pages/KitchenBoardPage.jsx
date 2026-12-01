// NEW in v2: Kitchen board.
// The original brief says "anyone should be able to tell which orders have been
// sitting too long without walking back to check". In v1 that meant opening
// each order or the manager-only Alerts page. The board shows every open order
// in its stage, with a colour-coded waiting time and a one-tap "move on" button.
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchBoard, changeOrderStatus } from '../api';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Tip } from '../components/Help';
import { AgePill, Banner, Button, EmptyState, Skeleton, useToast, useDocumentTitle } from '../components/ui';
import { NEXT_STATUS, ACTION_LABEL, statusLabel, minutesSince, ageLevel, LATE_MINUTES } from '../lib/format';

const COLUMNS = ['PLACED', 'ACCEPTED', 'PREPARING', 'READY'];
const REFRESH_MS = 20000;

export default function KitchenBoardPage() {
  useDocumentTitle('Kitchen board');
  const { user, isManager } = useAuth();
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updated, setUpdated] = useState(null);
  const [moving, setMoving] = useState('');
  const [, tick] = useState(0);

  const load = useCallback(async () => {
    try {
      const r = await fetchBoard();
      setOrders(r.orders || []);
      setUpdated(new Date());
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load the board.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, REFRESH_MS);
    const c = setInterval(() => tick((n) => n + 1), 30000); // keep timers fresh
    return () => { clearInterval(t); clearInterval(c); };
  }, [load]);

  const move = async (o) => {
    const next = NEXT_STATUS[o.status];
    setMoving(o.id);
    try {
      await changeOrderStatus(o.id, next);
      toast(`Table ${o.tableNumber} → ${statusLabel(next)}`);
      await load();
    } catch (err) {
      toast(err.message || 'Could not update the order', { type: 'error' });
    } finally {
      setMoving('');
    }
  };

  const late = orders.filter((o) => minutesSince(o.createdAt) >= LATE_MINUTES).length;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Kitchen board</h1>
          <p className="sub">
            {isManager ? 'Every open order, by stage.' : 'Your open orders, by stage.'}{' '}
            Updates every 20 seconds{updated && <> · last updated {updated.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })}</>}
          </p>
        </div>
        <div className="row">
          <button className="btn" onClick={load}><Icon name="refresh" size={18} /> Refresh</button>
          <Link to="/orders/new" className="btn btn-primary"><Icon name="plus" /> New order</Link>
        </div>
      </div>

      <Tip id="board" title="Reading the board">
        Each column is a stage. Cards with a red edge have waited over 30 minutes. Press the button on a card
        to move that order to the next stage. The board updates itself every 20 seconds.
      </Tip>

      {late > 0 && (
        <Banner type="error">
          <b>{late} order{late > 1 ? 's have' : ' has'} been waiting more than {LATE_MINUTES} minutes.</b> They are marked in red below.
        </Banner>
      )}
      {error && <Banner type="error">{error}</Banner>}

      {loading ? (
        <div className="board">{COLUMNS.map((c) => <Skeleton key={c} h={300} />)}</div>
      ) : orders.length === 0 ? (
        <div className="card">
          <EmptyState icon="board" title="No open orders" action={<Link to="/orders/new" className="btn btn-primary">Take an order</Link>}>
            When an order is placed it appears here until it is served.
          </EmptyState>
        </div>
      ) : (
        <div className="board">
          {COLUMNS.map((col) => {
            const list = orders.filter((o) => o.status === col);
            return (
              <section key={col} className="board-col" aria-label={`${statusLabel(col)} orders`}>
                <div className="board-col-head">
                  <span className={`status st-${col.toLowerCase()}`}>{statusLabel(col)}</span>
                  <b className="muted">{list.length}</b>
                </div>
                {list.length === 0 && <p className="hint" style={{ padding: '8px 4px' }}>Nothing here</p>}
                {list.map((o) => {
                  const mins = minutesSince(o.createdAt);
                  const level = ageLevel(mins);
                  return (
                    <article key={o.id} className={`board-card ${level === 'ok' ? '' : level}`}>
                      <div className="row" style={{ gap: 8 }}>
                        <Link to={`/orders/${o.id}`} style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--ink)', textDecoration: 'none' }}>
                          Table {o.tableNumber}
                        </Link>
                        <span className="spacer" />
                        <AgePill minutes={mins} />
                      </div>
                      <div className="hint">{o.primaryWaiterId === user?.id ? 'You' : o.primaryWaiter?.name}</div>
                      {o.lines.length === 0 ? (
                        <p className="hint" style={{ margin: '10px 0' }}>No dishes added yet</p>
                      ) : (
                        <ul>
                          {o.lines.map((l) => (
                            <li key={l.id}>
                              <b>{l.quantity}×</b>{l.menuItem?.name}
                              {l.specialInstructions && <div className="hint" style={{ fontStyle: 'italic', marginLeft: 22 }}>"{l.specialInstructions}"</div>}
                            </li>
                          ))}
                        </ul>
                      )}
                      <Button className="btn-sm btn-block" loading={moving === o.id} onClick={() => move(o)}>
                        {ACTION_LABEL[NEXT_STATUS[o.status]]} <Icon name="arrowRight" size={16} />
                      </Button>
                    </article>
                  );
                })}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
