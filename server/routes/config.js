const express = require("express");
const router = express.Router();
const { isAuthenticated } = require("../services/config");
const sheets = require("../services/sheets");

// List user's Google Sheets
router.get("/sheets", async (req, res) => {
  if (!isAuthenticated()) {
    return res.status(401).json({ status: "error", message: "Not authenticated with Google" });
  }
  try {
    const files = await sheets.listSpreadsheets();
    res.json(files);
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Create a new spreadsheet
router.post("/sheets", async (req, res) => {
  if (!isAuthenticated()) {
    return res.status(401).json({ status: "error", message: "Not authenticated with Google" });
  }
  try {
    const name = req.body.name || "Flashcards";
    const sheet = await sheets.createSpreadsheet(name);
    res.json({ status: "ok", ...sheet });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Select a sheet as the sync target
router.post("/sheets/select", async (req, res) => {
  const { sheetId, sheetName } = req.body;
  if (!sheetId) {
    return res.status(400).json({ status: "error", message: "sheetId is required" });
  }
  try {
    const result = await sheets.selectSheet(sheetId, sheetName);
    res.json({ status: "ok", ...result });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Get tabs for a specific spreadsheet
router.get("/sheets/:id/tabs", async (req, res) => {
  if (!isAuthenticated()) {
    return res.status(401).json({ status: "error", message: "Not authenticated with Google" });
  }
  try {
    const tabs = await sheets.getSheetTabs(req.params.id);
    res.json(tabs);
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

module.exports = router;
