# Usability changes: v1 → v2

This file lists every change made in the usability redesign, why it was made
(which Nielsen heuristic it fixes), and **exactly which screenshots to take** for
the report (Sections 02 Pain Points, 05 Heuristic Evaluation, 08 Mockups).

| | Where | How to open |
|---|---|---|
| **v1 (before)** | Deployed site | https://restaurant-orders5.vercel.app |
| **v2 (after)** | This folder, run locally | http://localhost:5173 (backend on :4000) |

Demo logins (both versions): `manager@busy-demo.com` / `password123` and
`waiter1@busy-demo.com` / `password123`.

Code: v1 is git tag `v1-baseline`. Run `git diff v1-baseline` to see every change.

> **Tip for screenshots:** use the same browser width for both versions
> (e.g. 1366×768 for desktop shots). For phone shots, use Chrome DevTools →
> device toolbar → iPhone 12 Pro (390×844). The v1 site on Render's free tier
> can take 30–50 s to wake up, so open it once before you start.

---

## Summary table (use in the report's Heuristic Evaluation section)

| # | Screen | Problem in v1 | Heuristic violated | Fix in v2 | Severity (0–4) |
|---|---|---|---|---|---|
| C1 | All screens | Nav is a row of identical outline buttons; no "you are here" highlight | Visibility of system status; Consistency | Sidebar with icons + highlighted current page; bottom tab bar on phones | 3 |
| C2 | All screens | Desktop-only layout, 14 px text, small buttons; unusable on a waiter's phone | Flexibility & efficiency; Accessibility | Responsive layout, 16 px text, 44 px touch targets, card list on phones | 4 |
| C3 | Login | Demo credentials shown as small code text to copy by hand; raw server errors; no show-password | Error prevention; Help users recover from errors | One-tap demo sign-in, plain-language errors, Show/Hide password | 2 |
| C4 | Login → landing | Manager always lands on Orders (role redirect was broken) | Match between system & real world | Manager → Dashboard, Waiter → My orders; returns you to the page you were going to | 2 |
| C5 | Orders list | **Waiter column shows "—" for every order** (only "You" for your own) | Visibility of system status | Shows waiter's name, item count, "x min ago" and a waiting-time pill | 3 |
| C6 | Orders list | Waiter filter needs a typed **ID or email**; status is a dropdown; sort is 2 separate dropdowns | Recognition rather than recall | Waiter dropdown by name; one-tap status chips incl. "Open"; click column headers to sort | 3 |
| C7 | Orders list | Filters reset on refresh/back; plain "No orders found." | User control & freedom; Help & documentation | Filters kept in the URL; helpful empty states with next action | 2 |
| C8 | New order | Free-text "Table Number" box; typos create bogus tables; no warning if table already has an open order | Error prevention; Recognition rather than recall | Visual table grid (Free / Open order), "Other" for custom names, warning + "Add to that order instead" | 4 |
| C9 | Order detail | One long page: meta, status buttons, collaborators, lines, add-line form, history, notes all stacked | Aesthetic & minimalist design | Header + stepper, menu & bill side by side, Activity / Notes / Team tabs | 3 |
| C10 | Order detail | Status shown as a small badge; buttons labelled with raw enums (`ACCEPTED`, `CANCELLED`) side by side | Visibility of system status; Match with real world; Error prevention | 5-step progress stepper; one primary verb button ("Accept order", "Start preparing"); Cancel separated and confirmed | 4 |
| C11 | Order detail | Adding a dish = choose from a dropdown, type qty, type instructions, click Add, repeat for every dish | Flexibility & efficiency of use | Tap-to-add menu cards by category + search, cart with +/- qty and per-item instruction, one "Send to kitchen" | 4 |
| C12 | Order detail | "Void" = tiny red button → inline text box in the table cell; no confirmation | Error prevention; User control | Trash icon → dialog with preset reasons (one tap) + "Other…", clear explanation, "Keep item" | 3 |
| C13 | Order detail | Cancel/Archive happen instantly on one click | Error prevention | Confirmation dialogs that explain the consequence | 3 |
| C14 | Order detail | History says "Line added: 2× item" (no dish name), "Collaborator added" (no name), full timestamps | Match with real world | "You · Added 2× Classic Burger at $12.50 · 3 min ago", names for people | 2 |
| C15 | Order detail | Collaborators added by typing an email address | Recognition rather than recall | Team tab: choose waiter from a dropdown; remove with confirm | 2 |
| C16 | Kitchen board | **Did not exist.** Seeing late or waiting orders meant opening each order | Visibility of system status | New board: columns Placed → Ready, colour-coded wait time, one-tap "move to next stage", auto-refresh every 20 s | 4 |
| C17 | Alerts | Titled "Alerts"; orders identified by 8-char UUID ("Order 3f9a2c1d"); no link to the order; "Dismiss" unexplained; hidden from waiters in nav | Match with real world; Help & documentation | "Late orders", table number first, waiting time, "Open order" button, "Not now" explained; visible to waiters; badge in nav | 3 |
| C18 | Menu (manager) | Flat table with "Yes/No" text; edit replaces the row with a form; bulk errors listed by UUID | Recognition; Minimalist design; Help users recover | Grouped by category, search, one-tap availability switch with Undo, edit/add in a dialog with inline validation, sticky bulk bar, errors by dish name | 3 |
| C19 | Dashboard | Number tiles + 3 plain tables; `alert()` popup if CSV export fails | Aesthetic & minimalist design; Visibility | KPI cards link to the matching orders, bar charts (click a status to filter), late-orders callout, chart/table toggle, toast on export | 2 |
| C20 | All screens | Inline `style={{color:'red'}}` errors, "Loading…" text, no success feedback | Visibility of system status; Consistency | One design system: toasts after every action, skeleton loaders, consistent banners, status colour + dot + label | 3 |
| C21 | Unknown URL | Plain text "Not found." | Help users recover from errors | 404 page with explanation and "Go to home" | 1 |
| C22 | Staff (manager) | **No way to add staff.** Accounts only existed if a developer ran the seed script; nothing happened when a waiter left | Match with real world; User control & freedom | New Staff page: add a waiter (name + email), one-time temporary password with Copy buttons, reset password, deactivate with a warning about their open orders, reactivate, Undo | 4 |
| C23 | First sign-in / account | No way to change your password; a manager-chosen password would stay forever | Error prevention (security); User control | Forced "Choose your own password" screen on first sign-in, strength meter, show passwords, "Change password" in the sidebar | 3 |
| C25 | All screens | **No help at all**: nothing explains statuses, why an order can't be cancelled, or how to fix a mistake | Help and documentation | Help panel (sidebar, "?" icon on phones, or the `?` key) with page-specific steps for your role, order stages and FAQs; first-time tips on 5 screens, which can be shown again from the panel | 3 |
| C26 | All screens | Lighthouse accessibility average **91/100**: low-contrast text, unlabelled fields and dropdowns, a table cell without a header | Accessibility | Every audited page scores **100/100** with no failed checks (see "Accessibility results" below) | 2 |
| C24 | Deactivated account | (not possible in v1) | Help users recognise, diagnose & recover from errors | A deactivated waiter is signed out at once and sees "This account has been deactivated. Please speak to your manager." instead of a generic error | 2 |

