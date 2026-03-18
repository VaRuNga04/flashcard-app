const express = require("express");
const router = express.Router();
const { isConfigured } = require("../services/config");
const sheets = require("../services/sheets");

router.post("/", async (req, res) => {
  if (!isConfigured()) {
    return res.status(400).json({ status: "error", message: "Google Sheets not configured. Go to Settings to connect." });
  }
  try {
    const result = await sheets.sync();
    res.json({ status: "ok", message: `Synced! ${result.total} cards total.`, ...result });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

module.exports = router;
