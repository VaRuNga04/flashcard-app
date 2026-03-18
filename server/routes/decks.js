const express = require("express");
const router = express.Router();
const csv = require("../services/csv");

router.get("/", (req, res) => {
  const decks = csv.getDecks();
  res.json(decks);
});

router.get("/:name/cards", (req, res) => {
  const cards = csv.getCardsByDeck(req.params.name);
  res.json(cards);
});

module.exports = router;
