const express = require("express");
const router = express.Router();
const csv = require("../services/csv");

router.post("/", (req, res) => {
  const { deck, front, back } = req.body;
  if (!deck || !front || !back) {
    return res.status(400).json({ error: "deck, front, and back are required" });
  }
  const card = csv.addCard(deck, front, back);
  res.status(201).json(card);
});

module.exports = router;
