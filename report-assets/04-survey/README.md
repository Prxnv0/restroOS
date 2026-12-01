# 04 – Survey (Google Form via Apps Script)

> **Results are in:** see `results/findings.md` (9 responses, 7 charts + 20 Google Forms charts, mapping to v2 changes).

`survey.gs` creates the survey as a Google Form with a linked response sheet, and later summarises
the answers into tables and charts you can paste into the report.

## Run it (about 5 minutes)

1. Go to **https://script.google.com** → **New project**.
2. Delete the sample code, paste everything from `survey.gs`, and press **Save** (💾). Name the project e.g. "Restaurant survey".
3. In the function dropdown at the top, choose **`createSurveyForm`** → **Run**.
   - The first time, Google asks for permission → **Review permissions** → choose your account →
     **Advanced** → **Go to … (unsafe)** → **Allow**. ("Unsafe" only means Google hasn't reviewed your own script.)
4. Open **View → Logs** (or the *Execution log* panel). You'll see three links:
   - **Form link**: send this to respondents (WhatsApp, class group, café staff).
   - **Edit the form**: to tweak wording before sharing.
   - **Responses spreadsheet**: where answers arrive.
5. Collect responses. Aim for **15–25**, ideally including some waiters, managers and kitchen staff.
6. Back in Apps Script, choose **`summarizeResponses`** → **Run**. Run it again whenever you want updated numbers.
   It adds three tabs to the response spreadsheet:
   - **Summary**: a table and chart for every question
   - **Pain points**: % of people who agree with each problem statement, plus a bar chart (the key chart for section 04)
   - **Comments**: all written answers
   It also prints a text summary in the Execution log.

## What to send back for the report

- The response spreadsheet: **File → Download → Microsoft Excel (.xlsx)**. That includes the raw answers and the summary tabs.
  Or share the sheet link with view access.
- When and how you shared the form (for example, "Shared in 2 WhatsApp groups and with 4 staff at a café, 3–6 Dec 2026").

## Notes

- The survey is anonymous: it doesn't collect emails or names.
- Respondents need a Google account only if your Google Workspace forces it. Personal Gmail forms are open to anyone with the link.
- To start again, delete the form and sheet from Google Drive and run `createSurveyForm` again.
- Questions are listed in `questions.md`; you can include that in the report appendix.
