// Help and documentation (Nielsen heuristic 10).
// v1 had no help at all. v2 adds:
//   1. A Help panel that explains the page you are on (role-aware), the order
//      stages and common questions. Open it from the sidebar, the "?" icon on
//      phones, or by pressing "?" anywhere.
//   2. First-time tips on key screens. Each tip shows once until dismissed;
//      "Show tips again" in the Help panel brings them back.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';
import { STATUS_FLOW, STATUS_META, statusLabel, LATE_MINUTES } from '../lib/format';

// ── Page-specific help ─────────────────────────────────────────────────
// Each entry: title + steps. `manager`/`waiter` variants where they differ.
const PAGES = [
  {
    match: /^\/orders\/new$/,
    title: 'Starting a new order',
    steps: [
      'Tap the table the guests are sitting at. Tables marked "Open order" already have an order running.',
      'If you pick a busy table, you can add to the existing order instead of starting a second one.',
      'For a table that isn\'t on the grid (bar, patio), tap "Other" and type its name.',
      'Press "Start order". You\'ll go straight to the menu to add dishes.',
    ],
  },
  {
    match: /^\/orders\/[^/]+$/,
    title: 'Working on an order',
    steps: [
      'The bar at the top shows where the order is. The big orange button moves it to the next stage.',
      'Tap dishes on the menu to put them in the "Not sent yet" cart. Use + and − to change the quantity, and "+ Add instruction" for notes like "no onions".',
      'Press "Send … to kitchen" to add everything in the cart to the bill at once.',
      'To remove a dish from the bill, tap the bin icon next to it and choose a reason.',
      'Use the Notes tab for things the whole team should know (allergies, birthdays). The Team tab lets the primary waiter add helpers.',
    ],
  },
  {
    match: /^\/orders$/,
    manager: {
      title: 'All orders',
      steps: [
        'Every order across all tables, newest first. Click a row to open it.',
        'Use the chips to filter by stage. "Open" shows everything not yet served or cancelled.',
        'Pick a waiter or a date to narrow the list, or type a table number in the search box.',
        'Click a column heading (Table, Status, Placed) to sort by it. Click again to reverse.',
        'The coloured clock shows how long an open order has been waiting.',
      ],
    },
    waiter: {
      title: 'My orders',
      steps: [
        'Orders you started, plus any you were added to as a helper. Tap one to open it.',
        'Use the chips to filter by stage. "Open" shows everything not yet served or cancelled.',
        'The coloured clock shows how long an order has been waiting: green, then amber, then red after 30 minutes.',
        'Tap "New order" to start one for a table.',
      ],
    },
  },
  {
    match: /^\/board$/,
    title: 'Kitchen board',
    steps: [
      'Every open order is shown in the column for its stage: Placed, Accepted, Preparing, Ready.',
      'Cards with a red edge have waited more than 30 minutes; amber means more than 15.',
      'The button on each card moves that order to the next stage.',
      'The board updates itself every 20 seconds. Press Refresh to update now.',
    ],
  },
  {
    match: /^\/menu$/,
    title: 'Managing the menu',
    steps: [
      'Use the switch next to a dish to mark it sold out. Waiters stop seeing it straight away. You can undo from the message that appears.',
      'Tap the pencil to change a dish\'s name, price or category. A new price only applies to orders placed after the change.',
      'Tick several dishes to change them together using the bar at the bottom of the screen.',
      'Archiving a dish removes it from the menu but keeps it on past orders.',
    ],
  },
  {
    match: /^\/dashboard$/,
    title: 'Dashboard',
    steps: [
      'The cards at the top show today\'s numbers. Click one to see the matching orders.',
      'Click a bar in "Orders by status" to list those orders.',
      'If anything is running late, a red message at the top links to it.',
      '"Export today (CSV)" downloads today\'s orders for a spreadsheet.',
    ],
  },
  {
    match: /^\/alerts$/,
    title: 'Late orders',
    steps: [
      `An order appears here when it has waited more than ${LATE_MINUTES} minutes without being ready.`,
      'Press "Open order" to see it and move it along.',
      `"Not now" hides it for ${LATE_MINUTES} minutes. If it's still waiting after that, it comes back.`,
    ],
  },
  {
    match: /^\/staff$/,
    title: 'Managing staff',
    steps: [
      'Press "Add waiter" and enter their name and email. You\'ll get a temporary password to give them.',
      'The temporary password is shown only once. The waiter chooses their own the first time they sign in.',
      'If someone forgets their password, use "Reset password" to make a new temporary one.',
      'When someone leaves, press "Deactivate". They\'re signed out at once and can\'t sign in again. Their past orders are kept, and you can reactivate them later.',
    ],
  },
];

