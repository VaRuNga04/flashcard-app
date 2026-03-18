const fs = require("fs");
const path = require("path");

const CONFIG_PATH = path.join(__dirname, "../data/config.json");

const DEFAULT_CONFIG = {
  clientId: "",
  clientSecret: "",
  tokens: null,       // OAuth2 tokens (access_token, refresh_token, etc.)
  sheetId: "",
  sheetName: "Sheet1",
};

function readConfig() {
  if (!fs.existsSync(CONFIG_PATH)) {
    return { ...DEFAULT_CONFIG };
  }
  const raw = fs.readFileSync(CONFIG_PATH, "utf-8");
  return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
}

function writeConfig(config) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}

function isAuthenticated() {
  const config = readConfig();
  return !!(config.tokens && config.tokens.refresh_token);
}

function isConfigured() {
  const config = readConfig();
  return !!(config.tokens && config.tokens.refresh_token && config.sheetId);
}

module.exports = { readConfig, writeConfig, isAuthenticated, isConfigured };
