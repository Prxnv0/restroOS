// Shared formatting + order-status vocabulary.
// v1 showed raw enum values (PLACED, PREPARING…) and full timestamps everywhere.
// v2 uses plain-language labels, relative times and one money format.

export const STATUS_FLOW = ['PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED'];

export const STATUS_META = {
  PLACED: { label: 'Placed', help: 'Waiting for the kitchen to accept' },
  ACCEPTED: { label: 'Accepted', help: 'Kitchen has accepted the order' },
  PREPARING: { label: 'Preparing', help: 'Being cooked (can no longer be cancelled)' },
  READY: { label: 'Ready', help: 'Ready to take to the table' },
  SERVED: { label: 'Served', help: 'Delivered to the table' },
  CANCELLED: { label: 'Cancelled', help: 'Order was cancelled' },
};

// Mirrors backend/src/stateMachine.js so the UI only offers legal moves
// (error prevention) instead of letting the server reject them.
export const NEXT_STATUS = {
  PLACED: 'ACCEPTED',
  ACCEPTED: 'PREPARING',
  PREPARING: 'READY',
  READY: 'SERVED',
};
export const CANCELLABLE = ['PLACED', 'ACCEPTED'];

// Verb used on the main action button for each next status.
export const ACTION_LABEL = {
  ACCEPTED: 'Accept order',
  PREPARING: 'Start preparing',
  READY: 'Mark ready',
  SERVED: 'Mark served',
};

export const OPEN_STATUSES = ['PLACED', 'ACCEPTED', 'PREPARING', 'READY'];

export function statusLabel(s) {
  return STATUS_META[s]?.label || s;
}

export function money(v) {
  return `$${Number(v || 0).toFixed(2)}`;
}

export function minutesSince(date) {
  return Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
}

export function timeAgo(date) {
  const m = minutesSince(date);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ${m % 60} min ago`;
  const d = Math.floor(h / 24);
  return `${d} day${d > 1 ? 's' : ''} ago`;
}

export function duration(mins) {
  if (mins < 60) return `${mins} min`;
  return `${Math.floor(mins / 60)} h ${mins % 60} min`;
}

export function fullDate(date) {
  return new Date(date).toLocaleString(undefined, {
    day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
  });
}

// Same threshold as the backend slow-order alert (ALERT_THRESHOLD_MINUTES).
export const LATE_MINUTES = 30;
export function ageLevel(mins) {
  if (mins >= LATE_MINUTES) return 'late';
  if (mins >= LATE_MINUTES / 2) return 'warn';
  return 'ok';
}

export function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';
}
