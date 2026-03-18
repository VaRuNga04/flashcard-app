const express = require("express");
const router = express.Router();
const { readConfig, writeConfig, isAuthenticated } = require("../services/config");
const { getAuthUrl, handleCallback } = require("../services/auth");

// Get auth status
router.get("/status", (req, res) => {
  const config = readConfig();
  res.json({
    hasClientCredentials: !!(config.clientId && config.clientSecret),
    isAuthenticated: isAuthenticated(),
    sheetId: config.sheetId || null,
    sheetName: config.sheetName || "Sheet1",
  });
});

// Save OAuth client credentials
router.post("/credentials", (req, res) => {
  const { clientId, clientSecret } = req.body;
  if (!clientId || !clientSecret) {
    return res.status(400).json({ status: "error", message: "clientId and clientSecret are required" });
  }
  const config = readConfig();
  config.clientId = clientId;
  config.clientSecret = clientSecret;
  writeConfig(config);
  res.json({ status: "ok", message: "OAuth credentials saved" });
});

// Get the Google OAuth URL
router.get("/url", (req, res) => {
  try {
    const url = getAuthUrl();
    res.json({ url });
  } catch (err) {
    res.status(400).json({ status: "error", message: err.message });
  }
});

// OAuth callback — Google redirects here
router.get("/callback", async (req, res) => {
  const { code, error } = req.query;
  if (error) {
    return res.redirect("http://localhost:5173/?auth=error&message=" + encodeURIComponent(error));
  }
  try {
    await handleCallback(code);
    res.redirect("http://localhost:5173/?auth=success");
  } catch (err) {
    res.redirect("http://localhost:5173/?auth=error&message=" + encodeURIComponent(err.message));
  }
});

// Disconnect — clear tokens
router.post("/disconnect", (req, res) => {
  const config = readConfig();
  config.tokens = null;
  config.sheetId = "";
  writeConfig(config);
  res.json({ status: "ok", message: "Disconnected from Google Sheets" });
});

module.exports = router;
