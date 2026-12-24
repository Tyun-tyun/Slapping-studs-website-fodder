# Training times: how to change them

The training page reads its times from a Google Sheet. Change a cell, and the website shows it within a few minutes. Nothing else to do.

## Changing a time
1. Open the "Training times" sheet.
2. Edit **Start** and **End** (24-hour clock, like `20:30`).
3. That's it. The length ("2 hours") is worked out for you.

## Columns
| Column | What to type |
|---|---|
| Day | Monday, Tuesday ... (English, full name) |
| Start / End | `20:30` |
| Group | Who it is for, e.g. `All groups` or `Groups 1-3` |
| Weeks | Leave empty for every week. `1,3,5` = only the 1st, 3rd and 5th of the month |
| Note | Optional short line shown under the day |

- Two groups at different times on one day: use **two rows with the same day**.
- Don't rename the header row (first row).
- A row with a typo in the day or a time is ignored; the other rows still work. If the website doesn't change, check that row.

## One-time setup (whoever owns the sheet)
1. Create a sheet, then **File > Import > Upload** `training-sheet-template.csv`.
2. **File > Share > Publish to web** > choose this sheet tab > **Comma-separated values (.csv)** > **Publish**. Copy the link.
3. Paste the link into `SHEET_URL` at the top of `js/live-training.js` and publish the site once.
4. Share the sheet (Editor) only with the people who may change times.

If the sheet can't be reached, the website keeps showing the last times it saw.