const FAQ = [
  { q: 'Why can\'t I cancel an order?', a: 'Orders can only be cancelled while they are Placed or Accepted. Once the kitchen starts preparing, remove single dishes instead.', roles: ['WAITER', 'MANAGER'] },
  { q: 'How do I fix a dish added by mistake?', a: 'Open the order, tap the bin icon next to the dish on the bill, and choose "Entered by mistake". The dish stays in the history but is taken off the total.', roles: ['WAITER', 'MANAGER'] },
  { q: 'Can another waiter help with my table?', a: 'Yes. Open the order, go to the Team tab and add them. They can then update the order too.', roles: ['WAITER', 'MANAGER'] },
  { q: 'A dish I need isn\'t on the menu', a: 'It\'s probably sold out. Ask your manager. Managers can switch it back on from the Menu page.', roles: ['WAITER'] },
  { q: 'A waiter forgot their password', a: 'Go to Staff, find them and press "Reset password". Give them the new temporary password.', roles: ['MANAGER'] },
  { q: 'I forgot my password', a: 'Ask your manager to reset it. You\'ll get a temporary password and choose a new one when you sign in.', roles: ['WAITER'] },
];

function pageHelp(pathname, isManager) {
  const entry = PAGES.find((p) => p.match.test(pathname));
  if (!entry) return null;
  if (entry.manager || entry.waiter) return isManager ? entry.manager : entry.waiter;
  return entry;
}

// ── Context so any page can open help ──────────────────────────────────
const HelpCtx = createContext({ open: () => {} });
export const useHelp = () => useContext(HelpCtx);

const TIP_PREFIX = 'tip-dismissed:';

export function HelpProvider({ children }) {
  const [isOpen, setOpen] = useState(false);
  const [tipsVersion, setTipsVersion] = useState(0);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  // "?" opens help from anywhere, unless the user is typing.
  useEffect(() => {
    const onKey = (e) => {
      const el = e.target;
      const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
      if (e.key === '?' && !typing && !e.ctrlKey && !e.metaKey) { e.preventDefault(); setOpen((o) => !o); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const resetTips = () => {
    Object.keys(localStorage).filter((k) => k.startsWith(TIP_PREFIX)).forEach((k) => localStorage.removeItem(k));
    setTipsVersion((v) => v + 1);
  };

  return (
    <HelpCtx.Provider value={{ open, tipsVersion }}>
      {children}
      {isOpen && <HelpPanel onClose={close} onResetTips={resetTips} />}
    </HelpCtx.Provider>
  );
}

function HelpPanel({ onClose, onResetTips }) {
  const { pathname } = useLocation();
  const { user, isManager } = useAuth();
  const ref = useRef(null);
  const [resetDone, setResetDone] = useState(false);
  const help = pageHelp(pathname, isManager);
  const faq = FAQ.filter((f) => f.roles.includes(user?.role));

  useEffect(() => {
    const prev = document.activeElement;
    ref.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, [onClose]);

  return (
    <div className="overlay help-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <aside className="help-panel" role="dialog" aria-modal="true" aria-labelledby="help-title" tabIndex={-1} ref={ref}>
        <div className="help-head">
          <h2 id="help-title"><Icon name="help" /> Help</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close help"><Icon name="x" /></button>
        </div>

        <div className="help-body">
          {help && (
            <section>
              <div className="help-kicker">On this page</div>
              <h3>{help.title}</h3>
              <ol className="help-steps">
                {help.steps.map((s) => <li key={s}>{s}</li>)}
              </ol>
            </section>
          )}

          <section>
            <div className="help-kicker">Order stages</div>
            <ol className="help-stages">
              {STATUS_FLOW.map((s) => (
                <li key={s}>
                  <span className={`status st-${s.toLowerCase()}`}>{statusLabel(s)}</span>
                  <span className="muted">{STATUS_META[s].help}</span>
                </li>
              ))}
              <li>
                <span className="status st-cancelled">Cancelled</span>
                <span className="muted">Only possible while Placed or Accepted</span>
              </li>
            </ol>
          </section>

          <section>
            <div className="help-kicker">Common questions</div>
            {faq.map((f) => (
              <details key={f.q} className="faq">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </section>

          <section className="help-foot">
            <p className="hint"><kbd>?</kbd> opens this panel from any page. <kbd>Esc</kbd> closes it.</p>
            <button className="linkish" onClick={() => { onResetTips(); setResetDone(true); }}>
              {resetDone ? 'Tips will show again ✓' : 'Show first-time tips again'}
            </button>
          </section>
        </div>
      </aside>
    </div>
  );
}

// ── First-time tip ─────────────────────────────────────────────────────
export function Tip({ id, title, children }) {
  const { open, tipsVersion } = useHelp();
  const key = TIP_PREFIX + id;
  const [hidden, setHidden] = useState(() => localStorage.getItem(key) === '1');
  useEffect(() => { setHidden(localStorage.getItem(key) === '1'); }, [key, tipsVersion]);
  if (hidden) return null;
  const dismiss = () => { localStorage.setItem(key, '1'); setHidden(true); };
  return (
    <div className="tip" role="note" aria-label={title}>
      <span className="tip-icon"><Icon name="bulb" size={20} /></span>
      <div style={{ flex: 1 }}>
        <b>{title}</b>
        <div className="tip-text">{children}</div>
        <div className="row" style={{ gap: 14, marginTop: 8 }}>
          <button className="btn btn-sm btn-primary" onClick={dismiss}>Got it</button>
          <button className="linkish" onClick={open}>More help</button>
        </div>
      </div>
      <button className="icon-btn" style={{ width: 32, height: 32 }} onClick={dismiss} aria-label={`Dismiss tip: ${title}`}>
        <Icon name="x" size={16} />
      </button>
    </div>
  );
}
