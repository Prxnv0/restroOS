# 04 – Survey results and findings

**Survey:** "RestaurantOS – Restaurant Ordering & Operations UX Research" (Google Forms, 32 questions, anonymous)
**Responses:** **9** · all gave research consent · collected 2 December 2026 (01:38–03:17)
**Files in this folder:**
- `1-…png` to `7-…png`: charts for the report, generated from the raw data
- `google-forms-charts/chart-01.png` … `chart-20.png`: Google Forms' own summary charts (evidence, as in the sample report)
- `raw-responses.xlsx`: the Google Forms export · `summary.json`: all computed numbers

> Fill in before submitting: **how the form was shared** (e.g. WhatsApp group, café staff, classmates).

---

## 1. Who responded (`1-respondents.png`, Google Forms chart 01)

| Role | Count |
|---|---|
| Waiter / server | 3 |
| Customer / student | 3 |
| Restaurant manager / owner | 2 |
| Kitchen staff / chef | 1 |

**Experience:** never 1 · less than 6 months 2 · 6–12 months 3 · 1–3 years 2 · more than 3 years 1
**Preferred device:** smartphone 6 (2 waiters, 1 kitchen, 3 customers) · desktop/laptop 3 (2 managers, 1 waiter)

The sample covers all three personas plus customers, who experience the delays from the other side. Device
preference splits by role: **both managers prefer a desktop**, while **6 of 9** (most waiters, the kitchen
respondent and all customers) prefer a smartphone. This supports v2's **role-based, responsive design**: a
sidebar dashboard on desktop for managers, and a phone layout with a bottom tab bar for waiters (C1, C2).

## 2. Current problems (`3-problem-frequency-and-status.png`)

- **8 of 9** say order-related problems happen **often or very often** (5 "very often", 3 "often", 1 "sometimes").
- **9 of 9** find it **difficult or very difficult to understand the current order status** (5 very difficult, 4 difficult).
- One respondent described their current process: *"we enter everything manually in our excel, or notepad."*

## 3. Pain points: do users agree? (`2-pain-points-agreement.png`, the key chart)

Each statement maps to a problem found in v1 and to the v2 change that addresses it.

| Statement | Agree (4–5) | Average /5 | Addressed in v2 by |
|---|---|---|---|
| Too many steps are required to complete common tasks | **100%** | 4.8 | C11 tap-to-add cart, C8 table grid |
| It is difficult to identify delayed or urgent orders | **100%** | 4.7 | C16 kitchen board (red late cards), C17 late orders, C19 dashboard banner |
| Important order information can be difficult to find quickly | **100%** | 4.4 | C9 focused order screen, C19 dashboard |
| The system does not provide enough feedback after an action | **100%** | 4.3 | C20 confirmation messages after every action |
| Orders sometimes get lost between the table and the kitchen | 89% | 4.8 | C16 kitchen board, C5 waiting times |
| Entering table numbers or dish names manually leads to mistakes | 89% | 4.6 | C8 table grid, C11 menu cards |
| It is difficult to know which stage an order is in | 89% | 4.4 | C10 progress stepper, C16 board columns |
| Ordering systems can be difficult to use on a phone or tablet | 89% | 4.4 | C2 phone layout, 44 px targets |
| Correcting or modifying an order is confusing or slow | 89% | 4.3 | C12 remove dialog with preset reasons, C13 confirmations |
| It is difficult to know how long a customer has been waiting | 89% | 4.2 | C5 waiting-time pills, C16 board timers |

**Every pain point was confirmed by at least 8 of 9 respondents.** No statement received a rating below 3, and
each neutral (3) came from a single respondent.

## 4. What users want (`4-feature-priorities.png`, `5-dashboard-information.png`, `6-importance-ratings.png`)

**Features that would help most** (each chose up to 3):

| Feature | Votes | In v2 |
|---|---|---|
| Tap-to-add menu grouped by category | **4 / 9** | ✅ C11 |
| Manager dashboard with important information | **4 / 9** | ✅ C19 |
| Automatic alerts for delayed orders | **4 / 9** | ✅ C17 + nav badge, C16 |
| Fast mobile/tablet ordering | 3 / 9 | ✅ C2 |
| Visual table map showing free and occupied tables | 3 / 9 | ✅ C8 |
| Live kitchen display showing incoming orders | 2 / 9 | ✅ C16 kitchen board |
| Search and filter for menu/orders | 2 / 9 | ✅ C6, menu search |
| Help and guidance inside the application | 2 / 9 | ✅ C25 |
| Clear order progress/status | 2 / 9 | ✅ C10 |
| Easy order modification | 1 / 9 | ✅ C12 |

