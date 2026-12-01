# 02 – Pain points (v1)

Problems observed in the original interface. Each is backed by a screenshot in `08-mockups/v1/` and becomes
one or more changes in v2 (IDs refer to `USABILITY_CHANGES.md`).

| # | Issue observed | Usability concern | Who it hurts | v1 screenshot | Fixed by |
|---|---|---|---|---|---|
| P1 | **Typing the table number** | A free-text box accepts typos ("4 ", "t4") and gives no warning if the table already has an open order. | Waiter | `05-new-order.png` | C8 |
| P2 | **Adding dishes one by one from a dropdown** | Every dish needs: choose from a list, type quantity, type instructions, press Add, repeat. Slow during a rush. | Waiter | `06-order-detail.png` | C11 |
| P3 | **Order status is hard to read and change** | A small badge plus raw buttons ("ACCEPTED", "CANCELLED") side by side; illegal moves only fail after clicking. | Waiter, kitchen | `06-order-detail.png` | C10, C13 |
| P4 | **No view of what the kitchen should cook next** | Orders must be opened one by one; nothing shows waiting orders by stage. | Kitchen, waiter | — (no such screen) | C16 |
| P5 | **Waiting time and ownership are invisible** | The orders list shows "—" as the waiter for every order and no waiting time. | Manager, waiter | `04-orders.png` | C5 |
| P6 | **Late-order alerts use internal codes** | Alerts show "Order 3f9a2c1d", with no table number and no link; hidden from waiters' navigation. | Manager | `10-alerts.png` | C17 |
| P7 | **Typing what the system already knows** | Filter by waiter needs an ID or email; collaborators are added by typing an email. | Manager, waiter | `04-orders.png`, `06-order-detail.png` | C6, C15 |
| P8 | **Fixing a mistake is awkward** | "Void" turns a table cell into a text box; cancel and archive happen in one click with no confirmation. | Waiter | `07-order-void-inline.png` | C12, C13 |
| P9 | **Unusable on a phone** | Desktop-only layout, 14 px text, small buttons; waiters carry phones, not laptops. | Waiter | `v1-phone/*.png` | C2 |
| P10 | **No staff management** | Accounts only exist if a developer runs a script; nothing can be done when a waiter leaves. | Manager | — (no such screen) | C22–C24 |
| P11 | **No help or feedback** | No help anywhere; few confirmations after actions; raw error text; a blank page at "/" and a plain "Not found." | Everyone | `02-login-error.png`, `11-not-found.png` | C3, C20, C21, C25 |
| P12 | **Accessibility gaps** | Lighthouse: low-contrast text, unlabelled fields and dropdowns (average 91/100). | Everyone | `accessibility-lighthouse/` | C26 |

## Design direction

The redesign focuses on: **fewer taps for the waiter** (pick, don't type), **visible status and waiting
time** for everyone, **a dedicated kitchen view**, **safe correction of mistakes**, **phone-first layout**,
and **manager control of the menu and staff**, plus help and accessibility throughout.
