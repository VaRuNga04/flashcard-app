import { useState, useEffect } from "react";

const DECK_COLORS = [
  "linear-gradient(135deg, #7c3aed, #6366f1)",
  "linear-gradient(135deg, #2563eb, #6dd5fa)",
  "linear-gradient(135deg, #059669, #34d399)",
  "linear-gradient(135deg, #d97706, #fbbf24)",
  "linear-gradient(135deg, #dc2626, #f87171)",
  "linear-gradient(135deg, #7c3aed, #ec4899)",
];

function DeckList({ onSelectDeck, onStudyDeck }) {
  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/decks")
      .then((res) => res.json())
      .then((data) => {
        setDecks(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="loading">Loading decks...</div>;

  if (decks.length === 0) {
    return (
      <div className="empty-state">
        <p style={{ fontSize: "2rem" }}>&#128218;</p>
        <p>No decks yet. Add some cards to get started!</p>
      </div>
    );
  }

  return (
    <div className="deck-grid">
      {decks.map((deck, i) => (
        <div key={deck.name} className="deck-card" onClick={() => onSelectDeck(deck.name)}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: DECK_COLORS[i % DECK_COLORS.length],
              marginBottom: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.1rem",
              color: "white",
              fontWeight: 700,
            }}
          >
            {deck.name.charAt(0)}
          </div>
          <h3>{deck.name}</h3>
          <p className="card-count">
            {deck.count} {deck.count === 1 ? "card" : "cards"}
          </p>
          <div className="deck-actions">
            <button
              className="btn btn-primary"
              onClick={(e) => {
                e.stopPropagation();
                onStudyDeck(deck.name);
              }}
            >
              Study
            </button>
            <button
              className="btn btn-secondary"
              onClick={(e) => {
                e.stopPropagation();
                onSelectDeck(deck.name);
              }}
            >
              Browse
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default DeckList;
