import { useState } from "react";
import DeckList from "./components/DeckList";
import DeckView from "./components/DeckView";
import StudyMode from "./components/StudyMode";
import SyncButton from "./components/SyncButton";
import Settings from "./components/Settings";
import AddCard from "./components/AddCard";
import "./App.css";

function App() {
  const [view, setView] = useState("decks");
  const [selectedDeck, setSelectedDeck] = useState(null);

  const openDeck = (deckName) => {
    setSelectedDeck(deckName);
    setView("deck");
  };

  const startStudy = (deckName) => {
    setSelectedDeck(deckName);
    setView("study");
  };

  const goHome = () => {
    setSelectedDeck(null);
    setView("decks");
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left" onClick={goHome}>
          <span className="logo-icon">&#9649;</span>
          <h1>Flashcards</h1>
        </div>
        <div className="header-right">
          <SyncButton />
          <button
            className={`icon-btn ${view === "add" ? "active" : ""}`}
            onClick={() => setView("add")}
            title="Add Card"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="10" y1="4" x2="10" y2="16" />
              <line x1="4" y1="10" x2="16" y2="10" />
            </svg>
          </button>
          <button
            className={`icon-btn ${view === "settings" ? "active" : ""}`}
            onClick={() => setView("settings")}
            title="Settings"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="10" cy="10" r="3" />
              <path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M3.4 3.4l1.4 1.4M15.2 15.2l1.4 1.4M3.4 16.6l1.4-1.4M15.2 4.8l1.4-1.4" />
            </svg>
          </button>
        </div>
      </header>

      <main>
        {view === "decks" && (
          <DeckList onSelectDeck={openDeck} onStudyDeck={startStudy} />
        )}
        {view === "deck" && (
          <DeckView
            deckName={selectedDeck}
            onBack={goHome}
            onStudy={() => startStudy(selectedDeck)}
          />
        )}
        {view === "study" && (
          <StudyMode deckName={selectedDeck} onBack={() => openDeck(selectedDeck)} />
        )}
        {view === "settings" && <Settings onBack={goHome} />}
        {view === "add" && <AddCard onBack={goHome} onAdded={goHome} />}
      </main>
    </div>
  );
}

export default App;