**All ten features respondents asked for are in v2.** The three most requested (tap-to-add menu, manager dashboard,
delayed-order alerts) are central parts of the redesign.

**Manager dashboard: most useful information** (multiple choice): active orders **9/9**, delayed orders 8/9,
completed orders 8/9, occupied tables 7/9, staff activity 7/9, sales/revenue 5/9, popular items 5/9,
order completion time 5/9. v2's dashboard shows open orders, served today, a late-orders banner, revenue and orders per
waiter. **Not yet shown:** occupied-table count, popular dishes and average completion time. These are clear future work.

**Importance ratings:**
- Seeing delayed orders immediately: **8 of 9** rate it very or extremely important (6 extremely).
- Phone/tablet usability for staff: average **4.8 / 5**.
- Expected ease of a well-designed system: average **4.8 / 5**. Users expect it to be easy, which raises the bar for usability.

## 5. Ordering and kitchen preferences (`7-ordering-and-kitchen-preferences.png`)

- **Easiest way to order while moving between tables:** phone **6**, tablet 2, paper 1. This strongly confirms phone-first ordering.
- **Most important when taking an order:** clear confirmation 2, seeing table status 2, speed 2, easy navigation 1,
  accuracy 1, easy modification 1. v2 addresses each: confirmation messages (C20), busy-table marks (C8),
  tap-to-add cart (C11), sidebar (C1), menu cards (C11) and the remove dialog (C12).
- **What kitchen staff should see on a new order:** **8 of 9** said "all of the above" (table, items, quantity,
  time, priority). The v2 kitchen-board card shows all of these.
- **Easiest kitchen workflow:** answers varied. The most common was a short Pending → Accepted → Completed (3), then
  "a list of all orders" (2). One respondent wrote out **"place – accepted – preparing – ready – served"**, which is exactly
  v2's flow. *Design implication:* v2 keeps the five stages the system needs, but the kitchen board shows them as
  simple columns with one button per card. A simpler three-column kitchen view is worth testing in future.

## 6. Open-ended answers

Most respondents left the text questions blank. The answers given:
- *"the customer comes in, we enter everything manually in our excel, or notepad. then processes happen"*: current workflow.
- *"an easy interface, which is easy to use"*: what would make ordering faster.
- *"transparent updates"*: the single biggest problem to solve. Addressed by visible status, waiting times and confirmation messages (C5, C10, C20).
- Kitchen information most likely to be missed: *"table number, order items, quantity, order time, priority/delay status… sometimes all of these."*

## 7. Limitations

- **Small sample (n = 9).** Results are indicative, not statistically representative. Each person is about 11 percentage points.
- **Convenience sample**, collected in two short sessions on one night; respondents may know the project team.
- **Very high agreement throughout**, and one respondent rated every statement 5. This supports the pain points, but
  some respondents may tend to agree with any statement.
- One respondent's answers don't match (kitchen staff, but "never" worked in restaurants).
- Open-ended questions were mostly left blank, so there is little qualitative data. The usability test (section 10)
  will add observed behaviour and quotes.

## 8. Suggested text for section 04 of the report

> A 32-question online survey was completed by nine people: three waiters, two restaurant managers, one kitchen
> staff member and three customers. Eight of nine reported that order-related problems occur often or very often,
> and all nine found the current order status difficult to understand. Every pain point identified in the original
> system was confirmed by at least eight of nine respondents. All nine agreed that common tasks take too many steps,
> that delayed orders are hard to identify, that important information is hard to find, and that systems give too
> little feedback after an action. The most-requested features were a tap-to-add menu grouped by category, a manager
> dashboard and automatic alerts for delayed orders (4 of 9 each). Six of nine said a phone is the easiest way to
> order between tables, while both managers preferred a desktop, which supports a responsive, role-based design.
> All ten features respondents asked for were included in the redesign. Because the sample is small, these findings
> are treated as indicative and are checked again through usability testing.