---

## Screenshot checklist (before / after pairs)

Name files like `C08-v1-new-order.png` / `C08-v2-new-order.png` so they match this list.

### C1 + C2: Navigation & responsive layout
- **v1:** log in as manager → any page. Capture the top bar (no active state).
  Then switch DevTools to a phone size → capture the squashed nav and tiny table.
- **v2:** log in as manager → Dashboard. Capture the sidebar with "Dashboard" highlighted.
  Then phone size → capture the bottom tab bar.

### C3 + C4: Login
- **v1:** `/login` → capture the form and the demo-credentials text. Enter a wrong password → capture the raw error.
- **v2:** `/login` → capture the split screen with the "Manager / Waiter" one-tap buttons.
  Enter a wrong password → capture the plain-language error banner.
- **v2:** sign in as Manager → capture landing on the Dashboard (v1 lands on Orders).

### C5 + C6 + C7: Orders list
- **v1:** `/orders` as manager → capture the table, **pointing at the Waiter column full of "—"**,
  and at the "Waiter (id or email)…" box.
- **v2:** `/orders` as manager → capture names in the Waiter column, Items column, age pills, status chips, waiter dropdown.
- **v2:** click the **Open** chip → capture the filtered list + "Clear filters".
- **v2 (phone):** capture the card list.

### C8: New order
- **v1:** `/orders/new` → capture the single text box.
- **v2:** `/orders/new` → capture the table grid (busy tables say "Open order").
- **v2:** tap **Table 4** → capture the yellow warning "Table 4 already has an open order… Add to that order instead".

### C9 + C10 + C11: Order detail (the most important pair)
- **v1:** open any open order (e.g. Table 1) → capture the full page (zoom out or use a full-page screenshot extension).
  Point at the `ACCEPTED` / `CANCELLED` buttons and the "Add Line" dropdown.
