// Google Apps Script for the AI course poll.
// Setup: open your Google Sheet > Extensions > Apps Script, paste this file,
// then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
// Copy the web app URL (ends with /exec) into SCRIPT_URL in index.html.

const SHEET_NAME = 'Answers';
const HEADERS = ['id', 'name', 'answer', 'note', 'updated', 'picks_json'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
  }
  return sh;
}

function clean_(v, max) {
  return String(v == null ? '' : v).replace(/^[=+\-@]/, "'").slice(0, max);
}

// Returns names and picks (never the private ids) for the results block.
function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const votes = rows.filter(r => r[0]).map(r => {
    let picks = {};
    try { picks = JSON.parse(r[5] || '{}'); } catch (e) {}
    return { name: String(r[1]), picks: picks };
  });
  return ContentService.createTextOutput(JSON.stringify({ votes: votes }))
    .setMimeType(ContentService.MimeType.JSON);
}

// Saves one answer; the same browser id updates its earlier row.
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const id = clean_(d.id, 80);
    if (!id || !d.name) throw new Error('missing fields');
    const picks = {};
    Object.keys(d.picks || {}).slice(0, 50).forEach(k => {
      if (d.picks[k] === 'yes' || d.picks[k] === 'maybe') picks[clean_(k, 20)] = d.picks[k];
    });
    const row = [id, clean_(d.name, 60), clean_(d.readable, 1000), clean_(d.note, 300),
      new Date(), JSON.stringify(picks)];
    const sh = sheet_();
    const ids = sh.getRange(1, 1, sh.getLastRow(), 1).getValues().map(r => String(r[0]));
    const i = ids.indexOf(id);
    if (i > 0) sh.getRange(i + 1, 1, 1, row.length).setValues([row]);
    else sh.appendRow(row);
    return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput('{"ok":false}').setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
