# Report assets: one folder per report section

Follows the sample report's structure (Introduction → … → Usability testing). Each folder has its own
README with the files, what they show and suggested report text.

| Folder | Section | Contents | Status |
|---|---|---|---|
| `01-introduction/` | 01 Introduction | `introduction.md`: context, the system studied, objective, approach, scope | ✅ Ready |
| `02-pain-points/` | 02 Pain points | `pain-points.md`: 12 pain points with evidence and the changes that fix them | ✅ Ready |
| `03-personas/` | 03 Personas | 3 persona cards (PNG): **waiter**, **manager**, **kitchen staff** + source | ✅ Ready |
| `04-survey/` | 04 Survey | `results/`: findings, 7 charts and raw data from **9 responses** (+ 20 Google Forms charts); plus the Apps Script and questions | ✅ Analysed. ⏳ **You:** add how and when the form was shared |
| `05-heuristic-evaluation/` | 05 Heuristic evaluation | Findings for all 10 heuristics, severity table, Lighthouse results | ✅ Ready |
| `06-sitemap/` | 06 Sitemap | v1 and v2 sitemap diagrams (PNG) | ✅ Ready |
| `07-wireframes/` | 07 Wireframes | 7 low-fidelity wireframes (PNG) with numbered design notes | ✅ Ready |
| `08-mockups/` | 08 Mockups | 43 matching v1/v2 screenshots (desktop + phone) and a before/after caption table | ✅ Ready |
| `09-prototype/` | 09 Prototype | Figma prototype link, user-flow diagram, `figma-screens/` with captions | ✅ Built. ⏳ **You:** export the screen PNGs (1 minute, steps in `figma-screens/README.md`) and share the link |
| `10-usability-testing/` | 10 Usability testing | Test plan + script, SUS questionnaire, Excel sheet that calculates results and draws charts | ⏳ **You:** test with at least 5 people |
| `accessibility-lighthouse/` | 05 (evidence) | Lighthouse HTML reports, v1 vs v2 (avg 91 → 100) | ✅ Ready |

Also useful: `../USABILITY_CHANGES.md` (every change C1–C26) and `../Usability_Changes_v1_to_v2_updated.docx`.

When the survey and test data are in, send the two spreadsheets and Claude will combine everything into
the final report in the sample's format.
