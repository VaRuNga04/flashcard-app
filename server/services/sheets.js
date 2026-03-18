const { google } = require("googleapis");
const { readConfig, writeConfig } = require("./config");
const { getOAuth2Client } = require("./auth");
const csv = require("./csv");

function getSheetsApi() {
  const auth = getOAuth2Client();
  return google.sheets({ version: "v4", auth });
}

function getDriveApi() {
  const auth = getOAuth2Client();
  return google.drive({ version: "v3", auth });
}

async function listSpreadsheets() {
  const drive = getDriveApi();
  const res = await drive.files.list({
    q: "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false",
    fields: "files(id, name, modifiedTime)",
    orderBy: "modifiedTime desc",
    pageSize: 50,
  });
  return res.data.files || [];
}

async function createSpreadsheet(name) {
  const sheetsApi = getSheetsApi();
  const res = await sheetsApi.spreadsheets.create({
    requestBody: {
      properties: { title: name },
      sheets: [{
        properties: { title: "Sheet1" },
      }],
    },
  });

  const sheetId = res.data.spreadsheetId;

  // Write headers
  await sheetsApi.spreadsheets.values.update({
    spreadsheetId: sheetId,
    range: "Sheet1!A1:C1",
    valueInputOption: "RAW",
    requestBody: { values: [["deck", "front", "back"]] },
  });

  return { id: sheetId, name: res.data.properties.title };
}

async function selectSheet(sheetId, sheetName) {
  const config = readConfig();
  config.sheetId = sheetId;
  config.sheetName = sheetName || "Sheet1";
  writeConfig(config);
  return { sheetId, sheetName: config.sheetName };
}

async function getSheetTabs(spreadsheetId) {
  const sheetsApi = getSheetsApi();
  const res = await sheetsApi.spreadsheets.get({
    spreadsheetId,
    fields: "sheets.properties.title",
  });
  return (res.data.sheets || []).map((s) => s.properties.title);
}

function cardKey(card) {
  return `${card.deck}|${card.front}`;
}

function toKeySet(cards) {
  return new Set(cards.map(cardKey));
}

async function sync() {
  const config = readConfig();
  const sheetsApi = getSheetsApi();

  // Get remote data from Google Sheets
  const res = await sheetsApi.spreadsheets.values.get({
    spreadsheetId: config.sheetId,
    range: `${config.sheetName}!A:C`,
  });

  const rows = res.data.values;
  const remoteCards = (rows && rows.length > 1)
    ? rows.slice(1).map((row) => ({
        deck: (row[0] || "").trim(),
        front: (row[1] || "").trim(),
        back: (row[2] || "").trim(),
      })).filter((c) => c.deck && c.front && c.back)
    : [];

  const localCards = csv.readCards();
  const snapshotCards = csv.readSnapshot();

  const remoteKeys = toKeySet(remoteCards);
  const snapshotKeys = toKeySet(snapshotCards);

  // Three-way merge using last sync snapshot:
  //
  // For each local card, check:
  //   - In snapshot AND NOT in remote → deleted from Sheets → don't keep
  //   - NOT in snapshot AND NOT in remote → new local addition → keep & push
  //   - In remote → already covered by remote side
  //
  // Start with all remote cards (Sheets wins for content on conflicts)
  const seen = new Set();
  const merged = [];

  for (const card of remoteCards) {
    const key = cardKey(card);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(card);
    }
  }

  for (const card of localCards) {
    const key = cardKey(card);
    if (seen.has(key)) continue; // already in remote, skip

    if (snapshotKeys.has(key)) {
      // Was in last sync snapshot but no longer in Sheets → deleted remotely → skip
      continue;
    }

    // New local card (not in snapshot, not in remote) → keep & push to Sheets
    seen.add(key);
    merged.push(card);
  }

  // Write merged data to local CSV
  csv.writeCards(merged);

  // Save snapshot for next sync
  csv.writeSnapshot(merged);

  // Push merged data back to Sheets
  const values = [
    ["deck", "front", "back"],
    ...merged.map((c) => [c.deck, c.front, c.back]),
  ];

  await sheetsApi.spreadsheets.values.clear({
    spreadsheetId: config.sheetId,
    range: `${config.sheetName}!A:C`,
  });

  await sheetsApi.spreadsheets.values.update({
    spreadsheetId: config.sheetId,
    range: `${config.sheetName}!A1`,
    valueInputOption: "RAW",
    requestBody: { values },
  });

  return { total: merged.length, fromSheets: remoteCards.length, fromLocal: localCards.length };
}

module.exports = { listSpreadsheets, createSpreadsheet, selectSheet, getSheetTabs, sync };
