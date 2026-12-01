# 05 – Heuristic evaluation

v1 was reviewed screen by screen against **Jakob Nielsen's 10 usability heuristics**. Each problem was rated
on Nielsen's severity scale: **0** not a problem · **1** cosmetic · **2** minor · **3** major · **4** usability
catastrophe. Each problem maps to a change in v2.

## Findings by heuristic

### 1. Visibility of system status
- **v1:** No highlight for the current page (3). Order status is a small badge with no sense of progress (4). No waiting time anywhere, and the waiter column shows "—" (3). No kitchen view (4). Most actions give no confirmation (3).
- **v2:** Highlighted sidebar (C1); 5-step progress bar (C10); waiting-time pills that turn amber and red (C5); Kitchen board (C16); a confirmation message after every action (C20); dashboard cards that link to the matching orders (C19).

### 2. Match between system and the real world
- **v1:** Raw system words ("PLACED", "CANCELLED"); late orders identified by codes like "3f9a2c1d" (3); managers land on the orders list instead of an overview (2); history says "Line added: 2× item" (2).
- **v2:** Plain labels and verbs ("Accept order", "Start preparing"); late orders named by table (C17); role-based landing pages (C4); history with dish and people names (C14); staff join and leave through the app (C22).

### 3. User control and freedom
- **v1:** Filters reset on refresh (2); no undo anywhere; no way to change your password.
- **v2:** Filters kept in the address (C7); Undo after marking a dish sold out and after deactivating staff (C18, C22); "Keep item" / "Keep it" on every destructive dialog (C12); change password any time (C23).

### 4. Consistency and standards
- **v1:** Over 100 one-off inline styles; errors shown in different ways on different pages; mixed button styles (3).
- **v2:** One design system for colour, type, spacing, buttons, banners and status badges (C1, C20).

### 5. Error prevention
- **v1:** Free-text table number (4); illegal status moves only rejected after clicking (4); cancel and archive in one click (3); void reason typed into a table cell (3).
- **v2:** Table grid with busy-table warning (C8); only the legal next step is offered (C10); confirmation dialogs (C13); preset void reasons (C12); forced password change for manager-issued passwords (C23).

### 6. Recognition rather than recall
- **v1:** Waiter filter needs an ID or email (3); collaborators added by email (2); dishes picked from a long dropdown (4).
- **v2:** Waiter dropdown by name (C6); Team tab with a waiter picker (C15); menu cards grouped by category (C11); menu grouped by category (C18).

### 7. Flexibility and efficiency of use
- **v1:** Desktop only (4); each dish added one at a time (4).
- **v2:** Phone layout with bottom tabs and 44 px targets (C2); cart that sends several dishes in one go (C11); one-tap stage changes on the kitchen board (C16); `?` shortcut for help (C25).

### 8. Aesthetic and minimalist design
- **v1:** Order page is one long card of everything (3); dashboard is three plain tables (2); menu is a flat table of "Yes/No" (3).
- **v2:** Order page split into header, menu/bill, and tabs (C9); dashboard bar charts (C19); grouped menu with switches (C18).

### 9. Help users recognise, diagnose and recover from errors
- **v1:** Raw server error text (2); bulk-update failures listed by IDs (3); "Not found." page (1); blank page at "/".
- **v2:** Plain-language errors that say what to do (C3); failures listed by dish name (C18); helpful 404 (C21); a deactivated account says why (C24).

### 10. Help and documentation
- **v1:** No help at all (3).
- **v2:** Help panel with page-specific steps for each role, order stages and FAQs; first-time tips on five screens (C25).

## Severity summary

| Severity | Count | Changes |
|---|---|---|
| 4: catastrophe | 6 | C2, C8, C10, C11, C16, C22 |
| 3: major | 11 | C1, C5, C6, C9, C12, C13, C17, C18, C20, C23, C25 |
| 2: minor | 8 | C3, C4, C7, C14, C15, C19, C24, C26 |
| 1: cosmetic | 1 | C21 |

## Accessibility audit (Chrome Lighthouse)

Same pages, data and screen size (1366 × 860), both versions run locally against the same backend.

| Page | v1 | v2 | v1 problems |
|---|---|---|---|
| Sign in | 91 | **100** | Low-contrast text |
| Orders list | 84 | **100** | Search box and 3 dropdowns without labels |
| New order | 91 | **100** | Low-contrast text |
| Order detail | 80 | **100** | Low-contrast text; field and dropdown without labels |
| Menu | 92 | **100** | 12 unlabelled fields; table cell without a header |
| Dashboard | 100 | **100** | none |
| Late orders | 100 | **100** | none |
| **Average (7 shared pages)** | **91.1** | **100** | |

Full reports: `../accessibility-lighthouse/` (open the HTML files in a browser and screenshot the score circles).

## Heuristic review → redesign response

Every finding above leads to a numbered change (C1–C26). The wireframes (07), mockups (08) and prototype (09)
show each change, and the usability test (10) checks whether it helped.
