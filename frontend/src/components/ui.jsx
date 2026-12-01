// Shared UI building blocks used by every page (consistency & standards).
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { statusLabel, STATUS_META, ageLevel, duration, minutesSince } from '../lib/format';

// ── Status badge: colour + dot + text label (never colour alone) ─────────
export function StatusBadge({ status, large }) {
  return (
    <span
      className={`status st-${status?.toLowerCase()}${large ? ' status-lg' : ''}`}
      title={STATUS_META[status]?.help}
    >
      {statusLabel(status)}
    </span>
  );
}

// ── Age pill: how long an order has been open ────────────────────────────
export function AgePill({ since, minutes }) {
  const m = minutes ?? minutesSince(since);
  const level = ageLevel(m);
  return (
    <span className={`age age-${level}`} title={level === 'late' ? 'Waiting longer than 30 minutes' : undefined}>
      <Icon name="clock" size={13} /> {duration(m)}
    </span>
  );
}

// ── Inline banner for page-level messages ────────────────────────────────
export function Banner({ type = 'error', children, onClose }) {
  const icon = { error: 'alert', warn: 'alert', info: 'info', success: 'checkCircle' }[type];
  return (
    <div className={`banner banner-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon name={icon} size={18} />
      <div style={{ flex: 1 }}>{children}</div>
      {onClose && (
        <button className="icon-btn" style={{ width: 28, height: 28 }} onClick={onClose} aria-label="Dismiss message">
          <Icon name="x" size={16} />
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon = 'orders', title, children, action }) {
  return (
    <div className="empty">
      <div className="empty-icon"><Icon name={icon} size={28} /></div>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function Skeleton({ h = 18, w = '100%', style }) {
  return <div className="skeleton" style={{ height: h, width: w, ...style }} aria-hidden="true" />;
}

export function SkeletonRows({ rows = 5 }) {
  return (
    <div className="stack" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => <Skeleton key={i} h={44} />)}
    </div>
  );
}

export function Button({ loading, children, className = '', ...rest }) {
  return (
    <button className={`btn ${className}`} disabled={loading || rest.disabled} {...rest}>
      {loading && <span className="spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}

// ── Modal dialog: focus trap-lite, Esc to close, click-outside to close ──
export function Modal({ title, children, onClose, labelledBy = 'modal-title', width }) {
  const ref = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    const first = ref.current?.querySelector('input, textarea, select, button:not([data-close])');
    first?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby={labelledBy} ref={ref} style={width ? { maxWidth: width } : undefined}>
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <h2 id={labelledBy} style={{ flex: 1 }}>{title}</h2>
          <button className="icon-btn" data-close onClick={onClose} aria-label="Close" style={{ marginTop: -8, marginRight: -8 }}>
            <Icon name="x" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── Confirm dialog (replaces silent one-click destructive actions) ───────
export function ConfirmDialog({ title, body, confirmLabel = 'Confirm', danger, loading, onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <div className="muted">{body}</div>
      <div className="dialog-actions">
        <button className="btn" onClick={onCancel}>Keep it</button>
        <Button className={danger ? 'btn-danger-solid' : 'btn-primary'} loading={loading} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

// ── Toasts: non-blocking feedback after every action ─────────────────────
const ToastCtx = createContext(() => {});
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const remove = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const push = useCallback((message, opts = {}) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type: opts.type || 'success', action: opts.action }]);
    setTimeout(() => remove(id), opts.duration || 4000);
  }, [remove]);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            <Icon name={t.type === 'error' ? 'alert' : 'checkCircle'} size={18} />
            <div className="toast-msg">{t.message}</div>
            {t.action && <button onClick={() => { t.action.onClick(); remove(t.id); }}>{t.action.label}</button>}
            <button onClick={() => remove(t.id)} aria-label="Dismiss notification"><Icon name="x" size={16} /></button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export function useToast() {
  return useContext(ToastCtx);
}

// Debounce helper for search boxes.
export function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Restaurant Orders` : 'Restaurant Orders';
  }, [title]);
}
