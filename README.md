# IT Project Tracker — offline, Excel in the repo

Open `index.html` (double-click, or from a local/share drive). **No internet, API or server needed** — everything (including the Excel reader/writer) is bundled in `lib/` and `js/`.

## Data = `data/IT_Project_list.xlsx`
The app reads this workbook and, when you submit, **patches the same file** (your sheets, colours and dropdowns are kept). It also adds four app-managed sheets: `Users`, `Action Log`, `GoLive History`, `Weekly Snapshot`, plus a `Plan Go-Live Date` column on project sheets.

### First-time setup (once per PC, Edge or Chrome)
1. Open `index.html`.
2. Click **📁 Link data folder** and choose the project folder (the one containing `data/`). The browser remembers it; after a restart click the button again to re-allow access.

Without the link the app is read-only (it shows `data/data.js`, an embedded copy); **Submit** then downloads an updated Excel to replace the file by hand. Firefox/Safari cannot write into folders, so they use that download path.

## How updating works
- Anyone can change a status/progress/phase/plan go-live, add a weekly comment, or add a project (name + team). These changes are **staged only** — a dot/badge on **✔ Complete** (bottom-left) counts them.
- Click **✔ Complete → pick your name → Submit**. Everything is written to the Excel in one go, and one entry per item goes to **Action Log** with your name and the time.
- Changing a **Plan Go-Live** date keeps the previous one in `GoLive History` (shown in the project panel).
- Each submit also saves a **Weekly Snapshot** of the changed projects → **Week Compare** shows last week vs this week (progress, status, comments).
- **Weekly Check-in** lists who has not submitted this week, from the `Users` sheet (or project leads until it exists) and the Action Log.

## Notes
- Staged (unsubmitted) changes live in that browser only; submit to share them.
- If the Excel is open in Excel, Windows may lock it — close it before submitting.
- Two people submitting at the same moment: the app re-reads the file first and applies your changes on top, but avoid exact-same-time submits.
- If you edit the Excel by hand, click **Link data folder** (or reload) so the app re-reads it; run `python tools/make-data-js.py` to refresh the offline copy.
- Slide PNG capture uses the browser itself (works in Edge/Chrome; Safari may not).
- Keep the repo private if the data is confidential. `lib/jszip.min.js` is JSZip (MIT/GPL, see `lib/LICENSE-jszip.md`).
