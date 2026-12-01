# 09 – Figma prototype screens (PNG exports)

Images of every screen in the Figma prototype, for the **Prototype** section of the report (and as
high-fidelity mockups if you want designed versions next to the real-app screenshots in `08-mockups`).

Figma file: https://www.figma.com/design/mWKJwLXqE3O0NYh9WdcTxY

> **Status:** 1 of 18 images exported (`04 New order – table 9 selected.png`). Figma's free Starter plan limits
> how many automated exports a connected tool can make, so the rest has to be exported by hand. It takes about a minute.

## Export the rest (about 1 minute)

1. Open the Figma file and go to the **Prototype** page (left sidebar).
2. Click an empty part of the canvas, then press **Ctrl + A**. This selects all 16 screens and dialogs.
3. In the right-hand panel, scroll to **Export** → click **+** → set **2x** and **PNG**.
4. Click **Export 16 layers** and choose this folder: `report-assets/09-prototype/figma-screens`.
5. Go to the **Flows** page → click the **User flows** frame → Export → **2x PNG** → same folder.
6. *(Optional)* **Components** page → Ctrl + A → Export → **2x PNG**, for a "design system" figure.

Figma names each file after its frame, so the files will match the names in the table below.

## Screens and captions for the report

| File (frame name) | Flow | Caption for the report | Changes shown |
|---|---|---|---|
| `01 Sign in.png` | A, D | Sign-in with one-tap demo accounts and a clear layout | C3 |
| `02 My orders.png` | A | Waiter's order list: names, item counts, waiting-time pills, status chips | C1, C5, C6 |
| `03 New order.png` | A | Step 1: choose the table from a floor grid; busy tables marked; first-time tip | C8, C25 |
| `04 New order – table 9 selected.png` ✅ | A | Table 9 selected; the action button names what will happen | C8 |
| `05 Order – add dishes.png` | A | Order screen: progress stepper, one next action, menu by category, empty bill | C9, C10, C11 |
| `06 Order – cart.png` | A | Dishes tapped into the cart, with quantity and "no onions", then sent in one go | C11 |
| `07 Order – sent to kitchen.png` | A, B | Bill filled, confirmation message, bin icon to remove an item | C11, C12, C20 |
| `08 Dialog – remove item.png` | B | Removing a dish: preset reasons, clear "Keep item" option | C12 |
| `09 Order – item removed.png` | B | Total updated; confirmation message | C12, C20 |
| `10 Kitchen board.png` | C | New kitchen board: orders by stage, late order in red, one button per card | C16 |
| `11 Kitchen board – table 1 accepted.png` | C | After one tap, the order moves to Accepted | C16 |
| `12 Dashboard.png` | D | Manager dashboard: linked number cards, late-order banner, bar charts | C19 |
| `13 Staff.png` | E | New Staff page: waiters with Reset password and Deactivate | C22 |
| `14 Dialog – add waiter.png` | E | Adding a waiter with name and email | C22 |
| `15 Dialog – credentials.png` | E | One-time temporary password to hand over, with Copy buttons | C22, C23 |
| `16 Help panel (overlay).png` | all | Help panel: page-specific steps, order stages, FAQs | C25 |
| `User flows.png` | – | The five clickable flows (A–E) through the prototype | – |

## Suggested text for section 09

> The redesign was built as an interactive Figma prototype from editable layers: a local component
> library (buttons, chips, status badges, navigation, dish cards, table tiles, order rows, board cards) and
> colour variables matching the application's design tokens. Sixteen screens and dialogs are linked by 88 clickable
> hotspots, with five flow starting points matching the usability-test tasks: **A** waiter takes an order, **B**
> waiter fixes a mistake, **C** kitchen moves an order along, **D** manager spots a late order, and **E** manager adds
> a waiter. The prototype can be viewed at: *[paste your Figma share link]*.
> A fully working version (v2) was also implemented and used for usability testing (section 10).

**Share link:** in Figma click **Share → "Anyone with the link" → can view → Copy link** and paste it above.