- **v2:** create an order for a free table → capture the header with the **stepper** and the big "Accept order" button.
- **v2:** tap 2× Classic Burger + 1× Fresh Lime Soda, add instruction "No onions" → capture the menu cards with qty badges and the **cart**.
- **v2:** press "Send 3 items to kitchen" → capture the Bill and the green toast.

### C12 + C13: Remove item, Cancel, Archive
- **v1:** click **Void** on a line → capture the cramped inline reason box in the table cell.
- **v2:** click the trash icon on a bill line → capture the dialog with preset reasons.
- **v2:** click "Cancel order" → capture the confirmation dialog.
- **v2:** move an order to Preparing → capture the hint "The kitchen has started, so the whole order can't be cancelled…".

### C14 + C15: Activity & team
- **v1:** scroll to History on an order → capture "Line added: 2× item".
- **v2:** Activity tab → capture "You · Added 2× Classic Burger at $12.50".
- **v1:** capture the "Collaborator email…" box. **v2:** Team tab → capture the waiter dropdown.

### C16: Kitchen board (new screen, so there's no v1 screenshot)
- **v1:** show that you have to open orders one by one (or the manager-only Alerts page).
- **v2:** `/board` → capture the 4 columns, red late cards and the "N orders waiting more than 30 minutes" banner.

### C17: Late orders
- **v1:** `/alerts` → capture "Order 3f9a2c1d…" and the red Dismiss button.
- **v2:** `/alerts` → capture table-first cards with "Open order" and the "Not now" explanation.

### C18: Menu
- **v1:** `/menu` → capture the flat table with Yes/No; click Edit → capture the row turning into a form.
- **v2:** `/menu` → capture category groups + switches; tick 2 dishes → capture the dark bulk bar; click the pencil → capture the edit dialog.

### C19: Dashboard
- **v1:** `/dashboard` → capture the tiles and the 3 tables.
- **v2:** `/dashboard` → capture KPI cards, bar charts and the late-orders banner.

### C22–C24: Staff management (new feature, so there's no v1 screenshot)
- **v1:** there is no staff screen. Show the v1 manager nav (Orders, + New, Menu, Dashboard, Alerts) to make the point.
- **v2:** sign in as manager → **Staff** → capture the list (role chips, "4 open orders" link).
- **v2:** **Add waiter** → press "Add waiter" with empty fields → capture the inline errors.
  Fill in e.g. "Sam Patel" / `sam.patel@example.com` → capture the **"Sam Patel has been added"** dialog with the temporary password and Copy buttons.
- **v2:** sign out, sign in as the new waiter with the temporary password → capture **"Welcome, Sam! … Choose your own password"** with the strength meter.
- **v2:** as manager, click **Deactivate** on *Jordan Waiter* → capture the dialog warning about Jordan's open orders (then click "Keep it").
- **v2:** deactivate *Sam* → capture the toast with **Undo**, then tick "Show deactivated" → capture the greyed-out row with **Reactivate**.
- **v2:** try to sign in as Sam → capture "This account has been deactivated. Please speak to your manager."

> Running the backend tests or the seed script resets the database, which removes any waiters you added by hand. Add them again before taking these screenshots.

### C25: Help and first-time tips
- **v1:** there's no help anywhere, so just note that.
- **v2:** open **New order** → capture the yellow tip "Pick the table, then the dishes".
- **v2:** click **Help** in the sidebar (or press `?`) → capture the panel showing "On this page", "Order stages" and "Common questions".
- **v2:** in the panel, click **Show first-time tips again** to bring the tips back for more screenshots.

### C26: Lighthouse accessibility
- Open `report-evidence/lighthouse/v1-order-detail.html` and `v2-order-detail.html` in a browser → capture the score circles (80 vs 100).
- Optionally capture the v1 "failed audits" list.

### C21: 404
- **v1:** go to `/xyz` → "Not found."  **v2:** `/xyz` → the 404 page.

---

## Accessibility results (Chrome Lighthouse)

Same pages, same data, same desktop size (1366×860), signed in as the demo manager. Both versions were run
locally against the same backend (v1 from tag `v1-baseline` on port 5174, v2 on 5173), so only the interface differs.

