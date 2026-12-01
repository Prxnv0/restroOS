# 08 – Mockups: v1 vs v2 screenshots

All screenshots were captured automatically from both versions running locally, against the **same backend
and the same demo data**, at the same size (desktop 1366 px wide; phone 390 × 844). Desktop shots are full-page.
Dialogs were opened for the picture and closed again without saving anything.

## Before / after pairs (use side by side in the report)

| Screen | v1 (before) | v2 (after) | Caption for the report | Changes |
|---|---|---|---|---|
| Sign in | `v1/01-login.png` | `v2/01-login.png` | Demo passwords as text vs one-tap demo accounts and a clear layout | C3 |
| Sign-in error | `v1/02-login-error.png` | `v2/02-login-error.png` | Raw server message vs plain-language guidance | C3 |
| Dashboard | `v1/03-dashboard.png` | `v2/03-dashboard.png` | Plain tables vs linked cards, bar charts and a late-orders banner | C19 |
| Orders list | `v1/04-orders.png` | `v2/04-orders.png` | Waiter shown as "—", ID/email filter vs names, item counts, wait times, status chips | C5, C6 |
| Orders filter | – | `v2/04b-orders-open-filter.png` | One tap shows every open order | C6, C7 |
| New order | `v1/05-new-order.png` | `v2/05-new-order.png` | Free-text table number vs table grid | C8 |
| Busy table | – | `v2/05b-new-order-busy-warning.png` | Warning before starting a second order for the same table | C8 |
| Order detail | `v1/06-order-detail.png` | `v2/06-order-detail.png` | One long page with raw status buttons vs stepper, one next action, menu + bill | C9, C10 |
| Adding dishes | `v1/06-order-detail.png` (Add Line form) | `v2/06b-order-cart.png` | Dropdown per dish vs tap-to-add cart with instructions | C11 |
| Removing a dish | `v1/07-order-void-inline.png` | `v2/07-order-remove-dialog.png` | Text box inside a table cell vs dialog with preset reasons | C12 |
| Cancel order | – (instant, no confirmation) | `v2/07b-order-cancel-confirm.png` | Confirmation that explains the consequence | C13 |
| Team | `v1/06-order-detail.png` (email box) | `v2/07c-order-team-tab.png` | Type an email vs pick a waiter | C15 |
| Menu | `v1/08-menu.png` | `v2/08-menu.png` | Flat Yes/No table vs grouped menu with switches | C18 |
| Bulk menu edit | – | `v2/08b-menu-bulk-bar.png` | Sticky bar for actions on selected dishes | C18 |
| Edit a dish | `v1/09-menu-edit-inline.png` | `v2/09-menu-edit-dialog.png` | Row turns into a form vs focused dialog with validation | C18 |
| Late orders | `v1/10-alerts.png` | `v2/10-late-orders.png` | "Order 3f9a2c1d" vs table-first cards with "Open order" | C17 |
| Not found | `v1/11-not-found.png` | `v2/11-not-found.png` | "Not found." vs explanation and a way home | C21 |
| Kitchen board | – (didn't exist) | `v2/12-kitchen-board.png` | New: every open order by stage with wait times | C16 |
| Staff | – (didn't exist) | `v2/13-staff.png` | New: manage waiter accounts | C22 |
| Add waiter | – | `v2/13b-staff-add-dialog-validation.png` | Inline validation in the Add waiter form | C22 |
| Deactivate | – | `v2/13c-staff-deactivate-confirm.png` | Warning about the waiter's open orders before deactivating | C22 |
| First-time tip | – | `v2/14-first-time-tip.png` | Tip shown once on key screens | C25 |
| Help panel | – | `v2/15-help-panel.png` | Help for the current page, order stages and FAQs | C25 |

## Phone (waiter)

| Screen | v1 | v2 | Changes |
|---|---|---|---|
| Sign in | `v1-phone/01-login.png` | `v2-phone/01-login.png` | C2, C3 |
| My orders | `v1-phone/02-orders.png` | `v2-phone/02-orders.png` (cards + bottom tab bar) | C2 |
| New order | `v1-phone/03-new-order.png` | `v2-phone/03-new-order.png` | C2, C8 |
| Order detail | `v1-phone/04-order-detail.png` | `v2-phone/04-order-detail.png` | C2, C9–C11 |
| Kitchen board | – | `v2-phone/05-kitchen-board.png` | C16 |

## Not captured automatically

- **First sign-in / "Choose your password" (C23)** and **deactivated-account message (C24)**: these need a freshly
  created waiter. Follow the C22–C24 steps in `USABILITY_CHANGES.md` and screenshot them by hand.

To recapture everything (for example after changing the UI), ask Claude to run the screenshot script again.
