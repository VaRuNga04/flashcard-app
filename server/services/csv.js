const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse/sync");
const { stringify } = require("csv-stringify/sync");

const CSV_PATH = path.join(__dirname, "../data/flashcards.csv");
const SNAPSHOT_PATH = path.join(__dirname, "../data/last_sync.csv");

function readCards() {
  const content = fs.readFileSync(CSV_PATH, "utf-8");
  return parse(content, { columns: true, skip_empty_lines: true });
}

function writeCards(cards) {
  const csv = stringify(cards, { header: true, columns: ["deck", "front", "back"] });
  fs.writeFileSync(CSV_PATH, csv);
}

function getDecks() {
  const cards = readCards();
  const deckMap = {};
  for (const card of cards) {
    if (!deckMap[card.deck]) {
      deckMap[card.deck] = 0;
    }
    deckMap[card.deck]++;
  }
  return Object.entries(deckMap).map(([name, count]) => ({ name, count }));
}

function getCardsByDeck(deckName) {
  const cards = readCards();
  return cards.filter((c) => c.deck === deckName);
}

function addCard(deck, front, back) {
  const cards = readCards();
  cards.push({ deck, front, back });
  writeCards(cards);
  return { deck, front, back };
}

function readSnapshot() {
  if (!fs.existsSync(SNAPSHOT_PATH)) return [];
  const content = fs.readFileSync(SNAPSHOT_PATH, "utf-8");
  return parse(content, { columns: true, skip_empty_lines: true });
}

function writeSnapshot(cards) {
  const csv = stringify(cards, { header: true, columns: ["deck", "front", "back"] });
  fs.writeFileSync(SNAPSHOT_PATH, csv);
}

module.exports = { readCards, writeCards, getDecks, getCardsByDeck, addCard, readSnapshot, writeSnapshot };