| Page | v1 | v2 | What Lighthouse flagged in v1 |
|---|---|---|---|
| Sign in | 91 | **100** | Low-contrast text (4 elements) |
| Orders list | 84 | **100** | Search box and 3 dropdowns without labels |
| New order | 91 | **100** | Low-contrast text |
| Order detail | 80 | **100** | Low-contrast text; a field and a dropdown without labels |
| Menu | 92 | **100** | 12 checkboxes/fields without labels; table cell without a header |
| Dashboard | 100 | **100** | none |
| Late orders | 100 | **100** | none |
| Kitchen board | n/a | **100** | new in v2 |
| Staff | n/a | **100** | new in v2 |

**Average over the 7 shared pages: v1 91.1 → v2 100.** The full HTML reports are in `report-evidence/lighthouse/`.
Lighthouse only checks what can be tested automatically, so the usability test is still needed.

The first v2 audit found 3 issues, which were fixed: the "Show" password link was a small tap target,
and the table buttons and dashboard bars had spoken labels that didn't match their visible text.

## Backend changes that support the UI

All additive; every original requirement and API stays the same.

| Change | File | Used by |
|---|---|---|
| `category` field on menu items (default "Mains") + accepted by create/update | `prisma/schema.prisma`, `backend/src/validators/menu.js`, `backend/src/routes/menu.js` | Menu picker tabs (C11), menu grouping (C18) |
| Order list now returns `primaryWaiter.name` and active line count | `backend/src/routes/orders.js` | Waiter + Items columns (C5) |
| `GET /api/orders/board`: open orders with their dishes (same role rules as the list) | `backend/src/routes/orders.js` | Kitchen board (C16), busy tables (C8) |
| `GET /api/users/waiters`: names for pickers | `backend/src/routes/users.js`, `backend/src/index.js` | Waiter filter (C6), Team tab (C15) |
| Users get `isActive` and `mustChangePassword` (never deleted, so order history stays intact) | `prisma/schema.prisma` | Staff page (C22–C24) |
| `GET/POST /api/users`, `POST /api/users/:id/reset-password`, `PATCH /api/users/:id` (manager only; waiters only; not yourself). Temporary passwords are random, shown once and stored only as a bcrypt hash | `backend/src/routes/users.js` | Staff page (C22) |
| `POST /api/auth/change-password`; login returns `mustChangePassword`, refuses deactivated accounts, and ignores email case | `backend/src/routes/auth.js` | First sign-in (C23) |
| Auth middleware rejects deactivated users even with a valid token (30 s cache, cleared instantly on deactivate) | `backend/src/middleware/auth.js` | C24 |
| Deactivated waiters can't be added as collaborators and are hidden from pickers | `backend/src/routes/orders.js`, `users.js` | C15, C22 |
| Tests for all of the above | `backend/tests/14-staff.test.js` | |
| Seed: categories + 4 extra dishes (Garlic Bread, Fresh Lime Soda, Iced Coffee, Chocolate Brownie) | `prisma/seed.js` | Realistic menu for testing |

## Frontend files

| File | What it is |
|---|---|
| `frontend/src/styles.css` | Rewritten design system (colour tokens, type scale, components) |
| `frontend/src/components/Layout.jsx` | Sidebar / bottom tab bar (C1, C2) |
| `frontend/src/components/ui.jsx` | Status badge, age pill, toasts, dialogs, empty states, skeletons (C20) |
| `frontend/src/components/Icon.jsx` | Inline icon set (no new dependency) |
| `frontend/src/lib/format.js` | Plain-language status labels, money, "x min ago" |
| `frontend/src/pages/KitchenBoardPage.jsx` | **New** kitchen board (C16) |
| `frontend/src/pages/StaffPage.jsx` | **New** staff management (C22) |
| `frontend/src/components/Help.jsx` | **New** Help panel + first-time tips (C25) |
| `frontend/src/pages/ChangePasswordPage.jsx` | **New** first-sign-in / change password (C23) |
| `frontend/src/pages/*.jsx` | Every other page redesigned (see table above) |

---

## Ideas for the Usability Testing section (Section 10)

Run the same tasks on v1 and v2 with 5 participants and record time + success + errors:

1. **T1:** Sign in as a waiter and start an order for table 9.
2. **T2:** Add 2 Classic Burgers (no onions) and 1 Fresh Lime Soda to that order.
3. **T3:** The guest no longer wants the soda. Remove it.
4. **T4:** Find which order has been waiting the longest, and open it.
5. **T5 (manager):** Mark Grilled Salmon as sold out.
6. **T6 (manager):** Show all orders handled by Jordan Waiter.
7. **T7 (manager, v2 only):** A new waiter, Sam, starts today. Give Sam an account. Later Sam leaves, so remove their access.

Then ask the 10 SUS (System Usability Scale) questions after each version and compare the scores.
