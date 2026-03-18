const express = require("express");
const cors = require("cors");
const decksRouter = require("./routes/decks");
const cardsRouter = require("./routes/cards");
const syncRouter = require("./routes/sync");
const configRouter = require("./routes/config");
const authRouter = require("./routes/auth");
const { isConfigured } = require("./services/config");
const sheets = require("./services/sheets");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use("/api/decks", decksRouter);
app.use("/api/cards", cardsRouter);
app.use("/api/sync", syncRouter);
app.use("/api/config", configRouter);
app.use("/api/auth", authRouter);

app.listen(PORT, async () => {
  console.log(`Server running on http://localhost:${PORT}`);
  if (isConfigured()) {
    try {
      const result = await sheets.sync();
      console.log(`Synced with Google Sheets on startup: ${result.total} cards`);
    } catch (err) {
      console.error("Startup sync failed:", err.message);
    }
  }
});
