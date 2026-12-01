# 09 – Prototype

| File | What it is |
|---|---|
| `user-flows.png` | The five key paths through v2 (Flows A–E), matching usability tasks T1–T7. Use in section 09. |
| `user-flows.html` | Source for the diagram |
| `figma-screens/` | PNG exports of every Figma screen, with captions (see its README) |

## Figma prototype ✅

**File:** "Restaurant Orders v2 – Prototype" (in your Figma drafts)
**Link:** https://www.figma.com/design/mWKJwLXqE3O0NYh9WdcTxY

Built from **editable Figma layers**, not screenshots: 16 screens/overlays, a local component library
(buttons, chips, status badges, sidebar, dish cards, table tiles, order rows, board cards…) and colour variables
taken from `frontend/src/styles.css`. Icons are the app's own SVGs from `Icon.jsx`. The font is Inter, because Segoe UI
(the app's system font) isn't available in Figma. 88 clickable hotspots and 5 flow starting points.

**To put it in the report:**
1. Open the link → press **Present ▶** (top right). Choose a flow from the left panel: *A · Sign in and take an
   order*, *B · Fix a mistake*, *C · Kitchen board*, *D · Manager dashboard*, *E · Manage staff*.
2. **Share → "Anyone with the link" → can view → Copy link**, and paste that link in section 09.
   (The file is private until you do this.)
3. The **Flows** page has an editable overview of all five flows. Screenshot it for the report.

Pages: **Prototype** (screens), **Components** (the component library), **Flows** (overview).

### What was built (screen → where its hotspots go)

- **Page "Prototype"**: one frame per screen (desktop 1440 × 1024, plus a phone set at 390 × 844), built from the v2
  screenshots in `../08-mockups/v2/` and `../08-mockups/v2-phone/`, with clickable hotspots wired as prototype
  connections ("On click → Navigate to", "Smart animate" for dialogs):

| Frame | Hotspot → goes to |
|---|---|
| 01 Sign in | "Waiter" → 02 My orders · "Manager" → 10 Dashboard |
| 02 My orders | "+ New order" → 03 New order · first row → 05 Order detail |
| 03 New order | Table 9 → 04 Table selected |
| 04 Table selected | "Start order" → 05 Order detail |
| 05 Order detail | Classic Burger card → 06 Cart · bin icon → 07 Remove dialog · "Cancel order" → 08 Cancel confirm |
| 06 Cart | "Send … to kitchen" → 05 Order detail (bill filled) |
| 07 Remove dialog | "Customer changed mind" → "Remove item" → 05 · "Keep item" → 05 |
| 09 Kitchen board | "Accept order" → board with card moved |
| 10 Dashboard | late banner → 11 Late orders · sidebar items → their frames |
| 12 Menu | switch → sold-out state · pencil → edit dialog |
| 13 Staff | "+ Add waiter" → add dialog → credentials dialog · "Deactivate" → confirm |
| Help (overlay) | "Help" in any sidebar → help panel overlay |

- **Page "Flows"**: the user-flow diagram.
- **Starting points**: "A · Take an order", "C · Kitchen board", "E · Manage staff", so the report can link
  straight to each flow.

### If you'd rather build it yourself (about 30–40 minutes)

1. In Figma: **New design file** → drag in the PNGs from `08-mockups/v2/` (each becomes an image). Select each
   one → **Frame selection** (Ctrl+Alt+G) and name the frames like the table above.
2. Switch to the **Prototype** tab (top right). Draw a small rectangle over each button, set its fill to 0%,
   then drag the blue connection handle to the target frame. Interaction: **On click → Navigate to**. For dialogs use
   **Open overlay**.
3. Select the Sign-in frame → **Flow starting point**. Add more starting points for flows C and E.
4. Press **Present** (▶) to test, then **Share → Copy link** with "Anyone with the link can view".
   Put that link in section 09 of the report.

## Why the working app also counts as the prototype

v2 is a fully working, interactive version: every flow above runs end to end against a real backend. The report can
present both: the Figma prototype for evaluators who can't run the code, and the working app (with a short
screen recording of tasks T1–T7) as the high-fidelity interactive prototype.
