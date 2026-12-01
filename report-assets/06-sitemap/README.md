# 06 – Sitemap (information architecture)

| File | Shows |
|---|---|
| `sitemap-v1-before.png` | v1: one flat bar of buttons for everyone; manager items mixed in; broken home page; plain "Not found" |
| `sitemap-v2-after.png` | v2: a home and navigation for each role; new Kitchen board, Staff and "Choose your password"; Order detail split into tabs; Help available everywhere |
| `sitemaps.html` | Source. Edit and re-export if anything changes |

Both diagrams were built from the app's actual routes (`frontend/src/App.jsx` at tag `v1-baseline` vs now).

## Suggested text for the report

> The v1 structure was flat: every user saw the same bar of buttons, with manager-only pages mixed in and no
> indication of the current page. Late-order alerts worked for waiters but weren't in their navigation, and
> the home address showed a blank page. In v2 the structure follows the personas. Waiters land on *My orders*
> and managers on the *Dashboard*. A new *Kitchen board* serves kitchen staff, and a new *Staff* page lets
> managers manage accounts. The long order page is split into tabs (Activity, Notes, Team). Help, Change
> password and Sign out are available from every page.
