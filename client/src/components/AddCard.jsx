import { useState, useEffect } from "react";

function AddCard({ onBack, onAdded }) {
  const [deck, setDeck] = useState("");
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [existingDecks, setExistingDecks] = useState([]);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetch("/api/decks")
      .then((res) => res.json())
      .then((data) => setExistingDecks(data.map((d) => d.name)));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!deck.trim() || !front.trim() || !back.trim()) return;

    setSaving(true);
    try {
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deck: deck.trim(), front: front.trim(), back: back.trim() }),
      });
      if (res.ok) {
        setToast({ type: "success", message: "Card added!" });
        setFront("");
        setBack("");
        setTimeout(() => setToast(null), 3000);
      }
    } catch {
      setToast({ type: "error", message: "Failed to add card" });
      setTimeout(() => setToast(null), 3000);
    }
    setSaving(false);
  };

  return (
    <div className="add-card">
      <button className="btn btn-secondary" onClick={onBack} style={{ marginBottom: 24 }}>
        &#8592; Back
      </button>
      <h2>Add New Card</h2>

      <form onSubmit={handleSubmit}>
        <div className="settings-section">
          <div className="form-group">
            <label>Deck</label>
            <input
              type="text"
              value={deck}
              onChange={(e) => setDeck(e.target.value)}
              placeholder="e.g. JavaScript"
              list="deck-list"
            />
            <datalist id="deck-list">
              {existingDecks.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </div>
          <div className="form-group">
            <label>Front (Question)</label>
            <textarea
              value={front}
              onChange={(e) => setFront(e.target.value)}
              placeholder="What is a closure?"
            />
          </div>
          <div className="form-group">
            <label>Back (Answer)</label>
            <textarea
              value={back}
              onChange={(e) => setBack(e.target.value)}
              placeholder="A function that captures variables from its enclosing scope"
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving || !deck || !front || !back}>
            {saving ? "Adding..." : "Add Card"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onBack}>
            Cancel
          </button>
        </div>
      </form>

      {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
    </div>
  );
}

export default AddCard;
