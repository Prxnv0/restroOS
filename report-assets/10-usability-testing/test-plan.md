# 10 – Usability testing: plan and script

## Goal

Find out whether v2 is **faster, less error-prone and easier to use** than v1 for the same tasks, and whether
any problems remain. This answers the sample report's key questions: *Are the redesigned screens better? Is there any
problem with the redesign? Did the changes solve the pain points? What is still missing?*

## Method

| Item | Plan |
|---|---|
| Participants | **At least 5** (8 rows ready in the sheet). Ideally restaurant staff; classmates are acceptable. Note each one's role and experience. |
| Design | Within-subjects: each person does the tasks on **both** versions. Alternate the order (P1: v1 first, P2: v2 first, …). |
| Setup | v1: the deployed site (or local port 5174). v2: `http://localhost:5173`. Reseed the demo data between participants. Same laptop or phone for everyone. |
| Measures | Task success (Yes / Partial / No), time on task (seconds), errors (wrong taps or paths), help needed, quotes. After each version: **SUS** (10 questions). |
| Time | 20–25 minutes per participant. |
| Recording | `usability-test-data.xlsx`: fill the yellow cells. The **Summary** sheet calculates everything and draws the charts. |

## Tasks

| Task | Role | Read aloud | Success means |
|---|---|---|---|
| T1 | Waiter | "Sign in as a waiter and start an order for table 9." | On the order screen for table 9 |
| T2 | Waiter | "Add two Classic Burgers with no onions, and one Fresh Lime Soda." | All three items on the bill, with the instruction |
| T3 | Waiter | "The guest has changed their mind about the soda. Remove it." | Soda removed with a reason |
| T4 | Waiter | "Find the order that has been waiting the longest and open it." | Correct order opened |
| T5 | Manager | "Sign in as the manager. Grilled Salmon has run out. Make sure waiters can't order it." | Salmon unavailable |
| T6 | Manager | "Show only the orders handled by Jordan Waiter." | List filtered to Jordan |
| T7 | Manager (v2 only) | "A new waiter, Sam, starts today. Give Sam an account. Sam later leaves. Remove their access." | Account created, then deactivated |

Demo accounts: `waiter1@busy-demo.com` and `manager@busy-demo.com`, password `password123`.

## Moderator script

> "Thanks for helping. We're testing two versions of a restaurant ordering app, **not you**. If something is
> confusing, that's the app's fault and exactly what we want to find. Please think aloud: say what you're
> looking for and what you expect to happen. I can't help during a task, but you can give up at any time. It
> takes about 20 minutes and nothing personal is recorded. Is that OK?"

For each task: read it, start the timer, **don't hint**, stop the timer when they finish or after **3 minutes**,
then note success, errors and anything they say. Between versions: "Now the same tasks on a different version."
After each version: hand over the SUS questionnaire (`sus-questionnaire.md`).

Closing questions (write the answers in the sheet's notes):
1. Which version would you rather use during a busy shift, and why?
2. Was anything in the new version confusing?
3. Is anything important missing?

## Reporting (for section 10)

Report the number of participants, the success rate per task, average time and errors per task (v1 vs v2),
average SUS (v1 vs v2), the main problems observed, 3–5 representative quotes, and **what you would change
next** based on the results. The Summary sheet's charts can go straight into the report.
