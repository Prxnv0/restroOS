// Order detail: the screen waiters use most.
// v1 stacked everything in one long card (meta, raw status buttons,
// collaborator email box, lines table, add-line dropdown, history, notes).
// v2 splits it into: status stepper + one clear next action, a tap-to-add
// menu with a cart, an always-visible bill, and tabs for the rest.
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import {
  fetchOrder, fetchMenu, addOrderLine, changeOrderStatus, voidOrderLine,
  fetchOrderHistory, fetchOrderNotes, addOrderNote, addCollaborator,
  removeCollaborator, archiveOrder, restoreOrder, fetchWaiters,
} from '../api';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Tip } from '../components/Help';
import {
  StatusBadge, AgePill, Banner, Button, ConfirmDialog, Modal, EmptyState,
  Skeleton, useToast, useDocumentTitle,
} from '../components/ui';
import {
  STATUS_FLOW, NEXT_STATUS, CANCELLABLE, ACTION_LABEL, OPEN_STATUSES,
  statusLabel, money, timeAgo, fullDate, initials,
} from '../lib/format';

const VOID_REASONS = ['Customer changed mind', 'Entered by mistake', 'Item unavailable', 'Wrong quantity'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { user, isManager } = useAuth();
  const toast = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [menu, setMenu] = useState([]);
  const [allMenu, setAllMenu] = useState([]);
  const [history, setHistory] = useState([]);
  const [notes, setNotes] = useState([]);
  const [waiters, setWaiters] = useState([]);
  const [tab, setTab] = useState('activity');

  const [busy, setBusy] = useState('');        // which action is running
  const [confirm, setConfirm] = useState(null); // { kind, ... }

  useDocumentTitle(order ? `Table ${order.tableNumber}` : 'Order');

  const loadOrder = useCallback(async () => {
    try {
      const data = await fetchOrder(id);
      setOrder(data.order);
      setError('');
    } catch (err) {
      setError(err.status === 403 ? "You don't have access to this order. Ask the primary waiter to add you." :
        err.status === 404 ? 'This order does not exist.' : err.message || 'Could not load the order.');
    } finally {
      setLoading(false);
    }
  }, [id]);
  const loadHistory = useCallback(() => fetchOrderHistory(id).then((d) => setHistory(d.history || [])).catch(() => {}), [id]);
  const loadNotes = useCallback(() => fetchOrderNotes(id).then((d) => setNotes(d.notes || [])).catch(() => {}), [id]);

  useEffect(() => {
    setLoading(true);
    loadOrder();
    loadHistory();
    loadNotes();
    fetchMenu('available').then((d) => setMenu(d.items || [])).catch(() => {});
    fetchMenu('all').then((d) => setAllMenu(d.items || [])).catch(() => {});
    fetchWaiters().then((d) => setWaiters(d.waiters || [])).catch(() => {});
  }, [id, loadOrder, loadHistory, loadNotes]);

  const refresh = () => Promise.all([loadOrder(), loadHistory()]);

  if (loading) {
    return (
      <div className="stack">
        <Skeleton h={28} w={180} />
        <Skeleton h={120} />
        <div className="order-grid"><Skeleton h={320} /><Skeleton h={320} /></div>
      </div>
    );
  }
  if (error || !order) {
    return (
      <div className="card">
        <EmptyState icon="alert" title="Can't open this order" action={<Link to="/orders" className="btn">Back to orders</Link>}>
          {error}
        </EmptyState>
      </div>
    );
  }

  const isPrimary = order.primaryWaiterId === user?.id;
  const canManageTeam = isPrimary || isManager;
  const isOpen = OPEN_STATUSES.includes(order.status);
  const archived = !!order.archivedAt;
  const canEdit = isOpen && !archived;
  const next = NEXT_STATUS[order.status];
  const canCancel = CANCELLABLE.includes(order.status);

  // ── actions ───────────────────────────────────────────────────────────
  const run = async (key, fn, okMsg) => {
    setBusy(key);
    try {
      await fn();
      await refresh();
      if (okMsg) toast(okMsg);
      return true;
    } catch (err) {
      toast(err.message || 'Something went wrong.', { type: 'error', duration: 6000 });
      return false;
    } finally {
      setBusy('');
    }
  };

  const advance = () => run('status', () => changeOrderStatus(id, next), `Table ${order.tableNumber}: ${statusLabel(next)}`);
  const doCancel = async () => {
    const ok = await run('cancel', () => changeOrderStatus(id, 'CANCELLED'), `Order for table ${order.tableNumber} cancelled`);
    if (ok) setConfirm(null);
  };
  const doArchive = async () => {
    const ok = await run('archive', () => archiveOrder(id), 'Order archived. It is hidden from the active list.');
    if (ok) setConfirm(null);
  };
  const doRestore = () => run('archive', () => restoreOrder(id), 'Order restored to the active list');

  const doneIdx = STATUS_FLOW.indexOf(order.status);
  const lineCount = order.lines.reduce((n, l) => n + l.quantity, 0);

  return (
    <>
      {/* ── Header ─────────────────────────────────────────────────── */}
      <Link to="/orders" className="crumb"><Icon name="arrowLeft" size={16} /> Orders</Link>
      <div className="card">
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div className="order-hero" style={{ flex: 1 }}>
            <span className="table-tile" aria-hidden="true">{order.tableNumber}</span>
            <div>
              <div className="row" style={{ gap: 10 }}>
                <h1>Table {order.tableNumber}</h1>
                <StatusBadge status={order.status} large />
                {isOpen && <AgePill since={order.createdAt} />}
              </div>
              <div className="meta">
                <span><Icon name="user" size={16} /> {isPrimary ? 'You' : order.primaryWaiter?.name}</span>
                <span title={fullDate(order.createdAt)}><Icon name="clock" size={16} /> Placed {timeAgo(order.createdAt)}</span>
                <span><Icon name="utensils" size={16} /> {lineCount} item{lineCount !== 1 ? 's' : ''}</span>
              </div>
            </div>
          </div>
          {archived ? (
            <Button className="btn-sm" loading={busy === 'archive'} onClick={doRestore}><Icon name="restore" size={16} /> Restore</Button>
          ) : (
            <button className="btn btn-ghost btn-sm" onClick={() => setConfirm({ kind: 'archive' })}>
              <Icon name="archive" size={16} /> Archive
            </button>
          )}
        </div>

        {archived && (
          <div style={{ marginTop: 16 }}>
            <Banner type="info">This order was archived {timeAgo(order.archivedAt)}. It is read-only until you restore it.</Banner>
          </div>
        )}

        {/* ── Lifecycle stepper + next action ─────────────────────── */}
        <div style={{ marginTop: 22 }}>
          {order.status === 'CANCELLED' ? (
            <Banner type="error">This order was cancelled. No further changes can be made.</Banner>
          ) : (
            <ol className="stepper" aria-label="Order progress">
              {STATUS_FLOW.map((s, i) => (
                <li key={s} className={i < doneIdx ? 'done' : i === doneIdx ? 'current' : ''} aria-current={i === doneIdx ? 'step' : undefined}>
                  {statusLabel(s)}
                </li>
              ))}
            </ol>
          )}
        </div>

        {!archived && (next || canCancel) && (
          <div className="next-action">
            {next && (
              <Button className="btn-primary btn-lg" loading={busy === 'status'} onClick={advance}>
                {ACTION_LABEL[next]} <Icon name="arrowRight" size={18} />
              </Button>
            )}
            {canCancel ? (
              <button className="btn btn-danger" onClick={() => setConfirm({ kind: 'cancel' })}>Cancel order</button>
            ) : isOpen && (
              <span className="hint"><Icon name="info" size={14} /> The kitchen has started, so the whole order can't be cancelled. You can still remove single items.</span>
            )}
          </div>
        )}
      </div>

      {/* ── Menu picker + bill ─────────────────────────────────────── */}
      <div className="order-grid">
        <div className="card">
          {canEdit ? (
            <MenuPicker
              menu={menu}
              orderId={id}
              autoFocus={!!location.state?.justCreated}
              onSent={refresh}
            />
          ) : (
            <EmptyState icon="utensils" title="Dishes can't be added">
              {archived ? 'Restore the order to make changes.' : `This order is ${statusLabel(order.status).toLowerCase()}.`}
            </EmptyState>
          )}
        </div>

        <div className="card sticky">
          <div className="card-head"><h2>Bill</h2><span className="hint">{lineCount} item{lineCount !== 1 ? 's' : ''}</span></div>
          {order.lines.length === 0 ? (
            <p className="muted" style={{ padding: '20px 0' }}>
              {canEdit ? 'No dishes yet. Tap dishes on the menu to add them.' : 'No dishes on this order.'}
            </p>
          ) : (
            <div>
              {order.lines.map((l) => (
                <div key={l.id} className="bill-line">
                  <span className="q">{l.quantity}×</span>
                  <div>
                    <div style={{ fontWeight: 600 }}>{l.menuItem?.name}</div>
                    {l.specialInstructions && <div className="instr">"{l.specialInstructions}"</div>}
                    {l.quantity > 1 && <div className="hint">{money(l.unitPrice)} each</div>}
                  </div>
                  <span className="num" style={{ fontWeight: 600 }}>{money(Number(l.unitPrice) * l.quantity)}</span>
                  {canEdit ? (
                    <button className="icon-btn danger" style={{ width: 36, height: 36, marginTop: -6 }}
                      aria-label={`Remove ${l.menuItem?.name}`} title="Remove (void) this item"
                      onClick={() => setConfirm({ kind: 'void', line: l })}>
                      <Icon name="trash" size={17} />
                    </button>
                  ) : <span />}
                </div>
              ))}
            </div>
          )}
          <div className="bill-total"><span>Total</span><span className="num">{money(order.total)}</span></div>
          <p className="hint" style={{ marginTop: 6 }}>Prices are locked at the moment each dish was added.</p>
        </div>
      </div>

      {/* ── Activity / Notes / Team ───────────────────────────────── */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="tabs" role="tablist">
          {[
            ['activity', 'Activity', history.length],
            ['notes', 'Notes', notes.length],
            ['team', 'Team', 1 + (order.collaborators?.length || 0)],
          ].map(([k, label, n]) => (
            <button key={k} role="tab" className="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
              {label}<span className="pill">{n}</span>
            </button>
          ))}
        </div>
        {tab === 'activity' && <Activity history={history} menu={allMenu} waiters={waiters} userId={user?.id} />}
        {tab === 'notes' && <Notes orderId={id} notes={notes} onAdded={() => { loadNotes(); loadHistory(); }} />}
        {tab === 'team' && (
          <Team order={order} waiters={waiters} canManage={canManageTeam && !archived} userId={user?.id} onChanged={refresh} />
        )}
      </div>

      {/* ── Dialogs ───────────────────────────────────────────────── */}
      {confirm?.kind === 'cancel' && (
        <ConfirmDialog
          danger title={`Cancel the order for table ${order.tableNumber}?`}
          body={<>The kitchen will stop this order. This can't be undone. You can only cancel before the kitchen starts preparing.</>}
          confirmLabel="Yes, cancel order" loading={busy === 'cancel'}
          onConfirm={doCancel} onCancel={() => setConfirm(null)}
        />
      )}
      {confirm?.kind === 'archive' && (
        <ConfirmDialog
          title="Archive this order?"
          body={<>It will be hidden from the active orders list. Its full history is kept and you can restore it any time.</>}
          confirmLabel="Archive" loading={busy === 'archive'}
          onConfirm={doArchive} onCancel={() => setConfirm(null)}
        />
      )}
      {confirm?.kind === 'void' && (
        <VoidDialog
          line={confirm.line}
          onCancel={() => setConfirm(null)}
          onConfirm={async (reason) => {
            const ok = await run('void', () => voidOrderLine(id, confirm.line.id, reason), `${confirm.line.menuItem?.name} removed from the bill`);
            if (ok) setConfirm(null);
          }}
          loading={busy === 'void'}
        />
      )}
    </>
  );
}

// ── Menu picker with a cart ─────────────────────────────────────────────
function MenuPicker({ menu, orderId, onSent, autoFocus }) {
  const toast = useToast();
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [cart, setCart] = useState([]); // [{ item, qty, note, showNote }]
  const [sending, setSending] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => { if (autoFocus) searchRef.current?.focus(); }, [autoFocus]);

  const categories = useMemo(() => {
    const order = ['Starters', 'Mains', 'Sides', 'Desserts', 'Drinks'];
    const rank = (c) => (order.indexOf(c) === -1 ? 99 : order.indexOf(c));
    const cats = Array.from(new Set(menu.map((m) => m.category || 'Other'))).sort((a, b) => rank(a) - rank(b));
    return ['All', ...cats];
  }, [menu]);
  const shown = menu.filter((m) =>
    (cat === 'All' || (m.category || 'Other') === cat) &&
    m.name.toLowerCase().includes(q.trim().toLowerCase()));

  const qtyOf = (itemId) => cart.filter((c) => c.item.id === itemId).reduce((n, c) => n + c.qty, 0);
  const add = (item) => setCart((c) => {
    const i = c.findIndex((x) => x.item.id === item.id && !x.note);
    if (i >= 0) return c.map((x, j) => (j === i ? { ...x, qty: x.qty + 1 } : x));
    return [...c, { key: Math.random().toString(36).slice(2), item, qty: 1, note: '', showNote: false }];
  });
  const patch = (key, p) => setCart((c) => c.map((x) => (x.key === key ? { ...x, ...p } : x)).filter((x) => x.qty > 0));
  const cartTotal = cart.reduce((s, c) => s + Number(c.item.price) * c.qty, 0);
  const cartCount = cart.reduce((s, c) => s + c.qty, 0);

  const send = async () => {
    setSending(true);
    const failed = [];
    for (const c of cart) {
      try {
        // eslint-disable-next-line no-await-in-loop
        await addOrderLine(orderId, {
          menu_item_id: c.item.id, quantity: c.qty, special_instructions: c.note.trim() || null,
        });
      } catch (err) {
        failed.push({ ...c, error: err.message });
      }
    }
    setSending(false);
    await onSent();
    if (failed.length === 0) {
      toast(`${cartCount} item${cartCount !== 1 ? 's' : ''} sent to the kitchen`);
      setCart([]);
    } else {
      toast(`${failed.length} item(s) could not be added: ${failed[0].error}`, { type: 'error', duration: 7000 });
      setCart(failed.map(({ error, ...c }) => c));
    }
  };

  return (
    <>
      <Tip id="order-detail" title="Taking the order">
        Tap dishes to put them in the cart, use + and − for quantity, then press <b>Send to kitchen</b>.
        The orange button at the top moves the order to its next stage.
      </Tip>
      <div className="card-head"><h2>Add dishes</h2><span className="hint">Tap a dish to add it</span></div>
      <div className="input-icon">
        <Icon name="search" size={18} />
        <input ref={searchRef} className="input" type="search" placeholder="Search the menu" aria-label="Search the menu"
          value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="chips chips-scroll" role="group" aria-label="Menu categories" style={{ marginTop: 12 }}>
        {categories.map((c) => (
          <button key={c} className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="muted" style={{ padding: '24px 0' }}>No dishes match "{q}".</p>
      ) : (
        <div className="menu-grid">
          {shown.map((m) => {
            const n = qtyOf(m.id);
            return (
              <button key={m.id} type="button" className={`menu-item${n ? ' selected' : ''}`} onClick={() => add(m)}
                aria-label={`Add ${m.name}, ${money(m.price)}${n ? `, ${n} in cart` : ''}`}>
                {n > 0 && <span className="qty-badge">{n}</span>}
                <span className="name">{m.name}</span>
                <span className="price">{money(m.price)}</span>
              </button>
            );
          })}
        </div>
      )}

      {cart.length > 0 && (
        <div className="cart" aria-label="Items not sent yet">
          <div className="row" style={{ marginBottom: 4 }}>
            <b>Not sent yet</b><span className="spacer" />
            <button className="linkish" onClick={() => setCart([])}>Clear</button>
          </div>
          {cart.map((c) => (
            <div key={c.key} className="cart-line">
              <div>
                <div style={{ fontWeight: 600 }}>{c.item.name}</div>
                {c.showNote || c.note ? (
                  <input className="input" style={{ marginTop: 6, minHeight: 38 }} autoFocus={c.showNote && !c.note}
                    placeholder="e.g. no onions, extra spicy" maxLength={500} aria-label={`Instructions for ${c.item.name}`}
                    value={c.note} onChange={(e) => patch(c.key, { note: e.target.value })} />
                ) : (
                  <button className="linkish" onClick={() => patch(c.key, { showNote: true })}>+ Add instruction</button>
                )}
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="qty">
                  <button onClick={() => patch(c.key, { qty: c.qty - 1 })} aria-label={`One less ${c.item.name}`}>−</button>
                  <span aria-live="polite">{c.qty}</span>
                  <button onClick={() => patch(c.key, { qty: c.qty + 1 })} aria-label={`One more ${c.item.name}`}>+</button>
                </div>
                <div className="hint num" style={{ marginTop: 4 }}>{money(Number(c.item.price) * c.qty)}</div>
              </div>
            </div>
          ))}
          <Button className="btn-primary btn-lg btn-block" style={{ marginTop: 12 }} loading={sending} onClick={send}>
            <Icon name="send" size={18} /> Send {cartCount} item{cartCount !== 1 ? 's' : ''} to kitchen · {money(cartTotal)}
          </Button>
        </div>
      )}
    </>
  );
}

// ── Void dialog with preset reasons ─────────────────────────────────────
function VoidDialog({ line, onConfirm, onCancel, loading }) {
  const [reason, setReason] = useState('');
  const [other, setOther] = useState(false);
  const value = reason.trim();
  return (
    <Modal title={`Remove ${line.quantity}× ${line.menuItem?.name}?`} onClose={onCancel}>
      <p className="muted">The item stays in the order history marked as void, and the total is updated. A reason is required.</p>
      <div className="label" style={{ marginTop: 16, marginBottom: 8 }}>Reason</div>
      <div className="chips">
        {VOID_REASONS.map((r) => (
          <button key={r} className="chip" aria-pressed={!other && reason === r} onClick={() => { setOther(false); setReason(r); }}>{r}</button>
        ))}
        <button className="chip" aria-pressed={other} onClick={() => { setOther(true); setReason(''); }}>Other…</button>
      </div>
      {other && (
        <input className="input" style={{ marginTop: 12 }} autoFocus placeholder="Type the reason" maxLength={500}
          value={reason} onChange={(e) => setReason(e.target.value)} aria-label="Reason for removing" />
      )}
      <div className="dialog-actions">
        <button className="btn" onClick={onCancel}>Keep item</button>
        <Button className="btn-danger-solid" disabled={!value} loading={loading} onClick={() => onConfirm(value)}>Remove item</Button>
      </div>
    </Modal>
  );
}

// ── Activity timeline (plain language, real item names) ─────────────────
function Activity({ history, menu, waiters, userId }) {
  if (history.length === 0) return <p className="muted">No activity yet.</p>;
  const itemName = (mid) => menu.find((m) => m.id === mid)?.name || 'an item';
  const person = (wid) => waiters.find((w) => w.id === wid)?.name || 'a waiter';
  const describe = (e) => {
    const d = e.details || {};
    switch (e.eventType) {
      case 'STATUS_CHANGE': return { icon: 'refresh', text: <>Status changed to <b>{statusLabel(d.new_status)}</b> <span className="hint">(was {statusLabel(d.old_status)})</span></> };
      case 'LINE_ADDED': return { icon: 'plus', text: <>Added <b>{d.quantity}× {itemName(d.menu_item_id)}</b> at {money(d.unit_price)}</> };
      case 'LINE_VOIDED': return { icon: 'trash', text: <>Removed an item: <i>"{d.reason}"</i></> };
      case 'NOTE_ADDED': return { icon: 'note', text: <>Added a note: <i>"{d.content}"</i></> };
      case 'COLLABORATOR_ADDED': return { icon: 'users', text: <>Added <b>{person(d.waiter_id)}</b> to the order</> };
      case 'COLLABORATOR_REMOVED': return { icon: 'users', text: <>Removed <b>{person(d.waiter_id)}</b> from the order</> };
      case 'ARCHIVED': return { icon: 'archive', text: <>Archived the order</> };
      case 'RESTORED': return { icon: 'restore', text: <>Restored the order</> };
      default: return { icon: 'history', text: e.eventType.toLowerCase().replace(/_/g, ' ') };
    }
  };
  return (
    <ul className="timeline">
      {history.map((e) => {
        const { icon, text } = describe(e);
        return (
          <li key={e.id}>
            <span className="tl-icon"><Icon name={icon} size={16} /></span>
            <div>
              <div><b>{e.actor?.id === userId ? 'You' : e.actor?.name || 'System'}</b> · {text}</div>
              <div className="tl-when" title={fullDate(e.createdAt)}>{timeAgo(e.createdAt)}</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

// ── Notes ───────────────────────────────────────────────────────────────
function Notes({ orderId, notes, onAdded }) {
  const toast = useToast();
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSaving(true);
    try {
      await addOrderNote(orderId, text.trim());
      setText('');
      toast('Note added');
      onAdded();
    } catch (err) {
      toast(err.message || 'Could not add the note', { type: 'error' });
    } finally {
      setSaving(false);
    }
  };
  return (
    <>
      <form onSubmit={submit} style={{ marginBottom: 18 }}>
        <label htmlFor="note" className="label">Add a note for the team</label>
        <textarea id="note" className="textarea" style={{ marginTop: 6 }} rows={2} maxLength={2000}
          placeholder="e.g. Guest has a nut allergy, birthday at this table…" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="row" style={{ marginTop: 8 }}>
          <span className="hint">Notes can't be edited or deleted once saved.</span><span className="spacer" />
          <Button type="submit" className="btn-primary btn-sm" loading={saving} disabled={!text.trim()}>Add note</Button>
        </div>
      </form>
      {notes.length === 0 ? <p className="muted">No notes yet.</p> : notes.map((n) => (
        <div key={n.id} className="note">
          <div className="hint"><b style={{ color: 'var(--ink)' }}>{n.createdBy?.name || 'System'}</b> · <span title={fullDate(n.createdAt)}>{timeAgo(n.createdAt)}</span></div>
          <div style={{ marginTop: 4, whiteSpace: 'pre-wrap' }}>{n.content}</div>
        </div>
      ))}
    </>
  );
}

// ── Team (primary waiter + collaborators) ───────────────────────────────
function Team({ order, waiters, canManage, userId, onChanged }) {
  const toast = useToast();
  const [pick, setPick] = useState('');
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(null);
  const memberIds = new Set([order.primaryWaiterId, ...order.collaborators.map((c) => c.waiter.id)]);
  const options = waiters.filter((w) => !memberIds.has(w.id));

  const add = async () => {
    if (!pick) return;
    setBusy(true);
    try {
      await addCollaborator(order.id, pick);
      const name = waiters.find((w) => w.id === pick)?.name;
      setPick('');
      await onChanged();
      toast(`${name} can now update this order`);
    } catch (err) {
      toast(err.message || 'Could not add', { type: 'error' });
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    setBusy(true);
    try {
      await removeCollaborator(order.id, removing.id);
      await onChanged();
      toast(`${removing.name} removed from the order`);
      setRemoving(null);
    } catch (err) {
      toast(err.message || 'Could not remove', { type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <p className="muted" style={{ marginBottom: 8 }}>Everyone listed here can update this order.</p>
      <div className="person">
        <span className="avatar">{initials(order.primaryWaiter?.name)}</span>
        <div style={{ flex: 1 }}>
          <b>{order.primaryWaiter?.name}{order.primaryWaiterId === userId && ' (you)'}</b>
          <div className="hint">Primary waiter</div>
        </div>
      </div>
      {order.collaborators.map((c) => (
        <div key={c.waiter.id} className="person">
          <span className="avatar">{initials(c.waiter.name)}</span>
          <div style={{ flex: 1 }}>
            <b>{c.waiter.name}{c.waiter.id === userId && ' (you)'}</b>
            <div className="hint">Helping with this order</div>
          </div>
          {canManage && (
            <button className="btn btn-ghost btn-sm" onClick={() => setRemoving(c.waiter)}>Remove</button>
          )}
        </div>
      ))}
      {canManage && (
        <div className="row" style={{ marginTop: 16 }}>
          {options.length === 0 ? (
            <span className="hint">All waiters are already on this order.</span>
          ) : (
            <>
              <select className="select" style={{ flex: '1 1 220px', maxWidth: 320 }} value={pick}
                onChange={(e) => setPick(e.target.value)} aria-label="Choose a waiter to add">
                <option value="">Choose a waiter to add…</option>
                {options.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
              <Button className="btn-primary" disabled={!pick} loading={busy && !removing} onClick={add}>
                <Icon name="plus" size={18} /> Add to order
              </Button>
            </>
          )}
        </div>
      )}
      {removing && (
        <ConfirmDialog
          title={`Remove ${removing.name}?`}
          body={`${removing.name} will no longer be able to update this order.`}
          confirmLabel="Remove" danger loading={busy}
          onConfirm={remove} onCancel={() => setRemoving(null)}
        />
      )}
    </>
  );
}
