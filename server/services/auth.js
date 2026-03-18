const { google } = require("googleapis");
const { readConfig, writeConfig } = require("./config");

const REDIRECT_URI = "http://localhost:3001/api/auth/callback";
const SCOPES = [
  "https://www.googleapis.com/auth/spreadsheets",
  "https://www.googleapis.com/auth/drive.readonly",
];

function getOAuth2Client() {
  const config = readConfig();
  if (!config.clientId || !config.clientSecret) {
    throw new Error("OAuth client credentials not configured");
  }
  const client = new google.auth.OAuth2(config.clientId, config.clientSecret, REDIRECT_URI);
  if (config.tokens) {
    client.setCredentials(config.tokens);
  }
  // Auto-save refreshed tokens
  client.on("tokens", (tokens) => {
    const cfg = readConfig();
    cfg.tokens = { ...cfg.tokens, ...tokens };
    writeConfig(cfg);
  });
  return client;
}

function getAuthUrl() {
  const client = getOAuth2Client();
  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
  });
}

async function handleCallback(code) {
  const client = getOAuth2Client();
  const { tokens } = await client.getToken(code);
  const config = readConfig();
  config.tokens = tokens;
  writeConfig(config);
  return tokens;
}

module.exports = { getOAuth2Client, getAuthUrl, handleCallback };
