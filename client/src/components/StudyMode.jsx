import { useState, useEffect, useCallback } from "react";

function StudyMode({ deckName, onBack }) {
  const [cards, setCards] = useState([]);
  const [current, setCurrent] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/decks/${encodeURIComponent(deckName)}/cards`)
      .then((res) => res.json())
      .then((data) => {
        setCards(data);
        setLoading(false);
      });
  }, [deckName]);

  const next = useCallback(() => {
    setFlipped(false);
    setCurrent((prev) => (prev + 1) % cards.length);
  }, [cards.length]);

  const prev = useCallback(() => {
    setFlipped(false);
    setCurrent((prev) => (prev - 1 + cards.length) % cards.length);
  }, [cards.length]);

  const flip = useCallback(() => setFlipped((f) => !f), []);

  // Keyboard navigation
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "ArrowRight" || e.key === "d") next();
      else if (e.key === "ArrowLeft" || e.key === "a") prev();
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [next, prev, flip]);

  if (loading) return <div className="loading">Loading cards...</div>;

  if (cards.length === 0) {
    return (
      <div className="empty-state">
        <p>No cards in this deck.</p>
        <button className="btn btn-secondary" onClick={onBack} style={{ marginTop: 16 }}>
          &#8592; Back
        </button>
      </div>
    );
  }

  const card = cards[current];

  return (
    <div className="study-container">
      <button className="btn btn-secondary" onClick={onBack}>
        &#8592; Back to deck
      </button>
      <p className="study-progress">
        {current + 1} / {cards.length} &mdash; {deckName}
      </p>
      <div className="flashcard" onClick={flip}>
        <div className={`flashcard-inner ${flipped ? "flipped" : ""}`}>
          <div className="flashcard-front">{card.front}</div>
          <div className="flashcard-back">{card.back}</div>
        </div>
      </div>
      <p className="study-hint">Click card or press Space to flip &middot; Arrow keys to navigate</p>
      <div className="study-nav">
        <button className="btn btn-secondary" onClick={prev}>
          &#8592; Previous
        </button>
        <button className="btn btn-primary" onClick={next}>
          Next &#8594;
        </button>
      </div>
    </div>
  );
}

export default StudyMode;
