import { useState, useEffect } from "react";

function DeckView({ deckName, onBack, onStudy }) {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/decks/${encodeURIComponent(deckName)}/cards`)
      .then((res) => res.json())
      .then((data) => {
        setCards(data);
        setLoading(false);
      });
  }, [deckName]);

  if (loading) return <div className="loading">Loading cards...</div>;

  return (
    <div>
      <div className="deck-view-header">
        <div className="left">
          <button className="btn btn-secondary" onClick={onBack}>
            &#8592; Back
          </button>
          <h2>{deckName}</h2>
          <span className="count-badge">{cards.length} cards</span>
        </div>
        <button className="btn btn-primary" onClick={onStudy}>
          Study
        </button>
      </div>
      {cards.length === 0 ? (
        <div className="empty-state">
          <p>No cards in this deck yet.</p>
        </div>
      ) : (
        <div className="cards-list">
          {cards.map((card, i) => (
            <div key={i} className="card-row">
              <span className="front">{card.front}</span>
              <span className="back">{card.back}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DeckView;
