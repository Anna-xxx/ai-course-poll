# AI course: pick a day

A one-page poll (English / Spanish) where people mark the days that work for them for the beginner AI course. Hosted on GitHub Pages; answers go to a Google Sheet.

## Connect the Google Sheet (one time, ~5 minutes)

1. Create a new Google Sheet, e.g. "AI course poll".
2. In the sheet: **Extensions → Apps Script**. Delete the sample code and paste everything from `apps-script.gs`. Save.
3. **Deploy → New deployment → Select type: Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy**, allow access to your Google account, and copy the **Web app URL** (ends with `/exec`).
5. In `index.html`, paste it into `const SCRIPT_URL = "";` and commit.

Answers appear in the **Answers** tab of the sheet; the page shows a live summary.

## Change the days

Edit the `SLOTS` list at the top of the script in `index.html` (date `YYYY-MM-DD`, start time `HH:MM`; each session lasts 2 hours).
